import type { Metadata } from 'next';
import { requireSection } from '@/app/admin/(panel)/_data/auth';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import PostEditor from '@/app/admin/(panel)/blog/_components/PostEditor';

export const metadata: Metadata = { title: 'New post' };

export default async function Page() {
  const me = await requireSection('blog');
  if (!me) return <EmptyState art="lock" title="You can't write posts" hint="Ask an admin to change your access." />;
  return <PostEditor />;
}
