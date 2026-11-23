import Icon from '@/app/components/Icon';

export default function EnquiryCta() {
  return (
    <section className="cta" id="contact" aria-labelledby="cta-title">
      <div className="container">
        <div className="cta__panel reveal">
          <span className="cta__circle" aria-hidden="true"></span>
          <div className="cta__copy">
            <h2 className="h2 split" id="cta-title">Leading mobile phone service centre offering quality service</h2>
            <p>Extraordinary service and repairs with high-quality parts. Talk to us today.</p>
          </div>
          <div className="cta__btns">
            <a className="btn btn--white" href="mailto:militiamobilecare@gmail.com?subject=Enquiry" data-magnetic>Enquire now <Icon name="arrow" /></a>
            <a className="tlink tlink--light ulink hit" href="https://wa.me/919562660320" rel="noopener" target="_blank"><Icon name="wa" /><span>WhatsApp us</span></a>
            <a className="tlink tlink--light ulink hit" href="tel:+919562660320"><Icon name="phone" /><span>Call +91 95626 60320</span></a>
          </div>
        </div>
      </div>
    </section>
  );
}
