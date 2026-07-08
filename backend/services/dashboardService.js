import { Task } from '../models/Task.js';

export async function getDashboardData(userId) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalTasks,
    pendingTasks,
    inProgressTasks,
    completedTasks,
    cancelledTasks,
    overdueTasks,
    archivedTasks,
    todaysTasks,
    upcomingTasks,
    completedToday,
    completedThisWeek,
    completedThisMonth,
    statusAgg,
    categoryAgg,
    monthlyAgg,
  ] = await Promise.all([
    Task.countDocuments({ userId, archived: false }),
    Task.countDocuments({ userId, status: 'Pending', archived: false }),
    Task.countDocuments({ userId, status: 'In Progress', archived: false }),
    Task.countDocuments({ userId, status: 'Completed', archived: false }),
    Task.countDocuments({ userId, status: 'Cancelled', archived: false }),
    Task.countDocuments({
      userId,
      dueDate: { $lt: todayStart },
      status: { $nin: ['Completed', 'Cancelled'] },
      archived: false,
    }),
    Task.countDocuments({ userId, archived: true }),
    Task.find({
      userId,
      dueDate: { $gte: todayStart, $lt: todayEnd },
      archived: false,
      status: { $nin: ['Completed', 'Cancelled'] },
    }).sort({ priority: 1 }),
    Task.find({
      userId,
      dueDate: { $gt: todayEnd },
      archived: false,
      status: { $nin: ['Completed', 'Cancelled'] },
    })
      .sort({ dueDate: 1 })
      .limit(10),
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
      { $match: { userId: userId, archived: false } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      { $match: { userId: userId, archived: false } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      {
        $match: {
          userId: userId,
          status: 'Completed',
          completedAt: {
            $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1),
          },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$completedAt' },
            month: { $month: '$completedAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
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

  const statusDistribution = statusAgg.map((s) => ({ status: s._id, count: s.count }));
  const categoryDistribution = categoryAgg.map((c) => ({ category: c._id, count: c.count }));

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyProductivity = monthlyAgg.map((m) => ({
    month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
    completed: m.count,
  }));

  return {
    stats: {
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      cancelledTasks,
      overdueTasks,
      archivedTasks,
    },
    todaysTasks,
    upcomingTasks,
    analytics: {
      completionPercentage,
      productivityScore: Math.max(0, productivityScore),
      completedToday,
      completedThisWeek,
      completedThisMonth,
      overdueTasks,
    },
    charts: {
      statusDistribution,
      categoryDistribution,
      monthlyProductivity,
    },
  };
}
