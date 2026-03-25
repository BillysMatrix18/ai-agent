import React from 'react';
import useWebSocket from './hooks/useWebSocket';
import PhonePreview from './components/PhonePreview';
import ControlPanel from './components/ControlPanel';
import ConfirmationModal from './components/ConfirmationModal';

const API_BASE = '/api';

export default function App() {
  const { state, connected, sendMessage } = useWebSocket();

  const handleConfirm = async (approved) => {
    sendMessage({ type: 'confirm', approved });
    try {
      await fetch(`${API_BASE}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approved }),
      });
    } catch (e) {
      console.error('Confirm error:', e);
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-dark-800/80 border-b border-dark-600/50 backdrop-blur shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50" />
          <span className="text-sm font-semibold text-white tracking-tight">iPhone AI Agent</span>
          <span className="text-[10px] text-gray-600 font-mono">v1.0</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-[10px] text-gray-500">{connected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Phone preview */}
        <div className="w-[340px] shrink-0 bg-dark-900 border-r border-dark-600/30 p-4 flex flex-col items-center justify-center overflow-y-auto">
          <PhonePreview
            phoneState={state?.phoneState}
            lastAction={state?.lastAction}
          />
        </div>

        {/* Right: Control panel */}
        <div className="flex-1 bg-dark-800/30 p-4 overflow-hidden">
          <ControlPanel state={state} />
        </div>
      </div>

      {/* Confirmation modal */}
      {state?.status === 'awaiting_confirmation' && state?.pendingConfirmation && (
        <ConfirmationModal
          action={state.pendingConfirmation}
          onConfirm={() => handleConfirm(true)}
          onDeny={() => handleConfirm(false)}
        />
      )}
    </div>
  );
}
