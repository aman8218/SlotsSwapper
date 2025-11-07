import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User, LoginCredentials, SignupData, AuthContextType } from '@/types/auth.types';
import { authService } from '@/api/services';
import { handleApiError } from '@/utils/errorHandlers';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user on mount
const loadUser = async () => {
  const storedToken = authService.getToken();
  if (storedToken) {
    setToken(storedToken);
    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Failed to load user:', error);
      // Clear invalid token and state
      authService.logout();
      setUser(null);
      setToken(null);
    }
  }
  setIsLoading(false);
};



  useEffect(() => {
    loadUser();
  }, []);

const login = async (credentials: LoginCredentials): Promise<void> => {
  try {
    setIsLoading(true);
    const { user, token } = await authService.login(credentials);
    setUser(user);
    setToken(token);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Login failed';
    throw new Error(message);
  } finally {
    setIsLoading(false);
  }
};



  const signup = async (data: SignupData): Promise<void> => {
    try {
      setIsLoading(true);
      const { user, token } = await authService.signup(data);
      setUser(user);
      setToken(token);
    } catch (error) {
      const message = handleApiError(error);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = (): void => {
    authService.logout();
    setUser(null);
    setToken(null);
  };

  const updateProfile = async (data: Partial<User>): Promise<void> => {
    try {
      const { user } = await authService.updateProfile(data);
      setUser(user);
    } catch (error) {
      const message = handleApiError(error);
      throw new Error(message);
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated: !!user && !!token,
    login,
    signup,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
