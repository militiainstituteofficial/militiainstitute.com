import { Bar, Slot } from '@/app/admin/(panel)/_components/ui/Skeleton';
import { CARD, CARD_HEAD } from '@/app/admin/(panel)/_components/ui/styles';

// Own boundary so moving between panel pages shows a skeleton at once instead of waiting on the data.
// Mirrors GalleryManager: heading card with the add button, then a grid of photo cards (image, text, tags, actions).
export default function Loading() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading">
      <div className={CARD_HEAD}>
        <div className="min-w-0 max-w-2xl flex-1 space-y-2">
          <Bar strong className="my-1 h-4 w-32" />
          <Bar className="h-3.5 w-full" />
          <Bar className="h-3.5 w-2/3" />
        </div>
        <Bar className="h-11 w-full rounded-btn sm:w-36" />
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <li key={i} className={`${CARD} flex flex-col overflow-hidden`}>
            <Bar className="aspect-[4/3] w-full rounded-none" />
            <div className="flex flex-1 flex-col gap-3 p-4">
              <div>
                <Slot className="h-6"><Bar strong className="h-4 w-3/4" /></Slot>
                <Slot className="h-5"><Bar className="h-3.5 w-1/2" /></Slot>
              </div>
              <div className="flex gap-2">
                <Bar className="h-5 w-16 rounded-chip" />
                <Bar className="h-5 w-14 rounded-chip" />
              </div>
              <div className="mt-auto flex gap-2">
                <Bar className="h-11 w-11 rounded-btn" />
                <Bar className="h-11 w-11 rounded-btn" />
                <Bar className="h-11 flex-1 rounded-btn" />
                <Bar className="h-11 w-20 rounded-btn" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
