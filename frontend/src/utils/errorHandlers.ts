import { ApiError } from '@/types/api.types';

export const handleApiError = (error: any): string => {
  if (error.response) {
    const apiError = error.response.data as ApiError;
    
    if (apiError.errors && apiError.errors.length > 0) {
      return apiError.errors.map(e => e.message).join(', ');
    }
    
    return apiError.message || 'An error occurred';
  }
  
  if (error.request) {
    return 'No response from server. Please check your connection.';
  }
  
  return error.message || 'An unexpected error occurred';
};

export const isAuthError = (error: any): boolean => {
  return error.response?.status === 401 || error.response?.status === 403;
};

export class AppError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public field?: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}