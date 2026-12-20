import { Bar, SkeletonPage, Slot } from '@/app/admin/(panel)/_components/ui/Skeleton';
import { CARD, CARD_HEAD } from '@/app/admin/(panel)/_components/ui/styles';

// Mirrors page.tsx: header card, status strip, type control, table card.
// Desktop rows are 72px (the status select and Manage buttons are 44px tall); widths follow LeadsTable.
const COLS = ['w-32', 'w-36', 'w-24', 'w-28', 'w-28'];
// Value box heights follow the real cells: course + place, tag + channel, 44px select, notes, 44px Manage buttons.
const MOBILE_FIELDS = [['w-28', 'h-10'], ['w-20', 'h-10'], ['w-24', 'h-11'], ['w-24', 'h-5'], ['w-24', 'h-11']];

export default function Loading() {
  return (
    <SkeletonPage>
      <div className={`${CARD_HEAD} items-center`}>
        <div className="min-w-0">
          <Slot className="h-6"><Bar strong className="h-4 w-52" /></Slot>
          <Slot className="mt-1 h-5"><Bar className="h-3.5 w-64 max-w-full" /></Slot>
        </div>
        <div className="flex items-center gap-3">
          <Bar className="h-4 w-36" />
          <Bar className="h-11 w-16 rounded-btn" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['w-20', 'w-24', 'w-32', 'w-28', 'w-24', 'w-36'].map((w, i) => <Bar key={i} className={`h-11 rounded-btn ${w}`} />)}
      </div>

      <Bar className="h-11 w-full rounded-btn sm:w-80" />

      <div className={`${CARD} p-5 sm:p-6`}>
        <div className="hidden overflow-hidden lg:block">
          <div className="flex items-center gap-6 border-b border-line pb-3">
            {COLS.map((w, i) => <Bar key={i} className={`h-3 flex-none ${w}`} />)}
            <Bar className="ml-auto h-3 w-16 flex-none" />
          </div>
          <div className="divide-y divide-line">
            {Array.from({ length: 8 }).map((_, r) => (
              <div key={r} className="flex h-[72px] items-center gap-6">
                {COLS.map((w, i) => <Bar key={i} strong={i === 0} className={`h-4 flex-none ${w}`} />)}
                <Bar className="ml-auto h-11 w-36 flex-none rounded-btn" />
              </div>
            ))}
          </div>
        </div>
        <div className="divide-y divide-line lg:hidden">
          {Array.from({ length: 4 }).map((_, r) => (
            <div key={r} className="py-3.5">
              <div className="flex h-5 items-center"><Bar strong className="h-4 w-40" /></div>
              <div className="flex h-11 items-center"><Bar className="h-4 w-28" /></div>
              <div className="flex h-4 items-center"><Bar className="h-3 w-20" /></div>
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
