export const LOW_SAMPLE = 20;

const nf = new Intl.NumberFormat('en-IN');
export const fmt = (n: number) => nf.format(n);
export const pct = (a: number, b: number, digits = 1) => (b === 0 ? '0%' : `${((a / b) * 100).toFixed(digits)}%`);

export type DeltaData = { dir: 'up' | 'down' | 'flat'; value: string };
type Step = { label: string; count: number };

/** Largest step-to-step drop (share lost, whole percent) in a funnel. Null when no step has a baseline or nothing drops. */
export function biggestDrop(steps: Step[]) {
  let best: { from: Step; to: Step; share: number; index: number } | null = null;
  for (let i = 1; i < steps.length; i++) {
    if (!steps[i - 1].count) continue;
    const share = Math.round((1 - steps[i].count / steps[i - 1].count) * 100);
    if (share > 0 && (!best || share > best.share)) best = { from: steps[i - 1], to: steps[i], share, index: i };
  }
  return best;
}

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
