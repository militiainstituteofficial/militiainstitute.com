import type { ComponentPropsWithoutRef, ElementType } from 'react';
import Link from 'next/link';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';

// Links to militiainstitute.com become relative only when that route exists in this app;
// the old site's /courses and /about pages are not rebuilt yet, so those stay absolute.
const localRoute = /^\/(events|blog)(\/|$)/;

function normalise(href: string, slugs: Set<string>): string {
  const m = href.match(/^https?:\/\/(?:www\.)?militiainstitute\.com(\/[^?#]*)?(.*)$/);
  if (!m) return href;
  const p = m[1] ?? '/';
  const rest = m[2];
  const slug = p.replace(/^\/|\/$/g, '');
  if (slugs.has(slug)) return `/blog/${slug}${rest}`;
  return p === '/' || localRoute.test(p) ? `${p}${rest}` : href;
}

type WithNode<T extends ElementType> = ComponentPropsWithoutRef<T> & { node?: unknown };

// Body headings are shifted so the shallowest one becomes h2 (the page title is the only h1).
function heading(level: number, shift: number) {
  const Tag = `h${Math.min(6, Math.max(2, level + shift))}` as ElementType;
  return function Heading({ node: _node, ...props }: WithNode<'h2'>) {
    return <Tag {...props} />;
  };
}

export default function Prose({ content, minLevel, slugs }: { content: string; minLevel: number; slugs: Set<string> }) {
  const shift = 2 - minLevel;
  const components: Components = {
    h1: heading(1, shift),
    h2: heading(2, shift),
    h3: heading(3, shift),
    h4: heading(4, shift),
    h5: heading(5, shift),
    h6: heading(6, shift),
    a: ({ node: _node, href = '', children, ...props }: WithNode<'a'>) => {
      const to = normalise(href, slugs);
      return to.startsWith('/') ? <Link href={to}>{children}</Link> : <a href={to} rel="noopener" {...props}>{children}</a>;
    },
    // Body images have unknown sizes: a lazy plain img, capped to the column by prose.
    img: ({ node: _node, alt = '', src, ...props }: WithNode<'img'>) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img alt={alt} src={typeof src === 'string' ? src : undefined} loading="lazy" {...props} />
    ),
  };
  return (
    <div className="prose max-w-none prose-headings:font-bold prose-headings:text-balance prose-headings:text-ink prose-p:text-body prose-li:text-body prose-strong:text-ink prose-a:font-semibold prose-a:text-blue prose-a:underline-offset-4 hover:prose-a:text-blue-deep">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSlug]} components={components}>{content}</ReactMarkdown>
    </div>
  );
}
