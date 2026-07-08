import { motion } from 'framer-motion';
import {
  Plus,
  Edit3,
  Trash2,
  Archive,
  RotateCcw,
  ArrowUpDown,
  CheckCircle,
  Copy,
  XCircle,
  StickyNote,
} from 'lucide-react';
import { useActivity } from '@/hooks/use-api';
import type { ActivityLog, ActivityAction } from '@/types';
import { cn } from '@/lib/utils';

const actionConfig: Record<ActivityAction, { icon: typeof Plus; color: string; label: string }> = {
  created_task: { icon: Plus, color: 'bg-primary/10 text-primary', label: 'Created Task' },
  updated_task: { icon: Edit3, color: 'bg-muted text-muted-foreground', label: 'Updated Task' },
  deleted_task: { icon: Trash2, color: 'bg-destructive/10 text-destructive', label: 'Deleted Task' },
  archived_task: { icon: Archive, color: 'bg-muted text-muted-foreground', label: 'Archived Task' },
  restored_task: { icon: RotateCcw, color: 'bg-primary/10 text-primary', label: 'Restored Task' },
  changed_priority: { icon: ArrowUpDown, color: 'bg-warning/10 text-warning', label: 'Changed Priority' },
  changed_status: { icon: ArrowUpDown, color: 'bg-primary/10 text-primary', label: 'Changed Status' },
  completed_task: { icon: CheckCircle, color: 'bg-success/10 text-success', label: 'Completed Task' },
  duplicated_task: { icon: Copy, color: 'bg-muted text-muted-foreground', label: 'Duplicated Task' },
  cancelled_task: { icon: XCircle, color: 'bg-destructive/10 text-destructive', label: 'Cancelled Task' },
  updated_notes: { icon: StickyNote, color: 'bg-muted text-muted-foreground', label: 'Updated Notes' },
};

function ActivityItem({ log, index }: { log: ActivityLog; index: number }) {
  const config = actionConfig[log.action] || actionConfig.updated_task;
  const Icon = config.icon;
  const time = new Date(log.timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.3) }}
      className="flex gap-3"
    >
      <div className="flex flex-col items-center">
        <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', config.color)}>
          <Icon className="h-4 w-4" />
        </div>
        {index < 9 && <div className="w-px flex-1 bg-border" />}
      </div>
      <div className="flex-1 pb-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium">{config.label}</p>
          <span className="text-xs text-muted-foreground">{time}</span>
        </div>
        {(log.oldValue || log.newValue) && (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {log.oldValue && <span>{log.oldValue}</span>}
            {log.oldValue && log.newValue && <span> → </span>}
            {log.newValue && <span className="font-medium text-foreground">{log.newValue}</span>}
          </p>
        )}
        {log.task?.title && (
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            "{log.task.title}"
          </p>
        )}
      </div>
    </motion.div>
  );
}

export function ActivityTimeline({ limit = 10 }: { limit?: number }) {
  const { data, isLoading } = useActivity(1, limit);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3 w-32 animate-pulse rounded bg-muted" />
              <div className="h-2 w-48 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!data || data.logs.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No recent activity
      </p>
    );
  }

  return (
    <div>
      {data.logs.map((log, index) => (
        <ActivityItem key={log._id} log={log} index={index} />
      ))}
    </div>
  );
}
