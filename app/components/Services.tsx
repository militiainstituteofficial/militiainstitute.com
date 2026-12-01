import Icon from '@/app/components/Icon';
import { services } from '@/app/data';

// bare: no heading block, for /repairs where the page h1 already names it.
export default function Services({ bare = false }: { bare?: boolean }) {
  return (
    <section className="section services" id="services" aria-labelledby={bare ? undefined : 'services-title'}>
      <div className="container">
        {!bare && <div className="sec-head">
          <h2 className="h2 split" id="services-title">Fast, professional repairs you can trust</h2>
          <p className="lead reveal">Phone damage happens. Our service centre fixes it quickly using high-quality parts — at fair, competitive prices.</p>
        </div>}
        <ul className="cards4 reveal-group">
          {services.map((s) => (
            <li className="card svc reveal" key={s.title}>
              <span className="tile"><Icon name={s.icon} /></span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <a className="more ulink hit" href="#contact">Learn more <span className="arr" aria-hidden="true">→</span><span className="sr">{` ${s.sr}`}</span></a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
