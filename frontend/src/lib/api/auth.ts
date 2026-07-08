import { api } from './client';
import type { AuthResponse, User } from '../../types';

export const authApi = {
  register: async (username: string, password: string): Promise<AuthResponse> => {
    const { data } = await api.post('/auth/register', { username, password });
    return data;
  },

  login: async (username: string, password: string): Promise<AuthResponse> => {
    const { data } = await api.post('/auth/login', { username, password });
    return data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  getProfile: async (): Promise<{ user: User }> => {
    const { data } = await api.get('/auth/profile');
    return data;
  },

  updateProfile: async (username: string): Promise<{ message: string; user: User }> => {
    const { data } = await api.put('/auth/profile', { username });
    return data;
  },

  changePassword: async (
    currentPassword: string,
    newPassword: string
  ): Promise<{ message: string }> => {
    const { data } = await api.put('/auth/profile/password', {
      currentPassword,
      newPassword,
      confirmPassword: newPassword,
    });
    return data;
  },
};
