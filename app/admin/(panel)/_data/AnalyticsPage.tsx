import { connection } from 'next/server';
import { Suspense, type ReactNode } from 'react';
import { resolveRange, type Params, type ResolvedRange } from '@/app/admin/(panel)/_data/range';

/** Shared shell of the range-driven analytics pages: resolves the range, then streams `render(range)` under a keyed Suspense. */
export default async function AnalyticsPage({ searchParams, render, fallback }: { searchParams: Promise<Params>; fallback: ReactNode; render: (r: ResolvedRange) => Promise<ReactNode> }) {
  await connection(); // resolveRange reads Date.now(), which needs request time under cacheComponents
  const r = resolveRange(await searchParams);
  return (
    <Suspense key={r.key + r.from + r.to} fallback={fallback}>
      <Content r={r} render={render} />
    </Suspense>
  );
}

async function Content({ r, render }: { r: ResolvedRange; render: (r: ResolvedRange) => Promise<ReactNode> }) {
  return render(r);
}
