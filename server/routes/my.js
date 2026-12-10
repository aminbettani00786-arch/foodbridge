import { Router } from 'express';
import db from '../db.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import {
  LISTING_SELECT_SQL,
  enrichListing,
  sortListings,
} from '../utils/listings.js';

const router = Router();

router.get('/listings', authenticate, requireRole('donor'), (req, res) => {
  const rows = db
    .prepare(`${LISTING_SELECT_SQL} WHERE f.donor_id = ?`)
    .all(req.user.id);

  const nowMs = Date.now();
  return res.status(200).json(sortListings(rows.map((r) => enrichListing(r, nowMs))));
});

router.get('/claims', authenticate, requireRole('receiver'), (req, res) => {
  const rows = db
    .prepare(`${LISTING_SELECT_SQL} WHERE f.claimed_by = ?`)
    .all(req.user.id);

  const nowMs = Date.now();
  return res.status(200).json(sortListings(rows.map((r) => enrichListing(r, nowMs))));
});

export default router;
