// src/api/services/eventService.ts
import { apiClient } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import { Event, CreateEventData, UpdateEventData, EventStatus } from '@/types/event.types';

// Backend response structures
// Note: ApiClient already unwraps axios response.data, so these are what we receive directly

interface ApiEventsResponse {
  success: boolean;
  count: number;
  data: {
    events: Event[];
  };
}

interface ApiSingleEventResponse {
  success: boolean;
  message?: string;
  data: {
    event: Event;
  };
}

interface ApiDeleteResponse {
  success: boolean;
  message: string;
  data: null;
}

export class EventService {
  /**
   * Fetches all events for the logged-in user.
   * Backend returns: { success: true, count: number, data: { events: Event[] } }
   * ApiClient returns this structure directly (already unwrapped response.data)
   */
  async getEvents(): Promise<Event[]> {
    const response = await apiClient.get<ApiEventsResponse>(API_ENDPOINTS.EVENTS.BASE);
    console.log('Get events response:', response);
    
    // response is already { success, count, data: { events } }
    if (!response.data?.events) {
      throw new Error('Failed to fetch events: Invalid response format');
    }
    return response.data.events;
  }

  /**
   * Fetches a single event by ID.
   * Backend returns: { success: true, data: { event: Event } }
   */
  async getEventById(id: string): Promise<Event> {
    const response = await apiClient.get<ApiSingleEventResponse>(API_ENDPOINTS.EVENTS.BY_ID(id));
    
    if (!response.data?.event) {
      throw new Error('Event not found');
    }
    return response.data.event;
  }

  /**
   * Creates a new event.
   * Backend returns: { success: true, message: string, data: { event: Event } }
   */
  async createEvent(data: CreateEventData): Promise<Event> {
    const response = await apiClient.post<ApiSingleEventResponse>(
      API_ENDPOINTS.EVENTS.BASE, 
      data
    );
    
    if (!response.data?.event) {
      throw new Error('Failed to create event');
    }
    return response.data.event;
  }

  /**
   * Updates an event.
   * Backend returns: { success: true, message: string, data: { event: Event } }
   */
  async updateEvent(id: string, data: UpdateEventData): Promise<Event> {
    const response = await apiClient.put<ApiSingleEventResponse>(
      API_ENDPOINTS.EVENTS.BY_ID(id),
      data
    );
    
    if (!response.data?.event) {
      throw new Error('Failed to update event');
    }
    return response.data.event;
  }

  /**
   * Deletes an event.
   * Backend returns: { success: true, message: string, data: null }
   */
  async deleteEvent(id: string): Promise<void> {
    const response = await apiClient.delete<ApiDeleteResponse>(
      API_ENDPOINTS.EVENTS.BY_ID(id)
    );
    
    if (!response.success) {
      throw new Error('Failed to delete event');
    }
  }

  /**
   * Updates the status of an event.
   * Backend returns: { success: true, message: string, data: { event: Event } }
   */
  async updateEventStatus(id: string, status: EventStatus): Promise<Event> {
    const response = await apiClient.patch<ApiSingleEventResponse>(
      API_ENDPOINTS.EVENTS.STATUS(id),
      { status }
    );
    
    if (!response.data?.event) {
      throw new Error('Failed to update event status');
    }
    return response.data.event;
  }

  /**
   * Fetches swappable events for the logged-in user.
   * Backend returns: { success: true, count: number, data: { events: Event[] } }
   */
  async getMySwappableEvents(): Promise<Event[]> {
    const response = await apiClient.get<ApiEventsResponse>(
      API_ENDPOINTS.EVENTS.SWAPPABLE_MINE
    );
    
    console.log('Swappable events response:', response);
    
    if (!response.data?.events) {
      console.error('Invalid response structure:', response);
      throw new Error('Failed to fetch swappable events: Invalid response format');
    }
    
    return response.data.events;
  }
}

export const eventService = new EventService();