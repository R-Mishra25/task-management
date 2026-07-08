import { motion } from 'framer-motion';
import {
  CheckSquare,
  Clock,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Archive,
  TrendingUp,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDashboard } from '@/hooks/use-api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader, CardSkeleton, ChartSkeleton } from '@/components/common/Skeletons';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge, PriorityBadge } from '@/components/tasks/Badges';
import { ActivityTimeline } from '@/components/dashboard/ActivityTimeline';
import {
  StatusChart,
  CategoryChart,
  ProductivityChart,
} from '@/components/dashboard/Charts';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number;
  color: string;
  delay: number;
}

function StatCard({ icon: Icon, label, value, color, delay }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
    >
      <Card className="overflow-hidden">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-1 text-2xl font-bold">{value}</p>
            </div>
            <div className={cn('flex h-11 w-11 items-center justify-center rounded-lg', color)}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function DashboardPage() {
  const { data, isLoading } = useDashboard();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Overview of your task management</p>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  if (!data) return <PageLoader />;

  const { stats, analytics, charts, todaysTasks, upcomingTasks } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of your task management</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={CheckSquare} label="Total Tasks" value={stats.totalTasks} color="bg-primary/10 text-primary" delay={0} />
        <StatCard icon={Clock} label="Pending" value={stats.pendingTasks} color="bg-muted text-muted-foreground" delay={0.05} />
        <StatCard icon={Loader2} label="In Progress" value={stats.inProgressTasks} color="bg-warning/10 text-warning" delay={0.1} />
        <StatCard icon={CheckCircle2} label="Completed" value={stats.completedTasks} color="bg-success/10 text-success" delay={0.15} />
        <StatCard icon={AlertCircle} label="Overdue" value={stats.overdueTasks} color="bg-destructive/10 text-destructive" delay={0.2} />
        <StatCard icon={Archive} label="Archived" value={stats.archivedTasks} color="bg-muted text-muted-foreground" delay={0.25} />
      </div>

      {/* Productivity & Completion */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <TrendingUp className="h-4 w-4" />
              Productivity Score
            </div>
            <p className="mt-2 text-3xl font-bold text-primary">{analytics.productivityScore}</p>
            <p className="text-xs text-muted-foreground">out of 100</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4" />
              Completion Rate
            </div>
            <p className="mt-2 text-3xl font-bold text-success">{analytics.completionPercentage}%</p>
            <p className="text-xs text-muted-foreground">of active tasks</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              Completed Today
            </div>
            <p className="mt-2 text-3xl font-bold">{analytics.completedToday}</p>
            <p className="text-xs text-muted-foreground">tasks today</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckSquare className="h-4 w-4" />
              This Week
            </div>
            <p className="mt-2 text-3xl font-bold">{analytics.completedThisWeek}</p>
            <p className="text-xs text-muted-foreground">tasks this week</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Task Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusChart data={charts.statusDistribution} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Category Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryChart data={charts.categoryDistribution} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Monthly Productivity</CardTitle>
        </CardHeader>
        <CardContent>
          <ProductivityChart data={charts.monthlyProductivity} />
        </CardContent>
      </Card>

      {/* Today's Tasks & Upcoming */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Today's Tasks</CardTitle>
            <Link to="/tasks" className="text-xs text-primary hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {todaysTasks.length === 0 ? (
              <EmptyState icon={CheckCircle2} title="No tasks for today" description="You're all caught up!" />
            ) : (
              <div className="space-y-2">
                {todaysTasks.slice(0, 5).map((task) => (
                  <Link
                    key={task._id}
                    to={`/tasks/${task._id}`}
                    className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:bg-accent"
                  >
                    <span className="text-sm font-medium">{task.title}</span>
                    <div className="flex items-center gap-2">
                      <PriorityBadge priority={task.priority} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Upcoming Tasks</CardTitle>
            <Link to="/tasks" className="text-xs text-primary hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {upcomingTasks.length === 0 ? (
              <EmptyState icon={Calendar} title="No upcoming tasks" description="No tasks scheduled for the future." />
            ) : (
              <div className="space-y-2">
                {upcomingTasks.slice(0, 5).map((task) => (
                  <Link
                    key={task._id}
                    to={`/tasks/${task._id}`}
                    className="flex items-center justify-between rounded-lg border border-border p-3 transition-colors hover:bg-accent"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{task.title}</p>
                      {task.dueDate && (
                        <p className="text-xs text-muted-foreground">
                          {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      )}
                    </div>
                    <StatusBadge status={task.status} />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Recent Activity</CardTitle>
          <Link to="/activity" className="flex items-center gap-1 text-xs text-primary hover:underline">
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </CardHeader>
        <CardContent>
          <ActivityTimeline />
        </CardContent>
      </Card>
    </div>
  );
}
