// Pure date logic for the admin range picker (IST). No server-only imports: client code uses it too.
import { parseRange, type RangeKey } from '@/app/admin/_components/nav';

export type Params = Record<string, string | string[] | undefined>;

export type ResolvedRange = {
  key: RangeKey;
  /** Inclusive IST dates, YYYY-MM-DD. */
  from: string;
  to: string;
  prevFrom: string;
  prevTo: string;
  /** Lower-case phrase for sentences: "the last 30 days", "Nov 3 – Nov 9". */
  label: string;
  /** "Nov 20 – Nov 26 vs Nov 13 – Nov 19". */
  compareText: string;
  /** Phrase after "vs" in Delta: "previous 30 days". */
  vs: string;
};

export const DAY_MS = 86400000;
/** IST is UTC+5:30 with no daylight saving. */
export const IST_OFFSET_MS = 19800000;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ms = (d: string) => Date.parse(`${d}T00:00:00Z`);
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const add = (d: string, n: number) => iso(ms(d) + n * DAY_MS);
const diff = (a: string, b: string) => Math.round((ms(b) - ms(a)) / DAY_MS);
const valid = (s?: string): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(ms(s)) && iso(ms(s)) === s;
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export const istToday = () => iso(Date.now() + IST_OFFSET_MS);
export const istDate = (timestamp: string) => iso(Date.parse(timestamp) + IST_OFFSET_MS);
/** The day after an IST date, for exclusive upper bounds. */
export const nextDay = (d: string) => add(d, 1);
/** Start of an IST day as a timestamptz literal. */
export const istStart = (d: string) => `${d}T00:00:00+05:30`;
export const fmtDay = (d: string) => `${MON[+d.slice(5, 7) - 1]} ${+d.slice(8, 10)}`;
// Add the year only when the span crosses one, so "Nov 26, 2025 – Nov 26, 2026" isn't read as a single day.
const fmtSpan = (a: string, b: string) => {
  if (a === b) return fmtDay(a);
  const y = a.slice(0, 4) !== b.slice(0, 4);
  return y ? `${fmtDay(a)}, ${a.slice(0, 4)} – ${fmtDay(b)}, ${b.slice(0, 4)}` : `${fmtDay(a)} – ${fmtDay(b)}`;
};

const MAX_DAYS = 366;

export function resolveRange(sp: Params): ResolvedRange {
  const today = istToday();
  let key = parseRange(one(sp.range));
  let from = today;
  let to = today;
  let label = 'today';
  let vs = 'yesterday';

  if (key === 'custom') {
    const f = one(sp.from);
    const t = one(sp.to);
    if (valid(f) && valid(t)) {
      const [a, b] = f <= t ? [f, t] : [t, f];
      to = b > today ? today : b;
      from = a > to ? to : a;
      if (diff(from, to) >= MAX_DAYS) from = add(to, -(MAX_DAYS - 1));
      label = fmtSpan(from, to);
      vs = 'previous period';
    } else key = '30d';
  }
  if (key === '7d' || key === '30d') {
    const n = key === '7d' ? 7 : 30;
    from = add(today, -(n - 1));
    label = `the last ${n} days`;
    vs = `previous ${n} days`;
  } else if (key === 'month') {
    from = `${today.slice(0, 8)}01`;
    label = 'this month';
    vs = 'last month';
  }

  let prevTo = add(from, -1);
  let prevFrom = add(prevTo, -diff(from, to));
  if (key === 'month') {
    // Same day-of-month window in the previous month, clamped to its last day.
    prevFrom = `${prevTo.slice(0, 8)}01`;
    const same = add(prevFrom, diff(from, to));
    if (same < prevTo) prevTo = same;
  }

  return { key, from, to, prevFrom, prevTo, label, vs, compareText: `${fmtSpan(from, to)} vs ${fmtSpan(prevFrom, prevTo)}` };
}

/** Query string that reproduces a range: "range=7d" or "range=custom&from=…&to=…". */
export function rangeQuery(r: Pick<ResolvedRange, 'key' | 'from' | 'to'>): string {
  return r.key === 'custom' ? `range=custom&from=${r.from}&to=${r.to}` : `range=${r.key}`;
}
