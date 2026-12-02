'use client';
import { useEffect, useState } from 'react';
import { PrimaryButton } from '@/app/components/ui';
import { useOverlays } from '@/app/components/Overlays';

// Mobile register bar: shows once the hero CTA (#hero-cta) has scrolled out above, hides again while
// the final panel (#final-cta) is in view. Lifts the floating WhatsApp button clear of it (setLift).
export default function StickyRegister({ href, text, label = 'Register' }: { href: string; text: string; label?: string }) {
  const [past, setPast] = useState(false);
  const [end, setEnd] = useState(false);
  const show = past && !end;

  useEffect(() => {
    const hero = document.getElementById('hero-cta');
    const fin = document.getElementById('final-cta');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.target === hero) setPast(!e.isIntersecting && e.boundingClientRect.top < 0);
      else setEnd(e.isIntersecting);
    }));
    if (hero) io.observe(hero);
    if (fin) io.observe(fin);
    return () => io.disconnect();
  }, []);

  const { setLift } = useOverlays();
  useEffect(() => {
    if (!show || !matchMedia('(max-width: 767px)').matches) return;
    setLift('register', 64);
    return () => setLift('register', 0);
  }, [show, setLift]);

  return (
    <div data-place="event"
      className={`fixed inset-x-0 bottom-0 z-50 flex items-center justify-between gap-4 border-t border-line bg-white px-6 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-lift md:hidden motion-safe:transition-[translate,visibility] motion-safe:duration-500 motion-safe:ease-out-expo ${show ? 'translate-y-0' : 'invisible translate-y-full'}`}
    >
      <p className="text-sm leading-5 font-semibold text-ink">{text}</p>
      <PrimaryButton href={href} target="_blank" rel="noopener" className="h-11 px-5 text-sm" aria-label={`${label} on WhatsApp`}>{label}</PrimaryButton>
    </div>
  );
}
