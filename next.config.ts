import fs from 'node:fs';
import path from 'node:path';
import type { NextConfig } from 'next';

// The live site served posts at /<slug>; they now live under /blog. One explicit rule per post,
// so nothing can shadow /events, /blog or the home page.
const slugs = fs.readdirSync(path.join(process.cwd(), 'content/blog')).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''));

const config: NextConfig = {
  images: { remotePatterns: [{ protocol: 'https', hostname: 'www.militiainstitute.com', pathname: '/images/**' }] },
  // The old course landing page had no per-course pages; it now maps to the courses index.
  redirects: async () => [{ source: '/mobile-phone-technician-course-in-alappuzha-kerala', destination: '/courses', permanent: true }, ...slugs.map((slug) => ({ source: `/${slug}`, destination: `/blog/${slug}`, permanent: true }))],
};

export default config;
