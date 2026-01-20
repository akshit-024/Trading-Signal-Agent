import React, { useEffect } from 'react';
import { X, Bell } from 'lucide-react';

export interface ToastProps {
  ticker: string;
  oldSignal: string;
  newSignal: string;
  onDismiss: () => void;
}

const Toast: React.FC<ToastProps> = ({ ticker, oldSignal, newSignal, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 5000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  // Color based on new signal
  const getSignalColor = (signal: string) => {
    switch (signal.toUpperCase()) {
      case 'BUY':
        return 'text-green-400';
      case 'SELL':
        return 'text-red-400';
      case 'HOLD':
        return 'text-yellow-400';
      default:
        return 'text-cyan-400';
    }
  };

  const getSignalBg = (signal: string) => {
    switch (signal.toUpperCase()) {
      case 'BUY':
        return 'border-green-500/40 bg-green-500/10';
      case 'SELL':
        return 'border-red-500/40 bg-red-500/10';
      case 'HOLD':
        return 'border-yellow-500/40 bg-yellow-500/10';
      default:
        return 'border-cyan-500/40 bg-cyan-500/10';
    }
  };

  return (
    <div
      className={`
        relative max-w-sm
        border rounded-lg
        px-6 py-5 shadow-2xl backdrop-blur-xl
        animate-in slide-in-from-top-2 fade-in duration-300
        ${getSignalBg(newSignal)}
        overflow-hidden group
      `}
      style={{
        background: 'rgba(11, 15, 21, 0.9)',
        boxShadow: `0 0 30px ${
          newSignal.toUpperCase() === 'BUY' ? 'rgba(16, 185, 129, 0.2)' :
          newSignal.toUpperCase() === 'SELL' ? 'rgba(239, 68, 68, 0.2)' :
          'rgba(6, 182, 212, 0.2)'
        }, inset 0 0 10px ${
          newSignal.toUpperCase() === 'BUY' ? 'rgba(16, 185, 129, 0.05)' :
          newSignal.toUpperCase() === 'SELL' ? 'rgba(239, 68, 68, 0.05)' :
          'rgba(6, 182, 212, 0.05)'
        }`
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Bell size={14} className="text-cyan-400" />
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Signal Alert</p>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed font-medium">
            <span className="font-black text-cyan-400">{ticker}</span>
            {' changed from '}
            <span className="font-black text-slate-300">{oldSignal.toUpperCase()}</span>
            {' → '}
            <span className={`font-black ${getSignalColor(newSignal)}`}>
              {newSignal.toUpperCase()}
            </span>
          </p>
        </div>
        <button
          onClick={onDismiss}
          className="text-slate-500 hover:text-slate-300 transition-all duration-75 flex-shrink-0 p-1 hover:bg-slate-700/30 rounded-lg"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default Toast;
