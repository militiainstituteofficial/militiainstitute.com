import Image from 'next/image';
import Icon from '@/app/components/Icon';
import { features, facts } from '@/app/data';

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__copy">
          <h1 className="display split" id="hero-title">Best <span className="accent">Mobile</span> <span className="hchip"><Image src="/assets/hero-lab.webp" alt="" width={1600} height={900} sizes="200px" loading="eager" /></span> <span className="accent">Technician</span> Course in Kerala</h1>
          <span className="hchip hchip--below" aria-hidden="true"><Image src="/assets/hero-lab.webp" alt="" width={1600} height={900} sizes="200px" loading="eager" /></span>
          <p className="lead fade-up">Learn chip-level smartphone repair from working technicians, in a modern lab in Mavelikara, Alappuzha, with real devices. Train with us — or bring your phone to our service centre for fast, professional repairs.</p>
          <div className="hero__ctas fade-up">
            <a className="btn btn--lg" href="https://www.militiainstitute.com/courses" data-magnetic>Explore courses <Icon name="arrow" /></a>
            <a className="tlink ulink hit" href="https://wa.me/919562660320" rel="noopener" target="_blank"><Icon name="wa" /><span>WhatsApp us</span></a>
          </div>
          <ul className="facts fade-up">
            {facts.map((f) => (
              <li key={f.text}><Icon name={f.icon} />{f.text}</li>
            ))}
          </ul>
          <p className="hero__q fade-up">Questions? Call <a className="hit" href="tel:+919562660320">+91 95626 60320</a></p>
        </div>
        <div className="hero__media">
          <div className="dots" aria-hidden="true"></div>
          <div className="collage">
            <figure className="ph ph--main clip"><div className="px" data-parallax="32"><Image src="/assets/hero-main.webp" alt="Technician's gloved hand working a screwdriver on a phone's logic board" width={768} height={512} sizes="(max-width: 900px) 100vw, 640px" priority /></div></figure>
            <figure className="ph clip"><div className="px" data-parallax="24"><Image src="/assets/hero-institution.webp" alt="Militia institute reception with the illuminated Militia logo" width={1600} height={900} sizes="(max-width: 900px) 50vw, 320px" loading="eager" /></div></figure>
            <figure className="ph clip"><div className="px" data-parallax="28"><Image src="/assets/hero-lab.webp" alt="Militia training lab with workbenches and microscopes" width={1600} height={900} sizes="(max-width: 900px) 50vw, 320px" loading="eager" /></div></figure>
          </div>
          <div className="float-card fade-up">
            <span className="float-card__icon"><Icon name="wrench" /></span>
            <span><strong>Training + Service</strong><small>Learn and repair under one roof</small></span>
          </div>
        </div>
      </div>
      <div className="container">
        <ul className="features reveal-group">
          {features.map((f) => (
            <li className="reveal" key={f.title}><span className="tile"><Icon name={f.icon} /></span><span><strong>{f.title}</strong><small>{f.text}</small></span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
