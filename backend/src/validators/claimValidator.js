import AppError from '../utilities/AppError.js';

export function validateCreateClaim(req, _res, next) {
  const { item_id, verification_answer, proof_notes } = req.body;

  const itemId = Number(item_id);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    return next(new AppError('Valid item_id is required.', 400));
  }

  const answer = String(verification_answer || '').trim();
  if (answer.length < 4) {
    return next(new AppError('Please provide a clear verification answer (at least 4 characters).', 400));
  }

  req.validatedClaim = {
    item_id: itemId,
    verification_answer: answer,
    proof_notes: proof_notes ? String(proof_notes).trim() : null,
  };
  return next();
}

export function validateReviewClaim(req, _res, next) {
  const status = String(req.body.status || '').trim().toLowerCase();
  if (!['approved', 'rejected'].includes(status)) {
    return next(new AppError('Review decision must be "approved" or "rejected".', 400));
  }

  const notes = req.body.reviewer_notes ? String(req.body.reviewer_notes).trim() : null;
  if (notes && notes.length > 500) {
    return next(new AppError('Reviewer notes must not exceed 500 characters.', 400));
  }

  req.validatedReview = { status, reviewer_notes: notes };
  return next();
}
