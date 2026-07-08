import { ActivityTimeline } from '@/components/dashboard/ActivityTimeline';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function ActivityPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Activity Timeline</h1>
        <p className="text-sm text-muted-foreground">Track all your task-related actions</p>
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
