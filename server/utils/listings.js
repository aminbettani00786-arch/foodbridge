const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

const URGENCY_RANK = {
  urgent: 0,
  soon: 1,
  fresh: 2,
  expired: 3,
};

export const LISTING_SELECT_SQL = `
  SELECT
    f.id,
    f.donor_id,
    f.title,
    f.category,
    f.quantity,
    f.area,
    f.expiry_time,
    f.status,
    f.claimed_by,
    f.created_at,
    d.name AS donor_name,
    d.phone AS donor_phone,
    d.area AS donor_area,
    r.name AS claimed_by_name
  FROM food_listings f
  JOIN users d ON d.id = f.donor_id
  LEFT JOIN users r ON r.id = f.claimed_by
`;

/**
 * Computes listing urgency from remaining time until expiry_time.
 */
export function computeUrgency(expiryTime, nowMs = Date.now()) {
  const expiryMs = Date.parse(expiryTime);
  if (Number.isNaN(expiryMs)) {
    return 'expired';
  }

  const remainingMs = expiryMs - nowMs;
  if (remainingMs <= 0) return 'expired';
  if (remainingMs < TWO_HOURS_MS) return 'urgent';
  if (remainingMs < SIX_HOURS_MS) return 'soon';
  return 'fresh';
}

export function enrichListing(row, nowMs = Date.now()) {
  if (!row) return null;
  return {
    ...row,
    urgency: computeUrgency(row.expiry_time, nowMs),
  };
}

/**
 * Sorts listings with urgent items first, then by ascending expiry time.
 */
export function sortListings(listings) {
  return [...listings].sort((a, b) => {
    const rankDiff = (URGENCY_RANK[a.urgency] ?? 99) - (URGENCY_RANK[b.urgency] ?? 99);
    if (rankDiff !== 0) return rankDiff;

    const expiryA = Date.parse(a.expiry_time);
    const expiryB = Date.parse(b.expiry_time);
    if (Number.isNaN(expiryA) && Number.isNaN(expiryB)) return 0;
    if (Number.isNaN(expiryA)) return 1;
    if (Number.isNaN(expiryB)) return -1;
    return expiryA - expiryB;
  });
}

/**
 * Extracts the numeric meal/unit count from a quantity string like "16 portions".
 */
export function parseQuantityValue(quantity) {
  if (typeof quantity === 'number' && Number.isFinite(quantity)) {
    return quantity;
  }
  const match = String(quantity ?? '').match(/\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : 0;
}

export function parsePositiveId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}
