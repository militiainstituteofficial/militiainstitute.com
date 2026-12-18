import { Bar } from '@/app/admin/(panel)/_components/ui/Skeleton';
import { CARD, CARD_HEAD } from '@/app/admin/(panel)/_components/ui/styles';

// Mirrors page.tsx (tab bar) and EventManager (heading card, then one card per event) so nothing shifts when data arrives.
export default function Loading() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading">
      <div className="flex gap-1 border-b border-line">
        {['w-[4.5rem]', 'w-7'].map((w, i) => (
          <div key={i} className="-mb-px flex min-h-11 items-center border-b-2 border-transparent px-4">
            <Bar strong={i === 0} className={`h-4 ${w}`} />
          </div>
        ))}
      </div>
      <div className="space-y-5">
        <div className={CARD_HEAD}>
          <div className="min-w-0 max-w-2xl flex-1 space-y-2">
            <Bar strong className="my-1 h-4 w-40" />
            <Bar className="h-3.5 w-full" />
            <Bar className="h-3.5 w-2/3" />
          </div>
          <Bar className="h-11 w-full rounded-btn sm:w-32" />
        </div>
        <ul className="space-y-4">
          {[0, 1, 2].map((i) => (
            <li key={i} className={`${CARD} flex flex-col gap-4 p-4 sm:p-6 md:flex-row md:items-start`}>
              <div className="min-w-0 flex-1">
                <Bar strong className="my-1 h-4 w-2/3 max-w-72" />
                <Bar className="my-[3px] h-3.5 w-full max-w-md" />
                <div className="mt-3 flex gap-2">
                  {[0, 1, 2].map((j) => <Bar key={j} className="size-16 rounded-btn" />)}
                </div>
              </div>
              <div className="flex gap-2 md:shrink-0 max-sm:[&>*]:flex-1">
                <Bar className="h-11 w-[4.5rem] rounded-btn" />
                <Bar className="h-11 w-[4.5rem] rounded-btn" />
                <Bar className="h-11 w-20 rounded-btn" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
