import type { RangeKey } from '@/app/admin/_components/nav';

export const AS_OF = '2026-11-26';
export const LOW_SAMPLE = 20;

/** Comparison window text per range (date arithmetic from AS_OF). */
export const COMPARE: Record<RangeKey, string> = {
  today: 'vs yesterday',
  '7d': 'Nov 20–26 vs Nov 13–19',
  '30d': 'Oct 28 – Nov 26 vs Sep 28 – Oct 27',
  month: 'Nov 1–26 vs Oct 1–26',
};

/** Phrase used after "vs" in Delta. */
export const VS: Record<RangeKey, string> = {
  today: 'yesterday',
  '7d': 'previous 7 days',
  '30d': 'previous 30 days',
  month: 'last month',
};

export const RANGE_LABEL: Record<RangeKey, string> = {
  today: 'today',
  '7d': 'the last 7 days',
  '30d': 'the last 30 days',
  month: 'this month',
};

const nf = new Intl.NumberFormat('en-IN');
export const fmt = (n: number) => nf.format(n);
export const pct = (a: number, b: number, digits = 1) => (b === 0 ? '0%' : `${((a / b) * 100).toFixed(digits)}%`);

export type DeltaData = { dir: 'up' | 'down' | 'flat'; value: string };
const up = (value: string): DeltaData => ({ dir: 'up', value });
const down = (value: string): DeltaData => ({ dir: 'down', value });

export type OverviewData = {
  visitors: number;
  unique: number;
  apps: number;
  enquiries: number;
  whatsapp: number;
  calls: number;
  /** Conversion rate, percent (e.g. 5.42). */
  conversion: number;
  delta: { visitors: DeltaData; apps: DeltaData; enquiries: DeltaData; whatsapp: DeltaData; calls: DeltaData; conversion: DeltaData };
  chartVisitors: number[];
  chartEnquiries: number[];
  chartApps: number[];
  labels: string[];
};

