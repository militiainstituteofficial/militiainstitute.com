import type { Metadata } from 'next';
import { org } from '@/app/data';

// Default social card (1200x630 crop of the institution photo).
const ogDefault = { url: '/assets/og.jpg', width: 1200, height: 630, alt: 'Militia institute reception with the illuminated Militia logo' };

// Title, description, canonical, OpenGraph and Twitter tags for a page. `title` is the bare title (the
// layout template appends " | Militia"); the social title carries the same suffix. `absolute` skips the suffix
// for titles that already name the brand. `path` is also the og:url.
export function pageMeta({ title, description, path, image, absolute }: { title: string; description: string; path: string; image?: string; absolute?: boolean }): Metadata {
  const social = absolute ? title : `${title} | Militia`;
  const og = image ? { url: image } : ogDefault;
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: org.name, locale: 'en_IN', title: social, description, url: path, images: [og] },
    twitter: { card: 'summary_large_image', title: social, description, images: [og.url] },
  };
}
