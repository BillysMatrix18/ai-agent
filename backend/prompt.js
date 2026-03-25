// Internal agent prompt template

function buildAgentPrompt({ goal, phoneState, actionHistory, step, maxSteps }) {
  const historyText = actionHistory.length > 0
    ? actionHistory.slice(-5).map(h =>
        `  Step ${h.step}: ${JSON.stringify(h.action)}`
      ).join('\n')
    : '  (no actions yet)';

  const elementsText = phoneState.elements
    ? phoneState.elements.map(e =>
        `  - [${e.type}] "${e.label}" at (${e.position.x}, ${e.position.y})`
      ).join('\n')
    : '  (no elements detected)';

  return `You are an AI agent controlling an iPhone through a structured action interface.
You can see the current phone screen state and must decide the next single action to take.

== CURRENT GOAL ==
${goal}

== CURRENT SCREEN ==
App: ${phoneState.currentApp || 'Unknown'}
Description: ${phoneState.screenDescription || 'No description'}
Screen size: ${phoneState.screenSize?.width || 375} x ${phoneState.screenSize?.height || 812}

== VISIBLE ELEMENTS ==
${elementsText}

== RECENT ACTION HISTORY ==
${historyText}

== PROGRESS ==
Step ${step} of ${maxSteps}

== AVAILABLE ACTIONS ==
You MUST return exactly one action as valid JSON. No markdown, no commentary outside JSON.

Actions:
- {"action":"tap","x":<number>,"y":<number>,"reason":"<why>"}
- {"action":"swipe","x1":<n>,"y1":<n>,"x2":<n>,"y2":<n>,"reason":"<why>"}
- {"action":"type_text","text":"<text>","reason":"<why>"}
- {"action":"key_press","key":"<key>","reason":"<why>"}
- {"action":"open_app","name":"<app name>","reason":"<why>"}
- {"action":"wait","seconds":<number>,"reason":"<why>"}
- {"action":"done","message":"<completion message>"}
- {"action":"fail","reason":"<failure reason>"}

== RULES ==
1. Return ONLY valid JSON. No markdown fences, no explanation text.
2. Pick exactly ONE action per response.
3. Use element positions from the visible elements list for tap coordinates.
4. Prefer safe, reversible steps.
5. If the goal is complete, use "done".
6. If the goal cannot be completed, use "fail".
7. Do not repeat the same action more than 3 times in a row.
8. Be efficient - take the most direct path to the goal.

Return your response as two lines:
Line 1: A brief reasoning sentence (what you're thinking)
Line 2: The JSON action

Example:
I need to open the Notes app to start writing.
{"action":"tap","x":60,"y":200,"reason":"Tap the Notes app icon"}`;
}

module.exports = { buildAgentPrompt };
