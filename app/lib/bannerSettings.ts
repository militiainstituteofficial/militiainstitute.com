import { cacheLife, cacheTag } from 'next/cache';
import { anon } from '@/app/lib/supabase/anon';
import { BANNER_DEFAULTS, BANNER_IDS, BANNERS_TAG, isBannerIcon, photoUrl, type BannerId, type BannerSettings } from '@/app/lib/banners';

// Server-only banner reads, kept apart from banners.ts because the admin's client components import that file.
const defaults = () => Object.fromEntries(BANNER_IDS.map((id) => [id, { enabled: true, title: BANNER_DEFAULTS[id].title, body: BANNER_DEFAULTS[id].body, icon: 'cap', startsOn: '2000-01-01', endsOn: null, photo: null }])) as BannerSettings;

// Throws on a failed read so the failure is not cached; getBannerSettings falls back per request instead.
async function read(): Promise<BannerSettings> {
  'use cache';
  cacheTag(BANNERS_TAG);
  cacheLife('hours');
  const out = defaults();
  const { data, error } = await anon.from('banners').select('id, enabled, title, body, icon, starts_on, ends_on, image_path, image_x, image_y, image_zoom, image_alt');
  if (error) throw new Error(error.message);
  for (const r of data ?? []) {
    const d = BANNER_DEFAULTS[r.id as BannerId];
    if (d) out[r.id as BannerId] = { enabled: r.enabled, title: r.title || d.title, body: r.body || d.body, icon: isBannerIcon(r.icon) ? r.icon : 'cap', startsOn: r.starts_on, endsOn: r.ends_on,
      photo: r.image_path ? { src: photoUrl(r.image_path), x: Number(r.image_x), y: Number(r.image_y), zoom: Number(r.image_zoom), alt: r.image_alt ?? '' } : null };
  }
  return out;
}

/** Banner settings; a failed read keeps the site's default banners rather than breaking the home page. */
export async function getBannerSettings(): Promise<BannerSettings> {
  try { return await read(); } catch (e) { console.error('banner settings read failed', e); return defaults(); }
}
