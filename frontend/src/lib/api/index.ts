import { api } from './client';
import type { DashboardData, AnalyticsData, ActivityListResponse } from '../../types';

export const dashboardApi = {
  getDashboard: async (): Promise<DashboardData> => {
    const { data } = await api.get('/dashboard');
    return data;
  },
};

export const analyticsApi = {
  getAnalytics: async (): Promise<AnalyticsData> => {
    const { data } = await api.get('/analytics');
    return data;
  },
};

export const activityApi = {
  getActivity: async (page = 1, limit = 50): Promise<ActivityListResponse> => {
    const { data } = await api.get('/activity', { params: { page, limit } });
    return data;
  },
  clearActivity: async (): Promise<{ message: string; deletedCount: number }> => {
    const { data } = await api.delete('/activity');
    return data;
  },
};
