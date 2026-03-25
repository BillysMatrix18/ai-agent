// Agent loop - orchestrates the AI decision cycle

const { z } = require('zod');
const config = require('./config');
const { isRiskyAction, ACTION_TYPES, STATUS } = require('../shared/schemas');

// Zod schemas for action validation
const TapAction = z.object({
  action: z.literal('tap'),
  x: z.number(),
  y: z.number(),
  reason: z.string().optional(),
});

const SwipeAction = z.object({
  action: z.literal('swipe'),
  x1: z.number(),
  y1: z.number(),
  x2: z.number(),
  y2: z.number(),
  reason: z.string().optional(),
});

const TypeTextAction = z.object({
  action: z.literal('type_text'),
  text: z.string(),
  reason: z.string().optional(),
});

const KeyPressAction = z.object({
  action: z.literal('key_press'),
  key: z.string(),
  reason: z.string().optional(),
});

const OpenAppAction = z.object({
  action: z.literal('open_app'),
  name: z.string(),
  reason: z.string().optional(),
});

const WaitAction = z.object({
  action: z.literal('wait'),
  seconds: z.number().min(0.1).max(30),
  reason: z.string().optional(),
});

const DoneAction = z.object({
  action: z.literal('done'),
  message: z.string(),
});

const FailAction = z.object({
  action: z.literal('fail'),
  reason: z.string(),
});

const ActionSchema = z.discriminatedUnion('action', [
  TapAction, SwipeAction, TypeTextAction, KeyPressAction,
  OpenAppAction, WaitAction, DoneAction, FailAction,
]);

function validateAction(raw) {
  const result = ActionSchema.safeParse(raw);
  if (!result.success) {
    return { valid: false, error: result.error.message, action: null };
  }
  return { valid: true, error: null, action: result.data };
}

class AgentLoop {
  constructor(sessionManager, phoneController, aiProvider) {
    this.session = sessionManager;
    this.phone = phoneController;
    this.ai = aiProvider;
    this._stopRequested = false;
    this._confirmationResolver = null;
    this._running = false;
  }

  async start(goal) {
    if (this._running) return;
    this._running = true;
    this._stopRequested = false;

    const mode = config.mode;
    const dryRun = config.dryRun;
    this.session.startSession(goal, mode, dryRun, config.maxSteps);

    try {
      // Get initial phone state
      const initialState = await this.phone.getState();
      this.session.setPhoneState(initialState);

      // Main agent loop
      while (this.session.isRunning() && !this._stopRequested) {
        if (this.session.isAtMaxSteps()) {
          this.session.fail(`Reached maximum steps (${config.maxSteps})`);
          break;
        }

        const state = this.session.getState();
        const phoneState = await this.phone.getState();
        this.session.setPhoneState(phoneState);

        // Ask AI for next action
        let aiResult;
        let retries = 0;
        const maxRetries = 3;

        while (retries < maxRetries) {
          try {
            aiResult = await this.ai.getNextAction({
              goal: state.goal,
              phoneState,
              actionHistory: state.actionHistory,
              step: state.currentStep + 1,
              maxSteps: state.maxSteps,
            });
            break;
          } catch (err) {
            retries++;
            console.error(`[AgentLoop] AI error (attempt ${retries}):`, err.message);
            if (retries >= maxRetries) {
              this.session.fail(`AI provider error after ${maxRetries} retries: ${err.message}`);
              this._running = false;
              return;
            }
            await this._delay(500);
          }
        }

        if (this._stopRequested) break;

        // Validate the action
        const validation = validateAction(aiResult.action);
        if (!validation.valid) {
          console.error('[AgentLoop] Invalid action:', validation.error);
          this.session.update({ reasoning: `Invalid action from AI: ${validation.error}` });
          await this._delay(500);
          continue;
        }

        const action = validation.action;

        // Check for terminal actions
        if (action.action === 'done') {
          this.session.addAction(action, aiResult.reasoning);
          this.session.finish(action.message);
          break;
        }
        if (action.action === 'fail') {
          this.session.addAction(action, aiResult.reasoning);
          this.session.fail(action.reason);
          break;
        }

        // Check if action is risky and needs confirmation
        if (isRiskyAction(action) && !config.dryRun) {
          this.session.addAction(action, aiResult.reasoning);
          this.session.setPendingConfirmation(action);

          // Wait for user confirmation
          const confirmed = await this._waitForConfirmation();
          this.session.clearPendingConfirmation();

          if (!confirmed) {
            this.session.update({ reasoning: 'Action skipped by user.' });
            continue;
          }
          if (this._stopRequested) break;
        } else {
          this.session.addAction(action, aiResult.reasoning);
        }

        // Execute the action (skip in dry-run mode)
        if (config.dryRun) {
          this.session.update({ reasoning: `[DRY RUN] Would execute: ${JSON.stringify(action)}` });
        } else {
          try {
            const result = await this.phone.executeAction(action);
            if (!result.success) {
              this.session.update({ reasoning: `Action result: ${result.message}` });
            }
          } catch (err) {
            console.error('[AgentLoop] Execution error:', err.message);
            this.session.update({ reasoning: `Execution error: ${err.message}` });
          }
        }

        // Step delay for readability
        await this._delay(config.stepDelayMs);
      }

      if (this._stopRequested) {
        this.session.stop();
      }
    } catch (err) {
      console.error('[AgentLoop] Fatal error:', err);
      this.session.fail(`Fatal error: ${err.message}`);
    } finally {
      this._running = false;
    }
  }

  stop() {
    this._stopRequested = true;
    if (this._confirmationResolver) {
      this._confirmationResolver(false);
    }
  }

  confirmAction(approved) {
    if (this._confirmationResolver) {
      this._confirmationResolver(approved);
      this._confirmationResolver = null;
    }
  }

  isRunning() {
    return this._running;
  }

  _waitForConfirmation() {
    return new Promise(resolve => {
      this._confirmationResolver = resolve;
    });
  }

  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = { AgentLoop, validateAction };
