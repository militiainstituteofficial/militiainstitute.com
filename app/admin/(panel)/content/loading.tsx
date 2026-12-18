import { ContentSkeleton } from '@/app/admin/(panel)/_components/PageSkeletons';

// Own boundary so moving between panel pages shows a skeleton at once instead of waiting on the data.
export default function Loading() {
  return <ContentSkeleton />;
}
