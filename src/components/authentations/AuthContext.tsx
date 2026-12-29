'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  mobile?: string;
  savedJobIds: string[];
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  savedJobIds: string[];
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'signup';
  openAuthModal: (mode?: 'login' | 'signup') => void;
  closeAuthModal: () => void;
  setAuthModalMode: (mode: 'login' | 'signup') => void;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: {
    name: string;
    email: string;
    password: string;
    mobile?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  toggleSaveJob: (jobId: string) => Promise<boolean>;
  isJobSaved: (jobId: string) => boolean;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

import AuthModal from './AuthModal';
import { clearLocalCareerCache } from '@/lib/career-client';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');

  const openAuthModal = useCallback((mode: 'login' | 'signup' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
  }, []);

  // Fetch current user and session on mount
  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // sends httpOnly cookies
      });

      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          setSavedJobIds(data.user.savedJobIds || []);
          return;
        }
      }

      // If /me returned null/unauthorized, try refresh route
      const refreshRes = await fetch('/api/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (refreshRes.ok) {
        const refreshData = await refreshRes.json();
        if (refreshData.user) {
          setUser(refreshData.user);
          setSavedJobIds(refreshData.user.savedJobIds || []);
          return;
        }
      }

      setUser(null);
      setSavedJobIds([]);
    } catch (err) {
      console.error('Failed to check auth state:', err);
      setUser(null);
      setSavedJobIds([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Login action
  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to login' };
      }

      setUser(data.user);
      setSavedJobIds(data.user.savedJobIds || []);
      return { success: true };
    } catch (err) {
      console.error('Login error:', err);
      return { success: false, error: 'Network error occurred while connecting to server' };
    }
  };

  // Register action
  const register = async (userData: {
    name: string;
    email: string;
    password: string;
    mobile?: string;
  }) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(userData),
      });

      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || 'Failed to register' };
      }

      setUser(data.user);
      setSavedJobIds(data.user.savedJobIds || []);
      return { success: true };
    } catch (err) {
      console.error('Register error:', err);
      return { success: false, error: 'Network error occurred while creating account' };
    }
  };

  // Logout action
  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      clearLocalCareerCache();
      setUser(null);
      setSavedJobIds([]);
    }
  };

  // Toggle save/unsave job
  const toggleSaveJob = async (jobId: string): Promise<boolean> => {
    if (!user) {
      return false; // Not authenticated
    }

    const isCurrentlySaved = savedJobIds.includes(jobId);

    // Optimistic UI update
    const nextSaved = isCurrentlySaved
      ? savedJobIds.filter((id) => id !== jobId)
      : [...savedJobIds, jobId];
    setSavedJobIds(nextSaved);

    try {
      const res = await fetch('/api/saved-jobs', {
        method: isCurrentlySaved ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ jobId }),
      });

      if (!res.ok) {
        // Rollback on error
        setSavedJobIds(savedJobIds);
        return false;
      }

      const data = await res.json();
      if (data.savedJobIds) {
        setSavedJobIds(data.savedJobIds);
      }
      return true;
    } catch (err) {
      console.error('Toggle save error:', err);
      setSavedJobIds(savedJobIds);
      return false;
    }
  };

  const isJobSaved = (jobId: string) => {
    return savedJobIds.includes(jobId);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        savedJobIds,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        setAuthModalMode,
        login,
        register,
        logout,
        toggleSaveJob,
        isJobSaved,
        refreshSession: checkAuth,
      }}
    >
      {children}
      <AuthModal />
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
