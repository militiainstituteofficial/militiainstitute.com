import {
  BarListSkeleton,
  CardSkeleton,
  ChartBodySkeleton,
  FunnelBodySkeleton,
  KpiCardSkeleton,
  KpiGridSkeleton,
  SkeletonPage,
  Slot,
  Bar,
  TableSkeleton,
} from '@/app/admin/(panel)/_components/ui/Skeleton';
import { CARD } from '@/app/admin/(panel)/_components/ui/styles';

// One skeleton per page, built from the same primitives and spacing as the page's section so nothing shifts when data arrives.
// Analytics pages stack sections with space-y-5 and two-up grids with gap-5.
const PAGE = 'space-y-5';
const TWO_UP = 'grid gap-5 lg:grid-cols-2';

/* ---------- Overview (also the generic analytics fallback) ---------- */
export const AttentionSkeleton = () => <CardSkeleton className="col-span-2" bodyClassName="h-10" />;

export const TrendsSkeleton = () => (
  <div className={TWO_UP}>
    <CardSkeleton description><ChartBodySkeleton legend /></CardSkeleton>
    <CardSkeleton description><ChartBodySkeleton /></CardSkeleton>
  </div>
);

export const DropOffSkeleton = () => (
  <CardSkeleton description action><FunnelBodySkeleton compact /></CardSkeleton>
);

export const TopSourcesSkeleton = () => (
  <CardSkeleton description action><BarListSkeleton sub /></CardSkeleton>
);

export const PrimaryKpisSkeleton = () => (
  <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
    <KpiCardSkeleton />
    <KpiCardSkeleton />
    <KpiCardSkeleton lines={['info', 'delta']} />
    <KpiCardSkeleton />
  </div>
);

/** `welcome` adds the overview's welcome card; the panel-wide loading.tsx leaves it off. */
export function OverviewSkeleton({ welcome = false }: { welcome?: boolean }) {
  return (
    <SkeletonPage className={PAGE}>
      {welcome && (
      <div className={`${CARD} flex items-center gap-6 p-5 sm:p-6`}>
        <div className="min-w-0 flex-1">
          <Slot className="h-7"><Bar strong className="h-5 w-56 max-w-full" /></Slot>
          <Slot className="mt-1.5 h-5"><Bar className="h-3.5 w-80 max-w-full" /></Slot>
          <Slot className="mt-2 h-11"><Bar className="h-4 w-64 max-w-full" /></Slot>
        </div>
        <div className="hidden aspect-[4/3] w-44 shrink-0 sm:block" />
      </div>
      )}
      <PrimaryKpisSkeleton />
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <KpiCardSkeleton size="compact" />
        <KpiCardSkeleton size="compact" />
        <AttentionSkeleton />
      </div>
      <TrendsSkeleton />
      <div className={TWO_UP}>
        <DropOffSkeleton />
        <TopSourcesSkeleton />
      </div>
    </SkeletonPage>
  );
}

/* ---------- Sources ---------- */
export function SourcesSkeleton() {
  return (
    <SkeletonPage className={PAGE}>
      <CardSkeleton description>
        <TableSkeleton rows={6} cols={['left', 'right', 'right', 'right', 'right']} />
      </CardSkeleton>
      <div className={TWO_UP}>
        <CardSkeleton><BarListSkeleton sub /></CardSkeleton>
        <CardSkeleton><BarListSkeleton sub /></CardSkeleton>
      </div>
    </SkeletonPage>
  );
}

/* ---------- Funnel ---------- */
export function FunnelSkeleton() {
  return (
    <SkeletonPage className={PAGE}>
      <KpiGridSkeleton count={3} size="compact" lines={['info']} className="grid-cols-1 sm:grid-cols-3" />
      <CardSkeleton description><FunnelBodySkeleton /></CardSkeleton>
      <div className={TWO_UP}>
        <CardSkeleton><BarListSkeleton /></CardSkeleton>
        <CardSkeleton><TableSkeleton rows={5} cols={['left', 'right', 'right']} /></CardSkeleton>
      </div>
    </SkeletonPage>
  );
}

/* ---------- Banners ---------- */
export function BannersSkeleton() {
  return (
    <SkeletonPage className={PAGE}>
      <CardSkeleton description>
        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i}>
              <Slot className="mb-1.5 h-5 justify-between"><Bar strong className="h-3.5 w-1/4" /><Bar className="h-3.5 w-28" /></Slot>
              <Bar className="h-3 w-full" />
              <Slot className="mt-1.5 h-4"><Bar className="h-3 w-1/3" /></Slot>
            </div>
          ))}
        </div>
      </CardSkeleton>
      <CardSkeleton>
        <TableSkeleton rows={4} breakpoint="xl" cols={['left', 'left', 'left', 'right', 'right', 'right', 'right', 'right', 'right', 'right']} />
      </CardSkeleton>
    </SkeletonPage>
  );
}

/* ---------- Contact ---------- */
export function ContactSkeleton() {
  return (
    <SkeletonPage className={PAGE}>
      <div className="grid grid-cols-2 gap-5 xl:grid-cols-5">
        {[0, 1, 2, 3].map((i) => <KpiCardSkeleton key={i} size="compact" lines={['info', 'delta']} />)}
        <KpiCardSkeleton size="compact" lines={['info', 'delta']} className="col-span-2 xl:col-span-1" />
      </div>
      <div className={TWO_UP}>
        <CardSkeleton><TableSkeleton rows={5} cols={['left', 'right']} /></CardSkeleton>
        <CardSkeleton description><BarListSkeleton rows={4} /></CardSkeleton>
      </div>
    </SkeletonPage>
  );
}

/* ---------- Content ---------- */
export function ContentSkeleton() {
  return (
    <SkeletonPage className={PAGE}>
      <CardSkeleton>
        <TableSkeleton rows={8} cols={['left', 'right', 'right', 'right']} />
      </CardSkeleton>
    </SkeletonPage>
  );
}

/* ---------- Devices ---------- */
export function DevicesSkeleton() {
  return (
    <SkeletonPage className={PAGE}>
      <CardSkeleton description>
        <Bar className="h-4 w-full" />
        <Slot className="mt-4 h-5"><Bar className="h-3.5 w-2/3" /></Slot>
      </CardSkeleton>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className={`${CARD} flex flex-col gap-3 p-5 sm:p-6`}>
            <Slot className="h-5"><Bar className="h-3.5 w-32" /></Slot>
            <Slot className="h-8"><Bar strong className="h-6 w-20" /></Slot>
            <Slot className="h-6"><Bar className="h-5 w-28" /></Slot>
          </div>
        ))}
      </div>
      <div className={TWO_UP}>
        <CardSkeleton><BarListSkeleton rows={4} /></CardSkeleton>
        <CardSkeleton><Slot className="h-5 justify-between"><Bar strong className="h-3.5 w-24" /><Bar className="h-3.5 w-8" /></Slot></CardSkeleton>
      </div>
    </SkeletonPage>
  );
}

/* ---------- Reports ---------- */
export function ReportsSkeleton() {
  return (
    <SkeletonPage className={PAGE}>
      <CardSkeleton description>
        <div className="grid gap-2 sm:grid-cols-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Bar key={i} className="h-11 w-full rounded-btn" />
          ))}
        </div>
      </CardSkeleton>
      <CardSkeleton><Slot className="h-6"><Bar className="h-4 w-2/3" /></Slot></CardSkeleton>
      <CardSkeleton><Slot className="h-6"><Bar className="h-4 w-1/2" /></Slot></CardSkeleton>
    </SkeletonPage>
  );
}