export const OVERVIEW: Record<RangeKey, OverviewData> = {
  today: {
    visitors: 412,
    unique: 328,
    apps: 8,
    enquiries: 14,
    whatsapp: 19,
    calls: 7,
    conversion: 6.71,
    delta: { visitors: up('6%'), apps: up('14%'), enquiries: up('8%'), whatsapp: up('12%'), calls: down('2%'), conversion: up('0.4%') },
    chartVisitors: [210, 260, 310, 290, 350, 390, 412],
    chartEnquiries: [6, 8, 9, 7, 11, 12, 14],
    chartApps: [2, 3, 4, 3, 5, 6, 8],
    labels: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'],
  },
  '7d': {
    visitors: 3120,
    unique: 2340,
    apps: 46,
    enquiries: 78,
    whatsapp: 108,
    calls: 39,
    conversion: 5.3,
    delta: { visitors: up('11%'), apps: up('9%'), enquiries: up('5%'), whatsapp: up('15%'), calls: up('2%'), conversion: up('0.3%') },
    chartVisitors: [380, 420, 410, 460, 490, 450, 510],
    chartEnquiries: [9, 11, 10, 12, 13, 11, 12],
    chartApps: [5, 6, 6, 7, 8, 6, 8],
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  '30d': {
    visitors: 12480,
    unique: 9140,
    apps: 184,
    enquiries: 312,
    whatsapp: 428,
    calls: 156,
    conversion: 5.42,
    delta: { visitors: up('18%'), apps: up('14%'), enquiries: up('9%'), whatsapp: up('22%'), calls: down('3%'), conversion: up('0.6%') },
    chartVisitors: [320, 390, 360, 440, 480, 520, 560],
    chartEnquiries: [28, 36, 34, 42, 48, 52, 58],
    chartApps: [16, 22, 19, 26, 29, 31, 35],
    labels: ['Nov 01', 'Nov 05', 'Nov 10', 'Nov 15', 'Nov 20', 'Nov 23', 'Nov 26'],
  },
  month: {
    visitors: 10890,
    unique: 8020,
    apps: 162,
    enquiries: 274,
    whatsapp: 376,
    calls: 138,
    conversion: 5.44,
    delta: { visitors: up('16%'), apps: up('12%'), enquiries: up('7%'), whatsapp: up('19%'), calls: down('4%'), conversion: up('0.5%') },
    chartVisitors: [300, 350, 380, 410, 460, 490, 540],
    chartEnquiries: [24, 30, 33, 38, 44, 48, 53],
    chartApps: [14, 18, 20, 23, 27, 29, 33],
    labels: ['Nov 01', 'Nov 05', 'Nov 10', 'Nov 15', 'Nov 20', 'Nov 23', 'Nov 26'],
  },
};

/* ---------- Funnel (30 days) ---------- */
export const FUNNEL_STEPS: { label: string; count: number }[] = [
  { label: 'Visited site', count: 9140 },
  { label: 'Viewed courses', count: 4387 },
  { label: 'Opened application', count: 1280 },
  { label: 'Submitted application', count: 184 },
  { label: 'Contacted by staff', count: 162 },
  { label: 'Visited institute', count: 104 },
  { label: 'Enrolled', count: 72 },
];

export const FUNNEL_STATS = {
  enrolmentRate: '39.1%',
  timeToContact: '2h 18m',
  timeToContactDelta: '24 min faster than previous period',
  siteToEnrol: '0.79%',
};

export const COURSES: { name: string; count: number; share: number }[] = [
  { name: 'Diploma in Mobile Technician', count: 92, share: 50 },
  { name: 'Advanced Chip-Level Repair', count: 61, share: 33 },
  { name: 'Master Technician Program', count: 31, share: 17 },
];

export const STATUSES: { label: string; n: number; hi: boolean }[] = [
  { label: 'New', n: 22, hi: false },
  { label: 'Contacted', n: 58, hi: false },
  { label: 'Visited', n: 19, hi: false },
  { label: 'Enrolled', n: 72, hi: true },
  { label: 'Not interested', n: 13, hi: false },
];

/* ---------- Sources (30 days) ---------- */
export const SOURCES: { name: string; visits: number; apps: number; enrolled: number }[] = [
  { name: 'Google search', visits: 4120, apps: 74, enrolled: 31 },
  { name: 'Instagram (UTM)', visits: 2640, apps: 52, enrolled: 21 },
  { name: 'WhatsApp shares', visits: 980, apps: 26, enrolled: 11 },
  { name: 'YouTube', visits: 620, apps: 14, enrolled: 5 },
  { name: 'Facebook', visits: 410, apps: 9, enrolled: 2 },
  { name: 'Direct / Other', visits: 370, apps: 9, enrolled: 2 },
];

export const LOCATIONS: { district: string; towns: string; apps: number; hi: boolean }[] = [
  { district: 'Kozhikode', towns: 'Calicut City, Vadakara', apps: 64, hi: true },
  { district: 'Malappuram', towns: 'Manjeri, Tirur', apps: 42, hi: false },
  { district: 'Kannur', towns: 'Thalassery, Payyanur', apps: 31, hi: false },
  { district: 'Thrissur', towns: 'Thrissur Town, Chalakudy', apps: 24, hi: false },
  { district: 'Wayanad', towns: 'Kalpetta, Sulthan Bathery', apps: 23, hi: false },
];

/* ---------- Banners (30 days) ---------- */
export type Banner = {
  name: string;
  type: string;
  dates: string;
  daysLive: number;
  views: number;
  clicks: number;
  /** Close rate, percent. */
  close: number;
  /** Click-through rate, percent, as reported. */
  ctr: number;
  apps: number;
};

export const BANNERS: Banner[] = [
  { name: 'December Batch Admissions', type: 'Welcome popup', dates: 'Nov 01 – Nov 26', daysLive: 26, views: 6420, clicks: 308, close: 41.2, ctr: 4.8, apps: 38 },
  { name: 'Free Lab Demo Session', type: 'Corner popup', dates: 'Nov 10 – Nov 26', daysLive: 17, views: 4180, clicks: 142, close: 28.0, ctr: 3.4, apps: 14 },
  { name: 'New Chip-Level Syllabus', type: 'Announcement bar', dates: 'Nov 01 – Nov 26', daysLive: 26, views: 8910, clicks: 187, close: 12.4, ctr: 2.1, apps: 19 },
];

/** All-banner average CTR: total clicks / total views (637 / 19,510 = 3.3%). */
export const BANNER_AVG_CTR =
  (BANNERS.reduce((s, b) => s + b.clicks, 0) / BANNERS.reduce((s, b) => s + b.views, 0)) * 100;
