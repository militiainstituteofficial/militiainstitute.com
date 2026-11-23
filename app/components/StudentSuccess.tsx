import Image from 'next/image';
import Icon from '@/app/components/Icon';

export default function StudentSuccess() {
  return (
    <section className="section students" id="students" aria-labelledby="students-title">
      <div className="container">
        <div className="sec-head">
          <h2 className="h2 split" id="students-title">Where our students go next</h2>
          <p className="lead reveal">Our students go on to work as mobile technicians, join service centres, and open repair shops of their own.</p>
        </div>
        <div className="bento">
          <article className="featured clip card">
            <div className="px" data-parallax="28"><Image src="/assets/student-featured.webp" alt="Technician repairing a phone board at a workbench" width={700} height={700} sizes="(max-width: 900px) 100vw, 560px" /></div>
            <div className="featured__body">
              <span className="tag tag--blue"><Icon name="brief" />Placement</span>
              <h3>Placement assistance</h3>
              <p>We help you find work at service centres after the course.</p>
            </div>
          </article>
          <div className="stats reveal">
            <dl className="stats__row">
              <div><dt>Training since</dt><dd className="stat-num">2017</dd></div>
              <div><dt>Diploma levels</dt><dd className="stat-num" data-count="3">3</dd></div>
              <div><dt>Open 9am–10pm</dt><dd className="stat-num">Mon–Sat</dd></div>
            </dl>
            <a className="btn btn--lg" href="https://www.militiainstitute.com/application" data-magnetic>Start your journey <Icon name="arrow" /></a>
          </div>
          <article className="card s-card reveal">
            <div className="s-card__img clip"><div className="px"><Image src="/assets/student-2.webp" alt="Graduate receiving a certificate from the Militia director" width={700} height={700} sizes="(max-width: 900px) 100vw, 400px" /></div><span className="tag tag--navy"><Icon name="store" />Entrepreneur</span></div>
            <div className="s-card__body">
              <h3>Start your own repair shop</h3>
              <p>Special training for entrepreneurs, plus help taking bank loans.</p>
            </div>
          </article>
          <article className="card s-card reveal">
            <div className="s-card__img clip"><div className="px"><Image src="/assets/student-3.webp" alt="Two Militia students holding a certificate at the institute" width={700} height={700} sizes="(max-width: 900px) 100vw, 400px" /></div><span className="tag tag--blue"><Icon name="wrench" />Hands-on</span></div>
            <div className="s-card__body">
              <h3>Train in a full lab</h3>
              <p>Modern equipment for both hardware and software classes.</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
