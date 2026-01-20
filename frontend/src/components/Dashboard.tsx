import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { signalService } from '../services/api';
import { Signal } from '../types';
import { TrendingUp, AlertCircle, Loader, LogOut, Plus, Trash2 } from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../context/WatchlistContext';
import { useAlert } from '../context/AlertContext';
import Watchlist from './Watchlist';
import Toast from './Toast';

interface SignalFormInputs {
  ticker: string;
  timeframe: string;
}

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const { addToWatchlist, watchlist } = useWatchlist();
  const { alerts, dismissAlert } = useAlert();
  const { register, handleSubmit, formState: { errors } } = useForm<SignalFormInputs>();
  const [latestSignal, setLatestSignal] = useState<Signal | null>(null);
  const [history, setHistory] = useState<Signal[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  // Used to trigger re-renders every minute to update relative timestamps
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (user) {
      loadHistory();
    }
  }, [user]);

  // Update timestamps every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshTrigger(prev => prev + 1);
    }, 60000); // Refresh every 60 seconds

    return () => clearInterval(interval);
  }, []);

  const loadHistory = async () => {
    try {
      if (!user) return;
      // Load all history (no limit)
      const response = await signalService.getHistory(user.id, 100);
      setHistory(response.data.data);
      if (response.data.data.length > 0) {
        setLatestSignal(response.data.data[0]);
      }
    } catch (err: any) {
      console.error('Failed to load history:', err);
    }
  };

  const onSubmit = async (data: SignalFormInputs) => {
    setError('');
    setIsLoading(true);
    try {
      const response = await signalService.generateSignal(data.ticker, data.timeframe);
      const newSignal = response.data.data;
      setLatestSignal(newSignal);
      setHistory([newSignal, ...history]);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to generate signal');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToWatchlist = async () => {
    if (!latestSignal) return;
    try {
      await addToWatchlist(latestSignal.ticker, latestSignal.timeframe);
    } catch (err) {
      console.error('Failed to add to watchlist:', err);
    }
  };

  const isInWatchlist = latestSignal && watchlist.some(
    (item) => item.ticker === latestSignal.ticker && item.timeframe === latestSignal.timeframe
  ) || false;

  const handleDeleteFromHistory = async (signalId: string) => {
    try {
      await signalService.deleteFromHistory(signalId);
      setHistory(history.filter((signal) => signal._id !== signalId));
    } catch (err) {
      console.error('Failed to delete signal:', err);
    }
  };

  const formatTimeAgo = (timestamp: string | Date): string => {
    const now = new Date();
    const createdAt = new Date(timestamp);
    const diffMs = now.getTime() - createdAt.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSeconds < 60) {
      return 'just now';
    } else if (diffMinutes < 60) {
      return diffMinutes === 1 ? '1 min ago' : `${diffMinutes} mins ago`;
    } else if (diffHours < 24) {
      return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`;
    } else if (diffDays < 30) {
      return diffDays === 1 ? '1 day ago' : `${diffDays} days ago`;
    } else {
      return createdAt.toLocaleDateString();
    }
  };

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'buy':
        return 'text-green-400';
      case 'sell':
        return 'text-red-400';
      default:
        return 'text-yellow-400';
    }
  };

  const getSignalBgColor = (signal: string) => {
    switch (signal) {
      case 'buy':
        return 'bg-green-500/10 border-green-500/50';
      case 'sell':
        return 'bg-red-500/10 border-red-500/50';
      default:
        return 'bg-yellow-500/10 border-yellow-500/50';
    }
  };

  // Real price chart data from API - last 20 data points for visualization
  const chartData = latestSignal && latestSignal.priceData && latestSignal.priceData.history && latestSignal.priceData.history.length > 0
    ? latestSignal.priceData.history.slice(-20).map((price: number, index: number) => ({
        time: `${index + 1}`,
        price: parseFloat(price.toFixed(2))
      }))
    : [
        { time: '1', price: 150 },
        { time: '2', price: 152 },
        { time: '3', price: 151 },
        { time: '4', price: 155 },
        { time: '5', price: 157 },
      ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#020408] via-[#0B0F15] to-[#020408] text-white p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-6xl font-black mb-3 bg-gradient-to-r from-cyan-300 via-blue-300 to-cyan-400 bg-clip-text text-transparent tracking-tight">TRADING TERMINAL</h1>
          <p className="text-slate-500 text-xs tracking-widest uppercase font-semibold">Welcome, <span className="text-cyan-400 font-bold">{user?.firstName || user?.email}</span> • Institutional Grade Analysis</p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2.5 bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 hover:border-red-500/60 px-5 py-2.5 rounded-lg transition-all duration-75 text-red-300/90 hover:text-red-200 font-bold text-xs uppercase tracking-widest"
        >
          <LogOut size={16} />
          LOGOUT
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        {/* Signal Input Card - Tactical Toolbar */}
        <div className="lg:col-span-2 relative rounded-xl border border-slate-700/50 overflow-hidden group">
          {/* Matte steel background */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/60 via-slate-950/50 to-slate-900/60" />
          
          {/* Subtle neon accent on hover */}
          <div className="absolute -inset-[1px] bg-gradient-to-br from-cyan-400/0 via-blue-400/0 to-cyan-400/0 group-hover:from-cyan-400/15 group-hover:via-blue-400/10 group-hover:to-cyan-400/15 rounded-xl blur-lg transition-all duration-300 -z-10" />
          
          <div className="relative z-10 p-7">
            <h2 className="text-lg font-black mb-7 flex items-center gap-3 uppercase tracking-tight text-cyan-300">
              <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-400/20 to-blue-400/20 border border-cyan-400/40">
                <TrendingUp className="text-cyan-300" size={20} />
              </div>
              Signal Generator
            </h2>

            {error && (
              <div className="bg-red-950/40 border border-red-700/50 rounded-lg p-5 mb-6 flex items-start gap-3 backdrop-blur-sm">
                <AlertCircle className="text-red-400 flex-shrink-0 mt-0.5" size={18} />
                <div className="flex-1">
                  <p className="text-red-300 font-semibold text-sm">{error}</p>
                  <p className="text-red-300/70 text-xs mt-2 leading-relaxed">Backend will retry up to 3 times automatically. Please wait or try again.</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-slate-300 mb-2.5 uppercase tracking-widest">Ticker</label>
                  <input
                    {...register('ticker', {
                      required: 'Ticker is required',
                      pattern: {
                        value: /^[A-Z]{1,5}$/,
                        message: 'Enter a valid ticker (e.g., AAPL)',
                      },
                    })}
                    type="text"
                    placeholder="AAPL"
                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-700/40 hover:border-cyan-400/30 focus:border-cyan-400/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-cyan-400/30 uppercase font-mono text-sm font-bold transition-all duration-75 text-cyan-100"
                  />
                  {errors.ticker && <p className="text-red-400 text-xs mt-2 font-bold">{errors.ticker.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-300 mb-2.5 uppercase tracking-widest">Timeframe</label>
                  <select
                    {...register('timeframe')}
                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-700/40 hover:border-cyan-400/30 focus:border-cyan-400/60 rounded-lg focus:outline-none focus:ring-1 focus:ring-cyan-400/30 font-mono text-sm font-bold transition-all duration-75 text-cyan-100"
                  >
                    <option value="1d">1 DAY</option>
                    <option value="4h">4 HOURS</option>
                    <option value="1h">1 HOUR</option>
                    <option value="15m">15 MIN</option>
                    <option value="5m">5 MIN</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full relative group/btn overflow-hidden border border-cyan-400/30 hover:border-cyan-400/60 text-white font-black py-3 rounded-lg transition-all duration-75 flex items-center justify-center gap-2.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:border-slate-700/40 uppercase tracking-widest text-sm"
              >
                {/* Tactical trigger glow effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-400/15 via-blue-400/10 to-cyan-400/15 group-hover/btn:from-cyan-400/25 group-hover/btn:via-blue-400/15 group-hover/btn:to-cyan-400/25 transition-all duration-75" />
                <div className="absolute -inset-px bg-gradient-to-r from-cyan-400/0 to-cyan-400/0 group-hover/btn:from-cyan-400/40 group-hover/btn:to-cyan-400/20 rounded-lg blur transition-all duration-75" />
                
                {isLoading && <Loader className="animate-spin relative" size={16} />}
                <span className="relative">{isLoading ? 'ANALYZING...' : 'GENERATE SIGNAL'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Latest Signal Card */}
        {latestSignal && (
          <div className={`relative rounded-xl border overflow-hidden group ${getSignalBgColor(latestSignal.signal).includes('bg-green') ? 'border-green-500/40 hover:border-green-500/60' : getSignalBgColor(latestSignal.signal).includes('red') ? 'border-red-500/40 hover:border-red-500/60' : 'border-yellow-500/40 hover:border-yellow-500/60'}`}>
            {/* Matte steel background */}
            <div className="absolute inset-0 bg-gradient-to-br from-slate-900/60 via-slate-950/50 to-slate-900/60" />
            
            <div className="relative z-10 p-7 flex flex-col overflow-hidden">
              <h3 className="text-sm font-black mb-6 flex items-center gap-2 uppercase tracking-widest">
                <div className={`w-3 h-3 rounded-full animate-pulse ${
                  latestSignal.signal === 'buy' ? 'bg-green-500' : latestSignal.signal === 'sell' ? 'bg-red-500' : 'bg-yellow-500'
                }`} />
                LATEST SIGNAL
              </h3>
              <div className="space-y-5 flex-1">
                <div className="border-b border-slate-700/40 pb-4">
                  <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Ticker</p>
                  <p className="text-4xl font-black tracking-tight font-mono">{latestSignal.ticker}</p>
                </div>
                <div className="border-b border-slate-700/40 pb-4">
                  <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Signal</p>
                  <p className={`text-4xl font-black uppercase font-mono ${getSignalColor(latestSignal.signal)} neon-glow-${latestSignal.signal === 'buy' ? 'emerald' : latestSignal.signal === 'sell' ? 'red' : 'cyan'}`}>
                    {latestSignal.signal}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2.5">Confidence Level</p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-slate-800/50 rounded-full h-3 overflow-hidden border border-slate-700/40">
                      <div
                        className="bg-gradient-to-r from-cyan-400 to-blue-500 h-full transition-all duration-700 shadow-lg shadow-cyan-500/20"
                        style={{ width: `${latestSignal.confidence}%` }}
                      />
                    </div>
                    <span className="font-black text-cyan-300 text-sm min-w-fit font-mono">{latestSignal.confidence}%</span>
                  </div>
                </div>
              </div>
              <button
                onClick={handleAddToWatchlist}
                disabled={isInWatchlist}
                className="mt-8 w-full relative group/btn overflow-hidden border text-white font-black py-3 rounded-lg transition-all duration-75 flex items-center justify-center gap-2 text-xs uppercase tracking-widest disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  borderColor: isInWatchlist ? 'rgb(107 114 128 / 0.3)' : 'rgb(16 185 129 / 0.4)',
                  background: isInWatchlist ? 'rgba(55, 65, 81, 0.3)' : 'rgba(16 185 129 / 0.1)',
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-green-400/10 via-emerald-400/5 to-green-400/10 group-hover/btn:from-green-400/20 group-hover/btn:via-emerald-400/10 group-hover/btn:to-green-400/20 transition-all duration-75" />
                <Plus size={14} />
                <span className="relative">{isInWatchlist ? 'In Watchlist' : 'Add to Watchlist'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Metrics Grid + Watchlist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        {/* Metrics Grid - Data Tiles */}
        <div className="lg:col-span-2">
          {latestSignal && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {/* RSI Tile */}
              <div className="relative rounded-lg border border-slate-700/50 overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900/60 via-slate-950/50 to-slate-900/60" />
                <div className="absolute -inset-[1px] bg-gradient-to-br from-cyan-400/0 via-blue-400/0 to-cyan-400/0 group-hover:from-cyan-400/15 group-hover:via-blue-400/10 group-hover:to-cyan-400/15 rounded-lg blur transition-all duration-300 -z-10" />
                <div className="relative z-10 p-5">
                  <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">RSI (14)</p>
                  <p className="text-4xl font-black text-cyan-300 font-mono">{latestSignal.technicalIndicators.rsi.toFixed(1)}</p>
                  <p className="text-xs text-slate-600 mt-2 font-bold">RELATIVE STRENGTH</p>
                </div>
              </div>
              
              {/* Sharpe Ratio Tile */}
              <div className="relative rounded-lg border border-slate-700/50 overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900/60 via-slate-950/50 to-slate-900/60" />
                <div className="absolute -inset-[1px] bg-gradient-to-br from-green-400/0 via-emerald-400/0 to-green-400/0 group-hover:from-green-400/15 group-hover:via-emerald-400/10 group-hover:to-green-400/15 rounded-lg blur transition-all duration-300 -z-10" />
                <div className="relative z-10 p-5">
                  <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Sharpe Ratio</p>
                  <p className="text-4xl font-black text-green-300 font-mono">{latestSignal.backtestMetrics.sharpeRatio?.toFixed(2) || 'N/A'}</p>
                  <p className="text-xs text-slate-600 mt-2 font-bold">RISK-ADJUSTED RETURN</p>
                </div>
              </div>
              
              {/* Win Rate Tile */}
              <div className="relative rounded-lg border border-slate-700/50 overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900/60 via-slate-950/50 to-slate-900/60" />
                <div className="absolute -inset-[1px] bg-gradient-to-br from-yellow-400/0 via-amber-400/0 to-yellow-400/0 group-hover:from-yellow-400/15 group-hover:via-amber-400/10 group-hover:to-yellow-400/15 rounded-lg blur transition-all duration-300 -z-10" />
                <div className="relative z-10 p-5">
                  <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Win Rate</p>
                  <p className="text-4xl font-black text-yellow-300 font-mono">{latestSignal.backtestMetrics.winRate?.toFixed(1) || 'N/A'}%</p>
                  <p className="text-xs text-slate-600 mt-2 font-bold">SUCCESS RATE</p>
                </div>
              </div>
              
              {/* Max Drawdown Tile */}
              <div className="relative rounded-lg border border-slate-700/50 overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900/60 via-slate-950/50 to-slate-900/60" />
                <div className="absolute -inset-[1px] bg-gradient-to-br from-red-400/0 via-orange-400/0 to-red-400/0 group-hover:from-red-400/15 group-hover:via-orange-400/10 group-hover:to-red-400/15 rounded-lg blur transition-all duration-300 -z-10" />
                <div className="relative z-10 p-5">
                  <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Max Drawdown</p>
                  <p className="text-4xl font-black text-red-300 font-mono">{latestSignal.backtestMetrics.maxDrawdown?.toFixed(2) || 'N/A'}%</p>
                  <p className="text-xs text-slate-600 mt-2 font-bold">PEAK DECLINE</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Watchlist Sidebar */}
        <div className="lg:col-span-1">
          <Watchlist />
        </div>
      </div>

      {/* Price Chart */}
      <div className="relative rounded-xl border border-slate-700/50 overflow-hidden group mb-10">
        {/* Matte steel background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/60 via-slate-950/50 to-slate-900/60" />
        
        {/* Subtle neon accent on hover */}
        <div className="absolute -inset-[1px] bg-gradient-to-br from-cyan-400/0 via-blue-400/0 to-cyan-400/0 group-hover:from-cyan-400/15 group-hover:via-blue-400/10 group-hover:to-cyan-400/15 rounded-xl blur-lg transition-all duration-300 -z-10" />
        
        <div className="relative z-10 p-8">
          <div className="flex items-start justify-between mb-8">
            <div>
              <h3 className="text-xl font-black uppercase tracking-tight">Price Action</h3>
              {latestSignal && (
                <p className="text-xs text-slate-500 mt-3 font-bold tracking-widest">
                  <span className="text-cyan-300 font-black">{latestSignal.ticker}</span> • <span className="text-slate-400">{latestSignal.timeframe.toUpperCase()}</span>
                </p>
              )}
            </div>
            {latestSignal && (
              <div className="text-right">
                <p className="text-4xl font-black text-white font-mono">${latestSignal.priceData.current.toFixed(2)}</p>
                <p className={`text-sm font-black mt-2 font-mono ${latestSignal.priceData.changePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {latestSignal.priceData.changePercent >= 0 ? '↗ +' : '↘ '}{latestSignal.priceData.changePercent.toFixed(2)}% ({latestSignal.priceData.change >= 0 ? '+' : ''}${latestSignal.priceData.change.toFixed(2)})
                </p>
              </div>
            )}
          </div>
          <ResponsiveContainer width="100%" height={340}>
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 10 }}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="0" stroke="#1e293b" vertical={false} opacity={0.05} />
              <XAxis 
                dataKey="time" 
                stroke="#64748b" 
                style={{ fontSize: '11px' }}
                tick={{ fill: '#94a3b8', fontWeight: 600 }}
              />
              <YAxis 
                stroke="#64748b" 
                style={{ fontSize: '11px' }}
                tick={{ fill: '#94a3b8', fontWeight: 600 }}
                domain={['dataMin - 2', 'dataMax + 2']}
              />
              <Tooltip
                contentStyle={{ 
                  backgroundColor: '#020408', 
                  border: '1px solid #06b6d4',
                  borderRadius: '8px',
                  padding: '16px',
                  boxShadow: '0 0 30px rgba(6, 182, 212, 0.2), inset 0 0 10px rgba(6, 182, 212, 0.05)'
                }}
                labelStyle={{ color: '#06b6d4', fontSize: '12px', fontWeight: 700 }}
                formatter={(value: number) => [`$${value.toFixed(2)}`, 'Price']}
                cursor={{ stroke: '#06b6d4', strokeWidth: 2 }}
              />
              <Area
                type="natural"
                dataKey="price"
                stroke="#06b6d4"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorPrice)"
                isAnimationActive={true}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* History Table */}
      <div className="relative rounded-xl border border-slate-700/50 overflow-hidden group">
        {/* Matte steel background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900/60 via-slate-950/50 to-slate-900/60" />
        
        {/* Subtle neon accent on hover */}
        <div className="absolute -inset-[1px] bg-gradient-to-br from-cyan-400/0 via-blue-400/0 to-cyan-400/0 group-hover:from-cyan-400/15 group-hover:via-blue-400/10 group-hover:to-cyan-400/15 rounded-xl blur-lg transition-all duration-300 -z-10" />
        
        <div className="relative z-10 p-8">
          <h3 className="text-xl font-black mb-8 uppercase tracking-tight">Signal History <span className="text-cyan-400 text-lg font-light">({history.length})</span></h3>
          {history.length === 0 ? (
            <p className="text-slate-500 text-center py-12 font-light">No signals generated yet. Generate your first signal to get started!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-700/50">
                  <tr>
                    <th className="text-left py-4 px-5 text-slate-400 font-black text-xs uppercase tracking-widest">Ticker</th>
                    <th className="text-left py-4 px-5 text-slate-400 font-black text-xs uppercase tracking-widest">Signal</th>
                    <th className="text-left py-4 px-5 text-slate-400 font-black text-xs uppercase tracking-widest">Confidence</th>
                    <th className="text-left py-4 px-5 text-slate-400 font-black text-xs uppercase tracking-widest">Explanation</th>
                    <th className="text-left py-4 px-5 text-slate-400 font-black text-xs uppercase tracking-widest">Sharpe Ratio</th>
                    <th className="text-left py-4 px-5 text-slate-400 font-black text-xs uppercase tracking-widest">Date</th>
                    <th className="text-left py-4 px-5 text-slate-400 font-black text-xs uppercase tracking-widest">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((signal) => (
                    <tr key={signal._id} className="border-b border-slate-700/30 hover:bg-slate-800/20 transition-all duration-75 group/row">
                      <td className="py-4 px-5 font-black text-slate-100 font-mono">{signal.ticker}</td>
                      <td className={`py-4 px-5 font-black uppercase text-xs ${getSignalColor(signal.signal)}`}>
                        <span className="px-3 py-1.5 rounded-md bg-slate-800/40 border border-slate-700/50 group-hover/row:border-slate-700 transition-all font-mono">{signal.signal}</span>
                      </td>
                      <td className="py-4 px-5 font-black text-cyan-300 font-mono">{signal.confidence}%</td>
                      <td className="py-4 px-5 text-slate-500 text-xs max-w-xs truncate font-light">{signal.explanation}</td>
                      <td className="py-4 px-5 font-black text-green-300 font-mono">{signal.backtestMetrics.sharpeRatio?.toFixed(2) || '-'}</td>
                      <td className="py-4 px-5 text-slate-500 text-xs font-bold">{formatTimeAgo(signal.createdAt)}</td>
                      <td className="py-4 px-5">
                        <button
                          onClick={() => handleDeleteFromHistory(signal._id)}
                          className="p-2 rounded-lg hover:bg-red-500/20 transition-all duration-75 text-slate-500 hover:text-red-400 hover:border border-transparent hover:border-red-500/40"
                          title="Delete this signal from history"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Toast Notifications for All Alert Changes */}
      <div className="fixed top-6 right-6 z-50 space-y-3 pointer-events-none">
        {alerts.map((alert) => (
          <div key={alert.id} className="pointer-events-auto">
            <Toast
              ticker={alert.ticker}
              oldSignal={alert.oldSignal}
              newSignal={alert.newSignal}
              onDismiss={() => dismissAlert(alert.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
