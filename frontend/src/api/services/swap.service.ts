import { apiClient } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import {
  SwapRequest,
  CreateSwapRequestData,
  SwapResponseData,
} from '@/types/swap.types';
import { Event } from '@/types/event.types';

export class SwapService {
  async getMarketplaceSlots(): Promise<Event[]> {
    const response = await apiClient.get<Event[]>(
      API_ENDPOINTS.SWAPS.MARKETPLACE
    );
    return response.data || [];
  }

  async createSwapRequest(data: CreateSwapRequestData): Promise<SwapRequest> {
    const response = await apiClient.post<SwapRequest>(
      API_ENDPOINTS.SWAPS.CREATE_REQUEST,
      data
    );
    return response.data!;
  }

  async respondToSwap(
    requestId: string,
    accept: boolean
  ): Promise<SwapRequest> {
    const response = await apiClient.post<SwapRequest>(
      API_ENDPOINTS.SWAPS.RESPOND(requestId),
      { accept }
    );
    return response.data!;
  }

  async getIncomingRequests(): Promise<SwapRequest[]> {
    const response = await apiClient.get<SwapRequest[]>(
      API_ENDPOINTS.SWAPS.INCOMING
    );
    return response.data || [];
  }

  async getOutgoingRequests(): Promise<SwapRequest[]> {
    const response = await apiClient.get<SwapRequest[]>(
      API_ENDPOINTS.SWAPS.OUTGOING
    );
    return response.data || [];
  }

  async getRequestHistory(): Promise<SwapRequest[]> {
    const response = await apiClient.get<SwapRequest[]>(
      API_ENDPOINTS.SWAPS.HISTORY
    );
    return response.data || [];
  }

  async cancelSwapRequest(requestId: string): Promise<void> {
    await apiClient.delete(API_ENDPOINTS.SWAPS.CANCEL(requestId));
  }
}

export const swapService = new SwapService();