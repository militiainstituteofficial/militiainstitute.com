'use client';

import { Suspense, useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { sileo } from 'sileo';
import {
  MANAGE_HREFS,
  NAV_ITEMS,
  RANGES,
  parseRange,
  type RangeKey,
} from '@/app/admin/_components/nav';
import { MobileNavButton } from '@/app/admin/(panel)/_components/AdminMobileNav';

import { COMPARE, RANGE_LABEL } from '@/app/admin/(panel)/_data/analytics';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';
import { BTN_SECONDARY, FOCUS } from '@/app/admin/(panel)/_components/ui/styles';

function useRange() {
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const range = parseRange(params.get('range'));
  function setRange(r: RangeKey) {
    const next = new URLSearchParams(params.toString());
    next.set('range', r);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }
  return { pathname, range, setRange };
}

function RangeGroup({ range, setRange, className }: { range: RangeKey; setRange: (r: RangeKey) => void; className: string }) {
  return (
    <div role="group" aria-label="Date range" className={`rounded-btn border border-line bg-lab p-1 ${className}`}>
      {RANGES.map(({ key, label }) => {
        const on = range === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => setRange(key)}
            aria-pressed={on}
            className={`min-h-[36px] whitespace-nowrap rounded-chip border px-2 text-xs sm:px-3 tabular-nums transition-[background-color,color,transform] duration-200 active:scale-[0.98] motion-reduce:active:scale-100 ${FOCUS} ${
              on
                ? 'border-line bg-white font-semibold text-ink'
                : 'border-transparent font-medium text-body hover:bg-white/60 hover:text-ink'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

export function Compare({ range, only30 }: { range: RangeKey; only30: boolean }) {
  return (
    <p className="flex flex-wrap items-center gap-2 text-xs tabular-nums text-body">
      <span>{COMPARE[range]}</span>
      {only30 && range !== '30d' && (
        <StatusTag tone="neutral">Showing last 30 days</StatusTag>
      )}
    </p>
  );
}

function ExportButton({ range, className }: { range: RangeKey; className: string }) {
  return (
    <button
      type="button"
      onClick={() => sileo.success({ title: "CSV export isn't connected yet", description: `Nothing was downloaded for ${RANGE_LABEL[range]}.` })}
      className={`${BTN_SECONDARY} ${className}`}
    >
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 2v8M4.5 6.75L8 10.25l3.5-3.5M2.5 13h11" />
      </svg>
      <span className="sm:hidden">CSV</span>
      <span className="hidden sm:inline">Export CSV</span>
    </button>
  );
}

// Right side of the title row: export on small screens, range + compare + export on lg.
function TitleRowControls() {
  const { range, setRange } = useRange();
  return (
    <>
      <div className="hidden items-center gap-3 lg:flex">
        <RangeGroup range={range} setRange={setRange} className="flex items-center" />
        <ExportButton range={range} className="inline-flex" />
      </div>
      <ExportButton range={range} className="inline-flex lg:hidden" />
    </>
  );
}

// Second sticky row, below lg only.
function MobileRangeRow() {
  const { range, setRange } = useRange();
  return (
    <div className="pb-3 lg:hidden">
      <RangeGroup range={range} setRange={setRange} className="grid grid-cols-4" />
    </div>
  );
}

export default function AdminHeader() {
  const pathname = usePathname();
  const item = NAV_ITEMS.find((i) => i.href === pathname);
  const title = item?.title ?? 'Admin';
  const isManage = MANAGE_HREFS.includes(pathname);
  const showRange = !isManage && pathname !== '/admin/reports';
  const ref = useRef<HTMLElement>(null);

  // Expose the header height so sticky page toolbars can sit below it.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty('--admin-header-h', `${el.getBoundingClientRect().height}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <header
      ref={ref}
      className="sticky top-0 z-30 border-b border-line bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8"
    >
      <div className="flex h-16 items-center gap-3">
        <MobileNavButton />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold tracking-tight text-ink lg:text-xl">{title}</h1>
        </div>
        {showRange && (
          <Suspense fallback={null}>
            <TitleRowControls />
          </Suspense>
        )}
      </div>
      {showRange && (
        <Suspense fallback={null}>
          <MobileRangeRow />
        </Suspense>
      )}
    </header>
  );
}
