'use client';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '@/app/lib/dom';

gsap.registerPlugin(ScrollTrigger);

// Client: scroll-scrubbed vertical timeline. Expects children: .tl-fill (the blue line) and .tl-step items, each with a
// .tl-node and a .tl-body. The line fills as the list passes mid-screen; each node lights up and its body slides in when
// the line reaches it. Server markup is the final state, so no-JS and reduced motion see everything.
export default function ScrollTimeline({ children, className }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    if (!root.current || prefersReducedMotion()) return;
    // GSAP tweens real colour values, so read the theme tokens instead of hardcoding them.
    const css = getComputedStyle(document.documentElement);
    const ctx = gsap.context(() => {
        gsap.fromTo('.tl-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', transformOrigin: 'top', scrollTrigger: { trigger: root.current, start: 'top 60%', end: 'bottom 60%', scrub: 0.4 } });
        gsap.utils.toArray<HTMLElement>('.tl-step').forEach((step) => {
          gsap.timeline({ scrollTrigger: { trigger: step, start: 'top 60%', toggleActions: 'play none none reverse' } })
            .from(step.querySelector('.tl-node'), { backgroundColor: css.getPropertyValue('--border').trim(), color: css.getPropertyValue('--body').trim(), scale: 0.6, duration: 0.45, ease: 'back.out(2)' })
            .from(step.querySelector('.tl-body'), { opacity: 0, x: 40, duration: 0.7, ease: 'power3.out' }, '<0.05');
        });
    }, root);
    return () => ctx.revert();
  }, []);
  return <ol ref={root} className={`relative list-none ${className ?? ''}`}>{children}</ol>;
}
