'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { POSTS_TAG } from '@/app/lib/posts';
import { adminClient } from '@/app/lib/supabase/admin';
import { requireAdmin } from '@/app/admin/(panel)/_data/auth';
import { logAudit } from '@/app/admin/(panel)/_data/audit';
import { istDate } from '@/app/admin/(panel)/_data/range';
import { slugify } from '@/app/admin/(panel)/blog/slug';

const DENIED = "You don't have permission.";
const CATEGORIES = ['Careers', 'Courses', 'Repair guides'];
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export type PostResult = { ok: true; slug: string } | { error: string; fieldErrors?: Record<string, string> };
export type DeleteResult = { ok: true } | { error: string };

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

function validate(input: Record<string, unknown>, keepDate?: string) {
  const errors: Record<string, string> = {};
  const title = str(input.title);
  if (!title) errors.title = 'Enter a title.';
  else if (title.length > 200) errors.title = 'Use 200 characters or fewer.';

  const slug = str(input.slug) || slugify(title);
  if (!slug) errors.slug = 'Enter a slug.';
  else if (slug.length > 120 || !SLUG.test(slug)) errors.slug = 'Use lowercase letters, numbers and single hyphens, up to 120 characters.';

  const category = str(input.category);
  if (!CATEGORIES.includes(category)) errors.category = 'Choose a category.';

  const author = str(input.author);
  if (author.length > 80) errors.author = 'Use 80 characters or fewer.';

  const status = str(input.status);
  if (status !== 'draft' && status !== 'published') errors.status = 'Choose a status.';

  const seo_title = str(input.seo_title);
  if (seo_title.length > 120) errors.seo_title = 'Use 120 characters or fewer.';
  const description = str(input.description);
  if (description.length > 320) errors.description = 'Use 320 characters or fewer.';

  const cover_image = str(input.cover_image);
  const cover_alt = str(input.cover_alt);
  if (cover_image) {
    if (cover_image.length > 1000) errors.cover_image = 'Use 1000 characters or fewer.';
    else if (/\s/.test(cover_image) || !(/^https:\/\/[^/]+/i.test(cover_image) || /^\/(?!\/)/.test(cover_image))) {
      errors.cover_image = 'Enter an image address starting with https://.';
    }
    if (!cover_alt) errors.cover_alt = 'Describe the cover image.';
  }
  if (cover_alt.length > 300) errors.cover_alt = 'Use 300 characters or fewer.';

  const day = str(input.date);
  let date = '';
  if (!DAY.test(day) || Number.isNaN(Date.parse(`${day}T00:00:00Z`)) || new Date(`${day}T00:00:00Z`).toISOString().slice(0, 10) !== day) {
    errors.date = 'Enter a valid date.';
  } else {
    date = keepDate && istDate(keepDate) === day ? keepDate : `${day}T00:00:00+05:30`;
  }

  const content = typeof input.content === 'string' ? input.content : '';
  if (content.length > 200000) errors.content = 'The body is too long.';

  return {
    errors,
    values: {
      slug, title, seo_title: seo_title || null, description: description || null, date, author: author || null, category, status,
      cover_image: cover_image || null, cover_alt: cover_alt || null, content,
    },
  };
}

function revalidate(...slugs: string[]) {
  revalidateTag(POSTS_TAG, { expire: 0 });
  revalidatePath('/blog');
  for (const s of new Set(slugs)) revalidatePath(`/blog/${s}`);
  revalidatePath('/sitemap.xml');
  revalidatePath('/courses/[slug]', 'page');
  revalidatePath('/admin/blog');
}

const FAIL = 'Fix the highlighted fields.';

export async function createPost(input: Record<string, unknown>): Promise<PostResult> {
  const me = await requireAdmin();
  if (!me) return { error: DENIED };
  if (!input || typeof input !== 'object') return { error: 'Could not save the post.' };

  const { errors, values } = validate(input);
  if (Object.keys(errors).length) return { error: FAIL, fieldErrors: errors };

  const { error } = await adminClient().from('posts').insert(values);
  if (error) {
    if (error.code === '23505') return { error: FAIL, fieldErrors: { slug: 'Another post already uses this slug.' } };
    return { error: 'Could not save the post.' };
  }
  await logAudit(me, { action: 'post.create', targetType: 'post', targetId: values.slug, targetLabel: values.title, details: { status: values.status } });
  revalidate(values.slug);
  return { ok: true, slug: values.slug };
}

export async function updatePost(originalSlug: string, input: Record<string, unknown>): Promise<PostResult> {
  const me = await requireAdmin();
  if (!me) return { error: DENIED };
  if (typeof originalSlug !== 'string' || !SLUG.test(originalSlug) || !input || typeof input !== 'object') return { error: 'Could not save the post.' };

  const db = adminClient();
  const { data: old } = await db.from('posts').select('*').eq('slug', originalSlug).maybeSingle();
  if (!old) return { error: 'This post no longer exists.' };

  const { errors, values } = validate(input, old.date);
  if (Object.keys(errors).length) return { error: FAIL, fieldErrors: errors };

  const fields = (Object.keys(values) as (keyof typeof values)[]).filter((k) => (old[k] ?? null) !== values[k] && !(k === 'date' && istDate(old.date) === istDate(values.date)));
  const next: Record<string, unknown> = { ...values };
  // Mark the post as updated only when a published post's content changes.
  if (values.status === 'published' && old.status === 'published' && fields.some((k) => k !== 'status')) next.updated = new Date().toISOString();

  const { data, error } = await db.from('posts').update(next).eq('slug', originalSlug).select('slug');
  if (error) {
    if (error.code === '23505') return { error: FAIL, fieldErrors: { slug: 'Another post already uses this slug.' } };
    return { error: 'Could not save the post.' };
  }
  if (!data?.length) return { error: 'Could not save the post.' };

  await logAudit(me, { action: 'post.edit', targetType: 'post', targetId: values.slug, targetLabel: values.title, details: { fields } });
  revalidate(originalSlug, values.slug);
  return { ok: true, slug: values.slug };
}

export async function deletePost(slug: string): Promise<DeleteResult> {
  const me = await requireAdmin();
  if (!me) return { error: DENIED };
  if (typeof slug !== 'string' || !SLUG.test(slug)) return { error: 'Could not delete this.' };

  const db = adminClient();
  const { data: old } = await db.from('posts').select('title, status').eq('slug', slug).maybeSingle();
  const { data, error } = await db.from('posts').delete().eq('slug', slug).select('slug');
  if (error || !data?.length) return { error: 'Could not delete this.' };

  await logAudit(me, { action: 'post.delete', targetType: 'post', targetId: slug, targetLabel: old?.title ?? slug, details: { status: old?.status ?? null } });
  revalidate(slug);
  return { ok: true };
}
