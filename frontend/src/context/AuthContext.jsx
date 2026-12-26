import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem('careerai_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(() => localStorage.getItem('careerai_token') || null);
  const [mode, setMode] = useState(() => localStorage.getItem('careerai_mode') || 'live');

  const persistSession = useCallback((sessionUser, sessionToken, sessionMode) => {
    setUser(sessionUser);
    setToken(sessionToken);
    setMode(sessionMode);
    localStorage.setItem('careerai_user', JSON.stringify(sessionUser));
    localStorage.setItem('careerai_token', sessionToken);
    localStorage.setItem('careerai_mode', sessionMode);
  }, []);

  const login = useCallback(
    async (email, password) => {
      const result = await api.login(email, password);
      persistSession(result.user, result.token, result.mode);
      return result;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const result = await api.register(payload);
      persistSession(result.user, result.token, result.mode);
      return result;
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('careerai_user');
    localStorage.removeItem('careerai_token');
    localStorage.removeItem('careerai_mode');
  }, []);

  const updateLocalUser = useCallback((partial) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...partial };
      localStorage.setItem('careerai_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      mode,
      isAuthenticated: Boolean(user && token),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      updateLocalUser,
    }),
    [user, token, mode, login, register, logout, updateLocalUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
