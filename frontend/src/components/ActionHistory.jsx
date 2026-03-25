import React, { useRef, useEffect } from 'react';

export default function ActionHistory({ history }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history?.length]);

  if (!history || history.length === 0) {
    return (
      <div className="text-gray-600 text-xs text-center py-4">
        No actions yet. Start a task to see the history.
      </div>
    );
  }

  return (
    <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
      {history.map((entry, i) => (
        <div key={i} className="flex gap-2 text-xs fade-in">
          <span className="text-gray-600 font-mono w-6 text-right shrink-0">
            {entry.step}
          </span>
          <div className="flex-1 min-w-0">
            <span className={`font-mono font-medium ${getActionColor(entry.action.action)}`}>
              {entry.action.action}
            </span>
            <span className="text-gray-500 ml-1.5">
              {formatActionDetail(entry.action)}
            </span>
            {entry.reasoning && (
              <div className="text-gray-600 mt-0.5 italic truncate">
                {entry.reasoning}
              </div>
            )}
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}

function getActionColor(action) {
  const colors = {
    tap: 'text-blue-400',
    swipe: 'text-cyan-400',
    type_text: 'text-purple-400',
    key_press: 'text-indigo-400',
    open_app: 'text-green-400',
    wait: 'text-gray-400',
    done: 'text-green-400',
    fail: 'text-red-400',
  };
  return colors[action] || 'text-gray-400';
}

function formatActionDetail(action) {
  switch (action.action) {
    case 'tap': return `(${action.x}, ${action.y}) — ${action.reason || ''}`;
    case 'swipe': return `(${action.x1},${action.y1}) → (${action.x2},${action.y2})`;
    case 'type_text': return `"${action.text?.slice(0, 40)}${action.text?.length > 40 ? '...' : ''}"`;
    case 'key_press': return action.key;
    case 'open_app': return action.name;
    case 'wait': return `${action.seconds}s`;
    case 'done': return action.message;
    case 'fail': return action.reason;
    default: return JSON.stringify(action);
  }
}
