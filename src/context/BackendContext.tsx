import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { checkBackendHealth, type BackendStatus } from '../lib/api';

interface BackendContextType {
  status: BackendStatus;
  isChecking: boolean;
  verifyHealth: () => Promise<BackendStatus>;
}

const BackendContext = createContext<BackendContextType | undefined>(undefined);

export const BackendProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<BackendStatus>({ status: 'checking' });
  const [isChecking, setIsChecking] = useState(true);

  const verifyHealth = useCallback(async () => {
    setIsChecking(true);
    const result = await checkBackendHealth();
    setStatus(result);
    setIsChecking(false);
    return result;
  }, []);

  // Initial validation on launch
  useEffect(() => {
    verifyHealth();

    // Auto-reconnect logic: Ping backend periodically if offline
    const interval = setInterval(() => {
      setStatus(current => {
        if (current.status === 'offline') {
          verifyHealth();
        }
        return current;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [verifyHealth]);

  return (
    <BackendContext.Provider value={{ status, isChecking, verifyHealth }}>
      {children}
    </BackendContext.Provider>
  );
};

export const useBackend = () => {
  const context = useContext(BackendContext);
  if (context === undefined) {
    throw new Error('useBackend must be used within a BackendProvider');
  }
  return context;
};
