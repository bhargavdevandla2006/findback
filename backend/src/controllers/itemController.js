import { query } from '../config/db.js';
import { deleteUploadedImage, saveUploadedImage } from '../middleware/uploadMiddleware.js';
import { findPossibleMatches } from '../services/matchingService.js';
import { createNotification } from '../services/notificationService.js';
import AppError from '../utilities/AppError.js';
import asyncHandler from '../utilities/asyncHandler.js';

const BASE_ITEM_SELECT = `
  SELECT i.id, i.user_id, i.category_id, i.type, i.title, i.description, i.location,
         i.date_occurred, i.image_url, i.status, i.created_at, i.updated_at,
         c.name AS category_name, c.slug AS category_slug,
         u.full_name AS reporter_name, u.role AS reporter_role,
         u.department_or_community AS reporter_department
  FROM items i
  JOIN categories c ON c.id = i.category_id
  JOIN users u ON u.id = i.user_id
`;

const SORT_OPTIONS = {
  newest: 'i.created_at DESC',
  oldest: 'i.created_at ASC',
  date_desc: 'i.date_occurred DESC, i.created_at DESC',
  date_asc: 'i.date_occurred ASC, i.created_at ASC',
};

export const listItems = asyncHandler(async (req, res) => {
  const { q, type, category, location, status, sort = 'newest' } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));
  const offset = (page - 1) * limit;

  const conditions = [];
  const params = [];

  if (q && String(q).trim()) {
    const likePattern = `%${String(q).trim()}%`;
    conditions.push('(i.title LIKE ? OR i.description LIKE ? OR i.location LIKE ?)');
    params.push(likePattern, likePattern, likePattern);
  }

  if (type && ['lost', 'found'].includes(String(type).toLowerCase())) {
    conditions.push('i.type = ?');
    params.push(String(type).toLowerCase());
  }

  if (category && String(category).trim() !== 'all') {
    const catNum = Number(category);
    if (Number.isInteger(catNum) && catNum > 0) {
      conditions.push('i.category_id = ?');
      params.push(catNum);
    } else {
      conditions.push('c.slug = ?');
      params.push(String(category).trim().toLowerCase());
    }
  }

  if (location && String(location).trim()) {
    conditions.push('i.location LIKE ?');
    params.push(`%${String(location).trim()}%`);
  }

  if (status && ['open', 'matched', 'claimed', 'returned', 'closed'].includes(String(status).toLowerCase())) {
    conditions.push('i.status = ?');
    params.push(String(status).toLowerCase());
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderBy = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

  const [countRow] = await query(
    `SELECT COUNT(*) AS total
     FROM items i
     JOIN categories c ON c.id = i.category_id
     ${whereClause}`,
    params
  );

  const items = await query(
    `${BASE_ITEM_SELECT}
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );

  const total = Number(countRow.total || 0);
  res.json({
    success: true,
    items,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const getMyItems = asyncHandler(async (req, res) => {
  const items = await query(
    `SELECT i.*, c.name AS category_name, c.slug AS category_slug,
            (SELECT COUNT(*) FROM claims cl WHERE cl.item_id = i.id AND cl.status = 'pending') AS pending_claims_count
     FROM items i
     JOIN categories c ON c.id = i.category_id
     WHERE i.user_id = ?
     ORDER BY i.created_at DESC`,
    [req.user.id]
  );

  res.json({ success: true, items });
});

export const getItemById = asyncHandler(async (req, res, next) => {
  const itemId = Number(req.params.id);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    return next(new AppError('Invalid item ID.', 400));
  }

  const rows = await query(
    `SELECT i.id, i.user_id, i.category_id, i.type, i.title, i.description, i.location,
            i.date_occurred, i.image_url, i.verification_question, i.status, i.created_at, i.updated_at,
            c.name AS category_name, c.slug AS category_slug,
            u.full_name AS reporter_name, u.role AS reporter_role, u.department_or_community AS reporter_department
     FROM items i
     JOIN categories c ON c.id = i.category_id
     JOIN users u ON u.id = i.user_id
     WHERE i.id = ? LIMIT 1`,
    [itemId]
  );

  if (!rows.length) {
    return next(new AppError('Item report not found.', 404));
  }

  const item = rows[0];
  let userClaim = null;
  if (req.user) {
    const claims = await query(
      'SELECT id, status, verification_answer, reviewer_notes, created_at FROM claims WHERE item_id = ? AND claimant_id = ? LIMIT 1',
      [itemId, req.user.id]
    );
    userClaim = claims[0] || null;
  }

  res.json({
    success: true,
    item,
    userClaim,
    isOwner: Boolean(req.user && req.user.id === item.user_id),
  });
});

export const getItemMatches = asyncHandler(async (req, res, next) => {
  const itemId = Number(req.params.id);
  const rows = await query(
    `SELECT i.*, c.name AS category_name
     FROM items i
     JOIN categories c ON c.id = i.category_id
     WHERE i.id = ? LIMIT 1`,
    [itemId]
  );

  if (!rows.length) {
    return next(new AppError('Item report not found.', 404));
  }

  const targetItem = rows[0];
  const oppositeType = targetItem.type === 'lost' ? 'found' : 'lost';

  const candidates = await query(
    `SELECT i.id, i.user_id, i.category_id, i.type, i.title, i.description, i.location,
            i.date_occurred, i.image_url, i.status, i.created_at,
            c.name AS category_name, u.full_name AS reporter_name
     FROM items i
     JOIN categories c ON c.id = i.category_id
     JOIN users u ON u.id = i.user_id
     WHERE i.type = ? AND i.status IN ('open', 'matched') AND i.id <> ?
     ORDER BY i.created_at DESC
     LIMIT 150`,
    [oppositeType, targetItem.id]
  );

  const matches = findPossibleMatches(targetItem, candidates);

  res.json({
    success: true,
    targetItemId: targetItem.id,
    matches,
  });
});

export const createItem = asyncHandler(async (req, res, next) => {
  const { type, title, description, category_id, location, date_occurred, verification_question } =
    req.validatedItem;

  const categories = await query('SELECT id, name FROM categories WHERE id = ? LIMIT 1', [category_id]);
  if (!categories.length) {
    return next(new AppError('Selected category does not exist.', 400));
  }

  const { imageUrl, imagePublicId } = await saveUploadedImage(req.file, req);

  const insertResult = await query(
    `INSERT INTO items (user_id, category_id, type, title, description, location, date_occurred, image_url, image_public_id, verification_question)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      req.user.id,
      category_id,
      type,
      title,
      description,
      location,
      date_occurred,
      imageUrl,
      imagePublicId,
      verification_question,
    ]
  );

  const [createdItem] = await query(
    `SELECT i.*, c.name AS category_name
     FROM items i
     JOIN categories c ON c.id = i.category_id
     WHERE i.id = ? LIMIT 1`,
    [insertResult.insertId]
  );

  // Check for high-confidence opposite-type matches and notify reporter(s)
  const oppositeType = type === 'lost' ? 'found' : 'lost';
  const candidates = await query(
    `SELECT i.*, c.name AS category_name, u.email AS reporter_email
     FROM items i
     JOIN categories c ON c.id = i.category_id
     JOIN users u ON u.id = i.user_id
     WHERE i.type = ? AND i.status IN ('open', 'matched') AND i.user_id <> ?
     LIMIT 100`,
    [oppositeType, req.user.id]
  );

  const strongMatches = findPossibleMatches(createdItem, candidates, 55).slice(0, 2);
  for (const match of strongMatches) {
    await createNotification({
      userId: match.item.user_id,
      type: 'possible_match',
      title: `Possible ${match.matchPercentage}% match posted`,
      message: `"${createdItem.title}" (${createdItem.type}) may match your report "${match.item.title}".`,
      referenceType: 'item',
      referenceId: createdItem.id,
      emailTo: match.item.reporter_email,
    });
  }

  res.status(201).json({
    success: true,
    message: `${type === 'lost' ? 'Lost' : 'Found'} item reported successfully.`,
    item: createdItem,
    matchesFound: strongMatches.length,
  });
});

