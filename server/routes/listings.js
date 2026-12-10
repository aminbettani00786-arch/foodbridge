import { Router } from 'express';
import db, { FOOD_CATEGORIES } from '../db.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import {
  LISTING_SELECT_SQL,
  enrichListing,
  parsePositiveId,
  sortListings,
} from '../utils/listings.js';

const router = Router();
const VALID_STATUSES = ['available', 'claimed', 'collected'];

function fetchEnrichedListingById(id) {
  const row = db.prepare(`${LISTING_SELECT_SQL} WHERE f.id = ?`).get(id);
  return enrichListing(row);
}

function validateListingFields(body, { partial = false } = {}) {
  const errors = [];
  const updates = {};

  if (!partial || body.title !== undefined) {
    if (typeof body.title !== 'string' || !body.title.trim()) {
      errors.push('Title is required.');
    } else {
      updates.title = body.title.trim();
    }
  }

  if (!partial || body.category !== undefined) {
    if (!FOOD_CATEGORIES.includes(body.category)) {
      errors.push(
        `Category must be one of: ${FOOD_CATEGORIES.join(', ')}.`
      );
    } else {
      updates.category = body.category;
    }
  }

  if (!partial || body.quantity !== undefined) {
    const isValidNumber =
      typeof body.quantity === 'number' &&
      Number.isFinite(body.quantity) &&
      body.quantity > 0;
    const isValidString =
      typeof body.quantity === 'string' && body.quantity.trim().length > 0;

    if (!isValidNumber && !isValidString) {
      errors.push('Quantity is required.');
    } else {
      updates.quantity = String(body.quantity).trim();
    }
  }

  if (!partial || body.area !== undefined) {
    if (typeof body.area !== 'string' || !body.area.trim()) {
      errors.push('Area is required.');
    } else {
      updates.area = body.area.trim();
    }
  }

  if (!partial || body.expiry_time !== undefined) {
    if (typeof body.expiry_time !== 'string' || !body.expiry_time.trim()) {
      errors.push('Expiry time is required.');
    } else {
      const parsedMs = Date.parse(body.expiry_time);
      if (Number.isNaN(parsedMs)) {
        errors.push('Expiry time must be a valid date/time string.');
      } else {
        updates.expiry_time = new Date(parsedMs).toISOString();
      }
    }
  }

  return { errors, updates };
}

router.get('/', (req, res) => {
  const { search, category, area, status } = req.query;
  const conditions = [];
  const params = [];

  if (typeof search === 'string' && search.trim()) {
    const pattern = `%${search.trim().toLowerCase()}%`;
    conditions.push(
      '(LOWER(f.title) LIKE ? OR LOWER(f.area) LIKE ? OR LOWER(f.category) LIKE ? OR LOWER(d.name) LIKE ?)'
    );
    params.push(pattern, pattern, pattern, pattern);
  }

  if (typeof category === 'string' && category.trim()) {
    conditions.push('f.category = ?');
    params.push(category.trim());
  }

  if (typeof area === 'string' && area.trim()) {
    conditions.push('LOWER(f.area) = LOWER(?)');
    params.push(area.trim());
  }

  if (typeof status === 'string' && status.trim()) {
    if (!VALID_STATUSES.includes(status.trim())) {
      return res.status(400).json({
        error: `Status filter must be one of: ${VALID_STATUSES.join(', ')}.`,
      });
    }
    conditions.push('f.status = ?');
    params.push(status.trim());
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(`${LISTING_SELECT_SQL} ${whereClause}`)
    .all(...params);

  const nowMs = Date.now();
  const enriched = rows.map((row) => enrichListing(row, nowMs));
  return res.status(200).json(sortListings(enriched));
});

router.post('/', authenticate, requireRole('donor'), (req, res) => {
  const { errors, updates } = validateListingFields(req.body ?? {});
  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], errors });
  }

  const result = db
    .prepare(
      `INSERT INTO food_listings (
        donor_id, title, category, quantity, area, expiry_time, status, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, 'available', ?)`
    )
    .run(
      req.user.id,
      updates.title,
      updates.category,
      updates.quantity,
      updates.area,
      updates.expiry_time,
      new Date().toISOString()
    );

  const created = fetchEnrichedListingById(result.lastInsertRowid);
  return res.status(201).json(created);
});

