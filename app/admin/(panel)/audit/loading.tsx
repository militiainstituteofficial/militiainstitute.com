import { Bar, SkeletonPage } from '@/app/admin/(panel)/_components/ui/Skeleton';
import { CARD } from '@/app/admin/(panel)/_components/ui/styles';

// Mirrors page.tsx: filter card (Action, Who, button) and the audit table card (When | Who | Action).
function Field({ className }: { className: string }) {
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
      <div className={`${CARD} flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-end`}>
        <Field className="sm:w-44" />
        <Field className="sm:w-72" />
        <Bar className="h-11 w-full rounded-btn sm:w-32" />
      </div>

      <div className={`${CARD} p-5 sm:p-6`}>
        <div className="mb-5">
          <div className="flex h-6 items-center"><Bar strong className="h-4 w-24" /></div>
          <div className="mt-1 flex h-5 items-center"><Bar className="h-3.5 w-80 max-w-full" /></div>
        </div>
        <div className="hidden sm:block">
          <div className="flex items-center gap-6 border-b border-line pb-3">
            <div className="w-24 flex-none"><Bar className="h-3 w-12" /></div>
            <div className="w-56 flex-none"><Bar className="h-3 w-10" /></div>
            <Bar className="h-3 w-16" />
          </div>
          <div className="divide-y divide-line">
            {Array.from({ length: 10 }).map((_, r) => (
              <div key={r} className="flex h-[49px] items-center gap-6">
                <Bar strong className="h-4 w-24 flex-none" />
                <Bar className="h-4 w-56 flex-none" />
                <Bar className="h-4 w-full max-w-md" />
              </div>
            ))}
          </div>
        </div>
        <div className="divide-y divide-line sm:hidden">
          {Array.from({ length: 6 }).map((_, r) => (
            <div key={r} className="py-3.5">
              <div className="flex h-5 items-center"><Bar strong className="h-4 w-4/5" /></div>
              <div className="mt-2 grid grid-cols-2 gap-x-4">
                {[0, 1].map((i) => (
                  <div key={i}>
                    <div className="flex h-4 items-center"><Bar className="h-3 w-10" /></div>
                    <div className="mt-0.5 flex h-5 items-center"><Bar className={`h-4 ${i ? 'w-full' : 'w-24'}`} /></div>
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
