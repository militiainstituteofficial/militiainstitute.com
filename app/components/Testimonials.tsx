import Icon from '@/app/components/Icon';
import TestimonialRail from '@/app/components/TestimonialRail';
import { testimonials, type Testimonial } from '@/app/data';
import type { CSSVars } from '@/app/lib/dom';

function Quote({ t, index }: { t: Testimonial; index?: number }) {
  const stars = Array.from({ length: t.rating ?? 5 });
  return (
    <figure className="card quote reveal" style={index === undefined ? undefined : ({ '--i': Math.min(index, 3) } as CSSVars)}>
      <div className="stars" role="img" aria-label={`${stars.length} out of 5 stars`}>
        {stars.map((_, i) => <Icon key={i} name="star" className="i-fill" />)}
      </div>
      <blockquote className="quote__text">{`“${t.text}”`}</blockquote>
      <figcaption><span className="avatar" aria-hidden="true">{t.name[0]}</span><span><strong>{t.name}</strong><small>{t.role}</small></span></figcaption>
    </figure>
  );
}

export default function Testimonials() {
  const featured = testimonials.find((t) => t.featured);
  const rest = testimonials.filter((t) => t !== featured);

  return (
    <section className="section testimonials" id="testimonials" aria-labelledby="testimonials-title">
      <div className="container">
        <div className="sec-head">
          <h2 className="h2 split" id="testimonials-title">Trained here. Working now.</h2>
          <p className="lead reveal">Hear from students who learned mobile repair at Militia.</p>
        </div>
        {/* Testimonials live in app/data.js: one object per entry. The first `featured: true` entry becomes the navy card; the rest form the rail. To add one, append an object there. */}
        <div className="tgrid">
          <ul className="tfeat" role="list">
            {featured && <li data-featured><Quote t={featured} /></li>}
          </ul>
          <TestimonialRail>
            {rest.map((t, i) => <li key={t.name}><Quote t={t} index={i} /></li>)}
          </TestimonialRail>
        </div>
      </div>
    </section>
  );
}
