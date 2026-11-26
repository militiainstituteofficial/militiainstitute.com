import { CARD } from '@/app/admin/(panel)/_components/ui/styles';

const PULSE = 'motion-safe:animate-pulse';

export default function AdminPanelLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Loading">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={`${CARD} space-y-3 p-5`}>
            <div className={`h-3.5 w-24 rounded-chip bg-lab ${PULSE}`} />
            <div className={`h-9 w-28 rounded-chip bg-line ${PULSE}`} />
            <div className={`h-3 w-32 rounded-chip bg-lab ${PULSE}`} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className={`${CARD} space-y-3 p-4`}>
            <div className={`h-3.5 w-20 rounded-chip bg-lab ${PULSE}`} />
            <div className={`h-7 w-20 rounded-chip bg-line ${PULSE}`} />
          </div>
        ))}
        <div className={`${CARD} col-span-2 hidden space-y-3 p-5 lg:block`}>
          <div className={`h-4 w-36 rounded-chip bg-line ${PULSE}`} />
          <div className={`h-3 w-3/4 rounded-chip bg-lab ${PULSE}`} />
        </div>
      </div>

      <div className={`${CARD} space-y-4 p-5 sm:p-6`}>
        <div className={`h-5 w-48 rounded-chip bg-line ${PULSE}`} />
        <div className={`h-56 w-full rounded-btn bg-lab sm:h-64 ${PULSE}`} />
      </div>
    </div>
  );
}
