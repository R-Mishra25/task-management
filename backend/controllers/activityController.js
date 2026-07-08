import { clearActivityLogs, getActivityLogs } from '../services/activityService.js';

export async function getActivity(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 50;
    const result = await getActivityLogs(req.user._id, page, limit);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function clearActivity(req, res, next) {
  try {
    const deletedCount = await clearActivityLogs(req.user._id);
    res.json({ message: 'Activity cleared successfully', deletedCount });
  } catch (error) {
    next(error);
  }
}
