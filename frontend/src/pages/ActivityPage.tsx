import { useQueryClient } from '@tanstack/react-query';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ActivityTimeline } from '@/components/dashboard/ActivityTimeline';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { activityApi } from '@/lib/api';
import type { ActivityListResponse } from '@/types';
import { useState } from 'react';

export function ActivityPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isClearing, setIsClearing] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleClearActivity = async () => {
    setIsClearing(true);
    try {
      await activityApi.clearActivity();
      await queryClient.invalidateQueries({ queryKey: ['activity'] });
      queryClient.setQueriesData({ queryKey: ['activity'] }, (oldData: ActivityListResponse | undefined) => {
        if (!oldData) return oldData;
        return { ...oldData, logs: [], total: 0, pages: 0 };
      });
      toast({ title: 'History cleared', description: 'Your activity history has been removed successfully.' });
    } catch {
      toast({ title: 'Unable to clear history', description: 'Please try again in a moment.', variant: 'destructive' });
    } finally {
      setIsClearing(false);
      setIsDialogOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Activity Timeline</h1>
          <p className="text-sm text-muted-foreground">
            Review recent task actions and keep your history tidy.
          </p>
        </div>
        <ConfirmDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          trigger={
            <Button variant="ghost" size="sm" disabled={isClearing} className="text-muted-foreground hover:text-foreground">
              {isClearing ? 'Clearing...' : 'Clear history'}
            </Button>
          }
          title="Clear activity history"
          description="This will permanently remove your saved activity entries for this account. You can still continue using the app afterward."
          confirmText="Delete history"
          cancelText="Keep history"
          destructive
          onConfirm={handleClearActivity}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <ActivityTimeline limit={100} />
        </CardContent>
      </Card>
    </div>
  );
}
