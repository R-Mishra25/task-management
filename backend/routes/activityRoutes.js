import { Router } from 'express';
import { clearActivity, getActivity } from '../controllers/activityController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, getActivity);
router.delete('/', protect, clearActivity);

export default router;
