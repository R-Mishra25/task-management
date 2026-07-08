import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { TaskForm } from '@/components/tasks/TaskForm';
import { useCreateTask, useUpdateTask, useTask } from '@/hooks/use-tasks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageLoader } from '@/components/common/Skeletons';
import { getApiError } from '@/lib/api/client';
import { useToast } from '@/hooks/use-toast';
import type { TaskInput } from '@/types';

export function TaskFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { toast } = useToast();

  const { data, isLoading } = useTask(id);
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();

  const handleSubmit = async (formData: TaskInput) => {
    try {
      if (isEdit && id) {
        await updateTask.mutateAsync({ id, data: formData });
        navigate(`/tasks/${id}`);
      } else {
        const result = await createTask.mutateAsync(formData);
        navigate(`/tasks/${result.task._id}`);
      }
    } catch (err) {
      toast({ title: 'Error', description: getApiError(err), variant: 'destructive' });
    }
  };

  if (isEdit && isLoading) return <PageLoader />;
  if (isEdit && !data) return <p className="text-center text-muted-foreground">Task not found</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Button variant="ghost" onClick={() => navigate(-1)}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardHeader>
            <CardTitle>{isEdit ? 'Edit Task' : 'Create New Task'}</CardTitle>
          </CardHeader>
          <CardContent>
            <TaskForm
              initialData={isEdit ? data?.task : undefined}
              onSubmit={handleSubmit}
              isSubmitting={createTask.isPending || updateTask.isPending}
              submitLabel={isEdit ? 'Update Task' : 'Create Task'}
            />
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
