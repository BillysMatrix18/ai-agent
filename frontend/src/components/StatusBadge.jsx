import React from 'react';

const STATUS_CONFIG = {
  idle: { label: 'Idle', color: 'bg-gray-500', textColor: 'text-gray-300', dot: 'bg-gray-400' },
  running: { label: 'Running', color: 'bg-blue-500/20', textColor: 'text-blue-400', dot: 'bg-blue-400 animate-pulse' },
  success: { label: 'Success', color: 'bg-green-500/20', textColor: 'text-green-400', dot: 'bg-green-400' },
  error: { label: 'Error', color: 'bg-red-500/20', textColor: 'text-red-400', dot: 'bg-red-400' },
  stopped: { label: 'Stopped', color: 'bg-yellow-500/20', textColor: 'text-yellow-400', dot: 'bg-yellow-400' },
  awaiting_confirmation: { label: 'Confirm?', color: 'bg-purple-500/20', textColor: 'text-purple-400', dot: 'bg-purple-400 animate-pulse' },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.idle;
  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${cfg.color} ${cfg.textColor}`}>
      <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
