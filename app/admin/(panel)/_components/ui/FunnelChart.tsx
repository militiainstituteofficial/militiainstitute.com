import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import { GROW } from '@/app/admin/(panel)/_components/ui/styles';

const pctStr = (n: number) => `${n >= 10 ? Math.round(n) : n.toFixed(1).replace(/\.0$/, '')}%`;

/** Index of the step with the largest share lost from the previous step. */
export function worstStep(steps: { count: number }[]) {
  let worst = -1;
  let worstDrop = -1;
  steps.forEach((s, i) => {
    if (i === 0) return;
    const drop = steps[i - 1].count ? 1 - s.count / steps[i - 1].count : -1;
    if (drop > worstDrop) {
      worstDrop = drop;
      worst = i;
    }
  });
  return worst;
}

/**
 * One row per step: label | bar (share of all visitors) | people | lost from previous step.
 * Compact drops the last column (overview preview).
 */
export default function FunnelChart({
  steps,
  compact,
}: {
  steps: { label: string; count: number }[];
  compact?: boolean;
}) {
  const first = steps[0]?.count || 1;
  const worst = worstStep(steps);
  const cols = compact
    ? 'grid-cols-[1fr_auto] sm:grid-cols-[11rem_1fr_4.5rem]'
    : 'grid-cols-[1fr_auto] sm:grid-cols-[13rem_1fr_4.5rem_8.5rem]';

  return (
    <div>
      {!compact && (
        <div aria-hidden="true" className={`hidden gap-x-4 border-b border-line pb-2 text-xs font-semibold text-body sm:grid ${cols}`}>
          <span>Step</span>
          <span>Share of all visitors</span>
          <span className="text-right">People</span>
          <span className="text-right">Lost from previous</span>
        </div>
      )}
      <ol className={compact ? '' : 'divide-y divide-line'}>
        {steps.map((s, i) => {
          const ofFirst = (s.count / first) * 100;
          const lost = i > 0 && steps[i - 1].count ? 100 - (s.count / steps[i - 1].count) * 100 : 0;
          const last = i === steps.length - 1;
          return (
            <li
              key={s.label}
              className={`grid items-center gap-x-4 gap-y-1.5 ${cols} ${compact ? 'py-1.5' : 'py-3'}`}
            >
              <p className="text-sm font-medium text-ink">
                <span className="mr-1.5 tabular-nums text-body">{i + 1}.</span>
                {s.label}
              </p>
              <p className="text-right text-sm font-semibold tabular-nums text-ink sm:order-3">{s.count.toLocaleString('en-IN')}</p>
              <div
                role="img"
                aria-label={`${s.label}: ${s.count.toLocaleString('en-IN')} people, ${pctStr(ofFirst)} of visitors`}
                title={`${pctStr(ofFirst)} of visitors`}
                className={`col-span-2 overflow-hidden rounded-chip bg-lab sm:order-2 sm:col-span-1 ${compact ? 'h-2.5' : 'h-6'}`}
              >
                <div className={`h-full origin-left ${last ? 'bg-navy' : 'bg-blue'} ${GROW}`} style={{ width: `${Math.max(ofFirst, 1.5)}%` }} />
              </div>
              {!compact && (
                <p className="col-span-2 text-xs tabular-nums text-body sm:order-4 sm:col-span-1 sm:text-right sm:text-sm">
                  {i === 0 ? (
                    <span className="sr-only">Starting step</span>
                  ) : i === worst ? (
                    <StatusTag tone="attention">{pctStr(lost)} lost</StatusTag>
                  ) : (
                    <>
                      <span aria-hidden="true">▼ </span>
                      {pctStr(lost)} lost
                    </>
                  )}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
