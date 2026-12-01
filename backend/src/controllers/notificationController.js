import { query } from '../config/db.js';
import AppError from '../utilities/AppError.js';
import asyncHandler from '../utilities/asyncHandler.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await query(
    `SELECT * FROM notifications
     WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT 60`,
    [req.user.id]
  );

  const [unreadRow] = await query(
    'SELECT COUNT(*) AS "unreadCount" FROM notifications WHERE user_id = ? AND is_read = 0',
    [req.user.id]
  );

  res.json({
    success: true,
    notifications,
    unreadCount: Number(unreadRow.unreadCount || 0),
  });
});

export const markNotificationRead = asyncHandler(async (req, res, next) => {
  const notificationId = Number(req.params.id);
  const result = await query(
    'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
    [notificationId, req.user.id]
  );

  if (result.affectedRows === 0) {
    return next(new AppError('Notification not found.', 404));
  }

  res.json({ success: true, message: 'Notification marked as read.' });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await query('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0', [
    req.user.id,
  ]);
  res.json({ success: true, message: 'All notifications marked as read.' });
});
