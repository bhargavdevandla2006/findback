import { query, withTransaction } from '../config/db.js';
import { createNotification } from '../services/notificationService.js';
import AppError from '../utilities/AppError.js';
import asyncHandler from '../utilities/asyncHandler.js';

export const createClaim = asyncHandler(async (req, res, next) => {
  const { item_id, verification_answer, proof_notes } = req.validatedClaim;

  const items = await query(
    `SELECT i.id, i.user_id, i.title, i.type, i.status, u.email AS owner_email
     FROM items i
     JOIN users u ON u.id = i.user_id
     WHERE i.id = ? LIMIT 1`,
    [item_id]
  );

  if (!items.length) {
    return next(new AppError('Item report not found.', 404));
  }

  const item = items[0];
  if (item.user_id === req.user.id) {
    return next(new AppError('You cannot submit a claim on your own report.', 400));
  }
  if (['returned', 'closed'].includes(item.status)) {
    return next(new AppError('This item has already been returned or closed.', 400));
  }

  const existing = await query(
    'SELECT id FROM claims WHERE item_id = ? AND claimant_id = ? LIMIT 1',
    [item_id, req.user.id]
  );
  if (existing.length) {
    return next(new AppError('You have already submitted a claim for this item.', 409));
  }

  const result = await query(
    `INSERT INTO claims (item_id, claimant_id, verification_answer, proof_notes)
     VALUES (?, ?, ?, ?)`,
    [item_id, req.user.id, verification_answer, proof_notes]
  );

  const [claim] = await query('SELECT * FROM claims WHERE id = ? LIMIT 1', [result.insertId]);

  await createNotification({
    userId: item.user_id,
    type: 'claim_received',
    title: 'New ownership claim received',
    message: `${req.user.full_name} submitted an ownership claim for "${item.title}".`,
    referenceType: 'claim',
    referenceId: claim.id,
    emailTo: item.owner_email,
  });

  res.status(201).json({
    success: true,
    message: 'Ownership claim submitted successfully.',
    claim,
  });
});

export const getMyClaims = asyncHandler(async (req, res) => {
  const claims = await query(
    `SELECT cl.*, i.title AS item_title, i.type AS item_type, i.location AS item_location,
            i.status AS item_status, i.image_url AS item_image_url, i.user_id AS item_owner_id,
            owner.full_name AS item_owner_name
     FROM claims cl
     JOIN items i ON i.id = cl.item_id
     JOIN users owner ON owner.id = i.user_id
     WHERE cl.claimant_id = ?
     ORDER BY cl.created_at DESC`,
    [req.user.id]
  );

  res.json({ success: true, claims });
});

export const getReceivedClaims = asyncHandler(async (req, res) => {
  const claims = await query(
    `SELECT cl.*, i.title AS item_title, i.type AS item_type, i.location AS item_location,
            i.status AS item_status, i.verification_question,
            claimant.full_name AS claimant_name, claimant.email AS claimant_email,
            claimant.department_or_community AS claimant_department
     FROM claims cl
     JOIN items i ON i.id = cl.item_id
     JOIN users claimant ON claimant.id = cl.claimant_id
     WHERE i.user_id = ?
     ORDER BY cl.created_at DESC`,
    [req.user.id]
  );

  res.json({ success: true, claims });
});

export const getClaimsForItem = asyncHandler(async (req, res, next) => {
  const itemId = Number(req.params.itemId);
  const items = await query('SELECT id, user_id FROM items WHERE id = ? LIMIT 1', [itemId]);
  if (!items.length) {
    return next(new AppError('Item report not found.', 404));
  }

  if (items[0].user_id !== req.user.id && req.user.role !== 'admin') {
    return next(new AppError('Only the item reporter or an admin can view private claims.', 403));
  }

  const claims = await query(
    `SELECT cl.*, u.full_name AS claimant_name, u.email AS claimant_email,
            u.department_or_community AS claimant_department
     FROM claims cl
     JOIN users u ON u.id = cl.claimant_id
     WHERE cl.item_id = ?
     ORDER BY cl.created_at DESC`,
    [itemId]
  );

  res.json({ success: true, claims });
});

export const reviewClaim = asyncHandler(async (req, res, next) => {
  const claimId = Number(req.params.id);
  const { status, reviewer_notes } = req.validatedReview;

  const outcome = await withTransaction(async (conn) => {
    const [claimRows] = await conn.execute(
      `SELECT cl.*, i.user_id AS item_owner_id, i.title AS item_title,
              claimant.email AS claimant_email, claimant.full_name AS claimant_name
       FROM claims cl
       JOIN items i ON i.id = cl.item_id
       JOIN users claimant ON claimant.id = cl.claimant_id
       WHERE cl.id = ? LIMIT 1 FOR UPDATE`,
      [claimId]
    );

    if (!claimRows.length) {
      throw new AppError('Claim not found.', 404);
    }

    const claim = claimRows[0];
    if (claim.item_owner_id !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('You are not authorized to review this claim.', 403);
    }

    if (claim.status !== 'pending') {
      throw new AppError(`This claim has already been ${claim.status}.`, 400);
    }

    await conn.execute(
      `UPDATE claims
       SET status = ?, reviewed_by = ?, reviewer_notes = ?, reviewed_at = NOW()
       WHERE id = ?`,
      [status, req.user.id, reviewer_notes, claimId]
    );

    let conversationId = null;

    if (status === 'approved') {
      await conn.execute(`UPDATE items SET status = 'claimed' WHERE id = ?`, [claim.item_id]);
      await conn.execute(
        `UPDATE claims
         SET status = 'rejected', reviewed_by = ?, reviewer_notes = 'Another ownership claim was approved.', reviewed_at = NOW()
         WHERE item_id = ? AND id <> ? AND status = 'pending'`,
        [req.user.id, claim.item_id, claimId]
      );

      // Ensure a conversation exists so finder and owner can coordinate pickup
      const [existingConv] = await conn.execute(
        `SELECT id FROM conversations
         WHERE item_id = ? AND ((initiator_id = ? AND recipient_id = ?) OR (initiator_id = ? AND recipient_id = ?))
         LIMIT 1`,
        [claim.item_id, claim.claimant_id, claim.item_owner_id, claim.item_owner_id, claim.claimant_id]
      );

      if (existingConv.length) {
        conversationId = existingConv[0].id;
      } else {
        const [convInsert] = await conn.execute(
          `INSERT INTO conversations (item_id, claim_id, initiator_id, recipient_id)
           VALUES (?, ?, ?, ?)`,
          [claim.item_id, claimId, claim.claimant_id, claim.item_owner_id]
        );
        conversationId = convInsert.insertId;
      }
    }

    await createNotification({
      userId: claim.claimant_id,
      type: status === 'approved' ? 'claim_approved' : 'claim_rejected',
      title: status === 'approved' ? 'Ownership claim approved!' : 'Ownership claim rejected',
      message:
        status === 'approved'
          ? `Your claim for "${claim.item_title}" was approved. You can now coordinate pickup.`
          : `Your claim for "${claim.item_title}" was rejected.${reviewer_notes ? ` Note: ${reviewer_notes}` : ''}`,
      referenceType: 'claim',
      referenceId: claimId,
      emailTo: claim.claimant_email,
      conn,
    });

    const [updatedClaim] = await conn.execute('SELECT * FROM claims WHERE id = ? LIMIT 1', [claimId]);
    return { claim: updatedClaim[0], conversationId };
  });

  res.json({
    success: true,
    message: `Claim ${status} successfully.`,
    ...outcome,
  });
});
