export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    SIGNUP: '/auth/signup',
    LOGIN: '/auth/login',
    ME: '/auth/me',
    UPDATE_PROFILE: '/auth/profile',
    CHANGE_PASSWORD: '/auth/change-password',
  },
  
  // Events
  EVENTS: {
    BASE: '/events',
    BY_ID: (id: string) => `/events/${id}`,
    STATUS: (id: string) => `/events/${id}/status`,
    SWAPPABLE_MINE: '/events/swappable/mine',
  },
  
  // Swaps
  SWAPS: {
    MARKETPLACE: '/swappable-slots',
    CREATE_REQUEST: '/swap-request',
    RESPOND: (id: string) => `/swap-response/${id}`,
    INCOMING: '/swap-requests/incoming',
    OUTGOING: '/swap-requests/outgoing',
    HISTORY: '/swap-requests/history',
    CANCEL: (id: string) => `/swap-requests/${id}`,
  },
} as const;