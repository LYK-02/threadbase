import { MAX_TAGS } from '../constants';

export function formatRelativeDate(isoString) {
  if (isoString === null || isoString === undefined || isoString === '') return 'Unknown date';
  const timestamp = new Date(isoString).getTime();
  if (Number.isNaN(timestamp)) return 'Unknown date';

  const diffSeconds = Math.round((Date.now() - timestamp) / 1000);
  const isFuture = diffSeconds < 0;
  const absSeconds = Math.abs(diffSeconds);

  if (absSeconds < 60) return isFuture ? 'in a moment' : 'just now';
  if (absSeconds < 3600) {
    const minutes = Math.floor(absSeconds / 60);
    return isFuture ? `in ${minutes}m` : `${minutes}m ago`;
  }
  if (absSeconds < 86400) {
    const hours = Math.floor(absSeconds / 3600);
    return isFuture ? `in ${hours}h` : `${hours}h ago`;
  }
  if (absSeconds < 86400 * 14) {
    const days = Math.floor(absSeconds / 86400);
    return isFuture ? `in ${days}d` : `${days}d ago`;
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(timestamp));
}

export function formatFullDate(isoString) {
  if (isoString === null || isoString === undefined || isoString === '') return 'Unknown date';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function createExcerpt(text, maxLength = 190) {
  if (text === null || text === undefined) return '';
  const collapsed = String(text).replace(/\s+/g, ' ').trim();
  if (collapsed.length <= maxLength) return collapsed;
  return `${collapsed.slice(0, maxLength).trimEnd()}…`;
}

export function parseTagInput(rawValue) {
  if (!rawValue) return [];
  return Array.from(
    new Set(
      String(rawValue)
        .split(',')
        .map((tag) => tag.trim().toLowerCase().replace(/^#+/, ''))
        .filter(Boolean)
    )
  ).slice(0, MAX_TAGS);
}
