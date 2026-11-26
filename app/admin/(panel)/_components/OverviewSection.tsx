import Link from 'next/link';
import { LOW_SAMPLE, fmt, pct, type DeltaData } from '@/app/admin/(panel)/_data/analytics';
import type { OverviewResult } from '@/app/admin/(panel)/_data/queries';
import type { ResolvedRange } from '@/app/admin/(panel)/_data/range';
import NoData from '@/app/admin/(panel)/_components/NoData';
import BarList from '@/app/admin/(panel)/_components/ui/BarList';
import FunnelChart from '@/app/admin/(panel)/_components/ui/FunnelChart';
import KpiCard from '@/app/admin/(panel)/_components/ui/KpiCard';
import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import { LineChart } from '@/app/admin/(panel)/_components/ui/charts';
import { LINK_BTN } from '@/app/admin/(panel)/_components/ui/styles';

type Step = { label: string; count: number };

/** Biggest step-to-step drop in the funnel, or null when there is none to show. */
function biggestDrop(steps: Step[]) {
  let best: { from: Step; to: Step; drop: number } | null = null;
  for (let i = 1; i < steps.length; i++) {
    if (!steps[i - 1].count) continue;
    const drop = Math.round((1 - steps[i].count / steps[i - 1].count) * 100);
    if (drop > 0 && (!best || drop > best.drop)) best = { from: steps[i - 1], to: steps[i], drop };
  }
  return best;
}

const span = (v: number[]) => `from ${fmt(v[0] ?? 0)} to ${fmt(v.at(-1) ?? 0)}`;

export default function OverviewSection({ data: d, range }: { data: OverviewResult; range: ResolvedRange }) {
  if (d.empty) return <NoData />;
  const vs = d.vs;
  const delta = (dd: DeltaData, count?: number) => ({
    ...dd,
    vs,
    lowSample: count !== undefined && count < LOW_SAMPLE,
  });

  const rangeLabel = `${range.label[0].toUpperCase()}${range.label.slice(1)}`;
  const summary = `Daily visitors for ${range.label}, ${span(d.chartVisitors)}.`;
  const topSources = [...d.sources].sort((a, b) => b.apps - a.apps).slice(0, 5);

  const kpiHref: Record<string, string> = {
    Visits: '/admin/sources',
    Applications: '/admin/funnel',
    Enquiries: '/admin/contact',
    'WhatsApp clicks': '/admin/contact',
    'Call clicks': '/admin/contact',
    'Conversion rate': '/admin/funnel',
  };
  const kpiDown: [string, DeltaData][] = [
    ['Visits', d.delta.visitors],
    ['Applications', d.delta.apps],
    ['Enquiries', d.delta.enquiries],
    ['Conversion rate', d.delta.conversion],
    ['WhatsApp clicks', d.delta.whatsapp],
    ['Call clicks', d.delta.calls],
  ];
  const attention: { text: string; href: string; cta: string }[] = kpiDown
    .filter(([, dd]) => dd.dir === 'down')
    .map(([label, dd]) => ({ text: `${label} down ${dd.value} vs ${vs}`, href: kpiHref[label], cta: 'View details' }));
  const drop = biggestDrop(d.funnel);
  if (drop) {
    attention.push({
      text: `${drop.drop}% of people at "${drop.from.label}" did not reach "${drop.to.label}" (${range.label})`,
      href: '/admin/funnel',
      cta: 'View funnel',
    });
  }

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
        <KpiCard label="Visits" value={fmt(d.visitors)} unit={`${fmt(d.unique)} unique visitors`} delta={delta(d.delta.visitors)} spark={d.chartVisitors} />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
        <KpiCard size="compact" label="WhatsApp clicks" value={fmt(d.whatsapp)} unit="taps" delta={delta(d.delta.whatsapp, d.whatsapp)} />
        <KpiCard size="compact" label="Call clicks" value={fmt(d.calls)} unit="calls" delta={delta(d.delta.calls, d.calls)} />
        <SectionCard id="attention-heading" title="Needs attention" className="col-span-2">
          {attention.length === 0 ? (
            <p className="text-sm text-body">Nothing is down vs {vs}.</p>
          ) : (
          <ul className="divide-y divide-line">
            {attention.map((a) => (
              <li key={a.text} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 first:pt-0 last:pb-0">
                <StatusTag tone="attention">Check</StatusTag>
                <p className="min-w-0 flex-1 text-sm text-ink">{a.text}</p>
                <Link href={a.href} className={LINK_BTN}>{a.cta}</Link>
              </li>
            ))}
          </ul>
          )}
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
            summary={`Applications and enquiries, ${range.label}. Applications ${span(d.chartApps)}, enquiries ${span(d.chartEnquiries)}.`}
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
          description={rangeLabel}
          action={<Link href="/admin/funnel" className={LINK_BTN}>View funnel</Link>}
        >
          <FunnelChart steps={d.funnel} compact />
        </SectionCard>
        <SectionCard
          id="sources-heading"
          title="Top sources by applications"
          description={rangeLabel}
          action={<Link href="/admin/sources" className={LINK_BTN}>View sources</Link>}
        >
          <BarList
            label="Applications by source"
            items={topSources.map((s, i) => ({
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
