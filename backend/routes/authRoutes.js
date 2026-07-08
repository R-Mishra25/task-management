import { Router } from 'express';
import { register, login, logout, getMyProfile, updateProfile, updatePassword } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { validate } from '../middleware/validate.js';
import { registerSchema, loginSchema, updateProfileSchema, changePasswordSchema } from '../validators/authValidators.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/logout', protect, logout);

router.get('/profile', protect, getMyProfile);
router.put('/profile', protect, validate(updateProfileSchema), updateProfile);
router.put('/profile/password', protect, validate(changePasswordSchema), updatePassword);

export default router;
