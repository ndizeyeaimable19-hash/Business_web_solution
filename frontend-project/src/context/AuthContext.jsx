/**
 * Auth Context — DAB Enterprise BWS
 *
 * Provides:
 *   user            — current user object { id, username, role, fullName, email }
 *   isAuthenticated — boolean
 *   loading         — initial session check in progress
 *   login()         — returns { success, redirectTo, user, message }
 *   logout()
 *   checkAuth()     — re-validate session
 *
 * Role helpers (use anywhere via useAuth()):
 *   isAdmin         — boolean
 *   isStoreManager  — boolean
 *   isSalesManager  — boolean
 *   hasRole(...roles) — boolean, true if user.role is in the list
 */

import React, { createContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,            setUser]            = useState(null);
  const [loading,         setLoading]         = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  /* ── Check active session on mount ── */
  const checkAuth = useCallback(async () => {
    try {
      const res = await authService.checkSession();
      if (res.data.isAuthenticated) {
        setUser(res.data.user);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch {
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { checkAuth(); }, [checkAuth]);

  /* ── Login ── */
  const login = async (credentials) => {
    const res = await authService.login(credentials);
    if (res.data.success) {
      setUser(res.data.user);
      setIsAuthenticated(true);
    }
    return res.data;   // includes { success, redirectTo, user, message }
  };

  /* ── Logout ── */
  const logout = async () => {
    try { await authService.logout(); }
    finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  /* ── Role helpers ── */
  const isAdmin        = user?.role === 'admin';
  const isStoreManager = user?.role === 'store_manager';
  const isSalesManager = user?.role === 'sales_manager';
  const hasRole        = (...roles) => roles.includes(user?.role);

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isAuthenticated,
      isAdmin,
      isStoreManager,
      isSalesManager,
      hasRole,
      login,
      logout,
      checkAuth,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
