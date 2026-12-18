// Plain module (no imports) so node:test can load it. Shared by the gallery actions and manager.
export const GALLERY_CATEGORIES = ['Lab', 'Students', 'Institute'] as const;
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];
export type GalleryField = 'caption' | 'alt' | 'category' | 'photo';

/** Field errors for a gallery photo; empty object = valid. `needsPhoto`: a new photo must come with a usable file and size. */
export function validateGallery(v: { caption: string; alt: string; category: string; width: number; height: number }, needsPhoto: boolean): Partial<Record<GalleryField, string>> {
  const e: Partial<Record<GalleryField, string>> = {};
  if (v.caption.length > 120) e.caption = 'Use 120 characters or fewer.';
  if (!v.alt) e.alt = 'Describe the photo for people who cannot see it.';
  else if (v.alt.length > 200) e.alt = 'Use 200 characters or fewer.';
  if (!(GALLERY_CATEGORIES as readonly string[]).includes(v.category)) e.category = 'Choose a category.';
  const ok = (n: number) => Number.isInteger(n) && n >= 1 && n <= 4000;
  if (needsPhoto && !(ok(v.width) && ok(v.height))) e.photo = 'This photo could not be read. Choose it again.';
  return e;
}

export const MAX_BULK = 20;

/** Alt text guessed from a filename; '' for camera/meaningless names so the admin writes a real description. */
export function altFromFilename(name: string): string {
  const words = name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_.]/g, ' ').replace(/\s+/g, ' ').trim();
  const generic = /^(img|dsc|dscn|dscf|pxl|mvimg|photo|image|pic|picture|screenshot|at|am|pm)$/i;
  if (words.replace(/[\d()]/g, ' ').split(/\s+/).filter(Boolean).every((w) => generic.test(w))) return '';
  return (words[0].toUpperCase() + words.slice(1)).slice(0, 200);
}

/** Keep only images, up to `max`; `skipped` counts non-images plus overflow. */
export function splitBulk<T extends { name: string; type: string }>(files: T[], max = MAX_BULK): { accepted: T[]; skipped: number } {
  const accepted = files.filter((f) => f.type.startsWith('image/')).slice(0, max);
  return { accepted, skipped: files.length - accepted.length };
}

const PHOTO_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Ids for a bulk delete: unique UUIDs, or null if the input is not a list of 1–200 UUIDs. */
export function cleanPhotoIds(v: unknown): string[] | null {
  if (!Array.isArray(v) || v.length === 0 || v.length > 200) return null;
  return v.every((id) => typeof id === 'string' && PHOTO_ID.test(id)) ? [...new Set<string>(v)] : null;
}
