import { cache } from 'react';
import { createClient } from '@/app/lib/supabase/server';
import { pct, type Banner, type DeltaData } from '@/app/admin/(panel)/_data/analytics';
import { fmtDay, istDate, type ResolvedRange as R } from '@/app/admin/(panel)/_data/range';

const db = cache(createClient);
const num = (v: unknown) => Number(v ?? 0) || 0;

// cache(): sections that need the same RPC (Overview streams several) share one round trip per request.
const rpcCached = cache(async (fn: string, from: string, to: string): Promise<unknown> => {
  const { data, error } = await (await db()).rpc(fn, { p_from: from, p_to: to });
  if (error) throw new Error(`${fn}: ${error.message}`);
  return data;
});
const rpc = <T>(fn: string, from: string, to: string) => rpcCached(fn, from, to) as Promise<T>;
const cur = <T>(fn: string, r: R) => rpc<T>(fn, r.from, r.to);
const prev = <T>(fn: string, r: R) => rpc<T>(fn, r.prevFrom, r.prevTo);

/* ---------- deltas ---------- */
const FLAT: DeltaData = { dir: 'flat', value: '0%' };
/** Percent change. Flat when the previous period is 0 (no baseline) or the change rounds to 0. */
export function delta(c: number, p: number): DeltaData {
  if (!p) return FLAT;
  const v = Math.round((Math.abs(c - p) / p) * 100);
  return v === 0 ? FLAT : { dir: c > p ? 'up' : 'down', value: `${v}%` };
}
/** Difference in percentage points (for rates). */
export function deltaPts(c: number, p: number): DeltaData {
  const d = c - p;
  return Math.abs(d) < 0.05 ? FLAT : { dir: d > 0 ? 'up' : 'down', value: `${Math.abs(d).toFixed(1)}%` };
}

/** IST date (YYYY-MM-DD) of the first recorded event, or null. For "Tracking started on …" empty states. */
export async function getFirstEventDate(): Promise<string | null> {
  const { data } = await (await db()).from('events').select('created_at').order('created_at', { ascending: true }).limit(1);
  const t = data?.[0]?.created_at as string | undefined;
  return t ? istDate(t) : null;
}

/* ---------- Overview ---------- */
type Summary = { visits: number; visitors: number; applications: number; enquiries: number; whatsapp: number; calls: number; converted: number };
type Day = { day: string; visitors: number; applications: number; enquiries: number };
export type FunnelStep = { label: string; count: number };
export type SourceRow = { name: string; visits: number; apps: number; enrolled: number };

const conv = (s: Summary) => (s.visitors ? (s.converted / s.visitors) * 100 : 0);

const summaries = (r: R) => Promise.all([cur<Summary>('analytics_summary', r), prev<Summary>('analytics_summary', r)]);

/** KPI numbers and deltas (summary RPCs only). `empty` = no visits, applications or enquiries in the range. */
export async function getOverviewKpis(r: R) {
  const [s, p] = await summaries(r);
  const c = conv(s);
  return {
    vs: r.vs,
    empty: !s.visits && !s.applications && !s.enquiries,
    visitors: num(s.visits),
    unique: num(s.visitors),
    apps: num(s.applications),
    enquiries: num(s.enquiries),
    whatsapp: num(s.whatsapp),
    calls: num(s.calls),
    conversion: c,
    delta: {
      visitors: delta(s.visits, p.visits),
      apps: delta(s.applications, p.applications),
      enquiries: delta(s.enquiries, p.enquiries),
      whatsapp: delta(s.whatsapp, p.whatsapp),
      calls: delta(s.calls, p.calls),
      conversion: deltaPts(c, conv(p)),
    },
  };
}
export type OverviewKpis = Awaited<ReturnType<typeof getOverviewKpis>>;

/** One point per day. */
export async function getOverviewDaily(r: R) {
  const days = await cur<Day[]>('analytics_daily', r);
  return {
    chartVisitors: days.map((d) => num(d.visitors)),
    chartEnquiries: days.map((d) => num(d.enquiries)),
    chartApps: days.map((d) => num(d.applications)),
    labels: days.map((d) => fmtDay(d.day)),
  };
}
export type OverviewDaily = Awaited<ReturnType<typeof getOverviewDaily>>;

export async function getOverviewFunnel(r: R): Promise<FunnelStep[]> {
  return funnelSteps(await cur<FunnelRaw>('analytics_funnel', r));
}

export async function getOverviewSources(r: R): Promise<SourceRow[]> {
  return sourceRows(await cur<SourcesRaw>('analytics_sources', r));
}

