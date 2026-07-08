import { motion } from 'framer-motion';
import {
  MoreVertical,
  Archive,
  RotateCcw as Restore,
  Trash2,
  Copy,
  Edit,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Task } from '@/types';
import { Card } from '@/components/ui/card';
import { StatusBadge, PriorityBadge } from './Badges';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import {
  useDeleteTask,
  useArchiveTask,
  useRestoreTask,
  useDuplicateTask,
  useSetTaskStatus,
} from '@/hooks/use-tasks';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const deleteTask = useDeleteTask();
  const archiveTask = useArchiveTask();
  const restoreTask = useRestoreTask();
  const duplicateTask = useDuplicateTask();
  const setStatus = useSetTaskStatus();

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const isCompleted = task.status === 'Completed';
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = dueDate && dueDate < new Date() && !isCompleted && task.status !== 'Cancelled';

  const handleToggleComplete = () => {
    setStatus.mutate({ id: task._id, status: isCompleted ? 'Pending' : 'Completed' });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={cn('p-4 transition-shadow hover:shadow-md', task.archived && 'opacity-60')}>
        <div className="flex items-start gap-3">
          <button
            onClick={handleToggleComplete}
            className="mt-0.5 shrink-0"
            aria-label="Toggle complete"
          >
            {isCompleted ? (
              <CheckCircle2 className="h-5 w-5 text-success" />
            ) : (
              <Circle className="h-5 w-5 text-muted-foreground hover:text-primary" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3
                className={cn(
                  'cursor-pointer font-medium leading-tight hover:text-primary',
                  isCompleted && 'line-through text-muted-foreground'
                )}
                onClick={() => navigate(`/tasks/${task._id}`)}
              >
                {task.title}
              </h3>
              <div className="relative shrink-0" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="rounded-md p-1 text-muted-foreground hover:bg-accent"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute right-0 top-full z-10 mt-1 w-44 overflow-hidden rounded-lg border border-border bg-popover shadow-lg"
                  >
                    <button
                      onClick={() => { setMenuOpen(false); navigate(`/tasks/${task._id}/edit`); }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
                    >
                      <Edit className="h-4 w-4" /> Edit
                    </button>
                    <button
                      onClick={() => { setMenuOpen(false); duplicateTask.mutate(task._id); }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
                    >
                      <Copy className="h-4 w-4" /> Duplicate
                    </button>
                    {task.archived ? (
                      <button
                        onClick={() => { setMenuOpen(false); restoreTask.mutate(task._id); }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
                      >
                        <Restore className="h-4 w-4" /> Restore
                      </button>
                    ) : (
                      <button
                        onClick={() => { setMenuOpen(false); archiveTask.mutate(task._id); }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-accent"
                      >
                        <Archive className="h-4 w-4" /> Archive
                      </button>
                    )}
                    <button
                      onClick={() => { setMenuOpen(false); setDeleteOpen(true); }}
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" /> Delete
                    </button>
                  </motion.div>
                )}
              </div>
            </div>

            {task.description && (
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{task.description}</p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
              <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                {task.category}
              </span>
              {dueDate && (
                <span
                  className={cn(
                    'flex items-center gap-1 text-xs',
                    isOverdue ? 'text-destructive' : 'text-muted-foreground'
                  )}
                >
                  {isOverdue ? <Clock className="h-3 w-3" /> : <Calendar className="h-3 w-3" />}
                  {dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              )}
              {task.archived && (
                <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  Archived
                </span>
              )}
            </div>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Task"
        description="Are you sure you want to delete this task? This action cannot be undone."
        confirmText="Delete"
        destructive
        onConfirm={() => {
          deleteTask.mutate(task._id);
          setDeleteOpen(false);
        }}
      />
    </motion.div>
  );
}
