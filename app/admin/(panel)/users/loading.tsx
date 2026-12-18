import { Bar, SkeletonPage } from '@/app/admin/(panel)/_components/ui/Skeleton';
import { CARD } from '@/app/admin/(panel)/_components/ui/styles';

// Mirrors page.tsx: "Add a user" card (email, access, password row, button) and the users table card.
// Inputs are 46px (INPUT), buttons 44px; desktop rows are 72px (the access select is 44px).
function Field({ className = '' }: { className?: string }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <div className="mb-1.5 flex h-5 items-center"><Bar className="h-3.5 w-24" /></div>
      <Bar className="h-[46px] w-full rounded-btn" />
    </div>
  );
}

export default function Loading() {
  return (
    <SkeletonPage>
      <div className={`${CARD} p-5 sm:p-6`}>
        <div className="mb-5">
          <div className="flex h-6 items-center"><Bar strong className="h-4 w-28" /></div>
          <div className="mt-1 flex h-5 items-center"><Bar className="h-3.5 w-72 max-w-full" /></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field />
          <Field />
          <div className="sm:col-span-2">
            <div className="mb-1.5 flex h-5 items-center"><Bar className="h-3.5 w-36" /></div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Bar className="h-[46px] w-full rounded-btn sm:flex-1" />
              <div className="flex gap-2">
                <Bar className="h-11 flex-1 rounded-btn sm:w-20 sm:flex-none" />
                <Bar className="h-11 flex-1 rounded-btn sm:w-28 sm:flex-none" />
              </div>
            </div>
            <div className="mt-1.5 flex h-5 items-center"><Bar className="h-3.5 w-4/5 max-w-md" /></div>
          </div>
          <div className="sm:col-span-2">
            <Bar className="h-11 w-full rounded-btn sm:w-28" />
          </div>
        </div>
      </div>

      <div className={`${CARD} p-5 sm:p-6`}>
        <div className="mb-5 flex h-6 items-center"><Bar strong className="h-4 w-16" /></div>
        <div className="hidden sm:block">
          <div className="flex items-center gap-6 border-b border-line pb-3">
            <div className="min-w-48 flex-1"><Bar className="h-3 w-12" /></div>
            <div className="w-20 flex-none"><Bar className="h-3 w-14" /></div>
            <div className="w-32 flex-none"><Bar className="h-3 w-28" /></div>
            <div className="w-28 flex-none"><Bar className="h-3 w-14" /></div>
            <Bar className="h-3 w-16 flex-none" />
          </div>
          <div className="divide-y divide-line">
            {Array.from({ length: 6 }).map((_, r) => (
              <div key={r} className="flex h-[72px] items-center gap-6">
                <div className="min-w-48 flex-1"><Bar strong className="h-4 w-56 max-w-full" /></div>
                <Bar className="h-[22px] w-20 flex-none" />
                <Bar className="h-4 w-32 flex-none" />
                <Bar className="h-4 w-28 flex-none" />
                <Bar className="h-11 w-40 flex-none rounded-btn" />
              </div>
            ))}
          </div>
        </div>
        <div className="divide-y divide-line sm:hidden">
          {Array.from({ length: 4 }).map((_, r) => (
            <div key={r} className="py-3.5">
              <div className="flex h-5 items-center"><Bar strong className="h-4 w-4/5" /></div>
              <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
                {[['w-14', 'h-5'], ['w-24', 'h-5'], ['w-24', 'h-5'], ['w-24', 'h-[96px]']].map(([w, h], i) => (
                  <div key={i}>
                    <div className="flex h-4 items-center"><Bar className="h-3 w-14" /></div>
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
