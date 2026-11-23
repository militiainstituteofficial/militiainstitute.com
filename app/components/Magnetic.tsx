'use client';
import { useEffect } from 'react';
import { hasFinePointer, prefersReducedMotion } from '@/app/lib/dom';

// Client, renders nothing: primary CTAs ([data-magnetic]) lean toward the pointer (fine pointers only).
export default function Magnetic() {
  useEffect(() => {
    if (prefersReducedMotion() || !hasFinePointer()) return;
    const cleanups = [...document.querySelectorAll<HTMLElement>('[data-magnetic]')].map((b) => {
      const move = (e: PointerEvent) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width - 0.5) * 12).toFixed(1)}px`);
        b.style.setProperty('--my', `${(((e.clientY - r.top) / r.height - 0.5) * 12).toFixed(1)}px`);
      };
      const leave = () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); };
      b.addEventListener('pointermove', move);
      b.addEventListener('pointerleave', leave);
      return () => { b.removeEventListener('pointermove', move); b.removeEventListener('pointerleave', leave); };
    });
    return () => cleanups.forEach((c) => c());
  }, []);
  return null;
}
