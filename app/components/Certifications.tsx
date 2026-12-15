import Image from 'next/image';
import Icon from '@/app/components/Icon';
import NavLink from '@/app/components/NavLink';
import { accreditationLogos, certifications } from '@/app/data';

export default function Certifications() {
  const docs = certifications.flatMap((c) => (c.doc ? [{ ...c.doc, name: c.name }] : []));
  return (
    <section data-place="certifications" className="section certs" id="certifications" aria-labelledby="certs-title">
      <div className="container">
        <div className="sec-head">
          <h2 className="h2 split" id="certs-title">Certified training, on paper</h2>
          <p className="lead reveal">Militia is an approved Training Provider of the Electronics Sector Skills Council of India and a STED Council Authorised Training Centre, and is certified by NCVET.</p>
        </div>
        <div className="certs__wrap">
          <div className="certs__intro reveal">
            <ul className="certs__list">
              {certifications.map((c) => (
                <li key={c.name}>
                  <span className="tile"><Icon name="award" /></span>
                  <div><strong>{c.name}</strong><span>{c.fullName}</span></div>
                </li>
              ))}
            </ul>
            <figure className="certs__logos">
              <Image {...accreditationLogos} sizes="360px" />
              <figcaption>Under the Skill India mission</figcaption>
            </figure>
            <NavLink className="tlink ulink hit" href="/about#certifications-title"><span>About our certifications</span> <Icon name="arrow" /></NavLink>
          </div>
          <ul className="certs__docs reveal">
            {docs.map((d) => (
              <li key={d.src}>
                <a href={d.src} target="_blank" rel="noopener" aria-label={`${d.caption} (opens full size)`}>
                  <span className="tag tag--blue">{d.name}</span>
                  <Image src={d.src} width={d.width} height={d.height} alt={d.alt} sizes="(min-width: 1100px) 480px, 90vw" />
                </a>
                <span className="certs__cap">{d.caption}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
