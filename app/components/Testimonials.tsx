import Image from 'next/image';
import Icon from '@/app/components/Icon';
import TestimonialCarousel from '@/app/components/TestimonialCarousel';
import { getTestimonials } from '@/app/lib/testimonials';

// bare: no heading block, for /testimonials where the page h1 already names it.
export default async function Testimonials({ bare = false }: { bare?: boolean }) {
  const all = await getTestimonials();
  if (!all.length) return null;
  // Featured first, then the rest in admin order
  const first = all.find((t) => t.featured) ?? all[0];
  const testimonials = [first, ...all.filter((t) => t !== first)];
  const slides = testimonials.map((t) => {
    const stars = Array.from({ length: Math.min(5, Math.max(0, Math.round(t.rating ?? 5))) });
    const initial = t.name[0] ?? '?';
    return {
      name: t.name,
      thumb: t.photo ? <Image src={t.photo} alt="" width={52} height={52} sizes="52px" /> : initial,
      body: (
        <>
          <div className="spot__photo" aria-hidden="true">
            {t.photo ? <Image src={t.photo} alt="" fill sizes="(max-width: 900px) 360px, 420px" /> : <span>{initial}</span>}
          </div>
          <figure className="spot__quote">
            <div className="stars" role="img" aria-label={`${stars.length} out of 5 stars`}>
              {stars.map((_, i) => <Icon key={i} name="star" className="i-fill" />)}
            </div>
            <blockquote className="spot__text">{`“${t.text}”`}</blockquote>
            <figcaption><strong>{t.name}</strong><small>{t.role}</small></figcaption>
          </figure>
        </>
      ),
    };
  });

  return (
    <section className="section testimonials" id="testimonials" aria-labelledby={bare ? undefined : 'testimonials-title'}>
      <div className="container">
        {!bare && <div className="sec-head">
          <h2 className="h2 split" id="testimonials-title">Trained here. Working now.</h2>
          <p className="lead reveal">Hear from students who learned mobile repair at Militia.</p>
        </div>}
        {/* Managed in admin (Manage site > Testimonials). The featured one is shown first. */}
        <TestimonialCarousel slides={slides} />
      </div>
    </section>
  );
}
