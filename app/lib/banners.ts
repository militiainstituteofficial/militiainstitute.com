
export type BannerId = 'announcement-bar' | 'welcome-popup' | 'corner-toast';
/** Admin-set state, with empty title/body already replaced by the default copy below. Dates are YYYY-MM-DD (IST), end inclusive. */
export type BannerPhoto = { src: string; x: number; y: number; zoom: number; alt: string };
export type BannerSetting = { enabled: boolean; title: string; body: string; icon: BannerIcon; startsOn: string; endsOn: string | null; photo: BannerPhoto | null };

/** Banners with a photo the admin can replace and crop. */
export const HAS_PHOTO: BannerId[] = ['welcome-popup', 'corner-toast'];
export const PHOTO_BUCKET = 'banner-images';
/** Public URL of an uploaded banner photo (path like "corner-toast/<uuid>.webp"). */
export const photoUrl = (path: string) => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${PHOTO_BUCKET}/${path}`;
/** Built-in photo used when no custom one is set, and the shapes it is shown in (width × height px, desktop then phone). */
export const PHOTO_DEFAULTS: Record<'welcome-popup' | 'corner-toast', { src: string; alt: string; frames: { label: string; w: number; h: number }[] }> = {
  'welcome-popup': { src: '/assets/hero-institution.webp', alt: 'Militia institute reception', frames: [{ label: 'Computer', w: 360, h: 500 }, { label: 'Phone', w: 343, h: 160 }] },
  'corner-toast': { src: '/assets/hero-lab.webp', alt: '', frames: [{ label: 'Computer', w: 360, h: 132 }, { label: 'Phone', w: 343, h: 104 }] },
};

/** Sprite icons a banner can show (ids from IconSprite). Keep in sync with the banners.icon check constraint. */
export const BANNER_ICONS = {
  megaphone: 'Announcement', cap: 'Graduation cap', cal: 'Calendar', award: 'Award', wrench: 'Wrench', users: 'People', cpu: 'Chip',
  shield: 'Shield', clock: 'Clock', star: 'Star', store: 'Shop', brief: 'Briefcase', phone: 'Phone',
} as const;
export type BannerIcon = keyof typeof BANNER_ICONS;
export const isBannerIcon = (v: unknown): v is BannerIcon => typeof v === 'string' && v in BANNER_ICONS;
/** Banners that show an icon (the welcome popup shows a photo instead). */
export const HAS_ICON: BannerId[] = ['announcement-bar', 'corner-toast'];

export const BANNER_DEFAULTS: Record<BannerId, { name: string; where: string; title: string; body: string }> = {
  'announcement-bar': { name: 'Announcement bar', where: 'Thin strip above the top bar on the home page. On phones and tablets only the headline shows, cut to two lines, so keep it short.', title: 'Admissions open for the new batch', body: 'Diploma, Advanced & Master Diploma in Smart Phone Engg' },
  'welcome-popup': { name: 'Welcome popup', where: 'Opens once per visitor on the home page, after the intro.', title: 'Admissions are open for our new batch.', body: 'Join Kerala’s hands-on mobile technician course and start your career in smartphone repair.' },
  'corner-toast': { name: 'Corner popup', where: 'Small card in the bottom-right corner of the home page.', title: 'New batch starting soon', body: 'Admissions are open for the Diploma, Advanced and Master Diploma courses.' },
};

export const BANNER_IDS = Object.keys(BANNER_DEFAULTS) as BannerId[];
export type BannerSettings = Record<BannerId, BannerSetting>;

/** Cache tag for banner reads; the admin save action calls updateTag(BANNERS_TAG). */
export const BANNERS_TAG = 'banners';

export { todayIST, isLive, bannerBadge, NEW_DAYS, ENDING_DAYS, type BannerBadge } from '@/app/lib/bannerDates';
