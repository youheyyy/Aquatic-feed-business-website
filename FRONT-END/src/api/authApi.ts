import axios from 'axios';
import { LoginRequest, RegisterRequest, RefreshTokenRequest, AuthResponse, User } from '../types/auth';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const authApi = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await axios.post(`${API_URL}/auth/register`, data);
    return response.data;
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await axios.post(`${API_URL}/auth/login`, data);
    return response.data;
  },

  refreshToken: async (data: RefreshTokenRequest): Promise<{ success: boolean; data: { accessToken: string } }> => {
    const response = await axios.post(`${API_URL}/auth/refresh-token`, data);
    return response.data;
  },

  getMe: async (accessToken: string): Promise<{ success: boolean; data: User }> => {
    const response = await axios.get(`${API_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });
    return response.data;
  },

  logout: async (accessToken: string): Promise<{ success: boolean; message: string }> => {
    const response = await axios.post(`${API_URL}/auth/logout`, {}, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });
    return response.data;
  },

  // Password Reset APIs
  requestPasswordReset: async (email: string): Promise<{ success: boolean; message: string }> => {
    const response = await axios.post(`${API_URL}/auth/forgot-password`, { email });
    return response.data;
  },

  verifyOTP: async (email: string, otp: string): Promise<{ success: boolean; message: string }> => {
    const response = await axios.post(`${API_URL}/auth/verify-otp`, { email, otp });
    return response.data;
  },

  resetPassword: async (email: string, otp: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
    const response = await axios.post(`${API_URL}/auth/reset-password`, { email, otp, newPassword });
    return response.data;
  }
};

export default authApi;