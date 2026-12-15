import Image from 'next/image';
import Icon from '@/app/components/Icon';
import NavLink from '@/app/components/NavLink';
import type { Testimonial } from '@/app/data';
import { getTestimonials } from '@/app/lib/testimonials';
import VideoReels from '@/app/components/VideoReels';
import { getVideoTestimonials } from '@/app/lib/videoTestimonials';

/** One testimonial card: the only testimonial design on the site (home page and /testimonials). */
export function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    <figure className="flex h-full flex-col rounded-card border border-line bg-white p-6 md:p-8">
      <span aria-hidden="true" className="t-quote">“</span>
      <blockquote className="flex-1 text-body">{t.text}</blockquote>
      <figcaption className="mt-6 flex items-center gap-4 border-t border-line pt-6">
        <span className="t-avatar" aria-hidden="true">
          {t.photo ? <Image src={t.photo} alt="" width={56} height={56} sizes="56px" /> : t.name[0]}
        </span>
        <span className="grid">
          <strong className="font-semibold text-ink">{t.name}</strong>
          <span className="text-sm text-body">{t.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

/** Published testimonials from admin (Manage site > Testimonials), featured one first, then admin order. */
export async function getOrderedTestimonials() {
  const all = await getTestimonials();
  const first = all.find((t) => t.featured) ?? all[0];
  return first ? [first, ...all.filter((t) => t !== first)] : [];
}

// Home page section: the first three cards and a link to the rest on /testimonials.
export default async function Testimonials() {
  const all = await getOrderedTestimonials();
  const reels = await getVideoTestimonials();
  if (!all.length && !reels.length) return null;
  return (
    <section className="section testimonials" id="testimonials" aria-labelledby="testimonials-title">
      <div className="container">
        <div className="sec-head">
          <h2 className="h2 split" id="testimonials-title">Trained here. Working now.</h2>
          <p className="lead reveal">Hear from students who trained at Militia, and the careers they have built since.</p>
        </div>
        {all.length > 0 && (
          <ul className="reveal-group grid gap-6 lg:grid-cols-3">
            {all.slice(0, 3).map((t) => <li key={t.name + t.text.slice(0, 16)} className="reveal"><TestimonialCard t={t} /></li>)}
          </ul>
        )}
        {reels.length > 0 && (
          <div className={`reveal ${all.length ? 'mt-12' : ''}`}>
            <h3 className="mb-6 text-xl leading-6 font-semibold text-ink">Watch their stories</h3>
            <VideoReels reels={reels} />
          </div>
        )}
        {all.length > 3 && <div className="reveal mt-10"><NavLink className="btn" href="/testimonials">Read all {all.length} stories <Icon name="arrow" /></NavLink></div>}
      </div>
    </section>
  );
}
