export const BOOKMARKS_STORAGE_KEY = 'mona-bookmarks';

const base62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const slugPattern = /^mona-[0-9A-Za-z]{4}$/;

export type Bookmark = {
  url: string;
  slug: string;
};

export function normalizeUrl(value: string): string | null {
  const input = value.trim();
  if (!input) return null;

  try {
    const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(input) ? input : `https://${input}`;
    const url = new URL(candidate);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function isBookmark(value: unknown): value is Bookmark {
  if (!value || typeof value !== 'object') return false;

  const bookmark = value as Record<string, unknown>;
  return (
    typeof bookmark.url === 'string' &&
    normalizeUrl(bookmark.url) === bookmark.url &&
    typeof bookmark.slug === 'string' &&
    slugPattern.test(bookmark.slug)
  );
}

export function parseStoredBookmarks(raw: string | null): Bookmark[] {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isBookmark) : [];
  } catch {
    return [];
  }
}

export function createSlug(random: Uint32Array = new Uint32Array(4)): string {
  if (random.length !== 4) throw new Error('A four-number seed is required.');

  let slug = '';
  for (const value of random) slug += base62[value % base62.length];
  return `mona-${slug}`;
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url} :: ${bookmark.slug}`;
}
