import { Bar, SkeletonPage } from '@/app/admin/(panel)/_components/ui/Skeleton';
import { CARD } from '@/app/admin/(panel)/_components/ui/styles';

// Mirrors page.tsx: academic-year card, filter card (2 selects + button), table card.
// Desktop rows are 72px (the status select and Manage buttons are 44px tall); widths follow LeadsTable.
const COLS = ['w-24', 'w-32', 'w-24', 'w-32', 'w-28', 'w-28', 'w-36'];
// Value box heights follow the real cells: tag + channel, 44px select, 44px Manage buttons.
const MOBILE_FIELDS = [['w-20', 'h-5'], ['w-16', 'h-[42px]'], ['w-24', 'h-5'], ['w-20', 'h-5'], ['w-24', 'h-11'], ['w-16', 'h-5'], ['w-24', 'h-11']];

function Field({ className = 'sm:w-44' }: { className?: string }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <div className="mb-1.5 flex h-5 items-center"><Bar className="h-3.5 w-12" /></div>
      <Bar className="h-11 w-full rounded-btn" />
    </div>
  );
}

export default function Loading() {
  return (
    <SkeletonPage>
      <div className={`${CARD} p-5 sm:p-6`}>
        <div className="mb-5">
          <div className="flex h-6 items-center"><Bar strong className="h-4 w-44" /></div>
          <div className="mt-1 flex h-5 items-center"><Bar className="h-3.5 w-64 max-w-full" /></div>
        </div>
        <div className="flex items-center gap-3">
          <Bar strong className="h-6 w-24" />
          <Bar className="h-11 w-16 rounded-btn" />
        </div>
      </div>

      <div className={`${CARD} flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-end`}>
        <Field />
        <Field />
        <Bar className="h-11 w-full rounded-btn sm:w-32" />
      </div>

      <div className={`${CARD} p-5 sm:p-6`}>
        <div className="mb-5 flex h-6 items-center"><Bar strong className="h-4 w-56" /></div>
        <div className="hidden overflow-hidden sm:block">
          <div className="flex items-center gap-6 border-b border-line pb-3">
            {COLS.map((w, i) => <Bar key={i} className={`h-3 flex-none ${w}`} />)}
            <Bar className="ml-auto h-3 w-16 flex-none" />
          </div>
          <div className="divide-y divide-line">
            {Array.from({ length: 8 }).map((_, r) => (
              <div key={r} className="flex h-[72px] items-center gap-6">
                {COLS.map((w, i) => <Bar key={i} strong={i === 1} className={`h-4 flex-none ${w}`} />)}
                <Bar className="ml-auto h-11 w-36 flex-none rounded-btn" />
              </div>
            ))}
          </div>
        </div>
        <div className="divide-y divide-line sm:hidden">
          {Array.from({ length: 4 }).map((_, r) => (
            <div key={r} className="py-3.5">
              <div className="flex h-5 items-center"><Bar strong className="h-4 w-40" /></div>
              <div className="flex h-11 items-center"><Bar className="h-4 w-28" /></div>
              <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
                {MOBILE_FIELDS.map(([w, h], i) => (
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
