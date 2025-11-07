import { useContext } from 'react';
import { EventContext } from '@/contexts/EventContext';
import { EventContextType } from '@/types/event.types';

export const useEvents = (): EventContextType => {
  const context = useContext(EventContext);
  // console.log('EventContext:', context);
  if (!context) {
    throw new Error('useEvents must be used within an EventProvider');
  }
  
  return context;
};