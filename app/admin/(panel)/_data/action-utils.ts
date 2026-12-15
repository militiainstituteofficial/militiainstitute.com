import { SECTION_KEYS, type Section } from '@/app/admin/(panel)/_data/constants';

// Small helpers shared by the server actions. Plain module (not 'use server'): 'use server' files may export only async functions.

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const DENIED = { error: "You don't have permission." } as const;

export const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** Real calendar day as YYYY-MM-DD: the round-trip rejects 2026-02-31. */
export const isIsoDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v;

/** WebP files start with "RIFF....WEBP"; the browser converts every upload to WebP before sending. */
export const isWebp = (b: Uint8Array) => b.length > 12 && String.fromCharCode(...b.subarray(0, 4)) === 'RIFF' && String.fromCharCode(...b.subarray(8, 12)) === 'WEBP';

/** Drops unknown keys and duplicates; used on every write of an editor's sections. */
export const cleanSections = (v: unknown): Section[] | null =>
  Array.isArray(v) && v.every((s) => SECTION_KEYS.includes(s)) ? [...new Set<Section>(v)] : null;
