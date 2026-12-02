'use client';
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import gsap from 'gsap';
import Icon from '@/app/components/Icon';
import { prefersReducedMotion } from '@/app/lib/dom';

type Slide = { name: string; thumb: ReactNode; body: ReactNode };

// Client: owns only which slide is active. Slides and thumbnails are server-rendered; inactive slides are `hidden`.
// Thumbnails are the tabs (WAI-ARIA tabs, roving tabindex, automatic activation); prev/next wrap around.
// Auto-advances every 4s; pauses while keyboard focus is inside, via the pause button, and never runs under reduced motion.
// Not paused on hover or mouse clicks: viewers naturally rest the pointer on it, which made it look stuck.
export default function TestimonialCarousel({ slides }: { slides: Slide[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = slides.length;
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false); // keyboard focus inside

  useEffect(() => {
    if (n < 2 || !playing || held || prefersReducedMotion()) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % n), 4000);
    return () => clearTimeout(t);
  }, [active, playing, held, n]);

  // GSAP entrance for the slide that just became visible; skipped on first paint and under reduced motion.
  // Static import + layout effect: a lazy import would paint the slide first, then snap it back to the start state.
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    const slide = root.current?.querySelector<HTMLElement>(`#tslide-${active}`);
    if (!slide || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from('.spot__photo', { opacity: 0, scale: 0.92, rotate: -2, duration: 0.7 })
          .from('.spot__photo > *', { scale: 1.15, duration: 0.9 }, '<')
          .from('.stars .i', { opacity: 0, scale: 0.4, rotate: -30, stagger: 0.06, duration: 0.4 }, '<0.15')
          .from('.spot__text', { opacity: 0, y: 24, duration: 0.6 }, '<0.05')
          .from('.spot__quote figcaption', { opacity: 0, y: 12, duration: 0.5 }, '<0.15');
    }, slide);
    return () => ctx.revert();
  }, [active]);

  const select = (i: number, focus = false) => {
    const j = (i + n) % n;
    setActive(j);
    const tab = tabs.current[j];
    if (focus) tab?.focus();
    tab?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const to = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: n - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); select(to, true); }
  };

  return (
    <div className="spot reveal" ref={root} role="region" aria-roledescription="carousel" aria-label="Student testimonials" onFocus={(e) => setHeld(e.target.matches(':focus-visible'))} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false); }}>
      {slides.map((s, i) => (
        <div className="spot__slide" key={i} id={`tslide-${i}`} role="tabpanel" aria-roledescription="slide" aria-live={playing ? 'off' : 'polite'} aria-labelledby={`ttab-${i}`} hidden={i !== active}>
          {s.body}
        </div>
      ))}
      {n > 1 && (
        <div className="spot__ctrl">
          <div className="spot__tabs" role="tablist" aria-label="Choose a testimonial" onKeyDown={onKeyDown}>
            {slides.map((s, i) => (
              <button key={i} className="avatar spot__tab" type="button" role="tab" id={`ttab-${i}`} aria-controls={`tslide-${i}`} aria-label={s.name} aria-selected={i === active} tabIndex={i === active ? 0 : -1} ref={(el) => { tabs.current[i] = el; }} onClick={() => select(i)}>
                {s.thumb}
              </button>
            ))}
          </div>
          <button className="spot__btn" type="button" aria-label={playing ? 'Pause auto-scroll' : 'Play auto-scroll'} onClick={() => setPlaying(!playing)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">{playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M5 3l8 5-8 5z" />}</svg>
          </button>
          <button className="spot__btn" type="button" aria-label="Previous testimonial" onClick={() => select(active - 1)}><Icon name="arrow" style={{ transform: 'scaleX(-1)' }} /></button>
          <button className="spot__btn" type="button" aria-label="Next testimonial" onClick={() => select(active + 1)}><Icon name="arrow" /></button>
        </div>
      )}
    </div>
  );
}