/* ---------- Funnel ---------- */
type FunnelRaw = {
  visited: number; viewed_courses: number; opened_application: number; submitted: number; contacted: number;
  visited_institute: number; enrolled: number; avg_contact_minutes: number | null;
  by_course: { course: string | null; n: number }[]; by_status: Record<string, number>;
};

const funnelSteps = (f: FunnelRaw): FunnelStep[] => [
  { label: 'Visited site', count: num(f.visited) },
  { label: 'Viewed courses', count: num(f.viewed_courses) },
  { label: 'Opened application', count: num(f.opened_application) },
  { label: 'Submitted application', count: num(f.submitted) },
  { label: 'Contacted by staff', count: num(f.contacted) },
  { label: 'Visited institute', count: num(f.visited_institute) },
  { label: 'Enrolled', count: num(f.enrolled) },
];

const STATUS: [string, string][] = [['new', 'New'], ['contacted', 'Contacted'], ['visited', 'Visited'], ['enrolled', 'Enrolled'], ['not_interested', 'Not interested']];

const hm = (min: number | null) => (min == null ? '–' : min < 60 ? `${Math.round(min)}m` : `${Math.floor(min / 60)}h ${Math.round(min % 60)}m`);

export type FunnelResult = {
  steps: FunnelStep[];
  stats: { enrolmentRate: string; timeToContact: string; timeToContactDelta: string; siteToEnrol: string };
  courses: { name: string; count: number; share: number }[];
  statuses: { label: string; n: number; hi: boolean }[];
  /** Submitted applications in range (= sum of statuses). */
  totalApps: number;
  enrolled: number;
  empty: boolean;
};

export async function getFunnel(r: R): Promise<FunnelResult> {
  const [f, p] = await Promise.all([cur<FunnelRaw>('analytics_funnel', r), prev<FunnelRaw>('analytics_funnel', r)]);
  const total = num(f.submitted);
  const a = f.avg_contact_minutes;
  const b = p.avg_contact_minutes;
  const gap = a != null && b != null ? Math.round(Math.abs(a - b)) : null;
  return {
    steps: funnelSteps(f),
    stats: {
      enrolmentRate: pct(num(f.enrolled), total),
      timeToContact: hm(a),
      timeToContactDelta: gap == null ? 'No previous period to compare' : gap === 0 ? 'Same as previous period' : `${gap} min ${a! < b! ? 'faster' : 'slower'} than previous period`,
      siteToEnrol: pct(num(f.enrolled), num(f.visited), 2),
    },
    courses: f.by_course.map((c) => ({ name: c.course ?? 'Not specified', count: num(c.n), share: total ? Math.round((num(c.n) / total) * 100) : 0 })),
    statuses: STATUS.map(([k, label]) => ({ label, n: num(f.by_status[k]), hi: k === 'enrolled' })),
    totalApps: total,
    enrolled: num(f.enrolled),
    empty: !f.visited && !total,
  };
}

