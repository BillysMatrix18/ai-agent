const { STATUS, MODE, MAX_STEPS_DEFAULT } = require('../shared/schemas');

class SessionManager {
  constructor() {
    this.session = this._defaultSession();
    this.listeners = [];
  }

  _defaultSession() {
    return {
      goal: '',
      status: STATUS.IDLE,
      currentStep: 0,
      maxSteps: MAX_STEPS_DEFAULT,
      phoneState: null,
      reasoning: '',
      lastAction: null,
      actionHistory: [],
      pendingConfirmation: null,
      mode: MODE.MOCK,
      dryRun: false,
      error: null,
    };
  }

  getState() {
    return { ...this.session };
  }

  update(partial) {
    Object.assign(this.session, partial);
    this._notify();
  }

  startSession(goal, mode, dryRun, maxSteps) {
    this.session = this._defaultSession();
    this.session.goal = goal;
    this.session.mode = mode;
    this.session.dryRun = dryRun;
    this.session.maxSteps = maxSteps || MAX_STEPS_DEFAULT;
    this.session.status = STATUS.RUNNING;
    this._notify();
  }

  addAction(action, reasoning) {
    this.session.currentStep++;
    this.session.lastAction = action;
    this.session.reasoning = reasoning || '';
    this.session.actionHistory.push({
      step: this.session.currentStep,
      action,
      reasoning: reasoning || '',
      timestamp: Date.now(),
    });
    this._notify();
  }

  setPhoneState(state) {
    this.session.phoneState = state;
    this._notify();
  }

  setPendingConfirmation(action) {
    this.session.pendingConfirmation = action;
    this.session.status = STATUS.AWAITING_CONFIRMATION;
    this._notify();
  }

  clearPendingConfirmation() {
    this.session.pendingConfirmation = null;
    this.session.status = STATUS.RUNNING;
    this._notify();
  }

  finish(message) {
    this.session.status = STATUS.SUCCESS;
    this.session.reasoning = message || 'Task completed.';
    this._notify();
  }

  fail(reason) {
    this.session.status = STATUS.ERROR;
    this.session.error = reason;
    this.session.reasoning = reason;
    this._notify();
  }

  stop() {
    this.session.status = STATUS.STOPPED;
    this.session.reasoning = 'Stopped by user.';
    this._notify();
  }

  isRunning() {
    return this.session.status === STATUS.RUNNING;
  }

  isAtMaxSteps() {
    return this.session.currentStep >= this.session.maxSteps;
  }

  onUpdate(fn) {
    this.listeners.push(fn);
  }

  _notify() {
    const state = this.getState();
    for (const fn of this.listeners) {
      try { fn(state); } catch (e) { console.error('Listener error:', e); }
    }
  }
}

module.exports = SessionManager;
