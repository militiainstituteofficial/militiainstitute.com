import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import DataTable from '@/app/admin/(panel)/_components/ui/DataTable';
import BarList from '@/app/admin/(panel)/_components/ui/BarList';
import { LOCATIONS, SOURCES, fmt, pct } from '@/app/admin/(panel)/_data/analytics';

type Row = (typeof SOURCES)[number];

const rows = [...SOURCES].sort((a, b) => b.apps - a.apps);
const topApps = rows[0];
const topRate = rows.reduce((best, r) => (r.apps / r.visits > best.apps / best.visits ? r : best));
const maxApps = topApps.apps;

export default function SourcesSection() {
  return (
    <div className="space-y-6">
      <SectionCard
        id="sources-h"
        title={`${topApps.name} brings the most applicants; ${topRate.name} convert best`}
        description={`${topApps.apps} applications from ${topApps.name}. ${topRate.name} turn ${pct(topRate.apps, topRate.visits)} of visitors into applicants.`}
      >
        <DataTable<Row>
          caption="Applications by source, sorted by applications"
          rowKey={(r) => r.name}
          rows={rows}
          columns={[
            { key: 'name', label: 'Source', mobile: 'primary' },
            { key: 'visits', label: 'Visitors', align: 'right', render: (r) => fmt(r.visits) },
            {
              key: 'apps',
              label: 'Applications',
              align: 'right',
              render: (r) => (
                <span className="inline-flex items-center justify-end gap-2">
                  <span className="hidden h-2 w-12 overflow-hidden rounded-chip bg-lab sm:block" aria-hidden="true">
                    <span className="block h-full bg-blue" style={{ width: `${(r.apps / maxApps) * 100}%` }} />
                  </span>
                  <span className="font-semibold">{r.apps}</span>
                </span>
              ),
            },
            { key: 'rate', label: 'Application rate', align: 'right', render: (r) => pct(r.apps, r.visits, 2) },
            { key: 'enrolled', label: 'Enrolled', align: 'right' },
          ]}
        />
      </SectionCard>

      <SectionCard id="districts-h" title="Applicants by district">
        <BarList
          label="Applications by district"
          items={LOCATIONS.map((l) => ({
            label: l.district,
            sub: l.towns,
            value: l.apps,
            display: `${l.apps} apps`,
            highlight: l.hi,
          }))}
        />
      </SectionCard>
    </div>
  );
}
