import React, { useState } from 'react';
import { X, RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';
import { useWatchlist } from '../context/WatchlistContext';
import AlertBadge from './AlertBadge';

const Watchlist: React.FC = () => {
  const { watchlist, removeFromWatchlist, refreshWatchlist, isRefreshing } = useWatchlist();
  const [expandedTicker, setExpandedTicker] = useState<string | null>(null);

  const getSignalColor = (signal: string | null | undefined): string => {
    if (!signal) return 'text-slate-400';
    switch (signal.toLowerCase()) {
      case 'buy':
        return 'text-green-400';
      case 'sell':
        return 'text-red-400';
      case 'hold':
        return 'text-yellow-400';
      default:
        return 'text-slate-400';
    }
  };

  const getSignalBgColor = (signal: string | null | undefined): string => {
    if (!signal) return 'bg-slate-500/10 border-slate-600/30';
    switch (signal.toLowerCase()) {
      case 'buy':
        return 'bg-green-500/10 border-green-500/40';
      case 'sell':
        return 'bg-red-500/10 border-red-500/40';
      case 'hold':
        return 'bg-yellow-500/10 border-yellow-500/40';
      default:
        return 'bg-slate-500/10 border-slate-600/30';
    }
  };

  if (watchlist.length === 0) {
    return (
      <div className="relative rounded-lg border border-slate-700/50 overflow-hidden group">
        {/* Matte steel background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/60 via-slate-950/50 to-slate-900/60" />
        
        <div className="relative z-10 p-7">
          <h3 className="text-sm font-black text-slate-300 mb-3 uppercase tracking-widest">Watchlist</h3>
          <p className="text-xs text-slate-500 font-light leading-relaxed">
            Add tickers to monitor signals in real-time. Generate signals from the main dashboard and add them to build your trading watch list.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative rounded-lg border border-slate-700/50 overflow-hidden group">
      {/* Matte steel background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900/60 via-slate-950/50 to-slate-900/60" />
      
      <div className="relative z-10 p-7">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-black text-slate-300 uppercase tracking-widest">Watchlist</h3>
          <button
            onClick={refreshWatchlist}
            disabled={isRefreshing}
            className="p-2.5 rounded-lg hover:bg-slate-700/40 transition-all duration-75 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-700/40 hover:border-slate-700/60"
            title="Refresh all signals"
          >
            <RefreshCw size={16} className={`text-slate-400 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="space-y-2.5">
          {watchlist.map((item) => (
            <div
              key={`${item.ticker}-${item.timeframe}`}
              className="relative rounded-lg border border-slate-700/40 overflow-hidden hover:border-cyan-400/40 transition-all duration-75 group/item"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-slate-800/40 to-slate-900/30 group-hover/item:from-slate-800/60 group-hover/item:to-slate-900/50 transition-all duration-75" />
              
              {/* Alert Badge */}
              <AlertBadge show={item.hasNewAlert || false} />
              
              {/* Header - Always visible */}
              <div
                onClick={() =>
                  setExpandedTicker(
                    expandedTicker === `${item.ticker}-${item.timeframe}` ? null : `${item.ticker}-${item.timeframe}`
                  )
                }
                className="px-5 py-3 cursor-pointer hover:bg-slate-800/20 transition-all duration-75 flex items-center justify-between relative z-10"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-2 h-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 animate-pulse" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="font-black text-slate-100 text-xs font-mono">{item.ticker}</span>
                      <span className="text-xs text-slate-500 bg-slate-800/50 px-2.5 py-1 rounded-md border border-slate-700/40 font-bold uppercase tracking-widest">
                        {item.timeframe}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 ml-3">
                  {item.isLoading ? (
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-slate-700/50 to-slate-800/50 animate-pulse flex items-center justify-center border border-slate-600/30">
                      <div className="w-3 h-3 rounded-full bg-slate-600 animate-pulse" />
                    </div>
                  ) : item.signal ? (
                    <div
                      className={`px-3 py-1.5 rounded-lg ${getSignalBgColor(
                        item.signal.signal
                      )} flex items-center gap-1.5 border font-bold text-xs font-mono uppercase tracking-widest`}
                    >
                      <span className={`${getSignalColor(item.signal.signal)}`}>
                        {item.signal.signal?.toUpperCase() || 'N/A'}
                      </span>
                      {item.signal.signal?.toLowerCase() === 'buy' && <TrendingUp size={12} className="text-green-400" />}
                      {item.signal.signal?.toLowerCase() === 'sell' && <TrendingDown size={12} className="text-red-400" />}
                    </div>
                  ) : (
                    <div className="px-3 py-1.5 rounded-lg bg-slate-700/20 border border-slate-700/40">
                      <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">ERROR</span>
                    </div>
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromWatchlist(item.ticker, item.timeframe);
                    }}
                    className="p-2.5 rounded-lg hover:bg-red-500/20 transition-all duration-75 text-slate-500 hover:text-red-400 border border-transparent hover:border-red-500/40"
                    title="Remove from watchlist"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedTicker === `${item.ticker}-${item.timeframe}` && item.signal && (
                <div className="px-5 py-4 border-t border-slate-700/30 bg-slate-800/10 space-y-4 relative z-10">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-900/40 rounded-lg p-3 border border-slate-700/30">
                      <span className="text-slate-500 font-black uppercase tracking-widest text-xs">Current Price</span>
                      <p className="text-cyan-300 font-black mt-2 text-base font-mono">
                        ${item.signal.priceData.current?.toFixed(2) || 'N/A'}
                      </p>
                    </div>
                    <div className="bg-slate-900/40 rounded-lg p-3 border border-slate-700/30">
                      <span className="text-slate-500 font-black uppercase tracking-widest text-xs">Change (24h)</span>
                      <p
                        className={`font-black mt-2 text-base font-mono ${
                          item.signal.priceData.changePercent &&
                          item.signal.priceData.changePercent >= 0
                            ? 'text-green-400'
                            : 'text-red-400'
                        }`}
                      >
                        {item.signal.priceData.changePercent?.toFixed(2)}%
                      </p>
                    </div>
                    <div className="bg-slate-900/40 rounded-lg p-3 border border-slate-700/30">
                      <span className="text-slate-500 font-black uppercase tracking-widest text-xs">RSI</span>
                      <p className="text-cyan-300 font-black mt-2 text-base font-mono">
                        {item.signal.technicalIndicators.rsi?.toFixed(2) || 'N/A'}
                      </p>
                    </div>
                    <div className="bg-slate-900/40 rounded-lg p-3 border border-slate-700/30">
                      <span className="text-slate-500 font-black uppercase tracking-widest text-xs">Confidence</span>
                      <p className="text-cyan-300 font-black mt-2 text-base font-mono">
                        {item.signal.confidence ? `${(item.signal.confidence * 100).toFixed(0)}%` : 'N/A'}
                      </p>
                    </div>
                  </div>

                  {/* Backtesting Metrics */}
                  {item.signal.backtestMetrics && (
                    <div className="mt-3 pt-3 border-t border-slate-700/50">
                      <p className="text-xs text-slate-500 font-black mb-3 uppercase tracking-widest">Backtest Metrics</p>
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/30">
                          <span className="text-slate-600 font-bold uppercase tracking-widest">Sharpe</span>
                          <p className="text-slate-200 font-black mt-1 font-mono">
                            {item.signal.backtestMetrics.sharpeRatio?.toFixed(2) || 'N/A'}
                          </p>
                        </div>
                        <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/30">
                          <span className="text-slate-600 font-bold uppercase tracking-widest">Win Rate</span>
                          <p className="text-slate-200 font-black mt-1 font-mono">
                            {item.signal.backtestMetrics.winRate
                              ? `${(item.signal.backtestMetrics.winRate * 100).toFixed(1)}%`
                              : 'N/A'}
                          </p>
                        </div>
                        <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/30">
                          <span className="text-slate-600 font-bold uppercase tracking-widest">Drawdown</span>
                          <p className="text-slate-200 font-black mt-1 font-mono">
                            {item.signal.backtestMetrics.maxDrawdown
                              ? `${(item.signal.backtestMetrics.maxDrawdown * 100).toFixed(1)}%`
                              : 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Error state */}
              {item.error && (
                <div className="px-5 py-3 border-t border-slate-700/50 bg-red-500/10">
                  <p className="text-xs text-red-400 font-bold">{item.error}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Watchlist;
