export const FOOD_CATEGORIES = [
  'Cooked Meals',
  'Bakery',
  'Fruits and Vegetables',
  'Packaged Food',
  'Dairy',
];

const URGENCY_RANK = {
  urgent: 0,
  soon: 1,
  fresh: 2,
  expired: 3,
};

export function sortListingsClient(listings) {
  return [...listings].sort((a, b) => {
    const rankDiff = (URGENCY_RANK[a.urgency] ?? 99) - (URGENCY_RANK[b.urgency] ?? 99);
    if (rankDiff !== 0) return rankDiff;
    return Date.parse(a.expiry_time) - Date.parse(b.expiry_time);
  });
}

/**
 * Formats remaining time before expiry as e.g. "Expires in 1h 20m" or "Expired".
 */
export function formatCountdown(expiryTime, nowMs = Date.now()) {
  const expiryMs = Date.parse(expiryTime);
  if (Number.isNaN(expiryMs)) return 'Unknown expiry';

  const diffMs = expiryMs - nowMs;
  if (diffMs <= 0) return 'Expired';

  const totalMinutes = Math.max(1, Math.floor(diffMs / 60000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return hours > 0 ? `Expires in ${days}d ${hours}h` : `Expires in ${days}d`;
  }
  if (hours > 0) {
    return minutes > 0 ? `Expires in ${hours}h ${minutes}m` : `Expires in ${hours}h`;
  }
  return `Expires in ${minutes}m`;
}

/**
 * Formats compact remaining time as e.g. "1h 20m left" or "Expired".
 */
export function formatShortCountdown(expiryTime, nowMs = Date.now()) {
  const expiryMs = Date.parse(expiryTime);
  if (Number.isNaN(expiryMs)) return 'Unknown';

  const diffMs = expiryMs - nowMs;
  if (diffMs <= 0) return 'Expired';

  const totalMinutes = Math.max(1, Math.floor(diffMs / 60000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return hours > 0 ? `${days}d ${hours}h left` : `${days}d left`;
  }
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m left` : `${hours}h left`;
  }
  return `${minutes}m left`;
}

/**
 * Converts an ISO timestamp into a value suitable for <input type="datetime-local">.
 */
export function toDateTimeLocalValue(isoString) {
  const date = isoString ? new Date(isoString) : new Date(Date.now() + 3 * 60 * 60 * 1000);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const mins = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${mins}`;
}

export function formatReadableDateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
