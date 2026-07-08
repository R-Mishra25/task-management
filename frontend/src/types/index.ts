export interface User {
  id: string;
  username: string;
}

export interface AuthResponse {
  message: string;
  user: User;
  token: string;
}

export type TaskStatus = 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';
export type TaskCategory =
  | 'Study'
  | 'Development'
  | 'Office'
  | 'Personal'
  | 'Health'
  | 'Finance'
  | 'Others';

export interface Task {
  _id: string;
  userId: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  startDate: string | null;
  dueDate: string | null;
  notes: string;
  archived: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title: string;
  description?: string;
  category?: TaskCategory;
  priority?: TaskPriority;
  status?: TaskStatus;
  startDate?: string | null;
  dueDate?: string | null;
  notes?: string;
}

export interface TaskFilters {
  search?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  category?: TaskCategory;
  archived?: boolean;
  sortBy?: 'newest' | 'oldest' | 'dueDate' | 'priority' | 'recentlyUpdated';
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface TaskListResponse {
  tasks: Task[];
  total: number;
  page: number;
  pages: number;
}

export type ActivityAction =
  | 'created_task'
  | 'updated_task'
  | 'deleted_task'
  | 'archived_task'
  | 'restored_task'
  | 'changed_priority'
  | 'changed_status'
  | 'completed_task'
  | 'duplicated_task'
  | 'cancelled_task'
  | 'updated_notes';

export interface ActivityLog {
  _id: string;
  userId: string;
  taskId: string | null;
  task?: { _id: string; title: string } | null;
  action: ActivityAction;
  oldValue: string | null;
  newValue: string | null;
  timestamp: string;
}

export interface ActivityListResponse {
  logs: ActivityLog[];
  total: number;
  page: number;
  pages: number;
}

export interface DashboardStats {
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  cancelledTasks: number;
  overdueTasks: number;
  archivedTasks: number;
}

export interface DashboardAnalytics {
  completionPercentage: number;
  productivityScore: number;
  completedToday: number;
  completedThisWeek: number;
  completedThisMonth: number;
  overdueTasks: number;
}

export interface DashboardData {
  stats: DashboardStats;
  todaysTasks: Task[];
  upcomingTasks: Task[];
  analytics: DashboardAnalytics;
  charts: {
    statusDistribution: { status: string; count: number }[];
    categoryDistribution: { category: string; count: number }[];
    monthlyProductivity: { month: string; completed: number }[];
  };
}

export interface AnalyticsData {
  summary: {
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    inProgressTasks: number;
    overdueTasks: number;
    completionPercentage: number;
    productivityScore: number;
    completedToday: number;
    completedThisWeek: number;
    completedThisMonth: number;
    avgCompletionHours: number;
  };
  distributions: {
    byStatus: { label: string; value: number }[];
    byPriority: { label: string; value: number }[];
    byCategory: { label: string; value: number }[];
  };
  trends: {
    monthly: { month: string; completed: number }[];
    weekly: { day: string; count: number }[];
  };
}
