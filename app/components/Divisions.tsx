import Image from 'next/image';
import Icon from '@/app/components/Icon';

export default function Divisions() {
  return (
    <section className="section divisions" id="divisions" aria-labelledby="divisions-title">
      <div className="container">
        <div className="sec-head">
          <h2 className="h2 split" id="divisions-title">One institute. Two ways we can help you.</h2>
          <p className="lead reveal">Whether you want to build a career in smartphone repair or just need your phone fixed right, Militia has you covered.</p>
        </div>
        <div className="cards2 reveal-group">
          <article className="card div-card reveal">
            <div className="div-card__img clip"><div className="px"><Image src="/assets/hero-institution.webp" alt="Reception and director's office at the Militia institute" width={1600} height={900} sizes="(max-width: 900px) 100vw, 560px" /></div><span className="tag tag--light">Training</span></div>
            <div className="div-card__body">
              <h3>Our institution</h3>
              <p>A professional training facility that teaches you smartphone hardware, software and diagnostics — so you can start your career as a mobile technician.</p>
              <a className="btn btn--sm" href="https://www.militiainstitute.com/courses">View courses <Icon name="arrow" /></a>
            </div>
          </article>
          <article className="card div-card reveal">
            <div className="div-card__img clip"><div className="px"><Image src="/assets/division-service.webp" alt="Inauguration of the Militia service centre with a traditional lamp lighting" width={1600} height={900} sizes="(max-width: 900px) 100vw, 560px" /></div><span className="tag tag--light">Repairs</span></div>
            <div className="div-card__body">
              <h3>Our service centre</h3>
              <p>A leading mobile phone service centre offering extraordinary service and repairs, using only high-quality parts.</p>
              <a className="btn btn--sm" href="https://wa.me/919562660320" rel="noopener" target="_blank">Book a repair <Icon name="arrow" /></a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
