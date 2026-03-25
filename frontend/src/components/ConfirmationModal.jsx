import React from 'react';

export default function ConfirmationModal({ action, onConfirm, onDeny }) {
  if (!action) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 fade-in">
      <div className="bg-dark-700 border border-dark-500 rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">&#9888;</span>
          <h3 className="text-lg font-semibold text-yellow-400">Action Requires Confirmation</h3>
        </div>

        <p className="text-gray-300 text-sm mb-4">
          The AI agent wants to perform a potentially sensitive action:
        </p>

        <div className="bg-dark-800 rounded-lg p-4 mb-4 font-mono text-sm">
          <div className="text-blue-400 mb-1">Action: <span className="text-white">{action.action}</span></div>
          {action.text && <div className="text-purple-400">Text: <span className="text-white">"{action.text}"</span></div>}
          {action.name && <div className="text-purple-400">App: <span className="text-white">{action.name}</span></div>}
          {action.key && <div className="text-purple-400">Key: <span className="text-white">{action.key}</span></div>}
          {action.reason && <div className="text-gray-400 mt-2 text-xs">Reason: {action.reason}</div>}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium text-sm transition"
          >
            Approve
          </button>
          <button
            onClick={onDeny}
            className="flex-1 py-2.5 bg-red-600/30 hover:bg-red-600/50 text-red-300 rounded-lg font-medium text-sm transition border border-red-600/30"
          >
            Deny
          </button>
        </div>
      </div>
    </div>
  );
}
