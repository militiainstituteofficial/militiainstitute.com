import Icon from '@/app/components/Icon';
import { org, tel } from '@/app/data';

export default function Topbar() {
  return (
    <div className="topbar" data-place="topbar">
      <div className="container topbar__inner">
        {/* Address confirmed on militiainstitute.com; only the old contact page still lists "Second floor, Vilayil building" */}
        <p className="topbar__item topbar__addr"><Icon name="pin" />{org.streetAddress}, {org.locality}</p>
        <div className="topbar__right">
          <a className="topbar__item" href={tel(org.phones[0])}><Icon name="phone" />{org.phones[0]}</a>
          <a className="topbar__item" href={`mailto:${org.email}`}><Icon name="mail" />{org.email}</a>
          <span className="topbar__div" aria-hidden="true"></span>
          <div className="topbar__socials">
            <a className="topbar__soc" href={org.facebook} rel="noopener" target="_blank" aria-label="Facebook"><Icon name="fb" className="i-fill" /></a>
            <a className="topbar__soc" href={org.instagram} rel="noopener" target="_blank" aria-label="Instagram"><Icon name="ig" className="i-fill" /></a>
            <a className="topbar__soc" href={org.youtube} rel="noopener" target="_blank" aria-label="YouTube"><Icon name="yt" className="i-fill" /></a>
          </div>
        </div>
      </div>
    </div>
  );
}
