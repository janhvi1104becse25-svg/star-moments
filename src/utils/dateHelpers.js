// Utility helpers for formatting dates, grouping moments by local calendar day,
// and summing reaction counts cleanly.

/**
 * Returns local YYYY-MM-DD key for an ISO date string or Date object.
 */
export function getLocalDayKey(dateInput) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a human-friendly label for a YYYY-MM-DD day key ("Today", "Yesterday", or formatted date).
 */
export function formatDayLabel(dayKey) {
  const todayKey = getLocalDayKey(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = getLocalDayKey(yesterday);

  if (dayKey === todayKey) return 'Today';
  if (dayKey === yesterdayKey) return 'Yesterday';

  const [year, month, day] = dayKey.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Formats an ISO timestamp as a readable date & time string.
 */
export function formatMomentDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Formats just the time of day (e.g., "7:42 PM") for Daily Sky Replay badges.
 */
export function formatTimeOnly(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Sums all emoji reactions on a single moment.
 */
export function getTotalReactions(moment) {
  if (!moment?.reactions) return 0;
  return Object.values(moment.reactions).reduce(
    (sum, count) => sum + (Number(count) || 0),
    0
  );
}
