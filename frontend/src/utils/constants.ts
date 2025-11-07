export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
export const TOKEN_KEY = import.meta.env.VITE_TOKEN_KEY || 'slotswapper_token';
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'SlotSwapper';

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  MY_EVENTS: '/events',
  CREATE_EVENT: '/events/create',
  MARKETPLACE: '/marketplace',
  REQUESTS: '/requests',
} as const;

export const EVENT_STATUS_LABELS = {
  BUSY: 'Busy',
  SWAPPABLE: 'Available for Swap',
  SWAP_PENDING: 'Swap Pending',
} as const;

export const SWAP_STATUS_LABELS = {
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
} as const;
