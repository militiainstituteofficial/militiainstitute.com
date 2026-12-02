import Shell, { JsonLd } from '@/app/components/Shell';
import PostCard from '@/app/blog/PostCard';
import { img, org } from '@/app/data';
import { getAllPosts } from '@/app/lib/posts';
import { breadcrumbJsonLd } from '@/app/lib/breadcrumbs';
import { pageMeta } from '@/app/lib/meta';
import { Section, Wrap } from '@/app/components/ui';

const description = `Mobile phone repair guides, mobile technician career advice and training tips from ${org.name} in Mavelikara, Alappuzha, Kerala.`;

export const metadata = pageMeta({ title: 'Mobile Repair Guides & Technician Career Blog', description, path: '/blog', image: img.lab.src });

// ponytail: no pagination, tag or category pages: under 20 posts. Add when the list outgrows one page.
export default async function BlogIndex() {
  const [latest, ...rest] = await getAllPosts();
  return (
    <Shell>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }])} />
      <Section aria-labelledby="blog-title" className="pt-10 md:pt-12">
        <Wrap>
          <h1 id="blog-title" className="text-display text-balance text-ink">Learn mobile repair</h1>
          <p className="mt-5 max-w-prose text-lead text-body">Repair guides, technician careers and course advice from working technicians in Mavelikara.</p>
          <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latest && <PostCard post={latest} featured heading="h2" />}
            {rest.map((p) => <PostCard key={p.slug} post={p} heading="h2" />)}
          </ul>
        </Wrap>
      </Section>
    </Shell>
  );
}
