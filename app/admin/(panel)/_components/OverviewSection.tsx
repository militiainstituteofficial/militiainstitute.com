'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { parseRange } from '@/app/admin/_components/nav';
import {
  FUNNEL_STEPS,
  LOW_SAMPLE,
  OVERVIEW,
  RANGE_LABEL,
  SOURCES,
  VS,
  fmt,
  pct,
  type DeltaData,
} from '@/app/admin/(panel)/_data/analytics';
import BarList from '@/app/admin/(panel)/_components/ui/BarList';
import FunnelChart from '@/app/admin/(panel)/_components/ui/FunnelChart';
import KpiCard from '@/app/admin/(panel)/_components/ui/KpiCard';
import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import { LineChart } from '@/app/admin/(panel)/_components/ui/charts';
import { LINK_BTN } from '@/app/admin/(panel)/_components/ui/styles';

const TOP_SOURCES = [...SOURCES].sort((a, b) => b.apps - a.apps).slice(0, 5);

/** Biggest step-to-step drop in the 30-day funnel. */
function biggestDrop() {
  let best = 1;
  let bestDrop = -1;
  FUNNEL_STEPS.forEach((s, i) => {
    if (i === 0) return;
    const drop = 1 - s.count / FUNNEL_STEPS[i - 1].count;
    if (drop > bestDrop) {
      bestDrop = drop;
      best = i;
    }
  });
  return { from: FUNNEL_STEPS[best - 1], to: FUNNEL_STEPS[best], drop: Math.round(bestDrop * 100) };
}

export default function OverviewSection() {
  const range = parseRange(useSearchParams().get('range'));
  const d = OVERVIEW[range];
  const vs = VS[range];

  const delta = (dd: DeltaData, count?: number) => ({
    ...dd,
    vs,
    lowSample: count !== undefined && count < LOW_SAMPLE,
  });

  const summary = `Daily trend for ${RANGE_LABEL[range]}. Visitors rise from ${fmt(d.chartVisitors[0])} to ${fmt(d.chartVisitors.at(-1) ?? 0)}, applications from ${d.chartApps[0]} to ${d.chartApps.at(-1)}, enquiries from ${d.chartEnquiries[0]} to ${d.chartEnquiries.at(-1)}.`;

  const rangeLabel = `${RANGE_LABEL[range][0].toUpperCase()}${RANGE_LABEL[range].slice(1)}`;

  const kpiHref: Record<string, string> = {
    Visitors: '/admin/sources',
    Applications: '/admin/funnel',
    Enquiries: '/admin/contact',
    'WhatsApp clicks': '/admin/contact',
    'Call clicks': '/admin/contact',
    'Conversion rate': '/admin/funnel',
  };
  const kpiDown: [string, DeltaData][] = [
    ['Visitors', d.delta.visitors],
    ['Applications', d.delta.apps],
    ['Enquiries', d.delta.enquiries],
    ['Conversion rate', d.delta.conversion],
    ['WhatsApp clicks', d.delta.whatsapp],
    ['Call clicks', d.delta.calls],
  ];
  const attention: { text: string; href: string; cta: string }[] = kpiDown
    .filter(([, dd]) => dd.dir === 'down')
    .map(([label, dd]) => ({ text: `${label} down ${dd.value} vs ${vs}`, href: kpiHref[label], cta: 'View details' }));
  const drop = biggestDrop();
  attention.push({
    text: `${drop.drop}% of visitors who reached "${drop.from.label}" did not reach "${drop.to.label}" (last 30 days)`,
    href: '/admin/funnel',
    cta: 'View funnel',
  });

  return (
    <div className="space-y-6">
      <h2 className="sr-only">Key results</h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
        <KpiCard label="Applications" value={fmt(d.apps)} unit="forms" delta={delta(d.delta.apps, d.apps)} spark={d.chartApps} />
        <KpiCard label="Enquiries" value={fmt(d.enquiries)} unit="messages" delta={delta(d.delta.enquiries, d.enquiries)} spark={d.chartEnquiries} />
        <KpiCard
          label="Conversion rate"
          value={`${d.conversion.toFixed(2)}%`}
          info="Unique visitors who applied or enquired"
          delta={delta(d.delta.conversion)}
        />
        <KpiCard label="Visitors" value={fmt(d.visitors)} unit={`${fmt(d.unique)} unique`} delta={delta(d.delta.visitors)} spark={d.chartVisitors} />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
        <KpiCard size="compact" label="WhatsApp clicks" value={fmt(d.whatsapp)} unit="taps" delta={delta(d.delta.whatsapp, d.whatsapp)} />
        <KpiCard size="compact" label="Call clicks" value={fmt(d.calls)} unit="calls" delta={delta(d.delta.calls, d.calls)} />
        <SectionCard id="attention-heading" title="Needs attention" className="col-span-2">
          <ul className="divide-y divide-line">
            {attention.map((a) => (
              <li key={a.text} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 first:pt-0 last:pb-0">
                <StatusTag tone="attention">Check</StatusTag>
                <p className="min-w-0 flex-1 text-sm text-ink">{a.text}</p>
                <Link href={a.href} className={LINK_BTN}>{a.cta}</Link>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      {/* Two charts instead of a dual axis: visitors run in hundreds, applications and enquiries in tens. */}
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <SectionCard id="trend-outcomes-heading" title="Applications and enquiries" description={rangeLabel}>
          <LineChart
            labels={d.labels}
            series={[
              { name: 'Enquiries', values: d.chartEnquiries, tone: 'navy', dash: '6 4' },
              { name: 'Applications', values: d.chartApps, tone: 'accent' },
            ]}
            summary={`Applications and enquiries, ${RANGE_LABEL[range]}. Applications from ${d.chartApps[0]} to ${d.chartApps.at(-1)}, enquiries from ${d.chartEnquiries[0]} to ${d.chartEnquiries.at(-1)}.`}
          />
        </SectionCard>
        <SectionCard id="trend-visitors-heading" title="Visitors" description={rangeLabel}>
          <LineChart
            labels={d.labels}
            series={[{ name: 'Visitors', values: d.chartVisitors, tone: 'slate' }]}
            summary={summary}
          />
        </SectionCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <SectionCard
          id="dropoff-heading"
          title="Where people drop off"
          description="Last 30 days"
          action={<Link href="/admin/funnel" className={LINK_BTN}>View funnel</Link>}
        >
          <FunnelChart steps={FUNNEL_STEPS} compact />
        </SectionCard>
        <SectionCard
          id="sources-heading"
          title="Top sources by applications"
          description="Last 30 days"
          action={<Link href="/admin/sources" className={LINK_BTN}>View sources</Link>}
        >
          <BarList
            label="Applications by source"
            items={TOP_SOURCES.map((s, i) => ({
              label: s.name,
              sub: `${fmt(s.visits)} visitors · ${pct(s.apps, s.visits)} applied`,
              value: s.apps,
              highlight: i === 0,
            }))}
          />
        </SectionCard>
      </div>
    </div>
  );
}
