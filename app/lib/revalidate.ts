import { timingSafeEqual } from 'node:crypto';

// Keep in sync with the cacheTag constants (POSTS_TAG etc.); literals here so this file stays dependency-free for tests.
// Table -> cache tag. Tables not listed (leads, admins, analytics events...) have no public cache.
const TAGS: Record<string, string> = {
  posts: 'posts',
  testimonials: 'testimonials',
  gallery_photos: 'gallery',
  banners: 'banners',
  event_listings: 'events',
};

export function tagForTable(table: unknown): string | null {
  return typeof table === 'string' && Object.hasOwn(TAGS, table) ? TAGS[table] : null;
}

/** Constant-time compare of the shared secret; false when the secret is unset or the header is missing. */
export function isAuthorized(header: string | null, secret: string | undefined): boolean {
  if (!secret || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}
