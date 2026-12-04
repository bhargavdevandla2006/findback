import { query } from '../config/db.js';
import asyncHandler from '../utilities/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [itemTotals] = await query(
    `SELECT
       SUM(CASE WHEN type = 'lost' THEN 1 ELSE 0 END) AS "totalLost",
       SUM(CASE WHEN type = 'found' THEN 1 ELSE 0 END) AS "totalFound",
       SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) AS "totalReturned",
       COUNT(*) AS "totalItems"
     FROM items`
  );

  const [claimTotals] = await query(
    `SELECT
       SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS "activeClaims",
       SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS "approvedClaims"
     FROM claims`
  );

  const [personalTotals] = await query(
    `SELECT
       (SELECT COUNT(*) FROM items WHERE user_id = ?) AS "myReports",
       (SELECT COUNT(*) FROM claims WHERE claimant_id = ?) AS "mySubmittedClaims",
       (SELECT COUNT(*) FROM claims cl JOIN items i ON i.id = cl.item_id WHERE i.user_id = ? AND cl.status = 'pending') AS "claimsToReview"`,
    [req.user.id, req.user.id, req.user.id]
  );

  const categoryBreakdown = await query(
    `SELECT c.id AS category_id, c.name,
            SUM(CASE WHEN i.type = 'lost' THEN 1 ELSE 0 END) AS lost,
            SUM(CASE WHEN i.type = 'found' THEN 1 ELSE 0 END) AS found
     FROM categories c
     LEFT JOIN items i ON i.category_id = c.id
     GROUP BY c.id, c.name
     ORDER BY c.name ASC`
  );

  const recentActivity = await query(
    `SELECT i.id, i.type, i.title, i.location, i.status, i.created_at,
            c.name AS category_name, u.full_name AS reporter_name
     FROM items i
     JOIN categories c ON c.id = i.category_id
     JOIN users u ON u.id = i.user_id
     ORDER BY i.created_at DESC
     LIMIT 6`
  );

  res.json({
    success: true,
    summary: {
      totalLost: Number(itemTotals.totalLost || 0),
      totalFound: Number(itemTotals.totalFound || 0),
      totalReturned: Number(itemTotals.totalReturned || 0),
      totalItems: Number(itemTotals.totalItems || 0),
      activeClaims: Number(claimTotals.activeClaims || 0),
      approvedClaims: Number(claimTotals.approvedClaims || 0),
      myReports: Number(personalTotals.myReports || 0),
      mySubmittedClaims: Number(personalTotals.mySubmittedClaims || 0),
      claimsToReview: Number(personalTotals.claimsToReview || 0),
    },
    categoryBreakdown: categoryBreakdown.map((row) => ({
      category_id: Number(row.category_id),
      name: row.name,
      lost: Number(row.lost || 0),
      found: Number(row.found || 0),
    })),
    recentActivity,
  });
});
