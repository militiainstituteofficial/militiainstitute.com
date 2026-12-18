import { Bar, SkeletonPage } from '@/app/admin/(panel)/_components/ui/Skeleton';
import { CARD } from '@/app/admin/(panel)/_components/ui/styles';

// Mirrors PostsList: filter card (search, status, category, New post) and the posts table card.
// Controls are 46px (INPUT); desktop rows are 72px (the 44px action links set the height).
export default function Loading() {
  return (
    <SkeletonPage>
      <div className={`${CARD} grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_11rem_11rem_auto]`}>
        <Bar className="h-[46px] w-full rounded-btn sm:col-span-2 lg:col-span-1" />
        <Bar className="h-[46px] w-full rounded-btn" />
        <Bar className="h-[46px] w-full rounded-btn" />
        <Bar className="h-11 w-full rounded-btn sm:col-span-2 lg:col-span-1 lg:w-28" />
      </div>

      <div className={`${CARD} p-5 sm:p-6`}>
        <div className="hidden sm:block">
          <div className="flex items-center gap-6 border-b border-line pb-3">
            <div className="min-w-56 flex-1"><Bar className="h-3 w-10" /></div>
            <div className="w-24 flex-none"><Bar className="h-3 w-12" /></div>
            <div className="w-28 flex-none"><Bar className="h-3 w-16" /></div>
            <div className="w-28 flex-none"><Bar className="h-3 w-10" /></div>
            <Bar className="h-3 w-14 flex-none" />
          </div>
          <div className="divide-y divide-line">
            {Array.from({ length: 6 }).map((_, r) => (
              <div key={r} className="flex h-[72px] items-center gap-6">
                <div className="min-w-56 flex-1 space-y-1">
                  <Bar strong className="h-4 w-3/4" />
                  <Bar className="h-3 w-16" />
                </div>
                <Bar className="h-[22px] w-24 flex-none" />
                <Bar className="h-4 w-28 flex-none" />
                <Bar className="h-4 w-28 flex-none" />
                <Bar className="h-11 w-48 flex-none rounded-btn" />
              </div>
            ))}
          </div>
        </div>
        <div className="divide-y divide-line sm:hidden">
          {Array.from({ length: 4 }).map((_, r) => (
            <div key={r} className="py-3.5">
              <div className="flex h-5 items-center"><Bar strong className="h-4 w-4/5" /></div>
              <div className="mt-0.5 flex h-4 items-center"><Bar className="h-3 w-16" /></div>
              <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
                {[['w-20', 'h-5'], ['w-20', 'h-5'], ['w-24', 'h-5'], ['w-full', 'h-[96px]']].map(([w, h], i) => (
                  <div key={i}>
                    <div className="flex h-4 items-center"><Bar className="h-3 w-12" /></div>
                    <div className={`mt-0.5 flex items-center ${h}`}><Bar className={`h-4 ${w}`} /></div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </SkeletonPage>
  );
}
