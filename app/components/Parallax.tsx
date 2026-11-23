'use client';
import { useEffect } from 'react';
import { hasFinePointer, prefersReducedMotion } from '@/app/lib/dom';

// Client, renders nothing: light scroll parallax on [data-parallax] (fine pointers only).
export default function Parallax() {
  useEffect(() => {
    const px = [...document.querySelectorAll<HTMLElement>('[data-parallax]')];
    if (prefersReducedMotion() || !hasFinePointer() || !px.length) return;
    let ticking = false;
    let raf = 0;
    const update = () => {
      ticking = false;
      const vh = innerHeight;
      px.forEach((el) => {
        const parent = el.parentElement;
        if (!parent) return;
        const r = parent.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2)));
        el.style.transform = `translate3d(0, ${(-p * Number(el.dataset.parallax)).toFixed(1)}px, 0)`;
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; raf = requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);
  return null;
}
