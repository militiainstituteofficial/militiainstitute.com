import { SkeletonPage, TableSkeleton, Bar } from '@/app/admin/(panel)/_components/ui/Skeleton';
import { CARD } from '@/app/admin/(panel)/_components/ui/styles';

export default function Loading() {
  return (
    <SkeletonPage>
      <div className={`${CARD} space-y-4 p-5 sm:p-6`}>
        <Bar strong className="h-5 w-40" />
        <Bar className="h-11 w-full rounded-btn" />
      </div>
      <div className={`${CARD} space-y-5 p-5 sm:p-6`}>
        <Bar strong className="h-5 w-24" />
        <TableSkeleton rows={5} />
      </div>
    </SkeletonPage>
  );
}
