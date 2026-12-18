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
