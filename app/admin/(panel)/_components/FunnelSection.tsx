import KpiCard from '@/app/admin/(panel)/_components/ui/KpiCard';
import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import FunnelChart from '@/app/admin/(panel)/_components/ui/FunnelChart';
import BarList from '@/app/admin/(panel)/_components/ui/BarList';
import DataTable from '@/app/admin/(panel)/_components/ui/DataTable';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import NoData from '@/app/admin/(panel)/_components/NoData';
import { fmt, pct } from '@/app/admin/(panel)/_data/analytics';
import type { FunnelResult } from '@/app/admin/(panel)/_data/queries';
import type { ResolvedRange } from '@/app/admin/(panel)/_data/range';

type Step = { label: string; count: number };

/** Largest step-to-step drop, derived from the counts. Null when no step has a baseline. */
function biggestDrop(steps: Step[]) {
  let best: { from: Step; to: Step; share: number } | null = null;
  for (let i = 1; i < steps.length; i++) {
    if (!steps[i - 1].count) continue;
    const share = Math.round((1 - steps[i].count / steps[i - 1].count) * 100);
    if (share > 0 && (!best || share > best.share)) best = { from: steps[i - 1], to: steps[i], share };
  }
  return best;
}

type StatusRow = FunnelResult['statuses'][number];

export default function FunnelSection({ data, range }: { data: FunnelResult; range: ResolvedRange }) {
  if (data.empty) return <NoData />;
  const { steps, stats, courses, statuses, totalApps, enrolled } = data;
  const drop = biggestDrop(steps);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6">
        <KpiCard
          size="compact"
          label="Enrolment rate"
          value={stats.enrolmentRate}
          info={`${enrolled} enrolled ÷ ${totalApps} applications`}
        />
        <KpiCard size="compact" label="Time to first contact" value={stats.timeToContact} info={stats.timeToContactDelta} />
        <KpiCard
          size="compact"
          label="Visit to enrolment"
          value={stats.siteToEnrol}
          info={`${enrolled} enrolled ÷ ${fmt(steps[0].count)} unique visitors`}
        />
      </div>

      <SectionCard
        id="funnel-h"
        title="Steps from first visit to enrolment"
        description={
          drop
            ? `Biggest drop-off, ${range.label}: ${drop.share}% of people who ${drop.from.label.toLowerCase()} did not reach "${drop.to.label.toLowerCase()}".`
            : `Counts for ${range.label}.`
        }
      >
        <FunnelChart steps={steps} />
      </SectionCard>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <SectionCard id="by-course-h" title="Applications by course">
          {courses.length === 0 ? (
            <p className="text-sm text-body">No applications in this period.</p>
          ) : (
            <BarList
              label="Applications by course"
              items={courses.map((c, i) => ({
                label: c.name,
                value: c.count,
                display: `${c.count} (${c.share}%)`,
                highlight: i === 0,
              }))}
            />
          )}
        </SectionCard>

        <SectionCard id="by-status-h" title="Applications by status">
          <DataTable<StatusRow>
            caption="Applications by status"
            rowKey={(r) => r.label}
            rows={statuses}
            columns={[
              {
                key: 'label',
                label: 'Status',
                mobile: 'primary',
                render: (r) => (r.hi ? <StatusTag tone="accent">{r.label}</StatusTag> : r.label),
              },
              { key: 'n', label: 'Count', align: 'right' },
              { key: 'share', label: `Share of ${totalApps}`, align: 'right', render: (r) => pct(r.n, totalApps, 0) },
            ]}
          />
        </SectionCard>
      </div>
    </div>
  );
}
