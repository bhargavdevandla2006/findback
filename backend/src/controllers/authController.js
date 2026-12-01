import bcrypt from 'bcrypt';
import { query } from '../config/db.js';
import AppError from '../utilities/AppError.js';
import asyncHandler from '../utilities/asyncHandler.js';
import { signToken } from '../utilities/jwt.js';

const SANITIZED_USER_FIELDS =
  'id, full_name, email, role, phone, department_or_community, avatar_url, is_active, created_at, updated_at';

export const register = asyncHandler(async (req, res, next) => {
  const { full_name, email, password, role, phone, department_or_community } = req.validatedBody;

  const existing = await query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
  if (existing.length) {
    return next(new AppError('An account with this email already exists.', 409));
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const result = await query(
    `INSERT INTO users (full_name, email, password_hash, role, phone, department_or_community)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [full_name, email, passwordHash, role, phone, department_or_community]
  );

  const [user] = await query(`SELECT ${SANITIZED_USER_FIELDS} FROM users WHERE id = ? LIMIT 1`, [
    result.insertId,
  ]);

  const token = signToken({ id: user.id, role: user.role });

  res.status(201).json({
    success: true,
    message: 'Account registered successfully.',
    token,
    user,
  });
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.validatedBody;

  const users = await query(
    `SELECT ${SANITIZED_USER_FIELDS}, password_hash FROM users WHERE email = ? LIMIT 1`,
    [email]
  );

  if (!users.length) {
    return next(new AppError('Invalid email or password.', 401));
  }

  const foundUser = users[0];
  if (!foundUser.is_active) {
    return next(new AppError('Your account has been deactivated. Contact an administrator.', 403));
  }

  const passwordMatch = await bcrypt.compare(password, foundUser.password_hash);
  if (!passwordMatch) {
    return next(new AppError('Invalid email or password.', 401));
  }

  const { password_hash: _removed, ...sanitizedUser } = foundUser;
  const token = signToken({ id: sanitizedUser.id, role: sanitizedUser.role });

  res.json({
    success: true,
    message: 'Signed in successfully.',
    token,
    user: sanitizedUser,
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { full_name, phone, department_or_community } = req.validatedBody;

  await query(
    `UPDATE users
     SET full_name = ?, phone = ?, department_or_community = ?
     WHERE id = ?`,
    [full_name, phone, department_or_community, req.user.id]
  );

  const [updatedUser] = await query(`SELECT ${SANITIZED_USER_FIELDS} FROM users WHERE id = ? LIMIT 1`, [
    req.user.id,
  ]);

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: updatedUser,
  });
});

export const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.validatedBody;

  const [userRow] = await query('SELECT password_hash FROM users WHERE id = ? LIMIT 1', [req.user.id]);
  if (!userRow) {
    return next(new AppError('User account not found.', 404));
  }

  const isValid = await bcrypt.compare(currentPassword, userRow.password_hash);
  if (!isValid) {
    return next(new AppError('Current password is incorrect.', 400));
  }

  const nextHash = await bcrypt.hash(newPassword, 10);
  await query('UPDATE users SET password_hash = ? WHERE id = ?', [nextHash, req.user.id]);

  res.json({
    success: true,
    message: 'Password updated successfully.',
  });
});
