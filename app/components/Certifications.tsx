import NavLink from '@/app/components/NavLink';
import { certifications } from '@/app/data';

export default function Certifications() {
  return (
    <section className="certs" aria-labelledby="certs-title">
      <div className="container">
        <div className="certs__panel reveal">
          <h2 className="certs__label" id="certs-title">Certifications</h2>
          <ul className="certs__list">
            {certifications.map((c) => <li key={c.name}><strong>{c.name}</strong><span>{c.fullName}</span></li>)}
          </ul>
          <NavLink className="tlink ulink hit" href="/about#certifications-title"><span>About our certifications</span></NavLink>
        </div>
      </div>
    </section>
  );
}
