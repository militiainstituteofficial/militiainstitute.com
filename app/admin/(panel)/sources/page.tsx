import { connection } from 'next/server';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import AdminPanelLoading from '@/app/admin/(panel)/loading';
import SourcesSection from '@/app/admin/(panel)/_components/SourcesSection';
import { getSources } from '@/app/admin/(panel)/_data/queries';
import { resolveRange, type Params, type ResolvedRange } from '@/app/admin/(panel)/_data/range';

export const metadata: Metadata = { title: 'Lead sources' };

async function Content({ r }: { r: ResolvedRange }) {
  return <SourcesSection data={await getSources(r)} range={r} />;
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
