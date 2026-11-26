import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import DataTable from '@/app/admin/(panel)/_components/ui/DataTable';
import NoData from '@/app/admin/(panel)/_components/NoData';
import { BulletBar } from '@/app/admin/(panel)/_components/ui/charts';
import { fmt, type Banner } from '@/app/admin/(panel)/_data/analytics';
import type { BannersResult } from '@/app/admin/(panel)/_data/queries';
import type { ResolvedRange } from '@/app/admin/(panel)/_data/range';

const per1000 = (b: Banner) => (b.views ? ((b.apps / b.views) * 1000).toFixed(1) : '–');

export default function BannersSection({ data }: { data: BannersResult; range: ResolvedRange }) {
  if (data.empty) return <NoData />;
  const { banners, avgCtr } = data;
  const maxCtr = Math.max(Math.ceil(Math.max(...banners.map((b) => b.ctr), avgCtr)), 1);

  return (
    <div className="space-y-6">
      <SectionCard
        id="banner-ctr"
        title="Click-through rate by banner type"
        description={`Each bar is compared with the all-banner average of ${avgCtr.toFixed(1)}%.`}
      >
        <ul className="space-y-5">
          {[...banners].sort((a, b) => b.ctr - a.ctr).map((b) => (
            <li key={b.name}>
              <BulletBar value={b.ctr} target={avgCtr} max={maxCtr} label={b.type} targetLabel="average" />
              <p className="mt-1.5 text-xs tabular-nums text-body">
                {b.apps} applications · {Math.round(b.close)}% closed it
              </p>
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard id="banner-perf" title="Each banner, for the days it was live">
        <DataTable
          caption="Banner and popup campaigns with views, clicks, click-through rate, close rate and applications"
          rows={banners}
          rowKey={(b) => b.name}
          columns={[
            { key: 'name', label: 'Banner', mobile: 'primary' },
            { key: 'type', label: 'Type' },
            { key: 'dates', label: 'Live dates', render: (b) => <span className="whitespace-nowrap tabular-nums">{b.dates}</span> },
            { key: 'daysLive', label: 'Days live', align: 'right' },
            { key: 'views', label: 'Views', align: 'right', render: (b) => fmt(b.views) },
            { key: 'clicks', label: 'Clicks', align: 'right', render: (b) => fmt(b.clicks) },
            { key: 'ctr', label: 'CTR', align: 'right', render: (b) => `${b.ctr.toFixed(2)}%` },
            { key: 'close', label: 'Close rate', align: 'right', render: (b) => `${b.close.toFixed(1)}%` },
            { key: 'apps', label: 'Applications', align: 'right', render: (b) => <span className="font-semibold">{b.apps}</span> },
            { key: 'per1000', label: 'Applications per 1,000 views', align: 'right', render: per1000 },
          ]}
        />
        <p className="mt-4 text-xs text-body">
          Applications per 1,000 views allows a fair comparison between banners that had different numbers of views.
        </p>
      </SectionCard>
    </div>
  );
}
