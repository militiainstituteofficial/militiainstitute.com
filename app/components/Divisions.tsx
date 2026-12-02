import Image from 'next/image';
import Icon from '@/app/components/Icon';
import { divisions } from '@/app/data';
import { courses } from '@/app/courses/data';
import NavLink from '@/app/components/NavLink';

export default function Divisions() {
  return (
    <section className="section divisions" id="divisions" aria-labelledby="divisions-title">
      <div className="container">
        <div className="sec-head">
          <h2 className="h2 split" id="divisions-title">One institute. Two ways we can help you.</h2>
          <p className="lead reveal">Whether you want to build a career in smartphone repair or just need your phone fixed right, Militia has you covered.</p>
        </div>
        <div className="cards2 reveal-group">
          {divisions.map((d) => (
            <article key={d.title} className="card div-card reveal">
              <div className="div-card__img clip"><div className="px"><Image src={d.photo.src} alt={d.photo.alt} width={d.photo.width} height={d.photo.height} sizes="(max-width: 900px) 100vw, 560px" /></div><span className="tag tag--light">{d.tag}</span></div>
              <div className="div-card__body">
                <h3>{d.title}</h3>
                <p>{d.text}</p>
                {/* Crawlable links to each course page from the home page. */}
                {d.href === '/courses' && <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.25rem 1rem' }}>{courses.map((c) => <NavLink key={c.slug} className="tlink ulink hit" href={`/courses/${c.slug}`}>{c.name}</NavLink>)}</div>}
                <NavLink className="btn btn--sm" href={d.href} {...(d.href.startsWith('http') && { rel: 'noopener', target: '_blank' })}>{d.cta} <Icon name="arrow" /></NavLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
