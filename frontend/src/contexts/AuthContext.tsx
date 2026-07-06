import React, { createContext, useEffect, useState } from 'react';
import type { User, AuthResponse, UserRole } from '../types/auth';
import { apiFetch, getAuthToken, setAuthToken, removeAuthToken } from '../lib/api-client';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string, role: UserRole) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isRecruiter: boolean;
  isCandidate: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadUser() {
      const token = getAuthToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const currentUser = await apiFetch<User>('/auth/me');
        setUser(currentUser);
      } catch (err) {
        console.error('Failed to load user with stored token:', err);
        removeAuthToken();
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await apiFetch<AuthResponse>('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      setAuthToken(response.token);
      setUser({
        id: '', // Server can return ID or it will be populated on /me
        email: response.email,
        fullName: response.fullName,
        role: response.role,
      });
      
      // Sync detailed info from server
      const currentUser = await apiFetch<User>('/auth/me');
      setUser(currentUser);
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, fullName: string, role: UserRole) => {
    setLoading(true);
    try {
      await apiFetch<User>('/auth/register', {
        method: 'POST',
        body: { email, password, fullName, role },
      });
      // Automatically login after successful registration
      await login(email, password);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    removeAuthToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        isRecruiter: user?.role === 'RECRUITER',
        isCandidate: user?.role === 'CANDIDATE',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
