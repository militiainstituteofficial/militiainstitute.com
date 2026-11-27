import { ListSkeleton } from '@/app/admin/(panel)/_components/ui/Skeleton';

// Own boundary so moving between panel pages shows a skeleton at once instead of waiting on the data.
export default function Loading() {
  return <ListSkeleton filters={0} rows={3} />;
}
