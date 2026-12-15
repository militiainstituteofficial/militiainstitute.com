import Image from 'next/image';
import Icon from '@/app/components/Icon';
import { features, facts, waLink } from '@/app/data';
import { APPLY } from '@/app/courses/data';
import NavLink from '@/app/components/NavLink';

export default function Hero() {
  return (
    <section data-place="hero" className="hero" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__copy">
          <h1 className="display split" id="hero-title">Best <span className="accent">Smartphone</span> <span className="accent">Engineering</span> Institute in Kerala</h1>
          <p className="lead fade-up">Join our smartphone engineering and smartphone repairing course in Kerala: chip-level mobile hardware and software training from working technicians, in a modern lab in Mavelikara, Alappuzha, with real devices. Train with us — or bring your phone to our service centre for fast, professional repairs.</p>
          <div className="hero__ctas fade-up">
            <NavLink className="btn btn--lg" href={APPLY} data-magnetic>Apply now <Icon name="arrow" /></NavLink>
            <a className="tlink ulink hit" href={waLink()} rel="noopener" target="_blank"><Icon name="wa" /><span>Chat on WhatsApp</span></a>
          </div>
          <ul className="facts fade-up">
            {facts.map((f) => (
              <li key={f.text}><Icon name={f.icon} />{f.text}</li>
            ))}
          </ul>
        </div>
        <div className="hero__media">
          <div className="dots" aria-hidden="true"></div>
          <div className="collage">
            <figure className="ph ph--main clip"><div className="px" data-parallax="32"><Image src="/assets/hero/milita.jpg" alt="Technician probing a circuit board under a microscope at a lab bench" width={736} height={1288} sizes="(max-width: 900px) 100vw, 640px" priority /></div></figure>
            <figure className="ph clip"><div className="px" data-parallax="24"><Image src="/assets/hero/hero-phone-repair.jpg" alt="Technician working on an opened smartphone's board with a precision screwdriver" width={736} height={1349} sizes="(max-width: 900px) 50vw, 320px" loading="eager" /></div></figure>
            <figure className="ph clip"><div className="px" data-parallax="28"><Image src="/assets/hero/militia1.jpg" alt="Gloved hands working on a smartphone's exposed circuitry" width={736} height={736} sizes="(max-width: 900px) 50vw, 320px" loading="eager" /></div></figure>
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
