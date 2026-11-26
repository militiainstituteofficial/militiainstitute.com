import KpiCard from '@/app/admin/(panel)/_components/ui/KpiCard';
import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import FunnelChart from '@/app/admin/(panel)/_components/ui/FunnelChart';
import BarList from '@/app/admin/(panel)/_components/ui/BarList';
import DataTable from '@/app/admin/(panel)/_components/ui/DataTable';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import { COURSES, FUNNEL_STATS, FUNNEL_STEPS, STATUSES, fmt, pct } from '@/app/admin/(panel)/_data/analytics';

const TOTAL_APPS = STATUSES.reduce((s, r) => s + r.n, 0);
const ENROLLED = FUNNEL_STEPS[FUNNEL_STEPS.length - 1].count;

/** Largest step-to-step drop, derived from the counts. */
function biggestDrop() {
  let at = 1;
  let worst = -1;
  for (let i = 1; i < FUNNEL_STEPS.length; i++) {
    const drop = 1 - FUNNEL_STEPS[i].count / FUNNEL_STEPS[i - 1].count;
    if (drop > worst) {
      worst = drop;
      at = i;
    }
  }
  return { from: FUNNEL_STEPS[at - 1], to: FUNNEL_STEPS[at], share: Math.round(worst * 100) };
}

type StatusRow = (typeof STATUSES)[number];

export default function FunnelSection() {
  const drop = biggestDrop();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 lg:gap-6">
        <KpiCard
          size="compact"
          label="Enrolment rate"
          value={FUNNEL_STATS.enrolmentRate}
          info={`${ENROLLED} enrolled ÷ ${TOTAL_APPS} applications`}
        />
        <KpiCard
          size="compact"
          label="Time to first contact"
          value={FUNNEL_STATS.timeToContact}
          info={FUNNEL_STATS.timeToContactDelta}
        />
        <KpiCard
          size="compact"
          label="Visit to enrolment"
          value={FUNNEL_STATS.siteToEnrol}
          info={`${ENROLLED} enrolled ÷ ${fmt(FUNNEL_STEPS[0].count)} unique visitors`}
        />
      </div>

      <SectionCard
        id="funnel-h"
        title="Steps from first visit to enrolment"
        description={`Biggest drop-off: ${drop.share}% of people who ${drop.from.label.toLowerCase()} did not reach "${drop.to.label.toLowerCase()}".`}
      >
        <FunnelChart steps={FUNNEL_STEPS} />
      </SectionCard>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <SectionCard id="by-course-h" title="Applications by course">
          <BarList
            label="Applications by course"
            items={COURSES.map((c, i) => ({
              label: c.name,
              value: c.count,
              display: `${c.count} (${c.share}%)`,
              highlight: i === 0,
            }))}
          />
        </SectionCard>

        <SectionCard id="by-status-h" title="Applications by status">
          <DataTable<StatusRow>
            caption="Applications by status"
            rowKey={(r) => r.label}
            rows={STATUSES}
            columns={[
              {
                key: 'label',
                label: 'Status',
                mobile: 'primary',
                render: (r) => (r.hi ? <StatusTag tone="accent">{r.label}</StatusTag> : r.label),
              },
              { key: 'n', label: 'Count', align: 'right' },
              { key: 'share', label: `Share of ${TOTAL_APPS}`, align: 'right', render: (r) => pct(r.n, TOTAL_APPS, 0) },
            ]}
          />
        </SectionCard>
      </div>
    </div>
  );
}
