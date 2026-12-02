import type { MetadataRoute } from 'next';
import { SITE } from '@/app/data';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/*.ics$'] }, sitemap: `${SITE}/sitemap.xml` };
}
