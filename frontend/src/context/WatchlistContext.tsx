import React, { createContext, useContext, useState, useEffect } from 'react';
import { Signal } from '../types';
import { signalService } from '../services/api';
import { useAlert } from './AlertContext';
import { useAuth } from './AuthContext';

export interface WatchlistItem {
  _id?: string;
  ticker: string;
  timeframe: string;
  signal: Signal | null;
  isLoading: boolean;
  error: string | null;
  previousSignal?: string | null;
  hasNewAlert?: boolean;
}

interface WatchlistContextType {
  watchlist: WatchlistItem[];
  addToWatchlist: (ticker: string, timeframe: string) => Promise<void>;
  removeFromWatchlist: (ticker: string, timeframe: string) => void;
  refreshWatchlist: () => Promise<void>;
  isRefreshing: boolean;
  acknowledgeAlert: (ticker: string, timeframe: string) => void;
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

export const WatchlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { addAlert } = useAlert();
  const { user } = useAuth();

  // Load watchlist from backend on user login
  useEffect(() => {
    if (user) {
      loadWatchlistFromBackend();
    } else {
      // Clear watchlist on logout
      setWatchlist([]);
    }
  }, [user]);

  const loadWatchlistFromBackend = async () => {
    try {
      if (!user) return;
      const response = await signalService.getWatchlist(user.id);
      const backendWatchlist = response.data.data;
      
      setWatchlist(
        backendWatchlist.map((item: any) => ({
          _id: item._id,
          ticker: item.ticker,
          timeframe: item.timeframe,
          signal: null,
          isLoading: false,
          error: null,
        }))
      );
    } catch (err) {
      console.error('Failed to load watchlist from backend:', err);
    }
  };

  const addToWatchlist = async (ticker: string, timeframe: string) => {
    // Check if already exists
    const exists = watchlist.some((item) => item.ticker === ticker && item.timeframe === timeframe);
    if (exists) return;

    const newItem: WatchlistItem = {
      ticker,
      timeframe,
      signal: null,
      isLoading: true,
      error: null,
    };

    setWatchlist([...watchlist, newItem]);

    // Save to backend first
    try {
      const backendResponse = await signalService.addToWatchlist(ticker, timeframe);
      const backendItemId = backendResponse.data.data._id;

      // Fetch signal for the new item
      const signalResponse = await signalService.generateSignal(ticker, timeframe);
      setWatchlist((prev) =>
        prev.map((item) =>
          item.ticker === ticker && item.timeframe === timeframe
            ? {
                ...item,
                _id: backendItemId,
                signal: signalResponse.data.data,
                isLoading: false,
                error: null,
              }
            : item
        )
      );
    } catch (err: any) {
      setWatchlist((prev) =>
        prev.map((item) =>
          item.ticker === ticker && item.timeframe === timeframe
            ? {
                ...item,
                isLoading: false,
                error: err.response?.data?.error || 'Failed to add to watchlist',
              }
            : item
        )
      );
    }
  };

  const removeFromWatchlist = async (ticker: string, timeframe: string) => {
    const itemToRemove = watchlist.find((item) => item.ticker === ticker && item.timeframe === timeframe);
    
    if (!itemToRemove?._id) return;

    try {
      // Remove from backend
      await signalService.removeFromWatchlist(itemToRemove._id);
      
      // Remove from state
      setWatchlist((prev) =>
        prev.filter((item) => !(item.ticker === ticker && item.timeframe === timeframe))
      );
    } catch (err) {
      console.error('Failed to remove from watchlist:', err);
    }
  };

  const refreshWatchlist = async () => {
    if (watchlist.length === 0) return;

    setIsRefreshing(true);
    try {
      await Promise.all(
        watchlist.map(async (item) => {
          try {
            const response = await signalService.generateSignal(item.ticker, item.timeframe);
            const newSignal = response.data.data;
            
            // Check if signal changed for alert
            const signalChanged = item.signal && 
              item.signal.signal?.toLowerCase() !== newSignal.signal?.toLowerCase();

            setWatchlist((prev) =>
              prev.map((w) =>
                w.ticker === item.ticker && w.timeframe === item.timeframe
                  ? {
                      ...w,
                      signal: newSignal,
                      previousSignal: item.signal?.signal || null,
                      hasNewAlert: signalChanged ? true : false,
                      error: null,
                    }
                  : w
              )
            );

            // Trigger alert for ALL tickers if signal changed
            if (signalChanged && item.signal?.signal && newSignal.signal) {
              addAlert(
                item.ticker,
                item.signal.signal.toUpperCase(),
                newSignal.signal.toUpperCase()
              );
            }
          } catch (err: any) {
            setWatchlist((prev) =>
              prev.map((w) =>
                w.ticker === item.ticker && w.timeframe === item.timeframe
                  ? {
                      ...w,
                      error: err.response?.data?.error || 'Failed to fetch signal',
                    }
                  : w
              )
            );
          }
        })
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  const acknowledgeAlert = (ticker: string, timeframe: string) => {
    setWatchlist((prev) =>
      prev.map((item) =>
        item.ticker === ticker && item.timeframe === timeframe
          ? { ...item, hasNewAlert: false }
          : item
      )
    );
  };

  return (
    <WatchlistContext.Provider value={{ watchlist, addToWatchlist, removeFromWatchlist, refreshWatchlist, isRefreshing, acknowledgeAlert }}>
      {children}
    </WatchlistContext.Provider>
  );
};

export const useWatchlist = () => {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error('useWatchlist must be used within WatchlistProvider');
  }
  return context;
};