/* ---------- Sources ---------- */
type SourcesRaw = {
  channels: { channel: string; visitors: number; applications: number; enrolled: number }[];
  campaigns: { utm_source: string; utm_campaign: string | null; visitors: number; applications: number }[];
  applicant_places: { district: string | null; towns: string | null; n: number }[];
  visitor_cities: { city: string; region: string | null; n: number }[];
};
const CHANNEL: Record<string, string> = { google: 'Google search', instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', whatsapp: 'WhatsApp shares', direct: 'Direct', other: 'Other' };

/** Channels with no visitors and no applications are dropped, so an empty period gives []. */
const sourceRows = (s: SourcesRaw): SourceRow[] =>
  s.channels
    .filter((c) => c.visitors || c.applications)
    .map((c) => ({ name: CHANNEL[c.channel] ?? c.channel, visits: num(c.visitors), apps: num(c.applications), enrolled: num(c.enrolled) }));

export type SourcesResult = {
  /** Sorted by visitors desc (RPC order). */
  rows: SourceRow[];
  /** Same shape as LOCATIONS in the mocks; hi = top row. */
  places: { district: string; towns: string; apps: number; hi: boolean }[];
  campaigns: { source: string; campaign: string; visitors: number; applications: number }[];
  cities: { city: string; region: string; n: number }[];
  empty: boolean;
};

export async function getSources(r: R): Promise<SourcesResult> {
  const s = await cur<SourcesRaw>('analytics_sources', r);
  const rows = sourceRows(s);
  return {
    rows,
    places: s.applicant_places.map((x, i) => ({ district: x.district ?? 'Not given', towns: x.towns ?? '', apps: num(x.n), hi: i === 0 })),
    campaigns: s.campaigns.map((c) => ({ source: c.utm_source, campaign: c.utm_campaign ?? '–', visitors: num(c.visitors), applications: num(c.applications) })),
    cities: s.visitor_cities.map((c) => ({ city: c.city, region: c.region ?? '', n: num(c.n) })),
    empty: rows.length === 0,
  };
}

/* ---------- Banners ---------- */
type BannerRaw = { id: string; name: string; type: string; starts_on: string; ends_on: string | null; views: number; clicks: number; closes: number; applications: number };
const BANNER_TYPE: Record<string, string> = { welcome_popup: 'Welcome popup', announcement_bar: 'Announcement bar', corner_popup: 'Corner popup' };

export type BannersResult = {
  /** Banner shape of the mocks. `dates` is "Nov 26 – present" for open-ended banners. daysLive counts days live inside the range. */
  banners: Banner[];
  /** Total clicks / total views, percent (0 with no views). */
  avgCtr: number;
  /** No banner views in range. */
  empty: boolean;
};

export async function getBanners(r: R): Promise<BannersResult> {
  const rows = await cur<BannerRaw[]>('analytics_banners', r);
  const banners = rows.map<Banner>((b) => {
    const views = num(b.views);
    const start = b.starts_on > r.from ? b.starts_on : r.from;
    const end = b.ends_on && b.ends_on < r.to ? b.ends_on : r.to;
    return {
      name: b.name,
      type: BANNER_TYPE[b.type] ?? b.type,
      dates: `${fmtDay(b.starts_on)} – ${b.ends_on ? fmtDay(b.ends_on) : 'present'}`,
      daysLive: Math.max(1, Math.round((Date.parse(end) - Date.parse(start)) / 86400000) + 1),
      views,
      clicks: num(b.clicks),
      close: views ? (num(b.closes) / views) * 100 : 0,
      ctr: views ? (num(b.clicks) / views) * 100 : 0,
      apps: num(b.applications),
    };
  });
  const v = banners.reduce((t, b) => t + b.views, 0);
  const c = banners.reduce((t, b) => t + b.clicks, 0);
  return { banners, avgCtr: v ? (c / v) * 100 : 0, empty: v === 0 };
}

/* ---------- Contact ---------- */
type ContactRaw = {
  by_type: { name: string; place: string | null; n: number }[];
  by_page: { path: string; n: number }[];
  heatmap: { dow: number; hour: number; n: number }[];
};
const DOW = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const two = (n: number) => String(n).padStart(2, '0');

export type ContactResult = {
  whatsappFloating: number;
  whatsappInline: number;
  calls: number;
  email: number;
  maps: number;
  /** vs previous period. */
  delta: { whatsapp: DeltaData; calls: DeltaData; email: DeltaData; maps: DeltaData };
  vs: string;
  /** Top pages by contact clicks: p = path, c = clicks. */
  pages: { p: string; c: number }[];
  /** Up to 2 busiest 3-hour windows, share of all contact clicks. BarList item shape. */
  busiest: { label: string; value: number; display: string; highlight: boolean }[];
  /** Up to 3 day names, busiest first. */
  peakDays: string[];
  total: number;
  empty: boolean;
};

const sum = (c: ContactRaw, name: string, place?: 'floating' | 'other') =>
  c.by_type.filter((t) => t.name === name && (place === undefined || (place === 'floating') === (t.place === 'floating'))).reduce((a, t) => a + num(t.n), 0);

export async function getContact(r: R): Promise<ContactResult> {
  const [c, p] = await Promise.all([cur<ContactRaw>('analytics_contact', r), prev<ContactRaw>('analytics_contact', r)]);
  const total = c.by_type.reduce((a, t) => a + num(t.n), 0);
  const blocks = new Map<number, number>();
  const days = new Map<number, number>();
  for (const h of c.heatmap) {
    const b = Math.floor(num(h.hour) / 3) * 3;
    blocks.set(b, (blocks.get(b) ?? 0) + num(h.n));
    days.set(num(h.dow), (days.get(num(h.dow)) ?? 0) + num(h.n));
  }
  const top = (m: Map<number, number>, n: number) => [...m].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, n);
  return {
    whatsappFloating: sum(c, 'whatsapp_click', 'floating'),
    whatsappInline: sum(c, 'whatsapp_click', 'other'),
    calls: sum(c, 'call_click'),
    email: sum(c, 'email_click'),
    maps: sum(c, 'maps_click'),
    delta: {
      whatsapp: delta(sum(c, 'whatsapp_click'), sum(p, 'whatsapp_click')),
      calls: delta(sum(c, 'call_click'), sum(p, 'call_click')),
      email: delta(sum(c, 'email_click'), sum(p, 'email_click')),
      maps: delta(sum(c, 'maps_click'), sum(p, 'maps_click')),
    },
    vs: r.vs,
    pages: c.by_page.map((x) => ({ p: x.path, c: num(x.n) })),
    busiest: top(blocks, 2).map(([h, n], i) => {
      const v = Math.round((n / total) * 100);
      return { label: `${two(h)}:00 – ${two(h + 3)}:00`, value: v, display: `${v}% of clicks`, highlight: i === 0 };
    }),
    peakDays: top(days, 3).map(([d]) => DOW[d]),
    total,
    empty: total === 0,
  };
}

