'use client';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import Icon from '@/app/components/Icon';
import { prefersReducedMotion } from '@/app/lib/dom';

// Client: scroll-snap rail with prev/next, keyboard, mouse drag and a progress bar.
// The <li> testimonials are server-rendered children. Controls hide while the rail doesn't scroll.
export default function TestimonialRail({ children }: { children: ReactNode }) {
  const rail = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const [prevOff, setPrevOff] = useState(false);
  const [nextOff, setNextOff] = useState(false);
  const [ctrlHidden, setCtrlHidden] = useState(false);

  const behavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');
  const step = (r: HTMLUListElement) => {
    const li = r.querySelector('li');
    return li ? li.getBoundingClientRect().width + parseFloat(getComputedStyle(r).columnGap || '16') : r.clientWidth;
  };
  const go = (dir: number) => {
    const r = rail.current;
    if (r) r.scrollBy({ left: dir * step(r), behavior: behavior() });
  };

  useEffect(() => {
    const r = rail.current;
    if (!r) return;
    const sync = () => {
      const max = r.scrollWidth - r.clientWidth;
      setPrevOff(r.scrollLeft <= 4);
      setNextOff(r.scrollLeft >= max - 4);
      setCtrlHidden(max <= 1);
      bar.current?.style.setProperty('--tw', `${(r.clientWidth / r.scrollWidth) * 100}%`);
      bar.current?.style.setProperty('--tx', `${(r.scrollLeft / r.clientWidth) * 100}%`);
    };
    const onScroll = () => requestAnimationFrame(sync);
    const onMove = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.x;
      if (!d.moved && Math.abs(dx) > 4) { d.moved = true; r.classList.add('is-dragging'); }
      if (d.moved) r.scrollLeft = d.left - dx;
    };
    const onUp = () => {
      const d = drag.current;
      if (!d) return;
      drag.current = null;
      if (!d.moved) return;
      const left = r.scrollLeft;
      r.classList.remove('is-dragging');
      // Let snapping settle from where the drag ended
      r.scrollLeft = left;
      const s = step(r);
      r.scrollTo({ left: Math.round(left / s) * s, behavior: behavior() });
    };
    r.addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', sync);
    addEventListener('pointermove', onMove);
    addEventListener('pointerup', onUp);
    sync();
    return () => {
      r.removeEventListener('scroll', onScroll);
      removeEventListener('resize', sync);
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerup', onUp);
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const r = rail.current;
    if (e.target !== r) return;
    const map: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    if (map[e.key]) { e.preventDefault(); go(map[e.key]); }
    if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      r.scrollTo({ left: e.key === 'Home' ? 0 : r.scrollWidth, behavior: behavior() });
    }
  };

  // Mouse drag only (touch and trackpad already scroll natively)
  const onPointerDown = (e: ReactPointerEvent<HTMLUListElement>) => {
    const r = rail.current;
    if (r && e.pointerType === 'mouse' && e.button === 0) drag.current = { x: e.clientX, left: r.scrollLeft, moved: false };
  };

  return (
    <div className="trail-wrap">
      <ul className="trail" role="list" tabIndex={0} aria-label="Student testimonials, scroll horizontally" ref={rail} onKeyDown={onKeyDown} onPointerDown={onPointerDown}>
        {children}
      </ul>
      <div className="trail__ctrl" hidden={ctrlHidden}>
        <div className="trail__bar" aria-hidden="true" ref={bar}><span className="trail__thumb"></span></div>
        <button className="trail__btn" type="button" data-dir="-1" aria-label="Previous testimonials" disabled={prevOff} onClick={() => go(-1)}><Icon name="arrow" style={{ transform: 'scaleX(-1)' }} /></button>
        <button className="trail__btn" type="button" data-dir="1" aria-label="Next testimonials" disabled={nextOff} onClick={() => go(1)}><Icon name="arrow" /></button>
      </div>
    </div>
  );
}
