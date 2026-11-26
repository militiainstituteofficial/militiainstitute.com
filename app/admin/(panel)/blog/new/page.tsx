import type { Metadata } from 'next';
import { requireAdmin } from '@/app/admin/(panel)/_data/auth';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import PostEditor from '@/app/admin/(panel)/blog/_components/PostEditor';
import { allSlugs } from '@/app/admin/(panel)/blog/_data';

export const metadata: Metadata = { title: 'New post' };

export default async function Page() {
  const [me, slugs] = await Promise.all([requireAdmin(), allSlugs()]);
  if (!me) return <EmptyState title="You can't write posts" hint="Ask an admin to change your access." />;
  return <PostEditor slugs={slugs} />;
}
