import Image from 'next/image';
import NavLink from '@/app/components/NavLink';
import { footerQuick, footerExplore } from '@/app/data';

function LinkCol({ id, title, links }) {
  return (
    <nav className="footer__col" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <ul>
        {links.map((l) => (
          <li key={l.label}><NavLink className="ulink" href={l.href}>{l.label}</NavLink></li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <Image src="/assets/logo.png" alt="Militia" width={164} height={44} sizes="164px" />
            <p>Kerala’s mobile technician training institute and smartphone service centre in Mavelikara, Alappuzha.</p>
            <div className="footer__socials">
              {/* TODO Facebook URL unknown (href="#"): rendered as a non-link until confirmed */}
              <span className="soc" title="Facebook (link coming soon)"><span aria-hidden="true">f</span><span className="sr">Facebook</span></span>
              <a className="soc" href="https://www.instagram.com/militiasmartphoneinstitute" rel="noopener" target="_blank" aria-label="Instagram">ig</a>
              <a className="soc" href="https://www.youtube.com/@militiasmartphoneinstitute" rel="noopener" target="_blank" aria-label="YouTube">yt</a>
            </div>
          </div>
          <LinkCol id="f-quick" title="Quick links" links={footerQuick} />
          <LinkCol id="f-explore" title="Explore" links={footerExplore} />
          <div className="footer__col">
            <h2>Get in touch</h2>
            <ul>
              {/* Address confirmed on militiainstitute.com; only the old contact page still lists "Second floor, Vilayil building" */}
              <li><address>1st Floor, Palamootil Golden Complex, Pulimoodu Jn., Mavelikara</address></li>
              <li><a className="ulink" href="tel:+919562660320">+91 95626 60320</a><br /><a className="ulink" href="tel:+918891980001">+91 88919 80001</a></li>
              <li><a className="ulink" href="mailto:militiamobilecare@gmail.com">militiamobilecare@gmail.com</a></li>
              <li>Monday–Saturday 9am–10pm<br />Sunday closed</li>
            </ul>
          </div>
        </div>
        <div className="footer__bottom">
          <p>© 2026 Militia Institute. All rights reserved.</p>
          {/* TODO Privacy Policy / Terms pages do not exist yet: plain text until URLs are provided */}
          <p>Privacy Policy &nbsp; · &nbsp; Terms</p>
        </div>
      </div>
    </footer>
  );
}
