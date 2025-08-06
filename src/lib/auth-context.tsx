'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from './types';
import { getUser } from './db';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (userId: string) => Promise<void>;
  signOut: () => void;
  logout: () => void; // Alias for signOut
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored user session
    const storedUserId = localStorage.getItem('userId');
    if (storedUserId) {
      getUser(storedUserId).then(userData => {
        if (userData) {
          setUser(userData);
        } else {
          localStorage.removeItem('userId');
        }
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, []);

  const signIn = async (userId: string) => {
    setLoading(true);
    try {
      const userData = await getUser(userId);
      if (userData) {
        setUser(userData);
        localStorage.setItem('userId', userId);
      } else {
        throw new Error('User not found');
      }
    } finally {
      setLoading(false);
    }
  };

  const signOut = () => {
    setUser(null);
    localStorage.removeItem('userId');
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut, logout: signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}