import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

const isAdminPath = () =>
  typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(() => isAdminPath());

  const refreshUser = useCallback(async () => {
    setLoading(true);
    try {
      const res = await authService.me();
      setUser(res.data?.user || null);
    } catch {
      setUser(null);
    } finally {
      setChecked(true);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdminPath()) {
      refreshUser();
    }
  }, [refreshUser]);

  const ensureSession = useCallback(async () => {
    if (!checked) {
      await refreshUser();
    }
  }, [checked, refreshUser]);

  const login = async (email, password) => {
    const res = await authService.login(email, password);
    setUser(res.data?.user || null);
    setChecked(true);
    setLoading(false);
    return res.data;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  };

  const logoutAll = async () => {
    try {
      await authService.logoutAll();
    } finally {
      setUser(null);
    }
  };

  const value = {
    user,
    loading,
    checked,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    login,
    logout,
    logoutAll,
    refreshUser,
    ensureSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
