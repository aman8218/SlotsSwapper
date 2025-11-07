import { format, parseISO, isBefore, isAfter, addHours } from 'date-fns';

export const formatDate = (date: string | Date): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'PPP'); // e.g., "Dec 25, 2023"
  } catch {
    return 'Invalid date';
  }
};

export const formatTime = (date: string | Date): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'p'); // e.g., "2:00 PM"
  } catch {
    return 'Invalid time';
  }
};

export const formatDateTime = (date: string | Date): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'PPp'); // e.g., "Dec 25, 2023, 2:00 PM"
  } catch {
    return 'Invalid date/time';
  }
};

export const formatDateTimeRange = (start: string | Date, end: string | Date): string => {
  return `${formatDateTime(start)} - ${formatTime(end)}`;
};

export const isPastEvent = (endTime: string | Date): boolean => {
  const now = new Date();
  const end = typeof endTime === 'string' ? parseISO(endTime) : endTime;
  return isBefore(end, now);
};

export const isValidTimeRange = (start: string | Date, end: string | Date): boolean => {
  const startDate = typeof start === 'string' ? parseISO(start) : start;
  const endDate = typeof end === 'string' ? parseISO(end) : end;
  return isAfter(endDate, startDate);
};

export const createDateTimeString = (date: string, time: string): string => {
  return `${date}T${time}:00.000Z`;
};
