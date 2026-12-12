import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState('');

  const checkSession = useCallback(async () => {
    setAuthLoading(true);
    try {
      const response = await getCurrentUser();
      setUser(response.data?.user || null);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
      setSessionExpiredMessage('Your session has expired. Please log in again.');
    };

    window.addEventListener('feedbackhub:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('feedbackhub:unauthorized', handleUnauthorized);
    };
  }, []);

  const register = async (payload) => {
    const response = await registerUser(payload);
    return response;
  };

  const login = async (payload) => {
    const response = await loginUser(payload);
    setUser(response.data?.user || null);
    setSessionExpiredMessage('');
    return response;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setSessionExpiredMessage('');
    }
  };

  const clearSessionMessage = useCallback(() => {
    setSessionExpiredMessage('');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        sessionExpiredMessage,
        register,
        login,
        logout,
        clearSessionMessage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
