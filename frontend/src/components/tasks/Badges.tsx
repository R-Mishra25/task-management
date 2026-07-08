import { cn } from '@/lib/utils';
import type { TaskStatus, TaskPriority } from '@/types';
import { Badge } from '@/components/ui/badge';

const statusStyles: Record<TaskStatus, string> = {
  Pending: 'bg-muted text-muted-foreground',
  'In Progress': 'bg-primary/10 text-primary',
  Completed: 'bg-success/10 text-success',
  Cancelled: 'bg-destructive/10 text-destructive',
};

const priorityStyles: Record<TaskPriority, string> = {
  Low: 'bg-muted text-muted-foreground',
  Medium: 'bg-warning/10 text-warning',
  High: 'bg-orange-500/10 text-orange-500',
  Critical: 'bg-destructive/10 text-destructive',
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return <Badge className={cn('font-medium', statusStyles[status])}>{status}</Badge>;
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <Badge className={cn('font-medium', priorityStyles[priority])}>{priority}</Badge>;
}
