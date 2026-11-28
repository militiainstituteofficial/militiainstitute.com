import fs from 'node:fs';
import path from 'node:path';
import type { NextConfig } from 'next';

// The live site served posts at /<slug>; they now live under /blog. One explicit rule per post,
// so nothing can shadow /events, /blog or the home page.
const slugs = fs.readdirSync(path.join(process.cwd(), 'content/blog')).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''));

const config: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'www.militiainstitute.com', pathname: '/images/**' },
      // Banner photos uploaded from the admin (public Supabase Storage bucket).
      ...(process.env.NEXT_PUBLIC_SUPABASE_URL ? [{ protocol: 'https' as const, hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname, pathname: '/storage/v1/object/public/banner-images/**' }, { protocol: 'https' as const, hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname, pathname: '/storage/v1/object/public/testimonial-photos/**' }, { protocol: 'https' as const, hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname, pathname: '/storage/v1/object/public/event-photos/**' }] : []),
    ],
  },
  // Banner photo uploads go through a server action; the browser shrinks them to WebP first (2 MB cap in storage); a past event sends up to 4.
  experimental: { serverActions: { bodySizeLimit: '9mb' } },
  // 'use cache' + cacheTag/cacheLife for cached reads (app/lib/banners, posts, testimonials, home page).
  cacheComponents: true,
  partialPrefetching: true,
  // The old course landing page had no per-course pages; it now maps to the courses index.
  redirects: async () => [{ source: '/mobile-phone-technician-course-in-alappuzha-kerala', destination: '/courses', permanent: true }, ...slugs.map((slug) => ({ source: `/${slug}`, destination: `/blog/${slug}`, permanent: true }))],
};

export default config;
