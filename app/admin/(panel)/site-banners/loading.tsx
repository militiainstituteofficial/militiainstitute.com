import { Bar } from '@/app/admin/(panel)/_components/ui/Skeleton';
import { CARD, CARD_HEAD } from '@/app/admin/(panel)/_components/ui/styles';

// Own boundary so moving between panel pages shows a skeleton at once instead of waiting on the data.
// Mirrors BannerControls: heading card, then one card per banner with its detail rows (icon / photo / headline / text / dates).
const BANNERS = [
  { rows: ['icon', 'text', 'text', 'text'] }, // announcement bar
  { rows: ['photo', 'text', 'text', 'text'] }, // welcome popup
  { rows: ['icon', 'photo', 'text', 'text', 'text'] }, // corner popup
];

export default function Loading() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading">
      <div className={CARD_HEAD}>
        <div className="min-w-0 max-w-2xl flex-1 space-y-2">
          <Bar strong className="my-1 h-4 w-52" />
          <Bar className="h-3.5 w-full" />
          <Bar className="h-3.5 w-full" />
          <Bar className="h-3.5 w-2/3" />
        </div>
      </div>
      <ul className="space-y-4">
        {BANNERS.map((b, i) => (
          <li key={i} className={`${CARD} p-4 sm:p-6`}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Bar strong className="my-1 h-4 w-36" />
                  <Bar className="h-5 w-12" />
                </div>
                <Bar className="mb-[3px] mt-2 h-3.5 w-64 max-w-full" />
              </div>
              <div className="flex items-center justify-between gap-3 sm:shrink-0 sm:justify-end">
                <div className="flex min-h-11 items-center gap-3">
                  <Bar className="h-6 w-11 rounded-full" />
                  <Bar className="h-4 w-24" />
                </div>
                <Bar className="h-11 w-16 rounded-btn" />
              </div>
            </div>
            <div className="mt-4 grid gap-x-6 gap-y-1 border-t border-line pt-4 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-y-3">
              {b.rows.map((kind, j) => (
                <div key={j} className="contents">
                  <div className="flex min-h-5 items-center"><Bar className="h-3.5 w-16" /></div>
                  <div className="flex min-h-5 items-center max-sm:mb-2">
                    {kind === 'icon' && <Bar className="size-8 rounded-btn" />}
                    {kind === 'photo' && <Bar className="h-16 w-28 rounded-btn" />}
                    {kind === 'text' && <Bar className={`h-4 ${j === 1 ? 'w-3/4' : j === 2 ? 'w-full' : 'w-40'}`} />}
                  </div>
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
