import Image from 'next/image';
import Icon from '@/app/components/Icon';
import { hours, img, placement, studentStories } from '@/app/data';
import NavLink from '@/app/components/NavLink';

export default function StudentSuccess() {
  return (
    <section data-place="students" className="section students" id="students" aria-labelledby="students-title">
      <div className="container">
        <div className="sec-head">
          <h2 className="h2 split" id="students-title">Transforming Skills into Successful Careers</h2>
          <p className="lead reveal">At Militia Smartphone Institute, student success is at the heart of everything we do. Through industry-focused training, hands-on practical experience, and expert guidance, we empower students to turn their passion for technology into rewarding career opportunities.</p>
        </div>
        <div className="bento">
          <article className="featured clip card">
            <div className="px" data-parallax="28"><Image src={img.bench.src} alt={img.bench.alt} width={img.bench.width} height={img.bench.height} sizes="(max-width: 900px) 100vw, 560px" /></div>
            <div className="featured__body">
              <span className="tag tag--blue"><Icon name={placement.icon} />{placement.tag}</span>
              <h3>{placement.title}</h3>
              <p>{placement.text}</p>
            </div>
          </article>
          <div className="stats reveal">
            <dl className="stats__row">
              <div><dt>Training since</dt><dd className="stat-num">2017</dd></div>
              {/* No data-count: the counter has no thousands separator, so it would read "1000+" */}
              <div><dt>Students trained</dt><dd className="stat-num">1,000+</dd></div>
              <div><dt>Open {hours.time}</dt><dd className="stat-num">{hours.days}</dd></div>
            </dl>
            <NavLink className="btn btn--lg" href="/application" data-magnetic>Start your journey <Icon name="arrow" /></NavLink>
          </div>
          {studentStories.map((st) => (
            <article key={st.title} className="card s-card reveal">
              <div className="s-card__img clip"><div className="px"><Image src={st.photo.src} alt={st.photo.alt} width={st.photo.width} height={st.photo.height} sizes="(max-width: 900px) 100vw, 400px" /></div><span className={`tag tag--${st.tone}`}><Icon name={st.icon} />{st.tag}</span></div>
              <div className="s-card__body">
                <h3>{st.title}</h3>
                <p>{st.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
