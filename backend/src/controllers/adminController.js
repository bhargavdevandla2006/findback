import { query } from '../config/db.js';
import AppError from '../utilities/AppError.js';
import asyncHandler from '../utilities/asyncHandler.js';

export const getAdminAnalytics = asyncHandler(async (_req, res) => {
  const [userStats] = await query(
    `SELECT
       COUNT(*) AS "totalUsers",
       SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) AS "activeUsers",
       SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) AS students,
       SUM(CASE WHEN role = 'finder' THEN 1 ELSE 0 END) AS finders,
       SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) AS admins
     FROM users`
  );

  const [itemStats] = await query(
    `SELECT
       COUNT(*) AS "totalItems",
       SUM(CASE WHEN type = 'lost' THEN 1 ELSE 0 END) AS "lostItems",
       SUM(CASE WHEN type = 'found' THEN 1 ELSE 0 END) AS "foundItems",
       SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) AS "returnedItems",
       SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END) AS "openItems"
     FROM items`
  );

  const [claimStats] = await query(
    `SELECT
       COUNT(*) AS "totalClaims",
       SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS "pendingClaims",
       SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS "approvedClaims",
       SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS "rejectedClaims"
     FROM claims`
  );

  const itemsByCategory = await query(
    `SELECT c.name, COUNT(i.id) AS count
     FROM categories c
     LEFT JOIN items i ON i.category_id = c.id
     GROUP BY c.id, c.name
     ORDER BY count DESC`
  );

  const statusDistribution = await query(
    `SELECT status AS name, COUNT(*) AS value
     FROM items
     GROUP BY status`
  );

  res.json({
    success: true,
    analytics: {
      users: {
        total: Number(userStats.totalUsers || 0),
        active: Number(userStats.activeUsers || 0),
        students: Number(userStats.students || 0),
        finders: Number(userStats.finders || 0),
        admins: Number(userStats.admins || 0),
      },
      items: {
        total: Number(itemStats.totalItems || 0),
        lost: Number(itemStats.lostItems || 0),
        found: Number(itemStats.foundItems || 0),
        returned: Number(itemStats.returnedItems || 0),
        open: Number(itemStats.openItems || 0),
      },
      claims: {
        total: Number(claimStats.totalClaims || 0),
        pending: Number(claimStats.pendingClaims || 0),
        approved: Number(claimStats.approvedClaims || 0),
        rejected: Number(claimStats.rejectedClaims || 0),
      },
      itemsByCategory: itemsByCategory.map((r) => ({ name: r.name, count: Number(r.count || 0) })),
      statusDistribution: statusDistribution.map((r) => ({ name: r.name, value: Number(r.value || 0) })),
    },
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const search = req.query.q ? `%${String(req.query.q).trim()}%` : null;
  const sql = search
    ? `SELECT id, full_name, email, role, phone, department_or_community, is_active, created_at
       FROM users
       WHERE full_name LIKE ? OR email LIKE ?
       ORDER BY created_at DESC`
    : `SELECT id, full_name, email, role, phone, department_or_community, is_active, created_at
       FROM users
       ORDER BY created_at DESC`;

  const users = await query(sql, search ? [search, search] : []);
  res.json({ success: true, users });
});

export const updateUserStatus = asyncHandler(async (req, res, next) => {
  const targetUserId = Number(req.params.id);
  const isActive = req.body.is_active ? 1 : 0;

  if (targetUserId === req.user.id && isActive === 0) {
    return next(new AppError('You cannot deactivate your own admin account.', 400));
  }

  const result = await query('UPDATE users SET is_active = ? WHERE id = ?', [isActive, targetUserId]);
  if (result.affectedRows === 0) {
    return next(new AppError('User not found.', 404));
  }

  res.json({
    success: true,
    message: isActive ? 'User account activated.' : 'User account deactivated.',
  });
});

export const updateUserRole = asyncHandler(async (req, res, next) => {
  const targetUserId = Number(req.params.id);
  const role = String(req.body.role || '').trim().toLowerCase();

  if (!['student', 'finder', 'admin'].includes(role)) {
    return next(new AppError('Invalid role specified.', 400));
  }
  if (targetUserId === req.user.id && role !== 'admin') {
    return next(new AppError('You cannot downgrade your own admin role.', 400));
  }

  const result = await query('UPDATE users SET role = ? WHERE id = ?', [role, targetUserId]);
  if (result.affectedRows === 0) {
    return next(new AppError('User not found.', 404));
  }

  res.json({ success: true, message: `User role updated to ${role}.` });
});

export const listAllClaims = asyncHandler(async (req, res) => {
  const status = req.query.status ? String(req.query.status).toLowerCase() : null;
  const where = status && ['pending', 'approved', 'rejected', 'cancelled'].includes(status)
    ? 'WHERE cl.status = ?'
    : '';
  const params = where ? [status] : [];

  const claims = await query(
    `SELECT cl.*, i.title AS item_title, i.type AS item_type, i.status AS item_status,
            claimant.full_name AS claimant_name, claimant.email AS claimant_email,
            owner.full_name AS item_owner_name
     FROM claims cl
     JOIN items i ON i.id = cl.item_id
     JOIN users claimant ON claimant.id = cl.claimant_id
     JOIN users owner ON owner.id = i.user_id
     ${where}
     ORDER BY cl.created_at DESC`,
    params
  );

  res.json({ success: true, claims });
});
