import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@/app/lib/supabase/server';
import { requireAdmin } from '@/app/admin/(panel)/_data/auth';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import PostEditor, { type PostRow } from '@/app/admin/(panel)/blog/_components/PostEditor';
import { POST_COLS, allSlugs } from '@/app/admin/(panel)/blog/_data';

export const metadata: Metadata = { title: 'Edit post' };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const [me, { data }, slugs] = await Promise.all([
    requireAdmin(),
    supabase.from('posts').select(POST_COLS).eq('slug', slug).maybeSingle(),
    allSlugs(),
  ]);
  if (!me) return <EmptyState title="You can't edit posts" hint="Ask an admin to change your access." />;
  if (!data) notFound();
  const post: PostRow = { ...data, status: data.status === 'published' ? 'published' : 'draft' };
  return <PostEditor key={post.slug} post={post} slugs={slugs} />;
}
