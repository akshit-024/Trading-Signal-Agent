export interface Signal {
  _id: string;
  userId: string;
  ticker: string;
  signal: 'buy' | 'sell' | 'hold';
  confidence: number;
  explanation: string;
  technicalIndicators: {
    rsi: number;
    macd: {
      value: number;
      signal: number;
      histogram: number;
    };
    sentiment: {
      score: number;
      label: string;
    };
  };
  backtestMetrics: {
    sharpeRatio: number;
    totalReturn: number;
    winRate: number;
    maxDrawdown: number;
  };
  priceData: {
    current: number;
    change: number;
    changePercent: number;
    history?: number[];
  };
  timeframe: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, firstName?: string, lastName?: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}
