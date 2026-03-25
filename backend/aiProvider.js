// AI provider wrapper - mock or real model backend

const config = require('./config');
const { buildAgentPrompt } = require('./prompt');

// Mock AI that uses rule-based logic to simulate intelligent responses
class MockAIProvider {
  constructor() {
    this.name = 'mock';
  }

  async getNextAction({ goal, phoneState, actionHistory, step, maxSteps }) {
    const goalLower = goal.toLowerCase();
    const screen = phoneState.screenId || phoneState.currentApp || '';
    const stepNum = step;
    const lastAction = actionHistory.length > 0
      ? actionHistory[actionHistory.length - 1].action
      : null;

    // Rule-based mock AI for common scenarios
    if (screen === 'home' || screen === 'Home Screen') {
      // On home screen - open the right app
      if (goalLower.includes('note')) {
        return this._respond('I need to open the Notes app first.', {
          action: 'open_app', name: 'Notes', reason: 'Open Notes app to work with notes'
        });
      }
      if (goalLower.includes('tinder') || goalLower.includes('profile') || goalLower.includes('browse')) {
        return this._respond('Opening Tinder to browse profiles.', {
          action: 'open_app', name: 'Tinder', reason: 'Open Tinder to browse profiles'
        });
      }
      if (goalLower.includes('message') || goalLower.includes('text') || goalLower.includes('send')) {
        return this._respond('Opening Messages to send a message.', {
          action: 'open_app', name: 'Messages', reason: 'Open Messages app'
        });
      }
      // Default: try to identify app from goal
      return this._respond('Looking at the home screen to find the right app.', {
        action: 'open_app', name: 'Notes', reason: 'Opening an app to start the task'
      });
    }

    // Notes scenarios
    if (screen === 'Notes') {
      return this._respond('I see the Notes app. Let me create a new note.', {
        action: 'tap', x: 300, y: 60, reason: 'Tap New Note button'
      });
    }
    if (screen === 'Notes:editor') {
      if (!lastAction || lastAction.action !== 'type_text') {
        const text = goalLower.includes('poem')
          ? 'Roses are red,\nViolets are blue,\nAI is here,\nTo help me and you.'
          : 'Hello from iPhone AI Agent!';
        return this._respond('The editor is open. Writing the text now.', {
          action: 'type_text', text, reason: 'Type the requested content'
        });
      }
      if (lastAction && lastAction.action === 'type_text') {
        return this._respond('Text has been typed. Saving the note.', {
          action: 'tap', x: 320, y: 60, reason: 'Tap Done to save the note'
        });
      }
      return this._respond('Note is saved. Task complete!', {
        action: 'done', message: 'Successfully wrote content in Notes'
      });
    }

    // Tinder scenarios
    if (screen === 'Tinder') {
      const profilesSwiped = actionHistory.filter(
        h => h.action.action === 'tap' &&
          (h.action.reason?.includes('Like') || h.action.reason?.includes('Dislike') || h.action.reason?.includes('Swipe'))
      ).length + actionHistory.filter(h => h.action.action === 'swipe').length;

      const targetProfiles = 10;
      if (profilesSwiped >= targetProfiles) {
        return this._respond(`Browsed ${profilesSwiped} profiles. Task complete!`, {
          action: 'done', message: `Successfully browsed ${profilesSwiped} Tinder profiles`
        });
      }
      // Alternate between like and dislike
      if (profilesSwiped % 3 === 0) {
        return this._respond(`Viewing profile ${profilesSwiped + 1}. Swiping right to like.`, {
          action: 'swipe', x1: 180, y1: 350, x2: 350, y2: 350,
          reason: `Like profile ${profilesSwiped + 1}`
        });
      }
      return this._respond(`Viewing profile ${profilesSwiped + 1}. Tapping dislike.`, {
        action: 'tap', x: 100, y: 650,
        reason: `Dislike profile ${profilesSwiped + 1}`
      });
    }

    // Messages scenarios
    if (screen === 'Messages') {
      if (goalLower.includes('john')) {
        return this._respond('Found John in the messages list. Opening chat.', {
          action: 'tap', x: 180, y: 150, reason: 'Open chat with John'
        });
      }
      return this._respond('Opening a conversation.', {
        action: 'tap', x: 180, y: 150, reason: 'Open first conversation'
      });
    }
    if (screen === 'Messages:chat') {
      if (!lastAction || lastAction.action !== 'type_text') {
        // Extract message from goal
        let msg = "Hello!";
        const sayingMatch = goal.match(/saying\s+[""']?(.+?)[""']?\s*$/i);
        if (sayingMatch) msg = sayingMatch[1];
        else if (goalLower.includes("i'll be there")) msg = "I'll be there in 10 minutes";
        return this._respond('Chat is open. Typing the message now.', {
          action: 'type_text', text: msg, reason: 'Type the message'
        });
      }
      if (lastAction && lastAction.action === 'type_text') {
        return this._respond('Message typed. Sending it now.', {
          action: 'tap', x: 340, y: 750, reason: 'Tap Send button'
        });
      }
      return this._respond('Message sent successfully!', {
        action: 'done', message: 'Message sent successfully'
      });
    }

    // Fallback after several steps
    if (stepNum > 5) {
      return this._respond('Completing the task.', {
        action: 'done', message: 'Task completed'
      });
    }

    return this._respond('Analyzing the screen to determine next step.', {
      action: 'wait', seconds: 1, reason: 'Analyzing screen state'
    });
  }

