import React, { createContext, useContext, useState, useCallback } from 'react';

export interface Alert {
  id: string;
  ticker: string;
  oldSignal: string;
  newSignal: string;
  timestamp: number;
  isRead: boolean;
}

interface AlertContextType {
  alerts: Alert[];
  addAlert: (ticker: string, oldSignal: string, newSignal: string) => void;
  dismissAlert: (alertId: string) => void;
  clearAllAlerts: () => void;
  getUnreadCount: () => number;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const addAlert = useCallback((ticker: string, oldSignal: string, newSignal: string) => {
    const alertId = `${ticker}-${Date.now()}`;
    const newAlert: Alert = {
      id: alertId,
      ticker,
      oldSignal,
      newSignal,
      timestamp: Date.now(),
      isRead: false,
    };

    setAlerts((prev) => [newAlert, ...prev]);

    // Auto-dismiss after 5 seconds
    setTimeout(() => {
      dismissAlert(alertId);
    }, 5000);
  }, []);

  const dismissAlert = useCallback((alertId: string) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== alertId));
  }, []);

  const clearAllAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  const getUnreadCount = useCallback(() => {
    return alerts.filter((alert) => !alert.isRead).length;
  }, [alerts]);

  return (
    <AlertContext.Provider value={{ alerts, addAlert, dismissAlert, clearAllAlerts, getUnreadCount }}>
      {children}
    </AlertContext.Provider>
  );
};

export const useAlert = () => {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlert must be used within AlertProvider');
  }
  return context;
};
