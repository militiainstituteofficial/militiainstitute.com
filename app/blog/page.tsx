import type { Metadata } from 'next';
import Shell from '@/app/blog/Shell';
import PostCard from '@/app/blog/PostCard';
import { getAllPosts } from '@/app/lib/posts';
import { Section, Wrap } from '@/app/events/ui';

const description = 'Guides on mobile phone repair, technician careers and training courses from the team at Militia Smartphone Institute in Mavelikara, Alappuzha.';

export const metadata: Metadata = {
  title: 'Blog',
  description,
  alternates: { canonical: '/blog' },
  openGraph: {
    type: 'website',
    siteName: 'Militia Smartphone Institute',
    title: 'Blog | Militia Smartphone Institute',
    description,
    url: '/blog',
    locale: 'en_IN',
    images: ['/assets/hero-lab.webp'],
  },
};

// ponytail: no pagination, tag or category pages: under 20 posts. Add when the list outgrows one page.
export default async function BlogIndex() {
  const [latest, ...rest] = await getAllPosts();
  return (
    <Shell>
      <Section aria-labelledby="blog-title" className="pt-10 md:pt-12">
        <Wrap>
          <h1 id="blog-title" className="text-display text-balance text-ink">Learn mobile repair</h1>
          <p className="mt-5 max-w-prose text-lead text-body">Repair guides, technician careers and course advice from working technicians in Mavelikara.</p>
          <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latest && <PostCard post={latest} featured />}
            {rest.map((p) => <PostCard key={p.slug} post={p} />)}
          </ul>
        </Wrap>
      </Section>
    </Shell>
  );
}
