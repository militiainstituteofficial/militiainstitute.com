import type { MetadataRoute } from 'next';
import { SITE } from '@/app/data';
import { courses } from '@/app/courses/data';
import { allEvents } from '@/app/events/data';
import { getAllPosts } from '@/app/lib/posts';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = (await getAllPosts()).filter((p) => !p.canonical);
  return [
    { url: SITE },
    { url: `${SITE}/courses` },
    ...courses.map((c) => ({ url: `${SITE}/courses/${c.slug}` })),
    { url: `${SITE}/placements` },
    { url: `${SITE}/about` },
    { url: `${SITE}/application` },
    { url: `${SITE}/gallery` },
    { url: `${SITE}/repairs` },
    { url: `${SITE}/testimonials` },
    { url: `${SITE}/contact` },
    { url: `${SITE}/events` },
    // No lastModified: an event's start date is not a modification time (and may be in the future).
    ...(await allEvents()).map((e) => ({ url: `${SITE}/events/${e.slug}` })),
    { url: `${SITE}/blog`, lastModified: posts[0]?.updated ?? posts[0]?.date },
    ...posts.map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: p.updated ?? p.date })),
  ];
}
