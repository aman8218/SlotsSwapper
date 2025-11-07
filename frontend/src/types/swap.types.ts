import { Event } from './event.types'; // Add this import at the top

export enum SwapRequestStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

export interface SwapRequest {
  _id: string;
  requesterId: string;
  requesterSlotId: string;
  targetUserId: string;
  targetSlotId: string;
  status: SwapRequestStatus;
  message?: string;
  createdAt: string;
  updatedAt: string;
  requesterSlot?: Event;
  targetSlot?: Event;
}

export interface CreateSwapRequestData {
  mySlotId: string;
  theirSlotId: string;
  message?: string;
}

export interface SwapResponseData {
  accept: boolean;
}

export interface SwapContextType {
  marketplaceSlots: Event[];
  incomingRequests: SwapRequest[];
  outgoingRequests: SwapRequest[];
  isLoading: boolean;
  error: string | null;
  fetchMarketplace: () => Promise<void>;
  fetchIncomingRequests: () => Promise<void>;
  fetchOutgoingRequests: () => Promise<void>;
  createSwapRequest: (data: CreateSwapRequestData) => Promise<void>;
  respondToSwap: (requestId: string, accept: boolean) => Promise<void>;
  cancelSwapRequest: (requestId: string) => Promise<void>;
}