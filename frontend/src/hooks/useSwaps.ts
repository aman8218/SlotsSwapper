import { useContext } from 'react';
import { SwapContext } from '@/contexts/SwapContext';
import { SwapContextType } from '@/types/swap.types';

export const useSwaps = (): SwapContextType => {
  const context = useContext(SwapContext);
  
  if (!context) {
    throw new Error('useSwaps must be used within a SwapProvider');
  }
  
  return context;
};