import type { MetadataRoute } from 'next';
import { SITE } from '@/app/data';

const disallow = ['/admin', '/api', '/*.ics$'];
// AI search and assistant crawlers, named so they are welcome even if the '*' rule ever tightens.
const aiBots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'meta-externalagent', 'CCBot'];

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/', disallow }, { userAgent: aiBots, allow: '/', disallow }], sitemap: `${SITE}/sitemap.xml` };
}
