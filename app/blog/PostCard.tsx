import Image from 'next/image';
import Link from 'next/link';
import TypeBadge from '@/app/events/TypeBadge';
import { formatDate, isUnoptimized, type Post } from '@/app/lib/posts';

// Selectable card. One link only: the title link stretches over the whole card (after:absolute inset-0).
// Cover sizes are unknown, so the image fills a 16:9 box.
// `heading` is the title's level: h3 under a section heading, h2 when the cards sit directly under the page h1.
export default function PostCard({ post, featured = false, heading: Heading = 'h3' }: { post: Post; featured?: boolean; heading?: 'h2' | 'h3' }) {
  return (
    <li className={featured ? 'reveal md:col-span-2 lg:col-span-3' : 'reveal'}>
      <article className={`group relative grid h-full overflow-hidden rounded-card border border-line bg-white shadow-card transition-[translate,box-shadow] duration-500 ease-spring focus-within:shadow-lift hover:shadow-lift motion-safe:hover:-translate-y-1 motion-reduce:transition-none ${featured ? 'md:grid-cols-12' : 'content-start'}`}>
        <div className={`relative aspect-video overflow-hidden bg-navy ${featured ? 'md:col-span-7 md:aspect-auto md:min-h-80' : ''}`}>
          <Image
            src={post.coverImage}
            alt={post.coverAlt}
            fill
            unoptimized={isUnoptimized(post.coverImage)}
            priority={featured}
            sizes={featured ? '(max-width: 768px) 100vw, 700px' : '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 380px'}
            className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out-expo motion-safe:group-hover:scale-105"
          />
          <span className="absolute top-4 left-4"><TypeBadge>{post.category}</TypeBadge></span>
        </div>
        <div className={`grid content-start gap-3 p-5 ${featured ? 'md:col-span-5 md:content-center md:p-10' : ''}`}>
          <Heading className={`font-semibold text-balance text-ink ${featured ? 'text-2xl leading-8 md:text-3xl md:leading-9' : 'text-xl leading-6'}`}>
            <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 after:content-['']">{post.title}</Link>
          </Heading>
          <p className="text-body">{post.description}</p>
          <p className="text-sm leading-5 text-body">
            <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.readingMinutes} min read
          </p>
        </div>
      </article>
    </li>
  );
}
