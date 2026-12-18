import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import DataTable from '@/app/admin/(panel)/_components/ui/DataTable';
import BarList from '@/app/admin/(panel)/_components/ui/BarList';
import NoData from '@/app/admin/(panel)/_components/NoData';
import { fmt, pct } from '@/app/admin/(panel)/_data/analytics';
import type { SourceRow, SourcesResult } from '@/app/admin/(panel)/_data/queries';

type Campaign = SourcesResult['campaigns'][number];

export default function SourcesSection({ data }: { data: SourcesResult }) {
  if (data.empty) return <NoData />;
  const rows = [...data.rows].sort((a, b) => b.apps - a.apps || b.visits - a.visits);
  const topApps = rows[0].apps > 0 ? rows[0] : null;
  const rated = rows.filter((r) => r.visits > 0 && r.apps > 0);
  const topRate = rated.length ? rated.reduce((best, r) => (r.apps / r.visits > best.apps / best.visits ? r : best)) : null;
  const maxApps = Math.max(rows[0].apps, 1);

  const title = topApps
    ? `${topApps.name} brings the most applicants${topRate && topRate.name !== topApps.name ? `; ${topRate.name} convert best` : ''}`
    : 'Where visitors come from';
  const description = topApps
    ? `${fmt(topApps.apps)} applications from ${topApps.name}.${topRate ? ` ${topRate.name} turn ${pct(topRate.apps, topRate.visits)} of visitors into applicants.` : ''}`
    : 'No applications in this period yet.';

  return (
    <div className="space-y-5">
      <SectionCard id="sources-h" title={title} description={description}>
        <DataTable<SourceRow>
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
                  <span className="font-semibold">{fmt(r.apps)}</span>
                </span>
              ),
            },
            { key: 'rate', label: 'Application rate', align: 'right', render: (r) => pct(r.apps, r.visits, 2) },
            { key: 'enrolled', label: 'Enrolled', align: 'right', render: (r) => fmt(r.enrolled) },
          ]}
        />
      </SectionCard>

      {data.campaigns.length > 0 && (
        <SectionCard id="campaigns-h" title="Campaign links">
          <DataTable<Campaign>
            caption="Visitors and applications by campaign link"
            rowKey={(c) => `${c.source}/${c.campaign}`}
            rows={data.campaigns}
            columns={[
              { key: 'source', label: 'Source', mobile: 'primary' },
              { key: 'campaign', label: 'Campaign' },
              { key: 'visitors', label: 'Visitors', align: 'right', render: (c) => fmt(c.visitors) },
              { key: 'applications', label: 'Applications', align: 'right', render: (c) => fmt(c.applications) },
            ]}
          />
        </SectionCard>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <SectionCard id="districts-h" title="Applicants by district" className={data.cities.length ? '' : 'lg:col-span-2'}>
          {data.places.length === 0 ? (
            <p className="text-sm text-body">No applications in this period.</p>
          ) : (
            <BarList
              label="Applications by district"
              items={data.places.map((l) => ({
                label: l.district,
                sub: l.towns,
                value: l.apps,
                display: `${fmt(l.apps)} apps`,
                highlight: l.hi,
              }))}
            />
          )}
        </SectionCard>

        {data.cities.length > 0 && (
          <SectionCard id="cities-h" title="Visitor cities">
            <BarList
              label="Visitors by city"
              items={data.cities.map((c, i) => ({ label: c.city, sub: c.region || undefined, value: c.n, highlight: i === 0 }))}
            />
          </SectionCard>
        )}
      </div>
    </div>
  );
}
