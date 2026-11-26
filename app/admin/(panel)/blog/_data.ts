import { createClient } from '@/app/lib/supabase/server';

export const POST_COLS = 'slug, title, seo_title, description, date, author, category, cover_image, cover_alt, content, status';

/** Every post's slug, so the editor preview can link between posts. */
export async function allSlugs(): Promise<string[]> {
  const supabase = await createClient();
  const { data } = await supabase.from('posts').select('slug');
  return (data ?? []).map((p) => p.slug);
}