  _respond(reasoning, action) {
    return { reasoning, action };
  }
}

// Real AI provider - calls OpenAI/Anthropic API
class RealAIProvider {
  constructor() {
    this.name = config.aiProvider;
    this.apiKey = config.aiApiKey;
    this.model = config.aiModel;

    if (!this.apiKey) {
      throw new Error(`AI_API_KEY not set for provider: ${this.name}`);
    }
  }

  async getNextAction({ goal, phoneState, actionHistory, step, maxSteps }) {
    const prompt = buildAgentPrompt({ goal, phoneState, actionHistory, step, maxSteps });

    let responseText;
    if (this.name === 'anthropic') {
      responseText = await this._callAnthropic(prompt);
    } else {
      responseText = await this._callOpenAI(prompt);
    }

    return this._parseResponse(responseText);
  }

  async _callOpenAI(prompt) {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2,
        max_tokens: 500,
      }),
    });
    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
  }

  async _callAnthropic(prompt) {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.model || 'claude-sonnet-4-20250514',
        max_tokens: 500,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    const data = await response.json();
    return data.content?.[0]?.text || '';
  }

  _parseResponse(text) {
    const lines = text.trim().split('\n').filter(l => l.trim());
    let reasoning = '';
    let actionJson = null;

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('{')) {
        try {
          actionJson = JSON.parse(trimmed);
        } catch (e) {
          // Try to extract JSON from the line
          const match = trimmed.match(/\{.*\}/);
          if (match) {
            try { actionJson = JSON.parse(match[0]); } catch {}
          }
        }
      } else if (!actionJson) {
        reasoning += (reasoning ? ' ' : '') + trimmed;
      }
    }

    if (!actionJson) {
      // Last resort: try to find JSON anywhere in the response
      const jsonMatch = text.match(/\{[^{}]*"action"\s*:\s*"[^"]+?"[^{}]*\}/);
      if (jsonMatch) {
        try { actionJson = JSON.parse(jsonMatch[0]); } catch {}
      }
    }

    if (!actionJson) {
      throw new Error('Could not parse action JSON from AI response');
    }

    return { reasoning, action: actionJson };
  }
}

function createAIProvider() {
  if (config.aiProvider !== 'mock' && config.aiApiKey) {
    console.log(`[AIProvider] Using REAL provider: ${config.aiProvider}`);
    return new RealAIProvider();
  }
  console.log('[AIProvider] Using MOCK AI provider');
  return new MockAIProvider();
}

module.exports = { createAIProvider, MockAIProvider, RealAIProvider };
