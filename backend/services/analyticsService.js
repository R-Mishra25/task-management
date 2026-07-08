import { Task } from '../models/Task.js';

export async function getAnalytics(userId) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalTasks,
    completedTasks,
    pendingTasks,
    inProgressTasks,
    overdueTasks,
    completedToday,
    completedThisWeek,
    completedThisMonth,
    avgCompletionTimeAgg,
    priorityAgg,
    categoryAgg,
    statusAgg,
    monthlyAgg,
    weeklyTrend,
  ] = await Promise.all([
    Task.countDocuments({ userId, archived: false }),
    Task.countDocuments({ userId, status: 'Completed', archived: false }),
    Task.countDocuments({ userId, status: 'Pending', archived: false }),
    Task.countDocuments({ userId, status: 'In Progress', archived: false }),
    Task.countDocuments({
      userId,
      dueDate: { $lt: todayStart },
      status: { $nin: ['Completed', 'Cancelled'] },
      archived: false,
    }),
    Task.countDocuments({
      userId,
      status: 'Completed',
      completedAt: { $gte: todayStart, $lt: todayEnd },
    }),
    Task.countDocuments({
      userId,
      status: 'Completed',
      completedAt: { $gte: weekStart },
    }),
    Task.countDocuments({
      userId,
      status: 'Completed',
      completedAt: { $gte: monthStart },
    }),
    Task.aggregate([
      {
        $match: {
          userId: userId,
          status: 'Completed',
          completedAt: { $ne: null },
        },
      },
      {
        $group: {
          _id: null,
          avgMs: { $avg: { $subtract: ['$completedAt', '$createdAt'] } },
        },
      },
    ]),
    Task.aggregate([
      { $match: { userId: userId, archived: false } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      { $match: { userId: userId, archived: false } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      { $match: { userId: userId, archived: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      {
        $match: {
          userId: userId,
          status: 'Completed',
          completedAt: { $gte: new Date(now.getFullYear(), now.getMonth() - 11, 1) },
        },
      },
      {
        $group: {
          _id: { year: { $year: '$completedAt' }, month: { $month: '$completedAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Task.aggregate([
      {
        $match: {
          userId: userId,
          status: 'Completed',
          completedAt: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) },
        },
      },
      {
        $group: {
          _id: { $dayOfWeek: '$completedAt' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const activeTasks = pendingTasks + inProgressTasks + completedTasks;
  const completionPercentage =
    activeTasks > 0 ? Math.round((completedTasks / activeTasks) * 100) : 0;

  const productivityScore = Math.min(
    100,
    Math.round(
      (completedToday * 15) +
      (completedThisWeek * 5) +
      (completionPercentage * 0.3) -
      (overdueTasks * 5)
    )
  );

  const avgCompletionMs = avgCompletionTimeAgg[0]?.avgMs || 0;
  const avgCompletionHours = avgCompletionMs > 0 ? Math.round((avgCompletionMs / (1000 * 60 * 60)) * 10) / 10 : 0;

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyProductivity = monthlyAgg.map((m) => ({
    month: `${monthNames[m._id.month - 1]}`,
    completed: m.count,
  }));

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyCompletion = weeklyTrend.map((w) => ({
    day: dayNames[w._id - 1],
    count: w.count,
  }));

  return {
    summary: {
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      overdueTasks,
      completionPercentage,
      productivityScore: Math.max(0, productivityScore),
      completedToday,
      completedThisWeek,
      completedThisMonth,
      avgCompletionHours,
    },
    distributions: {
      byStatus: statusAgg.map((s) => ({ label: s._id, value: s.count })),
      byPriority: priorityAgg.map((p) => ({ label: p._id, value: p.count })),
      byCategory: categoryAgg.map((c) => ({ label: c._id, value: c.count })),
    },
    trends: {
      monthly: monthlyProductivity,
      weekly: weeklyCompletion,
    },
  };
}