export const updateItem = asyncHandler(async (req, res, next) => {
  const itemId = Number(req.params.id);
  const existingRows = await query('SELECT * FROM items WHERE id = ? LIMIT 1', [itemId]);
  if (!existingRows.length) {
    return next(new AppError('Item report not found.', 404));
  }

  const existing = existingRows[0];
  if (existing.user_id !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You are not authorized to edit this item.', 403));
  }

  const { type, title, description, category_id, location, date_occurred, verification_question } =
    req.validatedItem;

  let imageUrl = existing.image_url;
  let imagePublicId = existing.image_public_id;

  if (req.file) {
    const uploaded = await saveUploadedImage(req.file, req);
    await deleteUploadedImage(existing.image_public_id);
    imageUrl = uploaded.imageUrl;
    imagePublicId = uploaded.imagePublicId;
  }

  await query(
    `UPDATE items
     SET category_id = ?, type = ?, title = ?, description = ?, location = ?,
         date_occurred = ?, image_url = ?, image_public_id = ?, verification_question = ?
     WHERE id = ?`,
    [
      category_id,
      type,
      title,
      description,
      location,
      date_occurred,
      imageUrl,
      imagePublicId,
      verification_question,
      itemId,
    ]
  );

  const [updated] = await query(
    `SELECT i.*, c.name AS category_name
     FROM items i
     JOIN categories c ON c.id = i.category_id
     WHERE i.id = ? LIMIT 1`,
    [itemId]
  );

  res.json({ success: true, message: 'Item report updated.', item: updated });
});

export const updateItemStatus = asyncHandler(async (req, res, next) => {
  const itemId = Number(req.params.id);
  const rows = await query('SELECT id, user_id FROM items WHERE id = ? LIMIT 1', [itemId]);
  if (!rows.length) {
    return next(new AppError('Item report not found.', 404));
  }

  if (rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You are not authorized to change this item status.', 403));
  }

  await query('UPDATE items SET status = ? WHERE id = ?', [req.validatedStatus, itemId]);
  res.json({ success: true, message: `Item status updated to ${req.validatedStatus}.` });
});

export const deleteItem = asyncHandler(async (req, res, next) => {
  const itemId = Number(req.params.id);
  const rows = await query('SELECT id, user_id, image_public_id FROM items WHERE id = ? LIMIT 1', [itemId]);
  if (!rows.length) {
    return next(new AppError('Item report not found.', 404));
  }

  if (rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('You are not authorized to delete this item.', 403));
  }

  await deleteUploadedImage(rows[0].image_public_id);
  await query('DELETE FROM items WHERE id = ?', [itemId]);

  res.json({ success: true, message: 'Item report deleted.' });
});
