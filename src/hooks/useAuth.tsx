'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (password: string) => boolean;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_TOKEN_KEY = 'super-secret-auth-token';
const CORRECT_PASSWORD = 'bogel123'; // Ini hanya untuk simulasi, jangan gunakan di produksi!

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const checkAuth = () => {
      try {
        const token = localStorage.getItem(AUTH_TOKEN_KEY);
        const authenticated = token === 'true';
        setIsAuthenticated(authenticated);
      } catch (e) {
        // localStorage is not available on server, default to not authenticated.
        setIsAuthenticated(false);
      } finally {
          setLoading(false);
      }
    };
    checkAuth();
  }, []);

  useEffect(() => {
    if (!loading) {
        const isAdminRoute = pathname.startsWith('/admin');
        if (isAdminRoute && !isAuthenticated) {
            router.push('/login');
        }
    }
  }, [isAuthenticated, loading, pathname, router]);

  const login = (password: string): boolean => {
    if (password === CORRECT_PASSWORD) {
      try {
        localStorage.setItem(AUTH_TOKEN_KEY, 'true');
      } catch (e) {}
      setIsAuthenticated(true);
      router.push('/admin');
      return true;
    }
    return false;
  };

  const logout = () => {
    try {
      localStorage.removeItem(AUTH_TOKEN_KEY);
    } catch (e) {}
    setIsAuthenticated(false);
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
