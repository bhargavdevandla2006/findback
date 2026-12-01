import { query } from '../config/db.js';
import AppError from '../utilities/AppError.js';
import asyncHandler from '../utilities/asyncHandler.js';
import { verifyToken } from '../utilities/jwt.js';

const USER_SELECT_FIELDS =
  'id, full_name, email, role, phone, department_or_community, avatar_url, is_active, created_at, updated_at';

function extractBearerToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice(7).trim();
}

export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return next(new AppError('Authentication required. Please sign in.', 401));
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (_error) {
    return next(new AppError('Invalid or expired session token. Please sign in again.', 401));
  }

  const users = await query(`SELECT ${USER_SELECT_FIELDS} FROM users WHERE id = ? LIMIT 1`, [decoded.id]);
  if (!users.length) {
    return next(new AppError('User account no longer exists.', 401));
  }

  const user = users[0];
  if (!user.is_active) {
    return next(new AppError('Your account has been deactivated. Contact an administrator.', 403));
  }

  req.user = user;
  return next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return next();
  }

  try {
    const decoded = verifyToken(token);
    const users = await query(`SELECT ${USER_SELECT_FIELDS} FROM users WHERE id = ? AND is_active = 1 LIMIT 1`, [
      decoded.id,
    ]);
    if (users.length) {
      req.user = users[0];
    }
  } catch (_error) {
    // Ignore invalid optional tokens so public endpoints remain accessible
  }
  return next();
});

export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    return next();
  };
}
