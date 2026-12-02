import { CardSkeleton, KpiGridSkeleton, SkeletonPage } from '@/app/admin/(panel)/_components/ui/Skeleton';

export default function AdminPanelLoading() {
  return (
    <SkeletonPage>
      <KpiGridSkeleton />
      <CardSkeleton bodyClassName="h-56 sm:h-64" />
    </SkeletonPage>
  );
}