/* ---------- Content ---------- */
type ContentRaw = { pages: { path: string; views: number; avg_seconds: number | null; exit_pct: number | null }[] };
const dur = (s: number | null) => (s == null ? '–' : s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`);

export type ContentResult = {
  /** Display strings, same shape as PAGES in the mocks: p path, v views, t avg time, e exit rate. Top 25 by views. */
  pages: { p: string; v: string; t: string; e: string }[];
  empty: boolean;
};

export async function getContent(r: R): Promise<ContentResult> {
  const c = await cur<ContentRaw>('analytics_content', r);
  const nf = new Intl.NumberFormat('en-IN');
  return {
    pages: c.pages.map((x) => ({
      p: x.path,
      v: nf.format(num(x.views)),
      t: dur(x.avg_seconds == null ? null : num(x.avg_seconds)),
      e: x.exit_pct == null ? '–' : `${num(x.exit_pct)}%`,
    })),
    empty: c.pages.length === 0,
  };
}

/* ---------- Devices ---------- */
type DevicesRaw = {
  devices: Record<string, number>;
  browsers: { browser: string | null; os: string | null; n: number }[];
  vitals_mobile_p75: Record<string, number>;
  form_errors: number;
};
const SPLIT: [string, string, string][] = [['mobile', 'Mobile', 'bg-blue'], ['desktop', 'Desktop', 'bg-navy'], ['tablet', 'Tablet', 'bg-body'], ['unknown', 'Unknown', 'bg-line']];
// [metric, name, good threshold, poor threshold, formatter]
const VITALS: [string, string, number, number, (v: number) => string][] = [
  ['LCP', 'Loading speed', 2500, 4000, (v) => `${(v / 1000).toFixed(1)}s`],
  ['CLS', 'Layout stability', 0.1, 0.25, (v) => v.toFixed(2)],
  ['INP', 'Responsiveness', 200, 500, (v) => `${Math.round(v)}ms`],
];

export type DevicesResult = {
  /** Share of visitors per device, percent with 1 decimal. Only devices with visitors. `bar` is a Tailwind bg class. */
  split: { label: string; value: number; bar: string }[];
  /** Mobile p75. value "–" and rating null when no data. good = threshold text like "under 2.5s". */
  vitals: { name: string; metric: string; value: string; good: string; rating: 'good' | 'needs-improvement' | 'poor' | null }[];
  /** Top 10 browser+OS, share of visitors in percent (integer). */
  browsers: { label: string; value: number; display: string; highlight: boolean }[];
  formErrors: number;
  empty: boolean;
};

export async function getDevices(r: R): Promise<DevicesResult> {
  const d = await cur<DevicesRaw>('analytics_devices', r);
  const total = Object.values(d.devices).reduce((a, n) => a + num(n), 0);
  return {
    split: SPLIT.filter(([k]) => num(d.devices[k]) > 0).map(([k, label, bar]) => ({ label, value: Math.round((num(d.devices[k]) / total) * 1000) / 10, bar })),
    vitals: VITALS.map(([m, name, good, poor, f]) => {
      const raw = d.vitals_mobile_p75[m];
      const v = raw == null ? null : num(raw);
      return {
        name,
        metric: m,
        value: v == null ? '–' : f(v),
        good: `under ${f(good)}`,
        rating: v == null ? null : v <= good ? 'good' : v <= poor ? 'needs-improvement' : 'poor',
      };
    }),
    browsers: d.browsers.map((b, i) => {
      const v = total ? Math.round((num(b.n) / total) * 100) : 0;
      return { label: `${b.browser ?? 'Unknown'} (${b.os ?? 'unknown OS'})`, value: v, display: `${v}%`, highlight: i === 0 };
    }),
    formErrors: num(d.form_errors),
    empty: total === 0,
  };
}
