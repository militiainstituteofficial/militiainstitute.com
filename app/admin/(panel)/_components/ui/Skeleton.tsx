import type { ReactNode } from 'react';
import { CARD } from '@/app/admin/(panel)/_components/ui/styles';

const PULSE = 'motion-safe:animate-pulse';

/** Placeholder bar; `strong` is the darker tone for headline numbers. */
export function Bar({ className = '', strong = false }: { className?: string; strong?: boolean }) {
  return <div className={`rounded-chip ${strong ? 'bg-line' : 'bg-lab'} ${PULSE} ${className}`} />;
}

/** Wraps a skeleton for route-level loading: one announced "Loading" region. */
export function SkeletonPage({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-5" role="status" aria-label="Loading">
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

export function KpiGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`${CARD} space-y-3 p-5`}>
          <Bar className="h-3.5 w-24" />
          <Bar strong className="h-9 w-28" />
          <Bar className="h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

/** Card with a title bar and a block body (chart, funnel, bar list). */
export function CardSkeleton({ className = '', bodyClassName = 'h-56' }: { className?: string; bodyClassName?: string }) {
  return (
    <div className={`${CARD} space-y-4 p-5 sm:p-6 ${className}`}>
      <Bar strong className="h-5 w-48" />
      <div className={`w-full rounded-btn bg-lab ${PULSE} ${bodyClassName}`} />
    </div>
  );
}

/** Rows of a table: a header strip and `rows` lines. */
export function TableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      <Bar className="h-4 w-full" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 border-t border-line pt-3">
          <Bar strong className="h-4 w-1/3" />
          <Bar className="hidden h-4 w-1/6 sm:block" />
          <Bar className="hidden h-4 w-1/6 sm:block" />
          <Bar className="ml-auto h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

/** Filter bar card + table card, the shape of the list pages. */
export function ListSkeleton({ filters = 3, rows = 8 }: { filters?: number; rows?: number }) {
  return (
    <SkeletonPage>
      <div className={`${CARD} flex flex-wrap items-end gap-3 p-4`}>
        {Array.from({ length: filters }).map((_, i) => (
          <Bar key={i} className="h-11 w-full rounded-btn sm:w-40" />
        ))}
      </div>
      <div className={`${CARD} space-y-5 p-5 sm:p-6`}>
        <Bar strong className="h-5 w-56" />
        <TableSkeleton rows={rows} />
      </div>
    </SkeletonPage>
  );
}

/** Blog editor: main card (title, slug, body) plus three small cards on the right. */
export function EditorSkeleton() {
  return (
    <SkeletonPage>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className={`${CARD} space-y-5 p-5 sm:p-6`}>
          <Bar className="h-3.5 w-16" />
          <Bar strong className="h-11 w-full rounded-btn" />
          <Bar className="h-3.5 w-16" />
          <Bar className="h-11 w-full rounded-btn" />
          <Bar className="h-3.5 w-20" />
          <div className={`h-72 w-full rounded-btn bg-lab ${PULSE}`} />
        </div>
        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={`${CARD} space-y-3 p-5`}>
              <Bar strong className="h-4 w-24" />
              <Bar className="h-11 w-full rounded-btn" />
              <Bar className="h-3 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    </SkeletonPage>
  );
}
