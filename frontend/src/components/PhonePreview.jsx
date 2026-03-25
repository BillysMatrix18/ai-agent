import React from 'react';

export default function PhonePreview({ phoneState, lastAction }) {
  if (!phoneState) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-500 text-sm">No phone state yet</div>
      </div>
    );
  }

  const { currentApp, screenDescription, elements, screenId } = phoneState;

  // Determine background style based on app
  const getBgStyle = () => {
    if (screenId === 'home') return 'from-gray-900 to-indigo-950';
    if (screenId?.includes('Notes')) return 'from-yellow-950 to-gray-900';
    if (screenId?.includes('Messages')) return 'from-green-950 to-gray-900';
    if (screenId?.includes('Tinder')) return 'from-red-950 to-gray-900';
    return 'from-gray-900 to-gray-950';
  };

  return (
    <div className="flex flex-col items-center gap-4 h-full">
      {/* iPhone frame */}
      <div className="relative w-[280px] h-[570px] bg-black rounded-[40px] p-2 shadow-2xl border border-gray-700/50">
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[28px] bg-black rounded-b-2xl z-10" />

        {/* Screen */}
        <div className={`w-full h-full rounded-[32px] overflow-hidden bg-gradient-to-b ${getBgStyle()} relative`}>
          {/* Status bar */}
          <div className="flex justify-between items-center px-6 pt-3 pb-1 text-[10px] text-white/70">
            <span>9:41</span>
            <span className="flex items-center gap-1">
              <span>●●●●○</span>
              <span>100%</span>
            </span>
          </div>

          {/* App header */}
          <div className="px-4 py-2">
            <div className="text-white text-sm font-semibold">{currentApp || 'iPhone'}</div>
          </div>

          {/* Elements */}
          <div className="px-3 py-1 space-y-1.5 overflow-y-auto max-h-[420px]">
            {elements?.map((el, i) => (
              <PhoneElement key={i} element={el} screenId={screenId} lastAction={lastAction} />
            ))}
          </div>

          {/* Home indicator */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[100px] h-[4px] bg-white/30 rounded-full" />
        </div>
      </div>

      {/* Screen description */}
      <div className="text-xs text-gray-500 text-center max-w-[280px] leading-relaxed">
        {screenDescription}
      </div>
    </div>
  );
}

function PhoneElement({ element, screenId, lastAction }) {
  const { type, label, position } = element;
  const isLastTarget = lastAction &&
    lastAction.action === 'tap' &&
    Math.abs((lastAction.x || 0) - position.x) < 40 &&
    Math.abs((lastAction.y || 0) - position.y) < 40;

  if (type === 'icon') {
    const iconColors = {
      Notes: 'bg-yellow-500',
      Messages: 'bg-green-500',
      Tinder: 'bg-gradient-to-br from-pink-500 to-orange-400',
      Safari: 'bg-blue-500',
      Settings: 'bg-gray-500',
      Photos: 'bg-gradient-to-br from-orange-400 to-pink-500',
      Calendar: 'bg-red-500',
      Camera: 'bg-gray-600',
      Phone: 'bg-green-600',
    };
    return (
      <div className={`inline-flex flex-col items-center w-[70px] mx-1 ${isLastTarget ? 'ring-2 ring-blue-400 rounded-xl' : ''}`}>
        <div className={`w-12 h-12 rounded-xl ${iconColors[label] || 'bg-gray-600'} flex items-center justify-center text-white text-lg shadow-md`}>
          {label[0]}
        </div>
        <span className="text-[10px] text-white/80 mt-1 truncate w-full text-center">{label}</span>
      </div>
    );
  }

  if (type === 'button') {
    return (
      <div className={`px-3 py-2 rounded-lg bg-white/10 text-white/90 text-xs font-medium cursor-pointer hover:bg-white/20 transition ${isLastTarget ? 'ring-2 ring-blue-400' : ''}`}>
        {label}
      </div>
    );
  }

  if (type === 'text_field') {
    return (
      <div className={`px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white/60 text-xs ${isLastTarget ? 'ring-2 ring-blue-400' : ''}`}>
        {label}
      </div>
    );
  }

  if (type === 'list_item') {
    return (
      <div className={`px-3 py-2.5 rounded-lg bg-white/5 text-white/80 text-xs border-b border-white/5 ${isLastTarget ? 'ring-2 ring-blue-400' : ''}`}>
        {label}
      </div>
    );
  }

  if (type === 'card') {
    return (
      <div className={`px-4 py-6 rounded-2xl bg-gradient-to-b from-white/10 to-white/5 text-white text-sm text-center border border-white/10 ${isLastTarget ? 'ring-2 ring-blue-400' : ''}`}>
        {label}
      </div>
    );
  }

  if (type === 'message') {
    const isFromMe = position.x < 150;
    return (
      <div className={`flex ${isFromMe ? 'justify-start' : 'justify-end'}`}>
        <div className={`px-3 py-1.5 rounded-2xl text-xs max-w-[180px] ${isFromMe ? 'bg-gray-600 text-white' : 'bg-blue-500 text-white'}`}>
          {label}
        </div>
      </div>
    );
  }

  if (type === 'keyboard') {
    return (
      <div className="mt-2 px-1 py-2 rounded-lg bg-gray-700/50 text-center text-[9px] text-gray-400">
        ⌨ Keyboard
      </div>
    );
  }

  return (
    <div className="px-2 py-1 text-xs text-white/50">{label}</div>
  );
}
