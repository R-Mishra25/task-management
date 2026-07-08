import { getAnalytics } from '../services/analyticsService.js';

export async function getAnalyticsData(req, res, next) {
  try {
    const data = await getAnalytics(req.user._id);
    res.json(data);
  } catch (error) {
    next(error);
  }
}
