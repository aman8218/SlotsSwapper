import React, { createContext, useState, ReactNode } from 'react';
import {
  Event,
  CreateEventData,
  UpdateEventData,
  EventStatus,
  EventContextType,
} from '@/types/event.types';
import { eventService } from '@/api/services';
import { handleApiError } from '@/utils/errorHandlers';

export const EventContext = createContext<EventContextType | undefined>(undefined);

interface EventProviderProps {
  children: ReactNode;
}

export const EventProvider: React.FC<EventProviderProps> = ({ children }) => {
  // FIX: Initialize as empty arrays, not undefined
  const [events, setEvents] = useState<Event[]>([]);
  const [swappableEvents, setSwappableEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

 const fetchEvents = async (): Promise<void> => {
  try {
    setIsLoading(true);
    setError(null);
    const data = await eventService.getEvents();
    // console.log('Fetched events data:', data); // Should now log the array
    setEvents(Array.isArray(data) ? data : []);
  } catch (err) {
    const message = handleApiError(err);
    setError(message);
    throw new Error(message);
  } finally {
    setIsLoading(false);
  }
};

  const fetchSwappableEvents = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await eventService.getMySwappableEvents();
      // FIX: Ensure data is always an array
      setSwappableEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = handleApiError(err);
      setError(message);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const createEvent = async (data: CreateEventData): Promise<Event> => {
    try {
      setError(null);
      const newEvent = await eventService.createEvent(data);
      // FIX: Use callback form to ensure prev is an array
      setEvents((prev) => {
        // Ensure prev is an array
        const prevArray = Array.isArray(prev) ? prev : [];
        return [...prevArray, newEvent];
      });
      return newEvent;
    } catch (err) {
      const message = handleApiError(err);
      setError(message);
      throw new Error(message);
    }
  };

  const updateEvent = async (id: string, data: UpdateEventData): Promise<Event> => {
    try {
      setError(null);
      const updatedEvent = await eventService.updateEvent(id, data);
      setEvents((prev) => {
        const prevArray = Array.isArray(prev) ? prev : [];
        return prevArray.map((event) => (event._id === id ? updatedEvent : event));
      });
      return updatedEvent;
    } catch (err) {
      const message = handleApiError(err);
      setError(message);
      throw new Error(message);
    }
  };

  const deleteEvent = async (id: string): Promise<void> => {
    try {
      setError(null);
      await eventService.deleteEvent(id);
      setEvents((prev) => {
        const prevArray = Array.isArray(prev) ? prev : [];
        return prevArray.filter((event) => event._id !== id);
      });
      setSwappableEvents((prev) => {
        const prevArray = Array.isArray(prev) ? prev : [];
        return prevArray.filter((event) => event._id !== id);
      });
    } catch (err) {
      const message = handleApiError(err);
      setError(message);
      throw new Error(message);
    }
  };

  const updateEventStatus = async (id: string, status: EventStatus): Promise<Event> => {
    try {
      setError(null);
      const updatedEvent = await eventService.updateEventStatus(id, status);
      setEvents((prev) => {
        const prevArray = Array.isArray(prev) ? prev : [];
        return prevArray.map((event) => (event._id === id ? updatedEvent : event));
      });
      
      if (status === EventStatus.SWAPPABLE) {
        setSwappableEvents((prev) => {
          const prevArray = Array.isArray(prev) ? prev : [];
          return [...prevArray, updatedEvent];
        });
      } else {
        setSwappableEvents((prev) => {
          const prevArray = Array.isArray(prev) ? prev : [];
          return prevArray.filter((event) => event._id !== id);
        });
      }
      
      return updatedEvent;
    } catch (err) {
      const message = handleApiError(err);
      setError(message);
      throw new Error(message);
    }
  };

  const value: EventContextType = {
    events,
    swappableEvents,
    isLoading,
    error,
    fetchEvents,
    fetchSwappableEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    updateEventStatus,
  };

  return <EventContext.Provider value={value}>{children}</EventContext.Provider>;
};