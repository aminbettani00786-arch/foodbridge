import { Router } from 'express';
import db, { FOOD_CATEGORIES } from '../db.js';
import { parseQuantityValue } from '../utils/listings.js';

const router = Router();

router.get('/', (_req, res) => {
  const statusRows = db
    .prepare('SELECT status, COUNT(*) AS count FROM food_listings GROUP BY status')
    .all();

  const statusCounts = {
    available: 0,
    claimed: 0,
    collected: 0,
  };
  for (const row of statusRows) {
    if (row.status in statusCounts) {
      statusCounts[row.status] = row.count;
    }
  }

  const collectedQuantities = db
    .prepare("SELECT quantity FROM food_listings WHERE status = 'collected'")
    .all();

  const totalMealsSaved = collectedQuantities.reduce(
    (sum, row) => sum + parseQuantityValue(row.quantity),
    0
  );

  const categoryRows = db
    .prepare(
      'SELECT category, COUNT(*) AS count FROM food_listings GROUP BY category'
    )
    .all();
  const categoryMap = new Map(categoryRows.map((r) => [r.category, r.count]));

  const listingsPerCategory = FOOD_CATEGORIES.map((category) => ({
    category,
    count: categoryMap.get(category) ?? 0,
  }));

  return res.status(200).json({
    totalMealsSaved,
    activeListings: statusCounts.available,
    claimedCount: statusCounts.claimed,
    collectedCount: statusCounts.collected,
    listingsPerCategory,
  });
});

export default router;
