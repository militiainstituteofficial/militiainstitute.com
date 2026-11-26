'use client';

import { sileo } from 'sileo';
import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import KpiCard from '@/app/admin/(panel)/_components/ui/KpiCard';
import DataTable from '@/app/admin/(panel)/_components/ui/DataTable';
import BarList from '@/app/admin/(panel)/_components/ui/BarList';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import { BTN_SECONDARY, CARD } from '@/app/admin/(panel)/_components/ui/styles';

const CLICK_PAGES = [
  { p: '/courses/diploma', c: 214 },
  { p: '/ (Home)', c: 168 },
  { p: '/services/repair', c: 112 },
  { p: '/contact', c: 86 },
];

export function ContactSection() {
  return (
    <div className="space-y-6">
      <h2 id="contact-totals-h" className="sr-only">Contact action totals</h2>
      <section aria-labelledby="contact-totals-h" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KpiCard size="compact" label="WhatsApp (floating)" value="294" info="68.7% of WhatsApp clicks" />
        <KpiCard size="compact" label="WhatsApp (inline)" value="134" info="31.3% of WhatsApp clicks" />
        <KpiCard size="compact" label="Calls" value="156" />
        <KpiCard size="compact" label="Email" value="32" />
        <div className="col-span-2 lg:col-span-1">
        <KpiCard
          size="compact"
          label="Google Maps"
          value="94"
          info="Directions requests"
          delta={{ dir: 'up', value: '15%', vs: 'previous 30 days' }}
        />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        <SectionCard id="clicks-page" title="Clicks by page">
          <DataTable
            caption="Contact clicks by page"
            rows={CLICK_PAGES}
            rowKey={(r) => r.p}
            columns={[
              { key: 'p', label: 'Page' },
              { key: 'c', label: 'Clicks', align: 'right' },
            ]}
          />
        </SectionCard>

        <SectionCard id="busy-hours" title="Busiest times" description="Share of enquiries by time of day.">
          <BarList
            label="Busiest times"
            max={100}
            items={[
              { label: '10:00 – 13:00', value: 38, display: '38% of enquiries', highlight: true },
              { label: '15:00 – 18:00', value: 31, display: '31% of enquiries' },
            ]}
          />
          <p className="mt-5 text-sm text-body">
            Peak days: <span className="font-semibold text-ink">Mon, Wed, Sat</span>
          </p>
        </SectionCard>
      </div>
    </div>
  );
}

const PAGES = [
  { p: '/', v: '5,420', t: '1m 42s', e: '34%' },
  { p: '/courses', v: '4,387', t: '2m 18s', e: '22%' },
  { p: '/services', v: '1,840', t: '1m 55s', e: '28%' },
  { p: '/gallery', v: '1,120', t: '1m 15s', e: '41%' },
];

const ITEMS = [
  { n: 'Diploma course card', views: '2,410', r: '92 clicks' },
  { n: 'Chip-level repair', views: '1,490', r: '61 clicks' },
  { n: 'iPhone and Android service', views: '1,280', r: '48 enquiries' },
  { n: 'Blog: Career in mobile repair', views: '840', r: '19 applications' },
];

export function ContentSection() {
  return (
    <div className="space-y-6">
      <SectionCard id="top-pages" title="Top pages">
        <DataTable
          caption="Top pages by views, average time and exit rate"
          rows={PAGES}
          rowKey={(r) => r.p}
          columns={[
            { key: 'p', label: 'Page' },
            { key: 'v', label: 'Views', align: 'right' },
            { key: 't', label: 'Avg time', align: 'right' },
            { key: 'e', label: 'Exit rate', align: 'right' },
          ]}
        />
      </SectionCard>

      <SectionCard id="courses-services" title="Which courses, services and posts lead to action">
        <DataTable
          caption="Courses, services and posts with views and results"
          rows={ITEMS}
          rowKey={(r) => r.n}
          columns={[
            { key: 'n', label: 'Item' },
            { key: 'views', label: 'Views', align: 'right' },
            { key: 'r', label: 'Result', align: 'right' },
          ]}
        />
      </SectionCard>
    </div>
  );
}

