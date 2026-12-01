import { Router } from 'express';
import {
  createClaim,
  getClaimsForItem,
  getMyClaims,
  getReceivedClaims,
  reviewClaim,
} from '../controllers/claimController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validateCreateClaim, validateReviewClaim } from '../validators/claimValidator.js';

const router = Router();

router.use(authenticate);

router.post('/', validateCreateClaim, createClaim);
router.get('/my', getMyClaims);
router.get('/received', getReceivedClaims);
router.get('/item/:itemId', getClaimsForItem);
router.patch('/:id/review', validateReviewClaim, reviewClaim);

export default router;
