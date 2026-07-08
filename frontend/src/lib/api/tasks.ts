import { api } from './client';
import type { Task, TaskInput, TaskFilters, TaskListResponse } from '../../types';

export const taskApi = {
  list: async (filters: TaskFilters = {}): Promise<TaskListResponse> => {
    const { data } = await api.get('/tasks', { params: filters });
    return data;
  },

  get: async (id: string): Promise<{ task: Task }> => {
    const { data } = await api.get(`/tasks/${id}`);
    return data;
  },

  create: async (task: TaskInput): Promise<{ message: string; task: Task }> => {
    const { data } = await api.post('/tasks', task);
    return data;
  },

  update: async (id: string, task: Partial<TaskInput>): Promise<{ message: string; task: Task }> => {
    const { data } = await api.put(`/tasks/${id}`, task);
    return data;
  },

  delete: async (id: string): Promise<{ message: string }> => {
    const { data } = await api.delete(`/tasks/${id}`);
    return data;
  },

  archive: async (id: string): Promise<{ message: string; task: Task }> => {
    const { data } = await api.patch(`/tasks/${id}/archive`);
    return data;
  },

  restore: async (id: string): Promise<{ message: string; task: Task }> => {
    const { data } = await api.patch(`/tasks/${id}/restore`);
    return data;
  },

  setStatus: async (id: string, status: string): Promise<{ message: string; task: Task }> => {
    const { data } = await api.patch(`/tasks/${id}/status`, { status });
    return data;
  },

  setPriority: async (id: string, priority: string): Promise<{ message: string; task: Task }> => {
    const { data } = await api.patch(`/tasks/${id}/priority`, { priority });
    return data;
  },

  duplicate: async (id: string): Promise<{ message: string; task: Task }> => {
    const { data } = await api.post(`/tasks/${id}/duplicate`);
    return data;
  },
};
