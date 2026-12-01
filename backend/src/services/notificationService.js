import { query } from '../config/db.js';
import { emitToUser } from '../socket/socketHandler.js';
import { sendNotificationEmail } from './emailService.js';

export async function createNotification({
  userId,
  type,
  title,
  message,
  referenceType = null,
  referenceId = null,
  emailTo = null,
  conn = null,
}) {
  const executor = conn
    ? (sql, params) => conn.execute(sql, params).then(([rows]) => rows)
    : query;

  const result = await executor(
    `INSERT INTO notifications (user_id, type, title, message, reference_type, reference_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, type, title, message, referenceType, referenceId]
  );

  const notification = {
    id: result.insertId,
    user_id: userId,
    type,
    title,
    message,
    reference_type: referenceType,
    reference_id: referenceId,
    is_read: 0,
    created_at: new Date().toISOString(),
  };

  emitToUser(userId, 'notification:new', notification);

  if (emailTo) {
    sendNotificationEmail({
      to: emailTo,
      subject: title,
      text: message,
    });
  }

  return notification;
}
