'use client';

import { Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { MANAGE_HREFS, NAV_ITEMS } from '@/app/admin/_components/nav';
import { Compare } from '@/app/admin/(panel)/_components/AdminHeader';
import { resolveRange } from '@/app/admin/(panel)/_data/range';

// Page description and the compared date ranges: kept out of the sticky header so it stays one 64px bar.
function RangeLine() {
  return <Compare text={resolveRange(Object.fromEntries(useSearchParams())).compareText} />;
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
          <RangeLine />
        </Suspense>
      )}
    </div>
  );
}
