import React, { createContext, useState, ReactNode } from 'react';
import {
  SwapRequest,
  CreateSwapRequestData,
  SwapContextType,
} from '@/types/swap.types';
import { Event } from '@/types/event.types';
import { swapService } from '@/api/services';
import { handleApiError } from '@/utils/errorHandlers';

export const SwapContext = createContext<SwapContextType | undefined>(undefined);

interface SwapProviderProps {
  children: ReactNode;
}

export const SwapProvider: React.FC<SwapProviderProps> = ({ children }) => {
  // FIX: Initialize as empty arrays
  const [marketplaceSlots, setMarketplaceSlots] = useState<Event[]>([]);
  const [incomingRequests, setIncomingRequests] = useState<SwapRequest[]>([]);
  const [outgoingRequests, setOutgoingRequests] = useState<SwapRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMarketplace = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await swapService.getMarketplaceSlots();
      // FIX: Ensure data is an array
      setMarketplaceSlots(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = handleApiError(err);
      setError(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchIncomingRequests = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await swapService.getIncomingRequests();
      setIncomingRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = handleApiError(err);
      setError(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchOutgoingRequests = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await swapService.getOutgoingRequests();
      setOutgoingRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = handleApiError(err);
      setError(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const createSwapRequest = async (data: CreateSwapRequestData): Promise<void> => {
    try {
      setError(null);
      const newRequest = await swapService.createSwapRequest(data);
      setOutgoingRequests((prev) => {
        const prevArray = Array.isArray(prev) ? prev : [];
        return [...prevArray, newRequest];
      });
      
      // Remove the slot from marketplace
      setMarketplaceSlots((prev) => {
        const prevArray = Array.isArray(prev) ? prev : [];
        return prevArray.filter((slot) => slot._id !== data.theirSlotId);
      });
    } catch (err) {
      const message = handleApiError(err);
      setError(message);
      throw new Error(message);
    }
  };

  const respondToSwap = async (requestId: string, accept: boolean): Promise<void> => {
    try {
      setError(null);
      await swapService.respondToSwap(requestId, accept);
      
      // Update local state
      setIncomingRequests((prev) => {
        const prevArray = Array.isArray(prev) ? prev : [];
        return prevArray.filter((request) => request._id !== requestId);
      });
    } catch (err) {
      const message = handleApiError(err);
      setError(message);
      throw new Error(message);
    }
  };

  const cancelSwapRequest = async (requestId: string): Promise<void> => {
    try {
      setError(null);
      await swapService.cancelSwapRequest(requestId);
      setOutgoingRequests((prev) => {
        const prevArray = Array.isArray(prev) ? prev : [];
        return prevArray.filter((request) => request._id !== requestId);
      });
    } catch (err) {
      const message = handleApiError(err);
      setError(message);
      throw new Error(message);
    }
  };

  const value: SwapContextType = {
    marketplaceSlots,
    incomingRequests,
    outgoingRequests,
    isLoading,
    error,
    fetchMarketplace,
    fetchIncomingRequests,
    fetchOutgoingRequests,
    createSwapRequest,
    respondToSwap,
    cancelSwapRequest,
  };

  return <SwapContext.Provider value={value}>{children}</SwapContext.Provider>;
};