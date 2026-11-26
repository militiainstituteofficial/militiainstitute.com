import { SkeletonPage, CardSkeleton } from '@/app/admin/(panel)/_components/ui/Skeleton';

export default function Loading() {
  return (
    <SkeletonPage>
      <CardSkeleton bodyClassName="h-20" />
      <CardSkeleton bodyClassName="h-10" />
      <CardSkeleton bodyClassName="h-10" />
    </SkeletonPage>
  );
}
