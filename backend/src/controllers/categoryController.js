import { query } from '../config/db.js';
import AppError from '../utilities/AppError.js';
import asyncHandler from '../utilities/asyncHandler.js';

function toSlug(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await query(
    `SELECT c.id, c.name, c.slug, c.description, c.icon,
            COUNT(i.id) AS item_count
     FROM categories c
     LEFT JOIN items i ON i.category_id = c.id
     GROUP BY c.id
     ORDER BY c.name ASC`
  );

  res.json({ success: true, categories });
});

export const createCategory = asyncHandler(async (req, res, next) => {
  const name = String(req.body.name || '').trim();
  const description = req.body.description ? String(req.body.description).trim() : null;
  const icon = req.body.icon ? String(req.body.icon).trim() : 'package';

  if (name.length < 2 || name.length > 80) {
    return next(new AppError('Category name must be between 2 and 80 characters.', 400));
  }

  const slug = toSlug(name);
  const existing = await query('SELECT id FROM categories WHERE slug = ? OR name = ? LIMIT 1', [
    slug,
    name,
  ]);
  if (existing.length) {
    return next(new AppError('A category with this name already exists.', 409));
  }

  const result = await query(
    'INSERT INTO categories (name, slug, description, icon) VALUES (?, ?, ?, ?)',
    [name, slug, description, icon]
  );

  const [category] = await query('SELECT * FROM categories WHERE id = ? LIMIT 1', [result.insertId]);
  res.status(201).json({ success: true, category });
});

export const updateCategory = asyncHandler(async (req, res, next) => {
  const categoryId = Number(req.params.id);
  const name = String(req.body.name || '').trim();
  const description = req.body.description ? String(req.body.description).trim() : null;
  const icon = req.body.icon ? String(req.body.icon).trim() : 'package';

  if (name.length < 2 || name.length > 80) {
    return next(new AppError('Category name must be between 2 and 80 characters.', 400));
  }

  const existing = await query('SELECT id FROM categories WHERE id = ? LIMIT 1', [categoryId]);
  if (!existing.length) {
    return next(new AppError('Category not found.', 404));
  }

  const slug = toSlug(name);
  await query('UPDATE categories SET name = ?, slug = ?, description = ?, icon = ? WHERE id = ?', [
    name,
    slug,
    description,
    icon,
    categoryId,
  ]);

  const [category] = await query('SELECT * FROM categories WHERE id = ? LIMIT 1', [categoryId]);
  res.json({ success: true, category });
});

export const deleteCategory = asyncHandler(async (req, res, next) => {
  const categoryId = Number(req.params.id);
  const [usage] = await query('SELECT COUNT(*) AS count FROM items WHERE category_id = ?', [categoryId]);

  if (usage.count > 0) {
    return next(new AppError('Cannot delete a category that still has items assigned.', 400));
  }

  const result = await query('DELETE FROM categories WHERE id = ?', [categoryId]);
  if (result.affectedRows === 0) {
    return next(new AppError('Category not found.', 404));
  }

  res.json({ success: true, message: 'Category deleted.' });
});
