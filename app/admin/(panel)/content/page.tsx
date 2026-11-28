import { connection } from 'next/server';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import AdminPanelLoading from '@/app/admin/(panel)/loading';
import { ContentSection } from '@/app/admin/(panel)/_components/Phase2Sections';
import { getContent } from '@/app/admin/(panel)/_data/queries';
import { resolveRange, type Params, type ResolvedRange } from '@/app/admin/(panel)/_data/range';

export const metadata: Metadata = { title: 'Content performance' };

async function Content({ r }: { r: ResolvedRange }) {
  return <ContentSection data={await getContent(r)} range={r} />;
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
