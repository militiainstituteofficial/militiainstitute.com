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
      ...(process.env.NEXT_PUBLIC_SUPABASE_URL ? [{ protocol: 'https' as const, hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname, pathname: '/storage/v1/object/public/banner-images/**' }, { protocol: 'https' as const, hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname, pathname: '/storage/v1/object/public/testimonial-photos/**' }, { protocol: 'https' as const, hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname, pathname: '/storage/v1/object/public/event-photos/**' }, { protocol: 'https' as const, hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname, pathname: '/storage/v1/object/public/gallery-photos/**' }] : []),
    ],
  },
  // shortcut: this limit also applies to the public submitLead action, so anyone can post up to 9 MB there; add a per-action cap if abused.
  // Banner photo uploads go through a server action; the browser shrinks them to WebP first (2 MB cap in storage); a past event sends up to 4.
  // staleTimes.dynamic: the browser reuses a visited dynamic page (the admin panel) for 60s instead of refetching it
  // behind the skeleton. Any server action that calls revalidatePath/updateTag, and router.refresh() (sign in/out), clears it.
  experimental: { serverActions: { bodySizeLimit: '9mb' }, staleTimes: { dynamic: 60 } },
  // 'use cache' + cacheTag/cacheLife for cached reads (app/lib/banners, posts, testimonials, home page).
  cacheComponents: true,
  partialPrefetching: true,
  headers: async () => [{
    source: '/:path*',
    headers: [
      // SAMEORIGIN, not DENY: the splash embeds /assets/loader.svg in an <object>, which counts as a frame.
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" }, // frame-ancestors only: inline scripts exist, so no full CSP
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
    ],
  }],
  // The old course landing page had no per-course pages; it now maps to the courses index.
  redirects: async () => [
    { source: '/mobile-phone-technician-course-in-alappuzha-kerala', destination: '/courses', permanent: true },
    // Cut-off copies of the old course URL that Google crawled (Search Console 5xx report, Dec 2026).
    { source: '/:path(mobile-phone-.*)', destination: '/courses', permanent: true },
    // Old static-site pages still indexed by Google: keep their ranking by pointing each at its new home.
    { source: '/index.html', destination: '/', permanent: true },
    { source: '/our-institution', destination: '/about', permanent: true },
    { source: '/contact-us', destination: '/contact', permanent: true },
    ...['/services', '/mobile-repair', '/software-updation', '/Mobile-Unlocking', '/mobile-unlocking', '/pickup-delivery'].map((source) => ({ source, destination: '/repairs', permanent: true })), ...slugs.map((slug) => ({ source: `/${slug}`, destination: `/blog/${slug}`, permanent: true })),
    // Old Laravel post routes whose slug changed (or whose post wasn't carried over); found 404ing after the domain moved.
    { source: '/discover-how-to-fix-a-phone-in-3-easy-steps', destination: '/blog/discover-how-to-fix-a-phone-in-3easy-steps', permanent: true },
    { source: '/exploring-career-paths-and-Job-opportunities', destination: '/blog/exploring-career-paths-and-job-opportunities-in-mobile-repairing-in-2024', permanent: true },
    { source: '/exploring-career-paths-and-job-opportunities', destination: '/blog/exploring-career-paths-and-job-opportunities-in-mobile-repairing-in-2024', permanent: true },
    { source: '/display-problem-and-screen-repair-services', destination: '/blog/display-problems-and-screen-repair-services', permanent: true },
    { source: '/best-mobile-repairing-training-institute', destination: '/blog/best-mobile-technician-course-in-kerala', permanent: true },
    { source: '/best-course-for-mobile-repairing', destination: '/courses', permanent: true },
    ...['/how-to-increase-battery-life-of-smartphone', '/5-common-mobile-repair-mistakes-and-how-to-avoid-them'].map((source) => ({ source, destination: '/blog', permanent: true }))],
};

export default config;
