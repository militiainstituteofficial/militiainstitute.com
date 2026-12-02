import Icon from '@/app/components/Icon';
import { org, tel, waLink } from '@/app/data';
import NavLink from '@/app/components/NavLink';

export default function EnquiryCta() {
  return (
    <section data-place="cta" className="cta" id="contact" aria-labelledby="cta-title">
      <div className="container">
        <div className="cta__panel reveal">
          <span className="cta__circle" aria-hidden="true"></span>
          <div className="cta__copy">
            <h2 className="h2 split" id="cta-title">Leading mobile phone service centre offering quality service</h2>
            <p>Extraordinary service and repairs with high-quality parts. Talk to us today.</p>
          </div>
          <div className="cta__btns">
            <NavLink className="btn btn--white" href="/application?kind=enquiry" data-magnetic>Enquire now <Icon name="arrow" /></NavLink>
            <a className="tlink tlink--light ulink hit" href={waLink()} rel="noopener" target="_blank"><Icon name="wa" /><span>WhatsApp us</span></a>
            <a className="tlink tlink--light ulink hit" href={tel(org.phones[0])}><Icon name="phone" /><span>Call {org.phones[0]}</span></a>
          </div>
        </div>
      </div>
    </section>
  );
}
