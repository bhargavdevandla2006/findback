import { Router } from 'express';
import {
  createItem,
  deleteItem,
  getItemById,
  getItemMatches,
  getMyItems,
  listItems,
  updateItem,
  updateItemStatus,
} from '../controllers/itemController.js';
import { authenticate, optionalAuth } from '../middleware/authMiddleware.js';
import { uploadSingleImage } from '../middleware/uploadMiddleware.js';
import { validateItemPayload, validateItemStatus } from '../validators/itemValidator.js';

const router = Router();

router.get('/', listItems);
router.get('/my', authenticate, getMyItems);
router.get('/:id', optionalAuth, getItemById);
router.get('/:id/matches', getItemMatches);
router.post('/', authenticate, uploadSingleImage, validateItemPayload, createItem);
router.put('/:id', authenticate, uploadSingleImage, validateItemPayload, updateItem);
router.patch('/:id/status', authenticate, validateItemStatus, updateItemStatus);
router.delete('/:id', authenticate, deleteItem);

export default router;
