import { Task } from '../models/Task.js';

const STATUS_ORDER = ['Pending', 'In Progress', 'Completed', 'Cancelled'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function countByStatus(statusCounts, status) {
  return statusCounts.find((item) => item._id === status)?.count || 0;
}

export async function getDashboardData(userId) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - now.getDay());
  weekStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthlyStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [dashboard] = await Task.aggregate([
    { $match: { userId } },
    {
      $facet: {
        statusCounts: [
          { $match: { archived: false } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ],
        categoryDistribution: [
          { $match: { archived: false } },
          { $group: { _id: '$category', count: { $sum: 1 } } },
          { $project: { _id: 0, category: '$_id', count: 1 } },
        ],
        archivedCount: [
          { $match: { archived: true } },
          { $count: 'count' },
        ],
        overdueCount: [
          {
            $match: {
              dueDate: { $lt: todayStart },
              status: { $nin: ['Completed', 'Cancelled'] },
              archived: false,
            },
          },
          { $count: 'count' },
        ],
        completedTodayCount: [
          { $match: { status: 'Completed', completedAt: { $gte: todayStart, $lt: todayEnd } } },
          { $count: 'count' },
        ],
        completedThisWeekCount: [
          { $match: { status: 'Completed', completedAt: { $gte: weekStart } } },
          { $count: 'count' },
        ],
        completedThisMonthCount: [
          { $match: { status: 'Completed', completedAt: { $gte: monthStart } } },
          { $count: 'count' },
        ],
        todaysTasks: [
          {
            $match: {
              dueDate: { $gte: todayStart, $lt: todayEnd },
              archived: false,
              status: { $nin: ['Completed', 'Cancelled'] },
            },
          },
          { $sort: { priority: 1, dueDate: 1 } },
          { $limit: 5 },
        ],
        upcomingTasks: [
          {
            $match: {
              dueDate: { $gt: todayEnd },
              archived: false,
              status: { $nin: ['Completed', 'Cancelled'] },
            },
          },
          { $sort: { dueDate: 1 } },
          { $limit: 5 },
        ],
        monthlyProductivity: [
          { $match: { status: 'Completed', completedAt: { $gte: monthlyStart } } },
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
        ],
      },
    },
  ]).allowDiskUse(false);

  const statusCounts = dashboard?.statusCounts || [];
  const pendingTasks = countByStatus(statusCounts, 'Pending');
  const inProgressTasks = countByStatus(statusCounts, 'In Progress');
  const completedTasks = countByStatus(statusCounts, 'Completed');
  const cancelledTasks = countByStatus(statusCounts, 'Cancelled');
  const totalTasks = statusCounts.reduce((sum, item) => sum + item.count, 0);
  const archivedTasks = dashboard?.archivedCount?.[0]?.count || 0;
  const overdueTasks = dashboard?.overdueCount?.[0]?.count || 0;
  const completedToday = dashboard?.completedTodayCount?.[0]?.count || 0;
  const completedThisWeek = dashboard?.completedThisWeekCount?.[0]?.count || 0;
  const completedThisMonth = dashboard?.completedThisMonthCount?.[0]?.count || 0;

  const activeTasks = pendingTasks + inProgressTasks + completedTasks;
  const completionPercentage = activeTasks > 0 ? Math.round((completedTasks / activeTasks) * 100) : 0;
  const productivityScore = Math.min(
    100,
    Math.round((completedToday * 15) + (completedThisWeek * 5) + (completionPercentage * 0.3) - (overdueTasks * 5))
  );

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
    todaysTasks: dashboard?.todaysTasks || [],
    upcomingTasks: dashboard?.upcomingTasks || [],
    analytics: {
      completionPercentage,
      productivityScore: Math.max(0, productivityScore),
      completedToday,
      completedThisWeek,
      completedThisMonth,
      overdueTasks,
    },
    charts: {
      statusDistribution: STATUS_ORDER.map((status) => ({ status, count: countByStatus(statusCounts, status) })),
      categoryDistribution: dashboard?.categoryDistribution || [],
      monthlyProductivity: (dashboard?.monthlyProductivity || []).map((m) => ({
        month: `${MONTH_NAMES[m._id.month - 1]} ${m._id.year}`,
        completed: m.count,
      })),
    },
  };
}
