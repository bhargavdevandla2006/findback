import { query } from '../config/db.js';
import { createNotification } from '../services/notificationService.js';
import { emitToUser } from '../socket/socketHandler.js';
import AppError from '../utilities/AppError.js';
import asyncHandler from '../utilities/asyncHandler.js';

export const listConversations = asyncHandler(async (req, res) => {
  const conversations = await query(
    `SELECT * FROM (
       SELECT c.*, i.title AS item_title, i.type AS item_type, i.status AS item_status,
              init.full_name AS initiator_name, rec.full_name AS recipient_name,
              (SELECT m.body FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_message,
              (SELECT m.created_at FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_message_at,
              (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id AND m.sender_id <> ? AND m.is_read = 0) AS unread_count
       FROM conversations c
       JOIN items i ON i.id = c.item_id
       JOIN users init ON init.id = c.initiator_id
       JOIN users rec ON rec.id = c.recipient_id
       WHERE c.initiator_id = ? OR c.recipient_id = ?
     ) AS conversation_summary
     ORDER BY COALESCE(conversation_summary.last_message_at, conversation_summary.created_at) DESC`,
    [req.user.id, req.user.id, req.user.id]
  );

  res.json({ success: true, conversations });
});

export const createOrGetConversation = asyncHandler(async (req, res, next) => {
  const itemId = Number(req.body.item_id);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    return next(new AppError('Valid item_id is required.', 400));
  }

  const items = await query('SELECT id, user_id, title FROM items WHERE id = ? LIMIT 1', [itemId]);
  if (!items.length) {
    return next(new AppError('Item not found.', 404));
  }

  const item = items[0];
  const recipientId = req.body.recipient_id ? Number(req.body.recipient_id) : item.user_id;

  if (recipientId === req.user.id) {
    return next(new AppError('Cannot start a conversation with yourself.', 400));
  }

  const existing = await query(
    `SELECT * FROM conversations
     WHERE item_id = ? AND ((initiator_id = ? AND recipient_id = ?) OR (initiator_id = ? AND recipient_id = ?))
     LIMIT 1`,
    [itemId, req.user.id, recipientId, recipientId, req.user.id]
  );

  if (existing.length) {
    return res.json({ success: true, conversation: existing[0] });
  }

  const claimRows = await query(
    'SELECT id FROM claims WHERE item_id = ? AND (claimant_id = ? OR claimant_id = ?) LIMIT 1',
    [itemId, req.user.id, recipientId]
  );

  const insertRes = await query(
    'INSERT INTO conversations (item_id, claim_id, initiator_id, recipient_id) VALUES (?, ?, ?, ?)',
    [itemId, claimRows[0]?.id || null, req.user.id, recipientId]
  );

  const [conversation] = await query('SELECT * FROM conversations WHERE id = ? LIMIT 1', [
    insertRes.insertId,
  ]);
  res.status(201).json({ success: true, conversation });
});

export const getMessages = asyncHandler(async (req, res, next) => {
  const convId = Number(req.params.id);
  const convs = await query('SELECT * FROM conversations WHERE id = ? LIMIT 1', [convId]);
  if (!convs.length) {
    return next(new AppError('Conversation not found.', 404));
  }

  const conv = convs[0];
  if (conv.initiator_id !== req.user.id && conv.recipient_id !== req.user.id) {
    return next(new AppError('You do not have access to this conversation.', 403));
  }

  await query(
    'UPDATE messages SET is_read = 1 WHERE conversation_id = ? AND sender_id <> ? AND is_read = 0',
    [convId, req.user.id]
  );

  const messages = await query(
    `SELECT m.*, u.full_name AS sender_name, u.role AS sender_role
     FROM messages m
     JOIN users u ON u.id = m.sender_id
     WHERE m.conversation_id = ?
     ORDER BY m.created_at ASC`,
    [convId]
  );

  res.json({ success: true, conversation: conv, messages });
});

export const sendMessage = asyncHandler(async (req, res, next) => {
  const convId = Number(req.params.id);
  const body = String(req.body.body || '').trim();

  if (!body) {
    return next(new AppError('Message body cannot be empty.', 400));
  }

  const convs = await query(
    `SELECT c.*, i.title AS item_title
     FROM conversations c
     JOIN items i ON i.id = c.item_id
     WHERE c.id = ? LIMIT 1`,
    [convId]
  );
  if (!convs.length) {
    return next(new AppError('Conversation not found.', 404));
  }

  const conv = convs[0];
  if (conv.initiator_id !== req.user.id && conv.recipient_id !== req.user.id) {
    return next(new AppError('You do not have access to this conversation.', 403));
  }

  const result = await query(
    'INSERT INTO messages (conversation_id, sender_id, body) VALUES (?, ?, ?)',
    [convId, req.user.id, body]
  );

  const [message] = await query(
    `SELECT m.*, u.full_name AS sender_name, u.role AS sender_role
     FROM messages m
     JOIN users u ON u.id = m.sender_id
     WHERE m.id = ? LIMIT 1`,
    [result.insertId]
  );

  const otherUserId = conv.initiator_id === req.user.id ? conv.recipient_id : conv.initiator_id;
  emitToUser(otherUserId, 'message:new', message);

  await createNotification({
    userId: otherUserId,
    type: 'new_message',
    title: `New message from ${req.user.full_name}`,
    message: `Regarding "${conv.item_title}": ${body.slice(0, 90)}`,
    referenceType: 'conversation',
    referenceId: convId,
  });

  res.status(201).json({ success: true, message });
});
