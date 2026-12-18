import type { ReactNode } from 'react';
import { CARD } from '@/app/admin/(panel)/_components/ui/styles';

const PULSE = 'motion-safe:animate-pulse';

/** Placeholder bar; `strong` is the darker tone for headline numbers. */
export function Bar({ className = '', strong = false }: { className?: string; strong?: boolean }) {
  return <div className={`rounded-chip ${strong ? 'bg-line' : 'bg-lab'} ${PULSE} ${className}`} />;
}

/** Fixed-height row that centres a thinner bar, so a skeleton line takes the same height as the text line it stands in for. */
export function Slot({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`flex items-center ${className}`}>{children}</div>;
}

/** Wraps a skeleton for route-level loading: one announced "Loading" region. Pass the page's own vertical rhythm as `className`. */
export function SkeletonPage({ children, className = 'space-y-5' }: { children: ReactNode; className?: string }) {
  return (
    <div className={className} role="status" aria-label="Loading">
      {children}
    </div>
  );
}

/** Suspense fallback for one streamed section: announces itself once. */
export function Pending({ children }: { children: ReactNode }) {
  return (
    <div role="status" aria-label="Loading" className="contents">
      {children}
    </div>
  );
}

/** Same box as KpiCard: label line, value line, then an info (text-xs) and/or delta (text-sm) line. */
export function KpiCardSkeleton({ size = 'hero', lines = ['delta'], className = '' }: { size?: 'hero' | 'compact'; lines?: ('info' | 'delta')[]; className?: string }) {
  const hero = size === 'hero';
  return (
    <div className={`${CARD} flex flex-col gap-3 ${hero ? 'p-5 sm:p-6' : 'p-4 sm:p-6'} ${className}`}>
      <Slot className="h-5"><Bar className="h-3.5 w-24" /></Slot>
      <Slot className={hero ? 'h-9' : 'h-8'}><Bar strong className={`${hero ? 'h-7' : 'h-6'} w-28`} /></Slot>
      {lines.map((l) => (
        <Slot key={l} className={`${l === 'info' ? 'h-4' : 'mt-auto h-5'}`}><Bar className={`${l === 'info' ? 'h-3' : 'h-3.5'} w-32 max-w-full`} /></Slot>
      ))}
    </div>
  );
}

