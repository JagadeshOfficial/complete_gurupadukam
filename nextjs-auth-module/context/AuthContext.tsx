'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { UserProfile } from '../types/auth';
import { signInWithGooglePopup } from '../firebase/client';

interface AuthContextType {
  user: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  setError: (msg: string | null) => void;
  loginWithGoogle: () => Promise<boolean>;
  verifyIdTokenWithBackend: (idToken: string, fullName?: string, authProvider?: 'phone' | 'google') => Promise<boolean>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Check active session on mount
  const refreshSession = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/auth/session', { method: 'GET' });
      const data = await res.json();
      if (res.ok && data.authenticated && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  // Send Firebase ID Token to Next.js API route to sync profile and set HttpOnly cookies
  const verifyIdTokenWithBackend = async (
    idToken: string,
    fullName?: string,
    authProvider: 'phone' | 'google' = 'google'
  ): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/verify-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken, fullName, authProvider }),
      });

      const data = await res.json();
      if (res.ok && data.success && data.user) {
        setUser(data.user);
        return true;
      } else {
        setError(data.message || 'Authentication failed on server.');
        return false;
      }
    } catch (err: any) {
      setError('Unable to connect to authentication server. Please check your internet connection.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Google Popup Login
  const loginWithGoogle = async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const { idToken } = await signInWithGooglePopup();
      return await verifyIdTokenWithBackend(idToken, undefined, 'google');
    } catch (err: any) {
      setError(err.message || 'Google sign-in popup was cancelled or failed.');
      setIsLoading(false);
      return false;
    }
  };

  // Logout handler
  const logout = async () => {
    setIsLoading(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        error,
        setError,
        loginWithGoogle,
        verifyIdTokenWithBackend,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
