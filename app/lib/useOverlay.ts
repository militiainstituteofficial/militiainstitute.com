import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/app/lib/dom';

// Open/close with the same sequence main.js used: unhide, then add `is-open` two frames later;
// on close drop `is-open` and re-hide after the transition.
export default function useOverlay(closeMs: number) {
  const [want, setWant] = useState(false);
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState(false);
  const wantRef = useRef(false);

  const show = useCallback(() => { wantRef.current = true; setShown(true); setWant(true); }, []);
  const hide = useCallback(() => {
    if (!wantRef.current) return false;
    wantRef.current = false;
    setWant(false);
    return true;
  }, []);
  const isWanted = useCallback(() => wantRef.current, []);

  useEffect(() => {
    if (want) {
      let r2 = 0;
      const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setOpen(true)); });
      return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
    }
    setOpen(false);
    const t = setTimeout(() => setShown(false), prefersReducedMotion() ? 0 : closeMs);
    return () => clearTimeout(t);
  }, [want, closeMs]);

  return { hidden: !shown, open, want, show, hide, isWanted };
}
