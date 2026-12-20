'use client';

import { Suspense, useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { navItemFor, RANGES, showsRange, type RangeKey } from '@/app/admin/_components/nav';
import { MobileNavButton } from '@/app/admin/(panel)/_components/AdminMobileNav';

import { istToday, rangeQuery, resolveRange } from '@/app/admin/(panel)/_data/range';
import { usePanelPending } from '@/app/admin/(panel)/_components/PanelPending';
import { BTN_SECONDARY, FOCUS } from '@/app/admin/(panel)/_components/ui/styles';
import NavIcon, { Icon } from '@/app/admin/(panel)/_components/NavIcon';
import ExportLink from '@/app/admin/(panel)/_components/ExportLink';
import DatePicker from '@/app/admin/(panel)/_components/ui/DatePicker';

function useRange() {
  const pathname = usePathname();
  const { replace } = usePanelPending();
  const params = useSearchParams();
  const r = resolveRange(Object.fromEntries(params));
  function push(next: URLSearchParams) {
    replace(`${pathname}?${next.toString()}`);
  }
  function setRange(key: RangeKey) {
    const next = new URLSearchParams(params.toString());
    next.set('range', key);
    if (key === 'custom') {
      next.set('from', r.from);
      next.set('to', r.to);
    } else {
      next.delete('from');
      next.delete('to');
    }
    push(next);
  }
  function setDate(name: 'from' | 'to', value: string) {
    if (!value) return;
    const next = new URLSearchParams(params.toString());
    next.set('range', 'custom');
    next.set('from', r.from);
    next.set('to', r.to);
    next.set(name, value);
    push(next);
  }
  return { pathname, r, range: r.key, setRange, setDate };
}

const DATE_INPUT = `min-h-[40px] min-w-0 flex-1 rounded-btn lg:min-h-[36px] lg:flex-none border border-line bg-white px-2 text-xs tabular-nums text-ink ${FOCUS}`;

function CustomDates({ r, setDate, className }: { r: { from: string; to: string }; setDate: (n: 'from' | 'to', v: string) => void; className: string }) {
  return (
    <div className={`items-center gap-2 ${className}`}>
      <DatePicker aria-label="From date" value={r.from} max={istToday()} onChange={(v) => setDate('from', v)} className={DATE_INPUT} />
      <span aria-hidden="true" className="text-xs text-body">to</span>
      <DatePicker aria-label="To date" value={r.to} max={istToday()} onChange={(v) => setDate('to', v)} className={DATE_INPUT} />
    </div>
  );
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
            className={`min-h-[40px] rounded-chip border px-1 text-xs leading-tight sm:whitespace-nowrap sm:px-3 tabular-nums lg:min-h-[36px] lg:whitespace-nowrap transition-[background-color,color,transform] duration-200 active:scale-[0.98] motion-reduce:active:scale-100 ${FOCUS} ${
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

export function Compare({ text }: { text: string }) {
  return <p className="text-xs tabular-nums text-body">{text}</p>;
}

function ExportButton({ className }: { className: string }) {
  const { pathname, r } = useRange();
  // The export route has no audit report.
  if (pathname === '/admin/audit') return null;
  const report = pathname === '/admin' ? 'overview' : pathname.split('/').pop();
  return (
    <ExportLink href={`/admin/export?report=${report}&${rangeQuery(r)}`} className={`${BTN_SECONDARY} ${className}`}>
      <Icon name="download" className="size-4" />
      <span className="sm:hidden">CSV</span>
      <span className="hidden sm:inline">Export CSV</span>
    </ExportLink>
  );
}

// Right side of the title row: export on small screens, range + compare + export on lg.
function TitleRowControls() {
  const { r, range, setRange, setDate } = useRange();
  return (
    <>
      <div className="hidden items-center gap-3 lg:flex">
        <RangeGroup range={range} setRange={setRange} className="flex items-center" />
        {range === 'custom' && <CustomDates r={r} setDate={setDate} className="flex" />}
        <ExportButton className="inline-flex" />
      </div>
      <ExportButton className="inline-flex lg:hidden" />
    </>
  );
}

// Second sticky row, below lg only.
function MobileRangeRow() {
  const { r, range, setRange, setDate } = useRange();
  return (
    <div className="space-y-2 pb-3 lg:hidden">
      <RangeGroup range={range} setRange={setRange} className="grid grid-cols-5" />
      {range === 'custom' && <CustomDates r={r} setDate={setDate} className="flex" />}
    </div>
  );
}

export default function AdminHeader() {
  const pathname = usePathname();
  const item = navItemFor(pathname);
  const title = item?.title ?? 'Admin';
  const showRange = showsRange(pathname);
  const ref = useRef<HTMLElement>(null);
  const { pending } = usePanelPending();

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
      aria-busy={pending}
      className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur-sm"
    >
      {/* Same max width and gutters as <main>, so the title lines up with the page on wide screens. */}
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
      <div className="flex h-16 items-center gap-3">
        <MobileNavButton />
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {item && (
            <span aria-hidden="true" className="hidden size-10 shrink-0 items-center justify-center rounded-btn bg-mist text-blue sm:flex">
              <NavIcon href={item.href} />
            </span>
          )}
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
      </div>
    </header>
  );
}
