import { Router } from 'express';
import {
  createOrGetConversation,
  getMessages,
  listConversations,
  sendMessage,
} from '../controllers/conversationController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', listConversations);
router.post('/', createOrGetConversation);
router.get('/:id/messages', getMessages);
router.post('/:id/messages', sendMessage);

export default router;
