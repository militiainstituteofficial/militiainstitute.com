import Icon from '@/app/components/Icon';
import NavLink from '@/app/components/NavLink';
import { APPLY, courses } from '@/app/courses/data';

export default function CoursesOffered() {
  const [flagship, ...levels] = courses;
  return (
    <section data-place="courses" className="section courses" id="courses" aria-labelledby="courses-title">
      <div className="container">
        <div className="sec-head">
          <h2 className="h2 split" id="courses-title">Courses offered</h2>
          <p className="lead reveal">Start with our flagship programme, or build your skills step by step through three diploma levels.</p>
        </div>
        <div className="courses__grid reveal-group">
          <article className="card course-main reveal">
            <span className="tag tag--blue">Flagship programme</span>
            <h3>{flagship.name}</h3>
            <p className="course-main__sub">{flagship.summary}</p>
            <ul className="course-main__meta">
              <li><Icon name="clock" />{flagship.duration}</li>
              <li><Icon name="cap" />{flagship.eligibility}</li>
            </ul>
            <ul className="course-main__list">
              {flagship.modules.slice(0, 4).map((m) => <li key={m.title}><Icon name="check" />{m.title}</li>)}
            </ul>
            <NavLink className="more ulink hit" href={`/courses/${flagship.slug}`}>Learn more <span className="arr" aria-hidden="true">→</span><span className="sr">{` about ${flagship.name}`}</span></NavLink>
          </article>
          <ul className="courses__levels">
            {levels.map((c) => (
              <li className="card course-lvl reveal" key={c.slug}>
                {c.level && <span className="chip">Level {c.level}</span>}
                <h3>{c.name}</h3>
                <NavLink className="more ulink hit" href={`/courses/${c.slug}`}>Learn more <span className="arr" aria-hidden="true">→</span><span className="sr">{` about ${c.name}`}</span></NavLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="courses__cta reveal">
          <NavLink className="btn" href={APPLY} data-magnetic>Apply now <Icon name="arrow" /></NavLink>
          <NavLink className="tlink ulink hit" href="/courses"><span>See all courses</span></NavLink>
        </div>
      </div>
    </section>
  );
}
