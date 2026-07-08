import { ActivityLog } from '../models/ActivityLog.js';

export async function getActivityLogs(userId, page = 1, limit = 50) {
  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    ActivityLog.find({ userId })
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit)
      .populate('taskId', 'title'),
    ActivityLog.countDocuments({ userId }),
  ]);

  return { logs, total, page, pages: Math.ceil(total / limit) };
}

export async function clearActivityLogs(userId) {
  const result = await ActivityLog.deleteMany({ userId });
  return result.deletedCount || 0;
}
