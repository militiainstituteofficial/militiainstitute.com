'use client';

import { Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { MANAGE_HREFS, NAV_ITEMS, RANGE_DATA_30D_ONLY, parseRange } from '@/app/admin/_components/nav';
import { Compare } from '@/app/admin/(panel)/_components/AdminHeader';

// Page description and the compared date ranges: kept out of the sticky header so it stays one 64px bar.
function RangeLine({ pathname }: { pathname: string }) {
  const range = parseRange(useSearchParams().get('range'));
  return <Compare range={range} only30={RANGE_DATA_30D_ONLY.includes(pathname)} />;
}

export default function PageIntro() {
  const pathname = usePathname();
  const item = NAV_ITEMS.find((i) => i.href === pathname);
  if (!item) return null;
  const showRange = !MANAGE_HREFS.includes(pathname) && pathname !== '/admin/reports';
  return (
    <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <p className="text-sm text-body">{item.description}</p>
      {showRange && (
        <Suspense fallback={null}>
          <RangeLine pathname={pathname} />
        </Suspense>
      )}
    </div>
  );
}
