import React, { useState } from 'react';
import StatusBadge from './StatusBadge';
import ActionHistory from './ActionHistory';

const API_BASE = '/api';

const SAMPLE_GOALS = [
  'Open Notes and write me a short poem',
  'Open Tinder and browse 10 profiles',
  'Send a message to John saying I\'ll be there in 10 minutes',
];

export default function ControlPanel({ state }) {
  const [goal, setGoal] = useState('');

  const isRunning = state?.status === 'running' || state?.status === 'awaiting_confirmation';
  const isIdle = !state || state.status === 'idle' || state.status === 'success' || state.status === 'error' || state.status === 'stopped';

  const handleRun = async () => {
    if (!goal.trim() || !isIdle) return;
    try {
      await fetch(`${API_BASE}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal: goal.trim() }),
      });
    } catch (e) {
      console.error('Failed to start:', e);
    }
  };

  const handleStop = async () => {
    try {
      await fetch(`${API_BASE}/stop`, { method: 'POST' });
    } catch (e) {
      console.error('Failed to stop:', e);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleRun();
    }
  };

  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight">iPhone AI Agent</h1>
          <p className="text-xs text-gray-500 mt-0.5">Autonomous phone control system</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
            state?.mode === 'real'
              ? 'text-green-400 border-green-600/30 bg-green-500/10'
              : 'text-cyan-400 border-cyan-600/30 bg-cyan-500/10'
          }`}>
            {state?.mode?.toUpperCase() || 'MOCK'}
          </span>
          {state?.dryRun && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded text-yellow-400 border border-yellow-600/30 bg-yellow-500/10">
              DRY RUN
            </span>
          )}
        </div>
      </div>

      {/* Goal input */}
      <div className="space-y-2">
        <label className="text-xs text-gray-400 font-medium">Goal</label>
        <textarea
          value={goal}
          onChange={e => setGoal(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='e.g. "Open Notes and write a poem"'
          rows={2}
          className="w-full bg-dark-800 border border-dark-500 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 resize-none transition"
          disabled={isRunning}
        />

        {/* Sample goals */}
        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_GOALS.map((sg, i) => (
            <button
              key={i}
              onClick={() => setGoal(sg)}
              disabled={isRunning}
              className="text-[10px] px-2 py-1 rounded-md bg-dark-600 text-gray-400 hover:text-white hover:bg-dark-500 transition disabled:opacity-50 truncate max-w-[200px]"
            >
              {sg}
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        <button
          onClick={handleRun}
          disabled={!isIdle || !goal.trim()}
          className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg font-medium text-sm transition shadow-lg shadow-blue-900/20"
        >
          Run Agent
        </button>
        <button
          onClick={handleStop}
          disabled={!isRunning}
          className="px-5 py-2.5 bg-red-600/20 hover:bg-red-600/40 disabled:bg-gray-800 disabled:text-gray-600 text-red-300 rounded-lg font-medium text-sm transition border border-red-600/20"
        >
          Stop
        </button>
      </div>

      {/* Status row */}
      <div className="flex items-center justify-between bg-dark-800 rounded-lg px-3 py-2.5">
        <StatusBadge status={state?.status || 'idle'} />
        <span className="text-xs text-gray-500 font-mono">
          Step {state?.currentStep || 0} / {state?.maxSteps || 50}
        </span>
      </div>

      {/* Current goal */}
      {state?.goal && (
        <Card title="Current Goal">
          <p className="text-sm text-white">{state.goal}</p>
        </Card>
      )}

      {/* AI Reasoning */}
      {state?.reasoning && (
        <Card title="AI Thinking">
          <p className="text-sm text-cyan-300 italic">{state.reasoning}</p>
        </Card>
      )}

      {/* Last action */}
      {state?.lastAction && (
        <Card title="Last Action">
          <pre className="text-xs font-mono text-green-300 whitespace-pre-wrap">
            {JSON.stringify(state.lastAction, null, 2)}
          </pre>
        </Card>
      )}

      {/* Phone state summary */}
      {state?.phoneState && (
        <Card title="Phone State">
          <div className="text-xs space-y-1">
            <div className="text-gray-400">
              App: <span className="text-white">{state.phoneState.currentApp}</span>
            </div>
            <div className="text-gray-400">
              Elements: <span className="text-white">{state.phoneState.elements?.length || 0}</span>
            </div>
          </div>
        </Card>
      )}

      {/* Action history */}
      <Card title={`Action History (${state?.actionHistory?.length || 0})`}>
        <ActionHistory history={state?.actionHistory} />
      </Card>

      {/* Error */}
      {state?.error && (
        <div className="bg-red-900/20 border border-red-700/30 rounded-lg px-3 py-2.5">
          <span className="text-xs text-red-400 font-medium">Error: </span>
          <span className="text-xs text-red-300">{state.error}</span>
        </div>
      )}
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div className="bg-dark-800 rounded-lg border border-dark-600/50 overflow-hidden">
      <div className="px-3 py-1.5 border-b border-dark-600/50">
        <h3 className="text-[11px] text-gray-500 font-medium uppercase tracking-wider">{title}</h3>
      </div>
      <div className="px-3 py-2.5">{children}</div>
    </div>
  );
}
