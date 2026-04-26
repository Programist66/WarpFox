import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string; user?: User }>;
  logout: () => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const session = await window.electron.getSession();
      if (session?.userId) {
        // Здесь будет запрос к бэкенду для получения данных пользователя
        const mockUser: User = {
          id: session.userId,
          name: 'Пользователь',
          email: session.email,
          avatar: '',
          createdAt: '2024-01-01',
        };
        setUser(mockUser);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      // Здесь будет запрос к бэкенду
      // Mock успешного входа
      const mockUser: User = {
        id: '1',
        name: email.split('@')[0],
        email,
        avatar: '',
        createdAt: new Date().toISOString(),
      };
      
      setUser(mockUser);
      
      return {
        success: true,
        user: mockUser,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Ошибка входа',
      };
    }
  };

  const logout = async () => {
    setUser(null);
    await window.electron.clearSession();
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      toast.success('Регистрация успешна! Теперь вы можете войти.');
      
      return {
        success: true,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Ошибка регистрации',
      };
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    if (!user) return;
    
    setUser({ ...user, ...data });
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    register,
    updateProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};