'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '@/app/lib/dom';

// Client: the CSS marquee eases to a pause on hover; the button pauses it for good (WCAG 2.2.2, hidden under reduced motion). Its item lists are server-rendered children.
export default function Marquee({ children }: { children: ReactNode }) {
  const marquee = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const m = marquee.current;
    const t = track.current;
    if (!m || !t || prefersReducedMotion() || !t.getAnimations) return;
    let raf = 0;
    const easeRate = (to: number) => {
      const anim = t.getAnimations()[0];
      if (!anim) return;
      cancelAnimationFrame(raf);
      const from = anim.playbackRate;
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / 700);
        anim.playbackRate = from + (to - from) * (1 - Math.pow(1 - p, 3));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const enter = () => easeRate(0);
    const leave = () => easeRate(1);
    m.addEventListener('mouseenter', enter);
    m.addEventListener('mouseleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      m.removeEventListener('mouseenter', enter);
      m.removeEventListener('mouseleave', leave);
    };
  }, []);

  return (
    <>
      <div className={paused ? 'marquee is-paused' : 'marquee'} ref={marquee}>
        <div className="marquee__track" ref={track}>{children}</div>
      </div>
      <button className="spot__btn marquee__pause" type="button" aria-pressed={paused} aria-label="Pause brand scrolling" onClick={() => setPaused(!paused)}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">{paused ? <path d="M5 3l8 5-8 5z" /> : <path d="M4 3h3v10H4zM9 3h3v10H9z" />}</svg>
      </button>
    </>
  );
}
