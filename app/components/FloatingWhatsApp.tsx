import Icon from '@/app/components/Icon';

export default function FloatingWhatsApp() {
  return (
    <a data-place="floating" className="wa" href="https://wa.me/919562660320" rel="noopener" target="_blank" aria-label="Chat with us on WhatsApp">
      <span className="wa__tip" aria-hidden="true"><strong>Chat with us</strong><small>Courses &amp; repairs</small></span>
      <span className="wa__btn"><Icon name="wa" /></span>
    </a>
  );
}
