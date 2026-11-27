// Pure date rules for site banners. No imports, so app/lib/bannerDates.test.ts can run it under plain node.
type Window = { enabled: boolean; startsOn: string; endsOn: string | null };

/** Today's date in India as YYYY-MM-DD. */
export const todayIST = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

/** Days from a to b (YYYY-MM-DD), so dayDiff('2026-11-27', '2026-11-30') = 3. */
const dayDiff = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);

export const NEW_DAYS = 7;
export const ENDING_DAYS = 3;
export type BannerBadge = 'New' | 'Ends soon' | 'Last day';

/**
 * Badge for a live banner: "Last day" on its end date, "Ends soon" in the 3 days before,
 * otherwise "New" for its first 7 days. Ending wins when a short banner is both. Null when not live.
 */
export function bannerBadge(b: Window, today = todayIST()): BannerBadge | null {
  if (!isLive(b, today)) return null;
  if (b.endsOn) {
    const left = dayDiff(today, b.endsOn);
    if (left === 0) return 'Last day';
    if (left <= ENDING_DAYS) return 'Ends soon';
  }
  return dayDiff(b.startsOn, today) < NEW_DAYS ? 'New' : null;
}

/** On, and today falls inside its start/end dates. */
export const isLive = (b: Window, today = todayIST()) =>
  b.enabled && b.startsOn <= today && (!b.endsOn || today <= b.endsOn);
