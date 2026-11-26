import { unstable_cache } from 'next/cache';
import { anon } from '@/app/lib/supabase/anon';

export type Category = 'Careers' | 'Courses' | 'Repair guides';

export type Post = {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  /** ISO 8601 with offset. */
  date: string;
  updated?: string;
  author: string;
  category: Category;
  coverImage: string;
  coverAlt: string;
  /** Path of the post this one duplicates; set means "keep out of the sitemap". */
  canonical?: string;
  needsRewrite?: boolean;
  content: string;
  words: number;
  readingMinutes: number;
  status: 'draft' | 'published';
};

/** Cache tag for every post read; call revalidateTag(POSTS_TAG) (and revalidatePath for /blog, /blog/[slug], /sitemap.xml, /courses/[slug]) after edits. */
export const POSTS_TAG = 'posts';

type Row = {
  slug: string; title: string; seo_title: string; description: string; date: string; updated: string | null;
  author: string; category: Category; cover_image: string; cover_alt: string; canonical: string | null;
  needs_rewrite: boolean; content: string; status: 'draft' | 'published';
};

const toPost = (r: Row): Post => {
  const words = r.content.split(/\s+/).filter(Boolean).length;
  return {
    slug: r.slug,
    title: r.title,
    seoTitle: r.seo_title,
    description: r.description,
    date: r.date,
    updated: r.updated ?? undefined,
    author: r.author,
    category: r.category,
    coverImage: r.cover_image,
    coverAlt: r.cover_alt,
    canonical: r.canonical ?? undefined,
    needsRewrite: r.needs_rewrite,
    content: r.content,
    words,
    readingMinutes: Math.max(1, Math.ceil(words / 200)),
    status: r.status,
  };
};

// ponytail: one cached query for the whole (small) table; getPost/getRelated filter in memory. Split per slug if posts reach hundreds.
export const getAllPosts = unstable_cache(
  async (): Promise<Post[]> => {
    const { data, error } = await anon.from('posts').select('*').eq('status', 'published').order('date', { ascending: false });
    if (error) throw new Error(`posts: ${error.message}`);
    return (data as Row[]).map(toPost);
  },
  ['posts-all-v2'], // bump to drop a cached copy after editing posts outside the admin
  { tags: [POSTS_TAG], revalidate: 3600 }, // hourly, so direct database edits still show up
);

export async function getPost(slug: string): Promise<Post | undefined> {
  return (await getAllPosts()).find((p) => p.slug === slug);
}

/** Same category first, then most recent. */
export async function getRelated(slug: string, n = 3): Promise<Post[]> {
  const all = await getAllPosts();
  const me = all.find((p) => p.slug === slug);
  return all
    .filter((p) => p.slug !== slug)
    .sort((a, b) => Number(b.category === me?.category) - Number(a.category === me?.category))
    .slice(0, n);
}

/** next/image optimizes only local paths and www.militiainstitute.com/images; any other https link must be unoptimized. */
export const isUnoptimized = (src: string) => !(/^\/(?!\/)/.test(src) || src.startsWith('https://www.militiainstitute.com/images/'));

export const postPath = (p: Post) => p.canonical ?? `/blog/${p.slug}`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
