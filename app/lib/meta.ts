import type { Metadata } from 'next';
import { img, org } from '@/app/data';

// Title, description, canonical, OpenGraph and Twitter tags for a page. `title` is the bare title (the
// layout template appends the brand); the social title carries it. `path` is also the og:url.
export function pageMeta({ title, description, path, image = img.institution.src }: { title: string; description: string; path: string; image?: string }): Metadata {
  const social = `${title} | ${org.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: org.name, locale: 'en_IN', title: social, description, url: path, images: [image] },
    twitter: { card: 'summary_large_image', title: social, description, images: [image] },
  };
}
