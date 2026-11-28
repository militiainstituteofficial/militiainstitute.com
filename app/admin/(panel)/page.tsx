import { connection } from 'next/server';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import AdminPanelLoading from '@/app/admin/(panel)/loading';
import OverviewSection from '@/app/admin/(panel)/_components/OverviewSection';
import { getOverviewKpis } from '@/app/admin/(panel)/_data/queries';
import { resolveRange, type Params, type ResolvedRange } from '@/app/admin/(panel)/_data/range';

export const metadata: Metadata = { title: 'Overview' };

async function Content({ r }: { r: ResolvedRange }) {
  return <OverviewSection kpis={await getOverviewKpis(r)} range={r} />;
}

export default async function Page({ searchParams }: { searchParams: Promise<Params> }) {
  await connection(); // resolveRange reads Date.now(), which needs request time under cacheComponents
  const r = resolveRange(await searchParams);
  return (
    <Suspense key={r.key + r.from + r.to} fallback={<AdminPanelLoading />}>
      <Content r={r} />
    </Suspense>
  );
}
