import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { WatchlistProvider } from './context/WatchlistContext';
import { AlertProvider } from './context/AlertContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <AlertProvider>
        <WatchlistProvider>
          <App />
        </WatchlistProvider>
      </AlertProvider>
    </AuthProvider>
  </React.StrictMode>
);
