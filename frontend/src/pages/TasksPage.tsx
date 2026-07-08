import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Filter, X, CheckSquare } from 'lucide-react';
import { useTasks } from '@/hooks/use-tasks';
import type { TaskStatus, TaskPriority, TaskCategory, TaskFilters } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TaskCard } from '@/components/tasks/TaskCard';
import { TaskListSkeleton } from '@/components/common/Skeletons';
import { EmptyState } from '@/components/common/EmptyState';

const STATUSES: (TaskStatus | 'all')[] = ['all', 'Pending', 'In Progress', 'Completed', 'Cancelled'];
const PRIORITIES: (TaskPriority | 'all')[] = ['all', 'Low', 'Medium', 'High', 'Critical'];
const CATEGORIES: (TaskCategory | 'all')[] = ['all', 'Study', 'Development', 'Office', 'Personal', 'Health', 'Finance', 'Others'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'dueDate', label: 'Due Date' },
  { value: 'priority', label: 'Priority' },
  { value: 'recentlyUpdated', label: 'Recently Updated' },
];

export function TasksPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<TaskStatus | 'all'>('all');
  const [priority, setPriority] = useState<TaskPriority | 'all'>('all');
  const [category, setCategory] = useState<TaskCategory | 'all'>('all');
  const [archived, setArchived] = useState<'active' | 'archived' | 'all'>('active');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [showFilters, setShowFilters] = useState(false);

  const filters: TaskFilters = useMemo(
    () => ({
      search: search || undefined,
      status: status === 'all' ? undefined : status,
      priority: priority === 'all' ? undefined : priority,
      category: category === 'all' ? undefined : category,
      archived: archived === 'all' ? undefined : archived === 'archived',
      sortBy: sortBy as TaskFilters['sortBy'],
    }),
    [search, status, priority, category, archived, sortBy]
  );

  const { data, isLoading } = useTasks(filters);
  const hasActiveFilters = search || status !== 'all' || priority !== 'all' || category !== 'all' || archived !== 'active';

  const clearFilters = () => {
    setSearch('');
    setStatus('all');
    setPriority('all');
    setCategory('all');
    setArchived('active');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tasks</h1>
          <p className="text-sm text-muted-foreground">Manage all your tasks</p>
        </div>
        <Button onClick={() => navigate('/tasks/new')}>
          <Plus className="mr-2 h-4 w-4" />
          New Task
        </Button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by title, description, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button
          variant={showFilters ? 'default' : 'outline'}
          onClick={() => setShowFilters(!showFilters)}
          className="shrink-0"
        >
          <Filter className="mr-2 h-4 w-4" />
          Filters
        </Button>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Filter Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <Card className="p-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Status</label>
                  <Select value={status} onValueChange={(v) => setStatus(v as TaskStatus | 'all')}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>{s === 'all' ? 'All Statuses' : s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Priority</label>
                  <Select value={priority} onValueChange={(v) => setPriority(v as TaskPriority | 'all')}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {PRIORITIES.map((p) => (
                        <SelectItem key={p} value={p}>{p === 'all' ? 'All Priorities' : p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Category</label>
                  <Select value={category} onValueChange={(v) => setCategory(v as TaskCategory | 'all')}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>{c === 'all' ? 'All Categories' : c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Archived</label>
                  <Select value={archived} onValueChange={(v) => setArchived(v as 'active' | 'archived' | 'all')}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active Tasks</SelectItem>
                      <SelectItem value="archived">Archived Only</SelectItem>
                      <SelectItem value="all">All</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="mt-3">
                  <X className="mr-1 h-3 w-3" />
                  Clear filters
                </Button>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Task List */}
      {isLoading ? (
        <TaskListSkeleton />
      ) : !data || data.tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={hasActiveFilters ? 'No tasks match your filters' : 'No tasks yet'}
          description={hasActiveFilters ? 'Try adjusting your filters' : 'Create your first task to get started'}
          action={
            !hasActiveFilters && (
              <Button onClick={() => navigate('/tasks/new')}>
                <Plus className="mr-2 h-4 w-4" />
                Create Task
              </Button>
            )
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{data.total} task{data.total !== 1 ? 's' : ''}</p>
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {data.tasks.map((task) => (
                <TaskCard key={task._id} task={task} />
              ))}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
}
