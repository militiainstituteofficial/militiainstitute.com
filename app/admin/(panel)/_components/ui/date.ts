// Pure YYYY-MM-DD helpers for DatePicker. All maths in UTC so the browser's time zone never shifts a day.
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const p2 = (n: number) => String(n).padStart(2, '0');

export const toISO = (y: number, m: number, d: number) => `${String(y).padStart(4, '0')}-${p2(m)}-${p2(d)}`;

/** [year, month 1-12, day], or null unless it is a real calendar date. */
export function parseISO(s: string | undefined): [number, number, number] | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? '');
  if (!m) return null;
  const [y, mo, d] = [+m[1], +m[2], +m[3]];
  const t = new Date(Date.UTC(y, mo - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? [y, mo, d] : null;
}

const fromMs = (t: number) => {
  const x = new Date(t);
  return toISO(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate());
};
const toMs = (iso: string) => {
  const [y, m, d] = parseISO(iso)!;
  return Date.UTC(y, m - 1, d);
};

export const addDays = (iso: string, n: number) => fromMs(toMs(iso) + n * 86400000);

/** Shift by whole months, clamping the day (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(iso: string, n: number) {
  const [y, m, d] = parseISO(iso)!;
  const t = y * 12 + (m - 1) + n;
  const ny = Math.floor(t / 12);
  const nm = (t % 12) + 1;
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return toISO(ny, nm, Math.min(d, last));
}

/** Days since Monday, 0-6. */
const dow = (iso: string) => (new Date(toMs(iso)).getUTCDay() + 6) % 7;
export const weekStart = (iso: string) => addDays(iso, -dow(iso));
export const weekEnd = (iso: string) => addDays(iso, 6 - dow(iso));

/** 42 dates (6 Monday-first weeks) covering the month of `iso`. */
export function monthGrid(iso: string) {
  const [y, m] = parseISO(iso)!;
  const first = weekStart(toISO(y, m, 1));
  return Array.from({ length: 42 }, (_, i) => addDays(first, i));
}

export const clampISO = (iso: string, min?: string, max?: string) => (min && iso < min ? min : max && iso > max ? max : iso);

/** "17 Dec 2026", or '' for anything that is not a date. */
export function formatDisplay(iso: string | undefined) {
  const p = parseISO(iso);
  return p ? `${p[2]} ${MON[p[1] - 1]} ${p[0]}` : '';
}
export function formatLong(iso: string) {
  const p = parseISO(iso)!;
  return `${p[2]} ${MONTHS[p[1] - 1]} ${p[0]}`;
}
