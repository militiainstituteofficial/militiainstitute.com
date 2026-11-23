import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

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
};

const dir = path.join(process.cwd(), 'content/blog');

// ponytail: read and parsed once per build process; re-read on every request only matters in dev.
let cache: Post[] | undefined;

function load(): Post[] {
  const posts = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f): Post => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, f), 'utf8'));
      const words = content.split(/\s+/).filter(Boolean).length;
      return {
        slug: data.slug,
        title: data.title,
        seoTitle: data.seoTitle,
        description: data.description,
        date: data.date,
        updated: data.updated,
        author: data.author,
        category: data.category,
        coverImage: data.coverImage,
        coverAlt: data.coverAlt,
        canonical: data.canonical,
        needsRewrite: data.needsRewrite,
        content,
        words,
        readingMinutes: Math.max(1, Math.ceil(words / 200)),
      };
    });
  return posts.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

export function getAllPosts(): Post[] {
  return (cache ??= load());
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

/** Same category first, then most recent. */
export function getRelated(slug: string, n = 3): Post[] {
  const me = getPost(slug);
  return getAllPosts()
    .filter((p) => p.slug !== slug)
    .sort((a, b) => Number(b.category === me?.category) - Number(a.category === me?.category))
    .slice(0, n);
}

export const postPath = (p: Post) => p.canonical ?? `/blog/${p.slug}`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
