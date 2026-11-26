import { Suspense } from 'react';
import Link from 'next/link';
import { LOW_SAMPLE, fmt, pct, type DeltaData } from '@/app/admin/(panel)/_data/analytics';
import {
  getOverviewDaily,
  getOverviewFunnel,
  getOverviewSources,
  type OverviewKpis,
} from '@/app/admin/(panel)/_data/queries';
import type { ResolvedRange } from '@/app/admin/(panel)/_data/range';
import NoData from '@/app/admin/(panel)/_components/NoData';
import BarList from '@/app/admin/(panel)/_components/ui/BarList';
import FunnelChart from '@/app/admin/(panel)/_components/ui/FunnelChart';
import KpiCard from '@/app/admin/(panel)/_components/ui/KpiCard';
import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import { CardSkeleton, KpiGridSkeleton, Pending } from '@/app/admin/(panel)/_components/ui/Skeleton';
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

const kpiHref: Record<string, string> = {
  Visits: '/admin/sources',
  Applications: '/admin/funnel',
  Enquiries: '/admin/contact',
  'WhatsApp clicks': '/admin/contact',
  'Call clicks': '/admin/contact',
  'Conversion rate': '/admin/funnel',
};

const withVs = (vs: string) => (dd: DeltaData, count?: number) => ({
  ...dd,
  vs,
  lowSample: count !== undefined && count < LOW_SAMPLE,
});

const cap = (range: ResolvedRange) => `${range.label[0].toUpperCase()}${range.label.slice(1)}`;

async function PrimaryKpis({ k, range }: { k: OverviewKpis; range: ResolvedRange }) {
  const d = await getOverviewDaily(range);
  const delta = withVs(k.vs);
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
      <KpiCard label="Applications" value={fmt(k.apps)} unit="forms" delta={delta(k.delta.apps, k.apps)} spark={d.chartApps} />
      <KpiCard label="Enquiries" value={fmt(k.enquiries)} unit="messages" delta={delta(k.delta.enquiries, k.enquiries)} spark={d.chartEnquiries} />
      <KpiCard
        label="Conversion rate"
        value={`${k.conversion.toFixed(2)}%`}
        info="Unique visitors who applied or enquired"
        delta={delta(k.delta.conversion)}
      />
      <KpiCard label="Visits" value={fmt(k.visitors)} unit={`${fmt(k.unique)} unique visitors`} delta={delta(k.delta.visitors)} spark={d.chartVisitors} />
    </div>
  );
}

async function Attention({ k, range }: { k: OverviewKpis; range: ResolvedRange }) {
  const funnel = await getOverviewFunnel(range);
  const vs = k.vs;
  const kpiDown: [string, DeltaData][] = [
    ['Visits', k.delta.visitors],
    ['Applications', k.delta.apps],
    ['Enquiries', k.delta.enquiries],
    ['Conversion rate', k.delta.conversion],
    ['WhatsApp clicks', k.delta.whatsapp],
    ['Call clicks', k.delta.calls],
  ];
  const attention: { text: string; href: string; cta: string }[] = kpiDown
    .filter(([, dd]) => dd.dir === 'down')
    .map(([label, dd]) => ({ text: `${label} down ${dd.value} vs ${vs}`, href: kpiHref[label], cta: 'View details' }));
  const drop = biggestDrop(funnel);
  if (drop) {
    attention.push({
      text: `${drop.drop}% of people at "${drop.from.label}" did not reach "${drop.to.label}" (${range.label})`,
      href: '/admin/funnel',
      cta: 'View funnel',
    });
  }
  return (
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
  );
}

// Two charts instead of a dual axis: visitors run in hundreds, applications and enquiries in tens.
async function Trends({ range }: { range: ResolvedRange }) {
  const d = await getOverviewDaily(range);
  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
      <SectionCard id="trend-outcomes-heading" title="Applications and enquiries" description={cap(range)}>
        <LineChart
          labels={d.labels}
          series={[
            { name: 'Enquiries', values: d.chartEnquiries, tone: 'navy', dash: '6 4' },
            { name: 'Applications', values: d.chartApps, tone: 'accent' },
          ]}
          summary={`Applications and enquiries, ${range.label}. Applications ${span(d.chartApps)}, enquiries ${span(d.chartEnquiries)}.`}
        />
      </SectionCard>
      <SectionCard id="trend-visitors-heading" title="Visitors" description={cap(range)}>
        <LineChart
          labels={d.labels}
          series={[{ name: 'Visitors', values: d.chartVisitors, tone: 'slate' }]}
          summary={`Daily visitors for ${range.label}, ${span(d.chartVisitors)}.`}
        />
      </SectionCard>
    </div>
  );
}

async function DropOff({ range }: { range: ResolvedRange }) {
  return (
    <SectionCard
      id="dropoff-heading"
      title="Where people drop off"
      description={cap(range)}
      action={<Link href="/admin/funnel" className={LINK_BTN}>View funnel</Link>}
    >
      <FunnelChart steps={await getOverviewFunnel(range)} compact />
    </SectionCard>
  );
}

async function TopSources({ range }: { range: ResolvedRange }) {
  const topSources = [...(await getOverviewSources(range))].sort((a, b) => b.apps - a.apps).slice(0, 5);
  return (
    <SectionCard
      id="sources-heading"
      title="Top sources by applications"
      description={cap(range)}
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
  );
}

/** The KPI numbers (summary RPCs) render first; each section below streams in as its own RPC resolves. */
export default function OverviewSection({ kpis: k, range }: { kpis: OverviewKpis; range: ResolvedRange }) {
  if (k.empty) return <NoData />;
  const delta = withVs(k.vs);

  return (
    <div className="space-y-6">
      <h2 className="sr-only">Key results</h2>
      <Suspense fallback={<Pending><KpiGridSkeleton /></Pending>}>
        <PrimaryKpis k={k} range={range} />
      </Suspense>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
        <KpiCard size="compact" label="WhatsApp clicks" value={fmt(k.whatsapp)} unit="taps" delta={delta(k.delta.whatsapp, k.whatsapp)} />
        <KpiCard size="compact" label="Call clicks" value={fmt(k.calls)} unit="calls" delta={delta(k.delta.calls, k.calls)} />
        <Suspense fallback={<Pending><CardSkeleton className="col-span-2" bodyClassName="h-10" /></Pending>}>
          <Attention k={k} range={range} />
        </Suspense>
      </div>

      <Suspense fallback={<Pending><div className="grid gap-4 lg:grid-cols-2 lg:gap-6"><CardSkeleton /><CardSkeleton /></div></Pending>}>
        <Trends range={range} />
      </Suspense>

      <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
        <Suspense fallback={<Pending><CardSkeleton /></Pending>}>
          <DropOff range={range} />
        </Suspense>
        <Suspense fallback={<Pending><CardSkeleton /></Pending>}>
          <TopSources range={range} />
        </Suspense>
      </div>
    </div>
  );
}
