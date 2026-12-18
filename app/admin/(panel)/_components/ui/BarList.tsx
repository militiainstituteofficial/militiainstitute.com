import { fmt } from '@/app/admin/(panel)/_data/analytics';
import { GROW } from '@/app/admin/(panel)/_components/ui/styles';

export type BarItem = { label: string; sub?: string; value: number; display?: string; highlight?: boolean };

export default function BarList({ items, max, label }: { items: BarItem[]; max?: number; label: string }) {
  const top = max ?? Math.max(...items.map((i) => i.value), 1);
  return (
    <>
      <ul className="space-y-4" aria-label={label}>
        {items.map((it) => {
          const display = it.display ?? fmt(it.value);
          return (
            <li key={it.label}>
              <div className="mb-1.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-words text-sm font-medium text-ink">{it.label}</p>
                  {it.sub && <p className="text-xs text-body">{it.sub}</p>}
                </div>
                <p className="shrink-0 text-sm font-semibold tabular-nums text-ink">{display}</p>
              </div>
              <div role="img" aria-label={`${it.label}: ${display}`} className="h-2 overflow-hidden rounded-chip bg-lab">
                <div
                  className={`h-full origin-left ${it.highlight ? 'bg-blue' : 'bg-navy/70'} ${GROW}`}
                  style={{ width: `${Math.max((it.value / top) * 100, 2)}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
