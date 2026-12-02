'use client';
import { useLayoutEffect, useRef } from 'react';

const MIN_MS = 1000; // once the splash is shown, keep it up at least this long
const SHOWN_MS = 150; // matches the .splash fade-in delay: faster loads never showed it

// Branded splash shown while a route's server content streams in (first load and navigations).
export default function Loading() {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const start = performance.now();
    const el = ref.current;
    return () => {
      const elapsed = performance.now() - start;
      if (!el || elapsed < SHOWN_MS || elapsed >= MIN_MS) return;
      // React is unmounting the fallback; leave a copy over the new page until MIN_MS is reached.
      // The copy starts at the original's current opacity: jumping a half-faded-in splash to full white was the flash.
      const opacity = getComputedStyle(el).opacity;
      const hold = el.cloneNode(true) as HTMLElement;
      hold.classList.add('splash--hold');
      hold.style.opacity = opacity;
      document.body.appendChild(hold);
      void hold.offsetWidth; // commit the start opacity so the fade-out transitions from it
      // Still fading in: fade straight out instead of holding a barely-visible splash.
      setTimeout(() => {
        hold.style.opacity = '';
        hold.classList.add('splash--out');
        setTimeout(() => hold.remove(), 400);
      }, opacity === '1' ? MIN_MS - elapsed : 0);
    };
  }, []);

  return (
    <div ref={ref} className="splash" role="status" aria-label="Loading">
      {/* img, not object: the cloned copy paints from cache instead of reloading blank */}
      <img src="/assets/loader.svg" alt="" className="splash__mark" />
    </div>
  );
}
