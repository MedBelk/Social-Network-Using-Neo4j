'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AuthContextType {
  userId: number | null;
  userName: string | null;
  login: (userId: number, userName: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<number | null>(null);
  const [userName, setUserName] = useState<string | null>(null);

  const login = (id: number, name: string) => {
    setUserId(id);
    setUserName(name);
  };

  const logout = () => {
    setUserId(null);
    setUserName(null);
  };

  return (
    <AuthContext.Provider value={{ userId, userName, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
