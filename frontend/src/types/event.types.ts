export enum EventStatus {
  BUSY = 'BUSY',
  SWAPPABLE = 'SWAPPABLE',
  SWAP_PENDING = 'SWAP_PENDING',
}

export interface Event {
  _id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  status: EventStatus;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// Add this new interface for marketplace slots
export interface MarketplaceSlot extends Event {
  user?: {
    _id: string;
    name: string;
    email: string;
  };
}

export interface CreateEventData {
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
}

export interface UpdateEventData extends Partial<CreateEventData> {
  status?: EventStatus;
}

export interface EventContextType {
  events: Event[];
  swappableEvents: Event[];
  isLoading: boolean;
  error: string | null;
  fetchEvents: () => Promise<void>;
  fetchSwappableEvents: () => Promise<void>;
  createEvent: (data: CreateEventData) => Promise<Event>;
  updateEvent: (id: string, data: UpdateEventData) => Promise<Event>;
  deleteEvent: (id: string) => Promise<void>;
  updateEventStatus: (id: string, status: EventStatus) => Promise<Event>;
}