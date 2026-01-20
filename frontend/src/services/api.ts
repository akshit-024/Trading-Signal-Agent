import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
});

// Add token to all requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: (email: string, password: string) =>
    API.post('/auth/login', { email, password }),
  signup: (email: string, password: string, firstName?: string, lastName?: string) =>
    API.post('/auth/signup', { email, password, firstName, lastName }),
};

export const signalService = {
  generateSignal: (ticker: string, timeframe: string = '1d') =>
    API.post('/signals/generate-signal', { ticker, timeframe }),
  getHistory: (userId: string, limit: number = 10) =>
    API.get(`/signals/history/${userId}`, { params: { limit } }),
  deleteFromHistory: (signalId: string) =>
    API.delete(`/signals/history/remove/${signalId}`),
  getWatchlist: (userId: string) =>
    API.get(`/signals/watchlist/${userId}`),
  addToWatchlist: (ticker: string, timeframe: string = '1d') =>
    API.post('/signals/watchlist/add', { ticker, timeframe }),
  removeFromWatchlist: (watchlistItemId: string) =>
    API.delete(`/signals/watchlist/remove/${watchlistItemId}`),
};

export default API;
