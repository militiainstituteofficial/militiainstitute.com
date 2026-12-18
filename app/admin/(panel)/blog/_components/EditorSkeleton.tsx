import { Bar, SkeletonPage } from '@/app/admin/(panel)/_components/ui/Skeleton';
import { CARD } from '@/app/admin/(panel)/_components/ui/styles';

// Mirrors PostEditor: heading row, main card (title, slug line, body editor), three sidebar cards, sticky action bar.
const BOX = `${CARD} space-y-4 p-4 sm:p-5`;
const PULSE = 'motion-safe:animate-pulse';

function Field({ control = 'h-[46px]', hint = false }: { control?: string; hint?: boolean }) {
  return (
    <div>
      <div className="mb-1.5 flex h-5 items-center"><Bar className="h-3.5 w-20" /></div>
      <Bar className={`w-full rounded-btn ${control}`} />
      {hint && <div className="mt-1.5 flex h-5 items-center"><Bar className="h-3.5 w-32" /></div>}
    </div>
  );
}

const Heading = ({ w }: { w: string }) => <div className="flex h-5 items-center"><Bar strong className={`h-4 ${w}`} /></div>;

export default function EditorSkeleton() {
  return (
    <SkeletonPage>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex h-11 items-center px-2"><Bar className="h-4 w-24" /></div>
            <div className="flex h-7 items-center"><Bar strong className="h-5 w-28" /></div>
          </div>
        </div>

        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className={`${BOX} space-y-5`}>
            <div>
              <div className="flex h-11 items-center"><Bar strong className="h-8 w-2/3" /></div>
              <div className="mt-1 flex h-11 items-center gap-2"><Bar className="h-4 w-48" /><Bar className="h-4 w-8" /></div>
            </div>
            <div>
              <div className="mb-2 flex h-11 items-center justify-between gap-2">
                <Bar className="h-4 w-10" />
                <Bar className="h-4 w-36" />
              </div>
              <div className={`h-[28rem] rounded-btn border border-line bg-lab ${PULSE}`} />
            </div>
          </div>

          <div className="space-y-4">
            <div className={BOX}>
              <Heading w="w-20" />
              <Field />
              <Field />
              <Field />
              <Field />
            </div>
            <div className={BOX}>
              <Heading w="w-24" />
              <Field />
              <Field />
            </div>
            <div className={BOX}>
              <Heading w="w-36" />
              <Field control="h-[94px]" hint />
              <Field hint />
              <div>
                <div className="mb-1.5 flex h-5 items-center"><Bar className="h-3.5 w-40" /></div>
                <Bar className="h-[108px] w-full rounded-btn" />
              </div>
              <div>
                <div className="mb-1.5 flex h-5 items-center"><Bar className="h-3.5 w-44" /></div>
                <Bar className="h-60 w-full rounded-btn" />
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 z-20 -mx-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 border-t border-line bg-white/95 px-4 py-2.5 sm:-mx-6 sm:justify-end sm:px-6 sm:py-3 lg:-mx-8 lg:px-8">
          <div className="flex h-4 basis-full items-center sm:mr-auto sm:h-5 sm:basis-auto"><Bar className="h-3.5 w-40" /></div>
          <Bar className="h-11 flex-1 rounded-btn sm:w-24 sm:flex-none" />
          <Bar className="h-11 flex-1 rounded-btn sm:w-32 sm:flex-none" />
        </div>
      </div>
    </SkeletonPage>
  );
}
