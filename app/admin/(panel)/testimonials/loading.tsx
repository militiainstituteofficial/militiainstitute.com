import { Bar } from '@/app/admin/(panel)/_components/ui/Skeleton';
import { CARD, CARD_HEAD } from '@/app/admin/(panel)/_components/ui/styles';

// Own boundary so moving between panel pages shows a skeleton at once instead of waiting on the data.
// Mirrors page.tsx (tab bar with counts) and TestimonialManager (heading card, then one card per testimonial).
export default function Loading() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading">
      <div className="flex gap-1 border-b border-line">
        {['w-[5.25rem]', 'w-[4.75rem]'].map((w, i) => (
          <div key={i} className="-mb-px flex min-h-11 items-center border-b-2 border-transparent px-4">
            <Bar strong={i === 0} className={`h-4 ${w}`} />
          </div>
        ))}
      </div>
      <div className="space-y-5">
        <div className={CARD_HEAD}>
          <div className="min-w-0 max-w-2xl flex-1 space-y-2">
            <Bar strong className="my-1 h-4 w-48" />
            <Bar className="h-3.5 w-full" />
            <Bar className="h-3.5 w-3/4" />
          </div>
          <Bar className="h-11 w-full rounded-btn sm:w-40" />
        </div>
        <ol className="space-y-4">
          {[0, 1, 2].map((i) => (
            <li key={i} className={`${CARD} flex flex-col gap-4 p-4 sm:p-6 md:flex-row md:items-start`}>
              <div className="flex min-w-0 flex-1 items-start gap-4">
                <Bar strong className="size-11 shrink-0 rounded-[10px]" />
                <div className="min-w-0 flex-1">
                  <Bar strong className="my-1 h-4 w-40" />
                  <Bar className="my-[3px] h-3.5 w-56 max-w-full" />
                  <Bar className="mt-3 h-4 w-20" />
                  <div className="mt-2 space-y-2 py-1">
                    <Bar className="h-4 w-full max-w-[65ch]" />
                    <Bar className="h-4 w-4/5 max-w-[52ch]" />
                  </div>
                </div>
              </div>
              <div className="flex gap-2 md:shrink-0 max-sm:[&>*]:flex-1">
                <Bar className="h-11 w-11 rounded-btn" />
                <Bar className="h-11 w-11 rounded-btn" />
                <Bar className="h-11 w-[4.5rem] rounded-btn" />
                <Bar className="h-11 w-20 rounded-btn" />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
