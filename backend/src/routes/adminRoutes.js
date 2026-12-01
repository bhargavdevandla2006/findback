import { Router } from 'express';
import {
  getAdminAnalytics,
  listAllClaims,
  listUsers,
  updateUserRole,
  updateUserStatus,
} from '../controllers/adminController.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate, authorizeRoles('admin'));

router.get('/analytics', getAdminAnalytics);
router.get('/users', listUsers);
router.patch('/users/:id/status', updateUserStatus);
router.patch('/users/:id/role', updateUserRole);
router.get('/claims', listAllClaims);

export default router;
