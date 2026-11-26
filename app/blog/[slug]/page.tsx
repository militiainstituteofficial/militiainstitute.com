import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import GithubSlugger from 'github-slugger';
import Shell, { JsonLd } from '@/app/blog/Shell';
import PostCard from '@/app/blog/PostCard';
import Prose from '@/app/blog/Prose';
import TypeBadge from '@/app/events/TypeBadge';
import { PrimaryButton, Section, TextLink, Wrap } from '@/app/events/ui';
import { upcoming } from '@/app/events/data';
import { SITE, org, tel } from '@/app/data';
import { formatDate, getAllPosts, getPost, getRelated, isUnoptimized, postPath } from '@/app/lib/posts';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = async () => (await getAllPosts()).map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const url = postPath(post);
  return {
    title: post.seoTitle,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      siteName: org.name,
      locale: 'en_IN',
      title: post.seoTitle,
      description: post.description,
      url,
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [org.name],
      // Cover dimensions are unknown, so no width/height is declared.
      images: [{ url: post.coverImage, alt: post.coverAlt }],
    },
    twitter: { card: 'summary_large_image', title: post.seoTitle, description: post.description, images: [post.coverImage] },
  };
}

// Headings (outside code fences) as [level, plain text].
function headings(md: string): [number, string][] {
  return [...md.matchAll(/^(#{1,6})\s+(.+?)\s*$/gm)].map((m) => [m[1].length, m[2].replace(/\*\*|\[([^\]]*)\]\([^)]*\)/g, '$1').trim()]);
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  const hs = headings(post.content);
  const minLevel = hs.length ? Math.min(...hs.map(([l]) => l)) : 2;
  // Table of contents only for long posts (1,500 words or more). Slugs match rehype-slug (github-slugger).
  const slugger = new GithubSlugger();
  const toc = post.words >= 1500 ? hs.filter(([l]) => l === minLevel).map(([, text]) => ({ text, id: slugger.slug(text) })) : [];

  const url = `${SITE}${postPath(post)}`;
  const modified = post.updated ?? post.date;
  const related = await getRelated(post.slug);
  const allSlugs = new Set((await getAllPosts()).map((p) => p.slug));
  const hasEvents = upcoming().length > 0;
  const waHref = `https://wa.me/919562660320?text=${encodeURIComponent(`Hi, I read "${post.title}" and want to know about the mobile technician course.`)}`;

  const blogPosting = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    image: [post.coverImage],
    datePublished: post.date,
    dateModified: modified,
    // TODO no real author names yet: swap in instructor bylines (Person) when supplied.
    author: { '@type': 'Organization', name: org.name, url: SITE },
    publisher: { '@type': 'Organization', name: org.name, url: SITE, logo: { '@type': 'ImageObject', url: org.logo } },
    mainEntityOfPage: url,
    articleSection: post.category,
  };
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog` },
      { '@type': 'ListItem', position: 3, name: post.title, item: url },
    ],
  };

  return (
    <Shell>
      <JsonLd data={blogPosting} />
      <JsonLd data={breadcrumbs} />
      <article>
        <Section className="pb-10 md:pb-12">
          <Wrap>
            <nav aria-label="Breadcrumb" className="mb-6 md:mb-8">
              {/* One line: the full title is the H1 just below, so the last crumb truncates instead of wrapping. */}
              <ol className="m-0 flex min-w-0 list-none items-center gap-x-3 p-0 text-sm leading-5 text-body">
                <li className="shrink-0"><Link href="/" className="inline-flex min-h-11 items-center hover:text-blue-deep">Home</Link></li>
                <li aria-hidden="true" className="shrink-0">›</li>
                <li className="shrink-0"><Link href="/blog" className="inline-flex min-h-11 items-center hover:text-blue-deep">Blog</Link></li>
                <li aria-hidden="true" className="shrink-0">›</li>
                <li aria-current="page" title={post.title} className="min-w-0 truncate text-ink">{post.title}</li>
              </ol>
            </nav>
            <div className="max-w-3xl">
              <TypeBadge>{post.category}</TypeBadge>
              <h1 className="mt-4 text-display text-balance text-ink">{post.title}</h1>
              <p className="mt-5 text-sm leading-5 text-body">
                By {org.name} · Published <time dateTime={post.date}>{formatDate(post.date)}</time>
                {post.updated && <> · Updated <time dateTime={post.updated}>{formatDate(post.updated)}</time></>} · {post.readingMinutes} min read
              </p>
            </div>
            <div className="relative mt-10 aspect-video overflow-hidden rounded-photo bg-navy md:max-w-4xl">
              <Image src={post.coverImage} alt={post.coverAlt} fill priority unoptimized={isUnoptimized(post.coverImage)} sizes="(max-width: 896px) 100vw, 896px" className="object-cover" />
            </div>
          </Wrap>
        </Section>

        <Wrap className="pb-sec-top">
          <div className="max-w-3xl">
            {toc.length > 0 && (
              <nav aria-labelledby="toc-title" className="mb-10 rounded-card border border-line bg-lab p-6">
                <h2 id="toc-title" className="text-lg font-semibold text-ink">In this article</h2>
                <ol className="mt-3 grid gap-1">
                  {toc.map((t) => (
                    <li key={t.id}><a href={`#${t.id}`} className="inline-flex min-h-11 items-center text-body hover:text-blue-deep">{t.text}</a></li>
                  ))}
                </ol>
              </nav>
            )}
            <Prose content={post.content} minLevel={minLevel} slugs={allSlugs} />
          </div>
        </Wrap>
      </article>

      <section aria-labelledby="post-cta-title" className="pb-sec-top">
        <Wrap>
          <div className="relative flex flex-col gap-8 overflow-hidden rounded-card bg-navy p-8 text-white md:flex-row md:items-center md:justify-between md:gap-12 md:p-16">
            <span aria-hidden="true" className="pointer-events-none absolute -top-40 left-3/5 size-225 rounded-full bg-blue/35" />
            <div className="relative max-w-xl">
              <h2 id="post-cta-title" className="text-h2 text-balance">Train to repair phones at Militia</h2>
              <p className="mt-4 text-white/75">Ask about the Diploma, Advanced Diploma and Master Diploma in Smart Phone Engg. Message us on WhatsApp, or call and we will help.</p>
              {hasEvents && <div className="mt-4"><TextLink light icon="cal" href="/events">Upcoming events</TextLink></div>}
            </div>
            <div className="relative grid flex-none justify-items-start gap-2">
              <PrimaryButton href={waHref} target="_blank" rel="noopener" tone="white">Ask on WhatsApp</PrimaryButton>
              <TextLink light icon="phone" href={tel(org.phones[0])}>or call {org.phones[0]}</TextLink>
            </div>
          </div>
        </Wrap>
      </section>

      {related.length > 0 && (
        <Section className="bg-lab" aria-labelledby="related-title">
          <Wrap>
            <h2 id="related-title" className="text-h2 text-balance text-ink">Keep reading</h2>
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => <PostCard key={p.slug} post={p} />)}
            </ul>
          </Wrap>
        </Section>
      )}
    </Shell>
  );
}
