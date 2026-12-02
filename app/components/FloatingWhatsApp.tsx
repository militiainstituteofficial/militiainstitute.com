'use client';
import Icon from '@/app/components/Icon';
import { useOverlays } from '@/app/components/Overlays';
import { waLink } from '@/app/data';
import type { CSSVars } from '@/app/lib/dom';

// Moves up (--lift) while the corner toast or a sticky register bar would cover it.
export default function FloatingWhatsApp() {
  const { lift } = useOverlays();
  return (
    <a data-place="floating" className="wa" href={waLink()} rel="noopener" target="_blank" aria-label="Chat with us on WhatsApp" style={{ '--lift': `${lift}px` } as CSSVars}>
      <span className="wa__tip" aria-hidden="true"><strong>Chat with us</strong><small>Courses &amp; repairs</small></span>
      <span className="wa__btn"><Icon name="wa" /></span>
    </a>
  );
}
