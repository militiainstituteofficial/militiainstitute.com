// node --env-file=.env.local scripts/seed-posts.mjs
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error('NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY must be set.');
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const dir = path.join(process.cwd(), 'content/blog');
const rows = fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => {
  const { data: d, content } = matter(fs.readFileSync(path.join(dir, f), 'utf8'));
  return {
    slug: d.slug ?? f.replace(/\.md$/, ''),
    title: d.title,
    seo_title: d.seoTitle,
    description: d.description,
    date: d.date,
    updated: d.updated ?? null,
    author: d.author,
    category: d.category,
    cover_image: d.coverImage,
    cover_alt: d.coverAlt,
    canonical: d.canonical ?? null,
    needs_rewrite: d.needsRewrite ?? false,
    content,
    status: 'published',
  };
});

const { error } = await db.from('posts').upsert(rows, { onConflict: 'slug' });
if (error) throw new Error(`Upsert failed: ${error.message}`);
console.log(`Upserted ${rows.length} posts.`);
