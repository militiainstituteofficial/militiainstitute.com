import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import KpiCard from '@/app/admin/(panel)/_components/ui/KpiCard';
import DataTable from '@/app/admin/(panel)/_components/ui/DataTable';
import BarList from '@/app/admin/(panel)/_components/ui/BarList';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import NoData from '@/app/admin/(panel)/_components/NoData';
import { BTN_SECONDARY, CARD } from '@/app/admin/(panel)/_components/ui/styles';
import { LOW_SAMPLE, pct } from '@/app/admin/(panel)/_data/analytics';
import type { ContactResult, ContentResult, DevicesResult } from '@/app/admin/(panel)/_data/queries';
import { rangeQuery, type ResolvedRange } from '@/app/admin/(panel)/_data/range';

/* ---------- Contact ---------- */
export function ContactSection({ data: d }: { data: ContactResult; range: ResolvedRange }) {
  if (d.empty) return <NoData />;
  const whatsapp = d.whatsappFloating + d.whatsappInline;
  const delta = (x: ContactResult['delta']['calls'], count: number) => ({ ...x, vs: d.vs, lowSample: count < LOW_SAMPLE });

  return (
    <div className="space-y-6">
      <h2 id="contact-totals-h" className="sr-only">Contact action totals</h2>
      <section aria-labelledby="contact-totals-h" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KpiCard
          size="compact"
          label="WhatsApp (floating)"
          value={String(d.whatsappFloating)}
          info={`${pct(d.whatsappFloating, whatsapp)} of WhatsApp clicks`}
          delta={delta(d.delta.whatsapp, whatsapp)}
        />
        <KpiCard
          size="compact"
          label="WhatsApp (inline)"
          value={String(d.whatsappInline)}
          info={`${pct(d.whatsappInline, whatsapp)} of WhatsApp clicks`}
        />
        <KpiCard size="compact" label="Calls" value={String(d.calls)} delta={delta(d.delta.calls, d.calls)} />
        <KpiCard size="compact" label="Email" value={String(d.email)} delta={delta(d.delta.email, d.email)} />
        <div className="col-span-2 lg:col-span-1">
          <KpiCard
            size="compact"
            label="Google Maps"
            value={String(d.maps)}
            info="Directions requests"
            delta={delta(d.delta.maps, d.maps)}
          />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        <SectionCard id="clicks-page" title="Clicks by page">
          <DataTable
            caption="Contact clicks by page"
            rows={d.pages}
            rowKey={(r) => r.p}
            columns={[
              { key: 'p', label: 'Page' },
              { key: 'c', label: 'Clicks', align: 'right' },
            ]}
          />
        </SectionCard>

        <SectionCard id="busy-hours" title="Busiest times" description="Share of contact clicks by time of day.">
          <BarList label="Busiest times" max={100} items={d.busiest} />
          {d.peakDays.length > 0 && (
            <p className="mt-5 text-sm text-body">
              Peak days: <span className="font-semibold text-ink">{d.peakDays.join(', ')}</span>
            </p>
          )}
        </SectionCard>
      </div>
    </div>
  );
}

/* ---------- Content ---------- */
type PageRow = ContentResult['pages'][number];

export function ContentSection({ data }: { data: ContentResult; range: ResolvedRange }) {
  if (data.empty) return <NoData />;
  return (
    <div className="space-y-6">
      <SectionCard id="top-pages" title="Top pages">
        <DataTable<PageRow>
          caption="Top pages by views, average time and exit rate"
          rows={data.pages}
          rowKey={(r) => r.p}
          columns={[
            { key: 'p', label: 'Page' },
            { key: 'v', label: 'Views', align: 'right' },
            { key: 't', label: 'Avg time', align: 'right' },
            { key: 'e', label: 'Exit rate', align: 'right' },
          ]}
        />
      </SectionCard>
    </div>
  );
}

