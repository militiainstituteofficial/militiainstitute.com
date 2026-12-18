import Image from 'next/image';
import { cacheLife } from 'next/cache';
import Icon from '@/app/components/Icon';
import NavLink from '@/app/components/NavLink';
import { footerQuick, footerExplore, hours, org, tel, type NavItem } from '@/app/data';

function LinkCol({ id, title, links }: { id: string; title: string; links: NavItem[] }) {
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

// Cached so the year can be read under Cache Components; it refreshes daily.
export default async function Footer() {
  'use cache';
  cacheLife('days');
  return (
    <footer className="footer" data-place="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <Image src="/assets/logo-horizontal.svg" alt="Militia" width={167} height={44} unoptimized />
            <p>Kerala’s smartphone engineering and chip-level mobile repairing institute, with a smartphone service centre in Mavelikara, Alappuzha. Students join from across Kerala, from Thiruvananthapuram to Kasaragod.</p>
            <div className="footer__socials">
              <a className="soc" href={org.facebook} rel="noopener" target="_blank" aria-label="Facebook"><Icon name="fb" className="i-fill" /></a>
              <a className="soc" href={org.instagram} rel="noopener" target="_blank" aria-label="Instagram"><Icon name="ig" className="i-fill" /></a>
              <a className="soc" href={org.youtube} rel="noopener" target="_blank" aria-label="YouTube"><Icon name="yt" className="i-fill" /></a>
            </div>
          </div>
          <LinkCol id="f-quick" title="Quick links" links={footerQuick} />
          <LinkCol id="f-explore" title="Explore" links={footerExplore} />
          <div className="footer__col">
            <h2>Get in touch</h2>
            <ul>
              {/* Address confirmed on militiainstitute.com; only the old contact page still lists "Second floor, Vilayil building" */}
              <li><address>{`${org.streetAddress}, ${org.locality} ${org.postalCode}`}</address></li>
              <li><a className="ulink" href={tel(org.phones[0])}>{org.phones[0]}</a><br /><a className="ulink" href={tel(org.phones[1])}>{org.phones[1]}</a></li>
              <li><a className="ulink" href={`mailto:${org.email}`}>{org.email}</a></li>
              <li>{hours.line}<br />{hours.closed}</li>
            </ul>
          </div>
        </div>
        <div className="footer__bottom">
          <p>Designed and developed by <a className="ulink" href="https://www.beondinnovations.com/" rel="noopener" target="_blank">Beond Innovations LLP</a></p>
          <p>© {new Date().getFullYear()} Militia Institute. All rights reserved.</p>
          {/* TODO add Privacy Policy / Terms links once those pages exist */}
        </div>
      </div>
    </footer>
  );
}
