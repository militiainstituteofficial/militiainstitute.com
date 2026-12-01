import { Mail, MapPin, Phone } from 'lucide-react';
import Icon from '@/app/components/Icon';

export default function Topbar() {
  return (
    <div className="topbar" data-place="topbar">
      <div className="container topbar__inner">
        {/* Address confirmed on militiainstitute.com; only the old contact page still lists "Second floor, Vilayil building" */}
        <p className="topbar__item topbar__addr"><MapPin className="i" />1st Floor, Palamootil Golden Complex, Pulimoodu Jn., Mavelikara</p>
        <div className="topbar__right">
          <a className="topbar__item" href="tel:+919562660320"><Phone className="i" />+91 95626 60320</a>
          <a className="topbar__item" href="mailto:militiamobilecare@gmail.com"><Mail className="i" />militiamobilecare@gmail.com</a>
          <span className="topbar__div" aria-hidden="true"></span>
          <div className="topbar__socials">
            <a className="topbar__soc" href="https://www.facebook.com/share/1CVRoFJLP2/" rel="noopener" target="_blank" aria-label="Facebook"><Icon name="fb" className="i-fill" /></a>
            <a className="topbar__soc" href="https://www.instagram.com/militiasmartphoneinstitute" rel="noopener" target="_blank" aria-label="Instagram"><Icon name="ig" className="i-fill" /></a>
            <a className="topbar__soc" href="https://www.youtube.com/@militiasmartphoneinstitute" rel="noopener" target="_blank" aria-label="YouTube"><Icon name="yt" className="i-fill" /></a>
          </div>
        </div>
      </div>
    </div>
  );
}
