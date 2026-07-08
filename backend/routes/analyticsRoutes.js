import { Router } from 'express';
import { getAnalyticsData } from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, getAnalyticsData);

export default router;