const SPLIT = [
  { label: 'Mobile', value: 78.4, bar: 'bg-blue' },
  { label: 'Desktop', value: 17.2, bar: 'bg-navy' },
  { label: 'Tablet', value: 4.4, bar: 'bg-body' },
];

const VITALS = [
  { name: 'Loading speed', metric: 'LCP', value: '1.4s', good: 'under 2.5s' },
  { name: 'Layout stability', metric: 'CLS', value: '0.02', good: 'under 0.1' },
  { name: 'Responsiveness', metric: 'INP', value: '84ms', good: 'under 200ms' },
];

export function DevicesSection() {
  return (
    <div className="space-y-6">
      <SectionCard id="device-split" title="Phone visitors dominate" description="Share of visits by device type.">
        <div
          role="img"
          aria-label="Mobile 78.4%, desktop 17.2%, tablet 4.4%"
          className="flex h-4 gap-0.5 overflow-hidden rounded-chip bg-lab"
        >
          {SPLIT.map((s) => (
            <div key={s.label} className={s.bar} style={{ width: `${s.value}%` }} />
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {SPLIT.map((s) => (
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
        {VITALS.map((v) => (
          <article key={v.metric} className={`${CARD} flex flex-col gap-3 p-5`}>
            <h3 className="text-sm font-medium text-body">{v.name}</h3>
            <p className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold tracking-tight tabular-nums text-ink">{v.value}</span>
              <span className="text-sm text-body">{v.metric}</span>
            </p>
            <div>
              <StatusTag tone="accent">Good ({v.good})</StatusTag>
            </div>
          </article>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
        <SectionCard id="browser-os" title="Browser and OS">
          <BarList
            label="Browser and OS share of visits"
            max={100}
            items={[
              { label: 'Chrome (Android)', value: 62, display: '62%', highlight: true },
              { label: 'Safari (iOS)', value: 16, display: '16%' },
              { label: 'Chrome (Desktop)', value: 14, display: '14%' },
              { label: 'Other', value: 8, display: '8%' },
            ]}
          />
        </SectionCard>

        <SectionCard id="errors" title="Errors">
          <ul className="divide-y divide-line text-sm">
            <li className="flex items-center justify-between gap-3 pb-3">
              <span className="font-medium text-ink">Form timeouts</span>
              <span className="font-semibold tabular-nums text-ink">3</span>
            </li>
            <li className="flex items-center justify-between gap-3 pt-3">
              <span className="font-medium text-ink">Broken links</span>
              <span className="tabular-nums text-body">0 found</span>
            </li>
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}

const REPORTS = [
  { n: 'Weekly digest', when: 'Mon 9:00' },
  { n: 'Monthly summary', when: '1st of month' },
];

const ALERTS = ['Applications drop more than 30%', 'Zero applications for 2 days'];

export function ReportsSection() {
  const onExport = (f: string) =>
    sileo.info({ title: `${f} export isn't connected yet`, description: 'Nothing was downloaded.' });
  return (
    <div className="space-y-6">
      <h2 className="sr-only">Reports</h2>
      <SectionCard id="exports" title="Export" description="Export the current view.">
        <div className="flex flex-wrap gap-2">
          {['CSV', 'Excel', 'PDF'].map((f) => (
            <button key={f} type="button" onClick={() => onExport(f)} className={BTN_SECONDARY}>
              Export {f}
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard id="email-reports" title="Email reports">
        <ul className="divide-y divide-line text-sm">
          {REPORTS.map((r) => (
            <li key={r.n} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <span className="font-medium text-ink">
                {r.n} <span className="tabular-nums text-body">· {r.when}</span>
              </span>
              <StatusTag tone="accent">Active</StatusTag>
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard id="alerts" title="Alerts">
        <ul className="divide-y divide-line text-sm">
          {ALERTS.map((a) => (
            <li key={a} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <span className="font-medium text-ink">{a}</span>
              <StatusTag tone="accent">Enabled</StatusTag>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
