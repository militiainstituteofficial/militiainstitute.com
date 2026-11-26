import Icon from '@/app/components/Icon';

export default function Topbar() {
  return (
    <div className="topbar" data-place="topbar">
      <div className="container topbar__inner">
        {/* Address confirmed on militiainstitute.com; only the old contact page still lists "Second floor, Vilayil building" */}
        <p className="topbar__item topbar__addr"><Icon name="pin" />1st Floor, Palamootil Golden Complex, Pulimoodu Jn., Mavelikara</p>
        <div className="topbar__right">
          <a className="topbar__item" href="tel:+919562660320"><Icon name="phone" />+91 95626 60320</a>
          <a className="topbar__item" href="mailto:militiamobilecare@gmail.com"><Icon name="mail" />militiamobilecare@gmail.com</a>
          <span className="topbar__div" aria-hidden="true"></span>
          <div className="topbar__socials">
            {/* TODO Facebook URL unknown (href="#"): rendered as a non-link until confirmed */}
            <span className="topbar__soc" title="Facebook (link coming soon)"><Icon name="fb" /><span className="sr">Facebook</span></span>
            <a className="topbar__soc" href="https://www.instagram.com/militiasmartphoneinstitute" rel="noopener" target="_blank" aria-label="Instagram"><Icon name="ig" /></a>
            <a className="topbar__soc" href="https://www.youtube.com/@militiasmartphoneinstitute" rel="noopener" target="_blank" aria-label="YouTube"><Icon name="yt" /></a>
          </div>
        </div>
      </div>
    </div>
  );
}
