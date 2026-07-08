import { getDashboardData } from '../services/dashboardService.js';

export async function getDashboard(req, res, next) {
  try {
    const data = await getDashboardData(req.user._id);
    res.json(data);
  } catch (error) {
    next(error);
  }
}
