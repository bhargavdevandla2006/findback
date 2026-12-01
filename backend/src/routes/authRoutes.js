import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { changePassword, getMe, login, register, updateProfile } from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  validateLogin,
  validatePasswordChange,
  validateProfileUpdate,
  validateRegister,
} from '../validators/authValidator.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in a few minutes.',
  },
});

router.post('/register', authLimiter, validateRegister, register);
router.post('/login', authLimiter, validateLogin, login);
router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, validateProfileUpdate, updateProfile);
router.put('/password', authenticate, validatePasswordChange, changePassword);

export default router;