/** `className` carries the column classes of the page's own grid (default: 2 columns, 4 from lg). */
export function KpiGridSkeleton({ count = 4, size = 'hero', lines, className = 'grid-cols-2 lg:grid-cols-4' }: { count?: number; size?: 'hero' | 'compact'; lines?: ('info' | 'delta')[]; className?: string }) {
  return (
    <div className={`grid gap-5 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <KpiCardSkeleton key={i} size={size} lines={lines} />
      ))}
    </div>
  );
}

/** Mirrors SectionCard: padding, title row (optional description and action), then the body (`children`, else a block of `bodyClassName`). */
export function CardSkeleton({
  className = '',
  bodyClassName = 'h-56',
  description = false,
  action = false,
  children,
}: {
  className?: string;
  bodyClassName?: string;
  description?: boolean;
  action?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={`${CARD} p-5 sm:p-6 ${className}`}>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Slot className="h-6"><Bar strong className="h-5 w-48 max-w-full" /></Slot>
          {description && <Slot className="mt-1 h-5"><Bar className="h-3.5 w-64 max-w-full" /></Slot>}
        </div>
        {action && <Bar className="h-11 w-28 rounded-btn" />}
      </div>
      {children ?? <div className={`w-full rounded-btn bg-lab ${PULSE} ${bodyClassName}`} />}
    </div>
  );
}

/** Body of a LineChart: optional legend, y-axis + plot, x-axis row, "Show data table" toggle. */
export function ChartBodySkeleton({ legend = false }: { legend?: boolean }) {
  return (
    <div>
      {legend && <Slot className="mb-4 h-5"><Bar className="h-3.5 w-48 max-w-full" /></Slot>}
      <div className="grid grid-cols-[2.75rem_1fr] gap-x-3">
        <div className="h-44 sm:h-52" />
        <div className={`h-44 rounded-btn bg-lab sm:h-52 ${PULSE}`} />
        <div />
        <div className="mt-2 h-4" />
      </div>
      <Slot className="mt-3 min-h-11"><Bar className="h-3.5 w-32" /></Slot>
    </div>
  );
}

/** Body of a BarList: label row (optionally with a sub line) over a thin bar. */
export function BarListSkeleton({ rows = 5, sub = false }: { rows?: number; sub?: boolean }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i}>
          <div className="mb-1.5 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <Slot className="h-5"><Bar strong className="h-3.5 w-1/3" /></Slot>
              {sub && <Slot className="h-4"><Bar className="h-3 w-1/2" /></Slot>}
            </div>
            <Slot className="h-5"><Bar className="h-3.5 w-12" /></Slot>
          </div>
          <Bar className="h-2 w-full" />
        </div>
      ))}
    </div>
  );
}

/** Body of a FunnelChart (same grid columns and row heights). */
export function FunnelBodySkeleton({ rows = 7, compact = false }: { rows?: number; compact?: boolean }) {
  const cols = compact
    ? 'grid-cols-[1fr_auto] sm:grid-cols-[11rem_1fr_4.5rem]'
    : 'grid-cols-[1fr_auto] sm:grid-cols-[13rem_1fr_4.5rem_8.5rem]';
  return (
    <div>
      {!compact && (
        <div className="hidden border-b border-line pb-2 sm:block">
          <Slot className="h-4"><Bar className="h-3 w-24" /></Slot>
        </div>
      )}
      <div className={compact ? '' : 'divide-y divide-line'}>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className={`grid items-center gap-x-4 gap-y-1.5 ${cols} ${compact ? 'py-1.5' : 'py-3'}`}>
            <Slot className="h-5"><Bar strong className="h-3.5 w-3/4" /></Slot>
            <Slot className="h-5 justify-end sm:order-3"><Bar className="h-3.5 w-10" /></Slot>
            <div className={`col-span-2 rounded-chip bg-lab sm:order-2 sm:col-span-1 ${PULSE} ${compact ? 'h-2.5' : 'h-6'}`} />
            {!compact && (
              <Slot className="col-span-2 h-4 sm:order-4 sm:col-span-1 sm:h-5 sm:justify-end"><Bar className="h-3 w-16" /></Slot>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const SHOW = { sm: ['hidden sm:block', 'sm:hidden'], md: ['hidden md:block', 'md:hidden'], lg: ['hidden lg:block', 'lg:hidden'], xl: ['hidden xl:block', 'xl:hidden'] } as const;

/**
 * Mirrors DataTable: a header strip and `rows` lines at `breakpoint` and up, the stacked card list below it.
 * `cols` lists each column's alignment (first column is the wider, bold one); pass the real table's column count.
 */
export function TableSkeleton({
  rows = 8,
  cols = ['left', 'left', 'left', 'right'],
  breakpoint = 'sm',
}: {
  rows?: number;
  cols?: ('left' | 'right')[];
  breakpoint?: keyof typeof SHOW;
}) {
  const grid = { gridTemplateColumns: `minmax(0,2fr) repeat(${cols.length - 1}, minmax(0,1fr))` };
  const [wide, narrow] = SHOW[breakpoint];
  const end = (a: string) => (a === 'right' ? 'ml-auto' : '');
  return (
    <div>
      <div className={wide}>
        <div className="grid gap-x-6 border-b border-line pb-3" style={grid}>
          {cols.map((a, i) => (
            <Slot key={i} className="h-4"><Bar className={`h-3 w-16 ${end(a)}`} /></Slot>
          ))}
        </div>
        <div className="divide-y divide-line">
          {Array.from({ length: rows }).map((_, r) => (
            <div key={r} className="grid items-center gap-x-6 py-3.5" style={grid}>
              {cols.map((a, i) => (
                <Slot key={i} className="h-5"><Bar strong={i === 0} className={`h-3.5 ${i === 0 ? 'w-2/3' : a === 'right' ? 'w-10' : 'w-3/4'} ${end(a)}`} /></Slot>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className={`divide-y divide-line ${narrow}`}>
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="py-3.5">
            <Slot className="h-5"><Bar strong className="h-3.5 w-1/2" /></Slot>
            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
              {cols.slice(1).map((_, i) => (
                <div key={i}>
                  <Slot className="h-4"><Bar className="h-3 w-12" /></Slot>
                  <Slot className="mt-0.5 h-5"><Bar className="h-3.5 w-10" /></Slot>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