/* ---------- Devices ---------- */
export function DevicesSection({ data: d }: { data: DevicesResult; range: ResolvedRange }) {
  if (d.empty) return <NoData />;
  return (
    <div className="space-y-6">
      <SectionCard id="device-split" title="Visitors by device" description="Share of visitors by device type.">
        <div
          role="img"
          aria-label={d.split.map((s) => `${s.label} ${s.value}%`).join(', ')}
          className="flex h-4 gap-0.5 overflow-hidden rounded-chip bg-lab"
        >
          {d.split.map((s) => (
            <div key={s.label} className={s.bar} style={{ width: `${s.value}%` }} />
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {d.split.map((s) => (
            <li key={s.label} className="flex items-center gap-2">
              <span aria-hidden="true" className={`size-3 rounded-chip ${s.bar}`} />
              <span className="font-medium text-ink">{s.label}</span>
              <span className="tabular-nums text-body">{s.value}%</span>
            </li>
          ))}
        </ul>
      </SectionCard>

      <h2 id="vitals-h" className="sr-only">Core Web Vitals on mobile</h2>
      <section aria-labelledby="vitals-h" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {d.vitals.map((v) => (
          <article key={v.metric} className={`${CARD} flex flex-col gap-3 p-5`}>
            <h3 className="text-sm font-medium text-body">{v.name} (mobile)</h3>
            <p className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold tracking-tight tabular-nums text-ink">{v.value}</span>
              <span className="text-sm text-body">{v.metric}</span>
            </p>
            <div>
              {v.rating === null ? (
                <StatusTag tone="neutral">No data yet</StatusTag>
              ) : v.rating === 'good' ? (
                <StatusTag tone="accent">Good ({v.good})</StatusTag>
              ) : (
                <StatusTag tone="attention">
                  {v.rating === 'poor' ? 'Poor' : 'Needs improvement'} (good is {v.good})
                </StatusTag>
              )}
            </div>
          </article>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        <SectionCard id="browser-os" title="Browser and OS">
          {d.browsers.length === 0 ? (
            <p className="text-sm text-body">No browser data in this period.</p>
          ) : (
            <BarList label="Browser and OS share of visitors" max={100} items={d.browsers} />
          )}
        </SectionCard>

        <SectionCard id="errors" title="Errors">
          <ul className="divide-y divide-line text-sm">
            <li className="flex items-center justify-between gap-3">
              <span className="font-medium text-ink">Form errors</span>
              <span className="font-semibold tabular-nums text-ink">{d.formErrors}</span>
            </li>
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}

/* ---------- Reports ---------- */
const CSV_REPORTS: [string, string][] = [
  ['overview', 'Overview (daily visitors, applications, enquiries)'],
  ['funnel', 'Admissions funnel'],
  ['sources', 'Lead sources'],
  ['banners', 'Banners and popups'],
  ['contact', 'Contact actions'],
  ['content', 'Content performance'],
  ['devices', 'Devices and technical'],
  ['applications', 'Applications list'],
];

export function ReportsSection({ range }: { range: ResolvedRange }) {
  return (
    <div className="space-y-6">
      <h2 className="sr-only">Reports</h2>
      <SectionCard id="exports" title="Export CSV" description={`Downloads data for ${range.label}.`}>
        <ul className="flex flex-wrap gap-2">
          {CSV_REPORTS.map(([report, label]) => (
            <li key={report}>
              <a href={`/admin/export?report=${report}&${rangeQuery(range)}`} download className={BTN_SECONDARY}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard id="email-reports" title="Email reports">
        <p className="flex flex-wrap items-center gap-2 text-sm text-body">
          <StatusTag tone="neutral">Not set up yet</StatusTag>
          Scheduled emails are not available.
        </p>
      </SectionCard>

      <SectionCard id="alerts" title="Alerts">
        <p className="flex flex-wrap items-center gap-2 text-sm text-body">
          <StatusTag tone="neutral">Not set up yet</StatusTag>
          Alerts are not available.
        </p>
      </SectionCard>
    </div>
  );
}
