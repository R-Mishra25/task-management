import { useQuery } from '@tanstack/react-query';
import { dashboardApi, analyticsApi, activityApi } from '../lib/api';

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardApi.getDashboard(),
    staleTime: 30_000,
    refetchInterval: 60000,
  });
}

export function useAnalytics() {
  return useQuery({
    queryKey: ['analytics'],
    queryFn: () => analyticsApi.getAnalytics(),
  });
}

export function useActivity(page = 1, limit = 50) {
  return useQuery({
    queryKey: ['activity', page, limit],
    queryFn: () => activityApi.getActivity(page, limit),
    staleTime: 30_000,
  });
}
