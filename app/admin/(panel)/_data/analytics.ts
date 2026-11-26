export const LOW_SAMPLE = 20;

const nf = new Intl.NumberFormat('en-IN');
export const fmt = (n: number) => nf.format(n);
export const pct = (a: number, b: number, digits = 1) => (b === 0 ? '0%' : `${((a / b) * 100).toFixed(digits)}%`);

export type DeltaData = { dir: 'up' | 'down' | 'flat'; value: string };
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
