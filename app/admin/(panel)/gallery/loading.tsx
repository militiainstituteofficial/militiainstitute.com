import { ListSkeleton } from '@/app/admin/(panel)/_components/ui/Skeleton';

export default function Loading() {
  return <ListSkeleton filters={3} rows={6} />;
}
