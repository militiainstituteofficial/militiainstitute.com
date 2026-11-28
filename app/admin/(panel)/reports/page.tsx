import { connection } from 'next/server';
import type { Metadata } from 'next';
import { ReportsSection } from '@/app/admin/(panel)/_components/Phase2Sections';
import { resolveRange, type Params } from '@/app/admin/(panel)/_data/range';

export const metadata: Metadata = { title: 'Reports & alerts' };

export default async function Page({ searchParams }: { searchParams: Promise<Params> }) {
  await connection(); // resolveRange reads Date.now(), which needs request time under cacheComponents
  return <ReportsSection range={resolveRange(await searchParams)} />;
}
