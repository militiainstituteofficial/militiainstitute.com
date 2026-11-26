import type { Metadata } from 'next';
import { createClient } from '@/app/lib/supabase/server';
import { istDate } from '@/app/admin/(panel)/_data/range';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import PostsList, { type ListPost } from '@/app/admin/(panel)/blog/_components/PostsList';

export const metadata: Metadata = { title: 'Blog manager' };

export default async function Page() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('posts')
    .select('slug, title, seo_title, description, date, author, category, cover_image, cover_alt, content, status')
    .order('date', { ascending: false });

  if (error) return <EmptyState title="Could not load posts" hint="Reload the page to try again." />;

  const posts: ListPost[] = (data ?? []).map((p) => ({
    ...p,
    status: p.status === 'published' ? 'published' : 'draft',
    day: istDate(p.date),
    words: p.content.trim() ? p.content.trim().split(/\s+/).length : 0,
  }));

  return <PostsList posts={posts} />;
}
