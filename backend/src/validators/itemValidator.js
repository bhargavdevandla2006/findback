import AppError from '../utilities/AppError.js';

const ITEM_TYPES = ['lost', 'found'];
const ITEM_STATUSES = ['open', 'matched', 'claimed', 'returned', 'closed'];

export function validateItemPayload(req, _res, next) {
  const { type, title, description, category_id, location, date_occurred, verification_question } = req.body;

  const normalizedType = String(type || '').trim().toLowerCase();
  if (!ITEM_TYPES.includes(normalizedType)) {
    return next(new AppError('Item type must be either "lost" or "found".', 400));
  }

  const trimmedTitle = String(title || '').trim();
  if (trimmedTitle.length < 3 || trimmedTitle.length > 160) {
    return next(new AppError('Title must be between 3 and 160 characters.', 400));
  }

  const trimmedDescription = String(description || '').trim();
  if (trimmedDescription.length < 10) {
    return next(new AppError('Description must be at least 10 characters.', 400));
  }

  const catId = Number(category_id);
  if (!Number.isInteger(catId) || catId <= 0) {
    return next(new AppError('Please select a valid category.', 400));
  }

  const trimmedLocation = String(location || '').trim();
  if (trimmedLocation.length < 2 || trimmedLocation.length > 160) {
    return next(new AppError('Location must be between 2 and 160 characters.', 400));
  }

  if (!date_occurred || Number.isNaN(new Date(date_occurred).getTime())) {
    return next(new AppError('Please provide a valid date.', 400));
  }

  const cleanQuestion = verification_question ? String(verification_question).trim() : null;
  if (cleanQuestion && cleanQuestion.length > 255) {
    return next(new AppError('Verification question cannot exceed 255 characters.', 400));
  }

  req.validatedItem = {
    type: normalizedType,
    title: trimmedTitle,
    description: trimmedDescription,
    category_id: catId,
    location: trimmedLocation,
    date_occurred: String(date_occurred).slice(0, 10),
    verification_question: normalizedType === 'found' ? cleanQuestion : null,
  };

  return next();
}

export function validateItemStatus(req, _res, next) {
  const status = String(req.body.status || '').trim().toLowerCase();
  if (!ITEM_STATUSES.includes(status)) {
    return next(new AppError(`Status must be one of: ${ITEM_STATUSES.join(', ')}.`, 400));
  }
  req.validatedStatus = status;
  return next();
}
