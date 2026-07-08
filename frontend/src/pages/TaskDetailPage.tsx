import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Clock, FileText, Tag } from 'lucide-react';
import { useTask } from '@/hooks/use-tasks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge, PriorityBadge } from '@/components/tasks/Badges';
import { PageLoader } from '@/components/common/Skeletons';
import { ActivityTimeline } from '@/components/dashboard/ActivityTimeline';

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = useTask(id);

  if (isLoading) return <PageLoader />;
  if (!data) return <p className="text-center text-muted-foreground">Task not found</p>;

  const task = data.task;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" onClick={() => navigate('/tasks')} className="mb-2">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Tasks
      </Button>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="text-xl">{task.title}</CardTitle>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <StatusBadge status={task.status} />
                  <PriorityBadge priority={task.priority} />
                  <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                    {task.category}
                  </span>
                </div>
              </div>
              <Button variant="outline" onClick={() => navigate(`/tasks/${task._id}/edit`)}>
                Edit
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {task.description && (
              <div>
                <h4 className="mb-1 text-sm font-medium text-muted-foreground">Description</h4>
                <p className="text-sm leading-relaxed">{task.description}</p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {task.startDate && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Start:</span>
                  <span>{new Date(task.startDate).toLocaleDateString('en-US', { dateStyle: 'medium' })}</span>
                </div>
              )}
              {task.dueDate && (
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Due:</span>
                  <span>{new Date(task.dueDate).toLocaleDateString('en-US', { dateStyle: 'medium' })}</span>
                </div>
              )}
            </div>

            {task.notes && (
              <div>
                <h4 className="mb-1 flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                  <FileText className="h-4 w-4" />
                  Notes
                </h4>
                <p className="rounded-lg bg-muted p-3 text-sm leading-relaxed">{task.notes}</p>
              </div>
            )}

            <div className="flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
              <Tag className="h-3 w-3" />
              Created {new Date(task.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}
              {task.updatedAt !== task.createdAt && (
                <span className="ml-2">· Updated {new Date(task.updatedAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}</span>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <ActivityTimeline limit={20} />
        </CardContent>
      </Card>
    </div>
  );
}
