import AppError from '../utilities/AppError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PUBLIC_ROLES = ['student', 'finder'];

function isStrongPassword(password) {
  return typeof password === 'string' && password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

export function validateRegister(req, _res, next) {
  const { full_name, email, password, role, phone, department_or_community } = req.body;

  if (!full_name || String(full_name).trim().length < 2 || String(full_name).trim().length > 120) {
    return next(new AppError('Full name must be between 2 and 120 characters.', 400));
  }

  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return next(new AppError('Please provide a valid email address.', 400));
  }

  if (!isStrongPassword(password)) {
    return next(
      new AppError('Password must be at least 8 characters and include at least one letter and one number.', 400)
    );
  }

  const normalizedRole = String(role || 'student').trim().toLowerCase();
  if (normalizedRole === 'admin') {
    return next(new AppError('Admin accounts cannot be created through public registration.', 403));
  }
  if (!PUBLIC_ROLES.includes(normalizedRole)) {
    return next(new AppError('Role must be either student or finder.', 400));
  }

  if (phone && String(phone).trim().length > 30) {
    return next(new AppError('Phone number must not exceed 30 characters.', 400));
  }

  if (department_or_community && String(department_or_community).trim().length > 120) {
    return next(new AppError('Department or community must not exceed 120 characters.', 400));
  }

  req.validatedBody = {
    full_name: String(full_name).trim(),
    email: normalizedEmail,
    password,
    role: normalizedRole,
    phone: phone ? String(phone).trim() : null,
    department_or_community: department_or_community ? String(department_or_community).trim() : null,
  };
  return next();
}

export function validateLogin(req, _res, next) {
  const { email, password } = req.body;
  const normalizedEmail = String(email || '').trim().toLowerCase();

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    return next(new AppError('Please enter a valid email address.', 400));
  }
  if (!password || typeof password !== 'string') {
    return next(new AppError('Password is required.', 400));
  }

  req.validatedBody = {
    email: normalizedEmail,
    password,
  };
  return next();
}

export function validateProfileUpdate(req, _res, next) {
  const { full_name, phone, department_or_community } = req.body;

  if (!full_name || String(full_name).trim().length < 2 || String(full_name).trim().length > 120) {
    return next(new AppError('Full name must be between 2 and 120 characters.', 400));
  }
  if (phone && String(phone).trim().length > 30) {
    return next(new AppError('Phone number must not exceed 30 characters.', 400));
  }
  if (department_or_community && String(department_or_community).trim().length > 120) {
    return next(new AppError('Department or community must not exceed 120 characters.', 400));
  }

  req.validatedBody = {
    full_name: String(full_name).trim(),
    phone: phone ? String(phone).trim() : null,
    department_or_community: department_or_community ? String(department_or_community).trim() : null,
  };
  return next();
}

export function validatePasswordChange(req, _res, next) {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || typeof currentPassword !== 'string') {
    return next(new AppError('Current password is required.', 400));
  }
  if (!isStrongPassword(newPassword)) {
    return next(
      new AppError('New password must be at least 8 characters and include at least one letter and one number.', 400)
    );
  }

  req.validatedBody = { currentPassword, newPassword };
  return next();
}
