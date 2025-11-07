import { useContext } from 'react';
import { AuthContext } from '@/contexts/AuthContext';
import { AuthContextType } from '@/types/auth.types';

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  // console.log('Auth context value:', context); // <-- Add this line
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};