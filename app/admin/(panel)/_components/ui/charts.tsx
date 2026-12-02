import DataTable from '@/app/admin/(panel)/_components/ui/DataTable';
import { fmt } from '@/app/admin/(panel)/_data/analytics';
import { LINK_BTN } from '@/app/admin/(panel)/_components/ui/styles';

/* ---------- Sparkline ---------- */
export function Sparkline({ values, label }: { values: number[]; label: string }) {
  const W = 96;
  const H = 28;
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const d = values
    .map((v, i) => {
      const x = 1 + (i / Math.max(values.length - 1, 1)) * (W - 2);
      const y = H - 2 - ((v - min) / span) * (H - 4);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="shrink-0">
      <path d={d} fill="none" className="stroke-blue" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------- LineChart ----------
 * One shared axis. Lines are drawn in a stretched SVG with non-scaling strokes; every label is HTML,
 * so text stays 12px at any width and nothing is placed on top of the lines. Compare series on
 * different scales with two charts side by side, not a second axis. */
export type Series = { name: string; values: number[]; tone: 'accent' | 'navy' | 'slate'; dash?: string };

const STROKE = { accent: 'stroke-blue', navy: 'stroke-navy', slate: 'stroke-body' } as const;
const DOT = { accent: 'bg-blue', navy: 'bg-navy', slate: 'bg-body' } as const;

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const m = [1, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => s * p >= v) ?? 10;
  return m * p;
}

function Swatch({ s }: { s: Series }) {
  return (
    <svg aria-hidden="true" width="24" height="8" className="shrink-0">
      <line x1="1" x2="23" y1="4" y2="4" className={STROKE[s.tone]} strokeWidth="2.5" strokeLinecap="round" strokeDasharray={s.dash} />
    </svg>
  );
}

export function LineChart({ labels, series, summary }: { labels: string[]; series: Series[]; summary: string }) {
  const n = labels.length;
  const max = niceMax(Math.max(...series.flatMap((s) => s.values)));
  const ticks = [max, max / 2, 0];
  const xPct = (i: number) => (n > 1 ? (i / (n - 1)) * 100 : 50);
  // At most m evenly spaced x labels, always including both ends: 3 on phones, 5 from sm up.
  const pick = (m: number) => {
    const k = Math.min(n, m);
    return new Set(Array.from({ length: k }, (_, j) => (k > 1 ? Math.round((j * (n - 1)) / (k - 1)) : 0)));
  };
  const few = pick(3);
  const more = pick(n <= 7 ? 7 : 5); // a week shows every day; longer ranges stay evenly spaced

  type Row = Record<string, string | number>;
  const rows: Row[] = labels.map((l, i) => {
    const row: Row = { label: l };
    series.forEach((s) => {
      row[s.name] = s.values[i];
    });
    return row;
  });

  return (
    <div>
      {series.length > 1 && (
        <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink" aria-label="Legend">
          {series.map((s) => (
            <li key={s.name} className="flex items-center gap-2">
              <Swatch s={s} />
              {s.name}
            </li>
          ))}
        </ul>
      )}

      <div className="grid grid-cols-[2.75rem_1fr] gap-x-3">
        {/* Y axis */}
        <div aria-hidden="true" className="relative h-44 text-right text-xs tabular-nums text-body sm:h-52">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 translate-y-1/2 leading-none" style={{ bottom: `${(t / max) * 100}%` }}>
              {fmt(t)}
            </span>
          ))}
        </div>

        {/* Plot */}
        <div className="relative h-44 sm:h-52">
          {ticks.map((t) => (
            <div
              key={t}
              aria-hidden="true"
              className={`absolute inset-x-0 border-t border-line ${t === 0 ? '' : 'border-dashed'}`}
              style={{ bottom: `${(t / max) * 100}%` }}
            />
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={summary} className="absolute inset-0 h-full w-full overflow-visible">
            {series.map((s) => (
              <path
                key={s.name}
                d={s.values.map((v, i) => `${i === 0 ? 'M' : 'L'}${xPct(i).toFixed(2)} ${(100 - (v / max) * 100).toFixed(2)}`).join(' ')}
                fill="none"
                className={STROKE[s.tone]}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={s.dash}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {/* A single day (the "Today" range) has no line to draw, so mark the point. */}
          {n === 1 &&
            series.map((s) => (
              <span
                key={s.name}
                aria-hidden="true"
                className={`absolute left-1/2 size-2.5 -translate-x-1/2 translate-y-1/2 rounded-full ${DOT[s.tone]}`}
                style={{ bottom: `${(s.values[0] / max) * 100}%` }}
              />
            ))}
        </div>

        {/* X axis */}
        <div />
        <div aria-hidden="true" className="relative mt-2 h-4 text-xs tabular-nums text-body">
          {labels.map((l, i) => {
            if (!more.has(i)) return null;
            const edge = n === 1 ? '-translate-x-1/2' : i === 0 ? 'translate-x-0' : i === n - 1 ? '-translate-x-full' : '-translate-x-1/2';
            const show = few.has(i) ? '' : 'hidden sm:block';
            return (
              <span key={i} className={`absolute whitespace-nowrap ${edge} ${show}`} style={{ left: `${xPct(i)}%` }}>
                {l}
              </span>
            );
          })}
        </div>
      </div>

      <details className="mt-3">
        <summary className={`${LINK_BTN} cursor-pointer`}>Show data table</summary>
        <DataTable<Row>
          caption={summary}
          rows={rows}
          rowKey={(_, i) => String(i)}
          columns={[
            { key: 'label', label: 'Period', mobile: 'primary' },
            ...series.map((s) => ({
              key: s.name,
              label: s.name,
              align: 'right' as const,
              render: (r: Row) => fmt(Number(r[s.name])),
            })),
          ]}
        />
      </details>
    </div>
  );
}

/* ---------- BulletBar ---------- */
export function BulletBar({
  value,
  target,
  max,
  label,
  targetLabel,
}: {
  value: number;
  target: number;
  max: number;
  label: string;
  targetLabel: string;
}) {
  const f = (v: number) => `${v.toFixed(1)}%`;
  const text = `${f(value)} vs ${f(target)} ${targetLabel}`;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-ink">{label}</span>
        <span className="text-sm font-semibold tabular-nums text-ink">{text}</span>
      </div>
      <div role="img" aria-label={`${label}: ${text}`} className="relative h-3 rounded-chip bg-lab">
        <div className="h-full rounded-chip bg-blue" style={{ width: `${Math.max((value / max) * 100, 2)}%` }} />
        <div className="absolute -inset-y-0.5 w-0.5 bg-ink" style={{ left: `${(target / max) * 100}%` }} />
      </div>
    </div>
  );
}
