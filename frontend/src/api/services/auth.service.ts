import { apiClient } from '../client';
import { API_ENDPOINTS } from '../endpoints';
import { LoginCredentials, SignupData, User } from '@/types/auth.types';
import { TOKEN_KEY } from '@/utils/constants';

// Define response interfaces
interface AuthResponseData {
  success: boolean;
  message: string;
  data: {
    user: { id: string; name: string; email: string };  // Adjusted to match backend response
    token: string;
  };
}

interface UserResponseData {
  success: boolean;
  message: string;
  data: {
    user: User;
  };
}

interface UserResponseDataforGetCurrentUser {
  success: boolean;
  message: string;
  user: User;  // Changed from data: { user: User }
}

export class AuthService {
  async signup(data: SignupData): Promise<{ user: User; token: string }> {
  const response = await apiClient.post<{ user: User; token: string }>(
    API_ENDPOINTS.AUTH.SIGNUP,
    data
  );
  
  console.log('Signup response:', response);
  
  if (!response.data) {
    throw new Error('No response data');
  }
  
  if (!response.data.token) {
    throw new Error('No token in response');
  }
  
  localStorage.setItem(TOKEN_KEY, response.data.token);
  return response.data; // Return { user, token } directly - same as login
}

async login(credentials: LoginCredentials): Promise<{ user: User; token: string }> {
  const response = await apiClient.post<{ user: User; token: string }>(
    API_ENDPOINTS.AUTH.LOGIN,
    credentials
  );

  // console.log('Login response:', response);

  if (!response.data) {
    throw new Error('No response data');
  }

  if (!response.data.token) {
    throw new Error('No token in response');
  }

  localStorage.setItem(TOKEN_KEY, response.data.token);
  return response.data; // Return { user, token } directly
}





async getCurrentUser(): Promise<User> {
  try {
    const response = await apiClient.get<UserResponseDataforGetCurrentUser>(API_ENDPOINTS.AUTH.ME);
    
    // Debug: Log the entire response to see the structure
    // console.log('Full response:', response);
    // console.log('response.data:', response.data);
    
    // Check different possible response structures
    if (!response.data) {
      throw new Error('No response data');
    }
    
    // Try direct access first (in case apiClient already unwraps)
    if (response.data.user) {
      return response.data.user;
    }
    
    // // Try nested structure
    // if (response.data.data?.user) {
    //   return response.data.data.user;
    // }
    
    throw new Error('No user data in response: ' + JSON.stringify(response.data));
  } catch (error) {
    console.error('getCurrentUser error:', error);
    // Clear token if user fetch fails (token might be invalid)
    localStorage.removeItem(TOKEN_KEY);
    throw error;
  }
}





  async updateProfile(data: Partial<User>): Promise<{ user: User }> {
    const response = await apiClient.put<UserResponseData>(
      API_ENDPOINTS.AUTH.UPDATE_PROFILE,
      data
    );
    if (!response.data) {
      throw new Error('No response data');
    }
    if (!response.data.data) {
      throw new Error('No data in response');
    }
    return response.data.data; // Return unwrapped { user }
  }

  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    await apiClient.put(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, {
      oldPassword,
      newPassword,
    });
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

export const authService = new AuthService();