router.put('/:id', authenticate, requireRole('donor'), (req, res) => {
  const listingId = parsePositiveId(req.params.id);
  if (!listingId) {
    return res.status(400).json({ error: 'Invalid listing ID.' });
  }

  const existing = db
    .prepare('SELECT id, donor_id FROM food_listings WHERE id = ?')
    .get(listingId);

  if (!existing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  if (existing.donor_id !== req.user.id) {
    return res
      .status(403)
      .json({ error: 'You can only update your own listings.' });
  }

  const { errors, updates } = validateListingFields(req.body ?? {}, {
    partial: true,
  });

  if (errors.length > 0) {
    return res.status(400).json({ error: errors[0], errors });
  }

  const keys = Object.keys(updates);
  if (keys.length === 0) {
    return res
      .status(400)
      .json({ error: 'Provide at least one valid field to update.' });
  }

  const assignments = keys.map((key) => `${key} = @${key}`).join(', ');
  db.prepare(`UPDATE food_listings SET ${assignments} WHERE id = @id`).run({
    ...updates,
    id: listingId,
  });

  return res.status(200).json(fetchEnrichedListingById(listingId));
});

router.delete('/:id', authenticate, requireRole('donor'), (req, res) => {
  const listingId = parsePositiveId(req.params.id);
  if (!listingId) {
    return res.status(400).json({ error: 'Invalid listing ID.' });
  }

  const existing = db
    .prepare('SELECT id, donor_id FROM food_listings WHERE id = ?')
    .get(listingId);

  if (!existing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  if (existing.donor_id !== req.user.id) {
    return res
      .status(403)
      .json({ error: 'You can only delete your own listings.' });
  }

  db.prepare('DELETE FROM food_listings WHERE id = ?').run(listingId);
  return res.status(200).json({
    message: 'Listing deleted successfully.',
    id: listingId,
  });
});

router.patch('/:id/claim', authenticate, requireRole('receiver'), (req, res) => {
  const listingId = parsePositiveId(req.params.id);
  if (!listingId) {
    return res.status(400).json({ error: 'Invalid listing ID.' });
  }

  const existing = db
    .prepare('SELECT id, status FROM food_listings WHERE id = ?')
    .get(listingId);

  if (!existing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  if (existing.status !== 'available') {
    return res.status(400).json({
      error: `Listing cannot be claimed because its status is "${existing.status}".`,
    });
  }

  const result = db
    .prepare(
      `UPDATE food_listings
       SET status = 'claimed', claimed_by = ?
       WHERE id = ? AND status = 'available'`
    )
    .run(req.user.id, listingId);

  if (result.changes === 0) {
    return res
      .status(400)
      .json({ error: 'Listing is no longer available to claim.' });
  }

  return res.status(200).json(fetchEnrichedListingById(listingId));
});

router.patch('/:id/collect', authenticate, requireRole('donor'), (req, res) => {
  const listingId = parsePositiveId(req.params.id);
  if (!listingId) {
    return res.status(400).json({ error: 'Invalid listing ID.' });
  }

  const existing = db
    .prepare('SELECT id, donor_id, status FROM food_listings WHERE id = ?')
    .get(listingId);

  if (!existing) {
    return res.status(404).json({ error: 'Listing not found.' });
  }

  if (existing.donor_id !== req.user.id) {
    return res
      .status(403)
      .json({ error: 'You can only mark your own listings as collected.' });
  }

  if (existing.status !== 'claimed') {
    return res.status(400).json({
      error: `Listing cannot be marked collected because its status is "${existing.status}".`,
    });
  }

  const result = db
    .prepare(
      `UPDATE food_listings
       SET status = 'collected'
       WHERE id = ? AND status = 'claimed'`
    )
    .run(listingId);

  if (result.changes === 0) {
    return res
      .status(400)
      .json({ error: 'Listing is not in a claimed state.' });
  }

  return res.status(200).json(fetchEnrichedListingById(listingId));
});

export default router;
