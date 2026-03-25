// Shared action schemas and types for iPhone AI Agent
// Uses Zod for validation on backend, plain reference for frontend

const ACTION_TYPES = {
  TAP: 'tap',
  SWIPE: 'swipe',
  TYPE_TEXT: 'type_text',
  KEY_PRESS: 'key_press',
  OPEN_APP: 'open_app',
  WAIT: 'wait',
  DONE: 'done',
  FAIL: 'fail',
};

// Risky actions that require user confirmation
const RISKY_ACTIONS = ['type_text', 'key_press', 'open_app'];
const RISKY_KEYWORDS = [
  'send', 'delete', 'remove', 'purchase', 'buy', 'pay', 'submit',
  'confirm', 'agree', 'accept', 'order', 'cancel subscription',
];

const STATUS = {
  IDLE: 'idle',
  RUNNING: 'running',
  SUCCESS: 'success',
  ERROR: 'error',
  STOPPED: 'stopped',
  AWAITING_CONFIRMATION: 'awaiting_confirmation',
};

const MODE = {
  MOCK: 'mock',
  REAL: 'real',
};

const MAX_STEPS_DEFAULT = 50;

// Action shape definitions for reference
const ACTION_SHAPES = {
  tap: { action: 'tap', x: 'number', y: 'number', reason: 'string' },
  swipe: { action: 'swipe', x1: 'number', y1: 'number', x2: 'number', y2: 'number', reason: 'string' },
  type_text: { action: 'type_text', text: 'string', reason: 'string' },
  key_press: { action: 'key_press', key: 'string', reason: 'string' },
  open_app: { action: 'open_app', name: 'string', reason: 'string' },
  wait: { action: 'wait', seconds: 'number', reason: 'string' },
  done: { action: 'done', message: 'string' },
  fail: { action: 'fail', reason: 'string' },
};

// Check if an action+reason combo is risky
function isRiskyAction(action) {
  if (!action) return false;
  const reasonLower = (action.reason || action.message || action.text || '').toLowerCase();
  const hasRiskyKeyword = RISKY_KEYWORDS.some(kw => reasonLower.includes(kw));
  return hasRiskyKeyword;
}

if (typeof module !== 'undefined') {
  module.exports = {
    ACTION_TYPES,
    RISKY_ACTIONS,
    RISKY_KEYWORDS,
    STATUS,
    MODE,
    MAX_STEPS_DEFAULT,
    ACTION_SHAPES,
    isRiskyAction,
  };
}
