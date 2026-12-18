'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { usePanelPending } from '@/app/admin/(panel)/_components/PanelPending';

const SAFETY_MS = 15000;

function Bar() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const { pending } = usePanelPending();
  const [{ w, show }, set] = useState({ w: 0, show: false });
  const active = useRef(false);
  const timers = useRef<{ tick?: ReturnType<typeof setInterval>; safety?: ReturnType<typeof setTimeout>; end?: ReturnType<typeof setTimeout> }>({});
  const reduced = useRef(false);

  const clear = () => {
    clearInterval(timers.current.tick);
    clearTimeout(timers.current.safety);
    clearTimeout(timers.current.end);
  };
  const done = useCallback(() => {
    if (!active.current) return;
    active.current = false;
    clear();
    set({ w: 100, show: true });
    timers.current.end = setTimeout(() => {
      set((s) => ({ ...s, show: false }));
      timers.current.end = setTimeout(() => set({ w: 0, show: false }), 250);
    }, 200);
  }, []);
  const start = useCallback(() => {
    if (active.current) return;
    active.current = true;
    clear();
    set({ w: 15, show: true });
    if (!reduced.current) {
      // nprogress-style: each step covers a fraction of the remaining distance to 90%.
      timers.current.tick = setInterval(() => set((s) => ({ ...s, w: s.w + Math.max(0.5, (90 - s.w) * 0.08) })), 250);
    }
    timers.current.safety = setTimeout(done, SAFETY_MS);
  }, [done]);

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || !a.href || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.href === location.href) return;
      if (u.hash && u.pathname + u.search === location.pathname + location.search) return;
      start();
    };
    const onSubmit = (e: SubmitEvent) => {
      const f = e.target as HTMLFormElement;
      if (f.method === 'get' && !e.defaultPrevented) start();
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('submit', onSubmit, true);
    window.addEventListener('popstate', start);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('submit', onSubmit, true);
      window.removeEventListener('popstate', start);
      clear();
    };
  }, [start]);

  useEffect(() => (pending ? start() : done()), [pending, start, done]);
  useEffect(() => done(), [pathname, search, done]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] transition-opacity duration-200 ${show ? 'opacity-100' : 'opacity-0'}`}
    >
      <div
        className="h-full bg-blue shadow-[0_0_10px_var(--color-blue),0_0_4px_var(--color-blue)] motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-out"
        style={{ width: `${w}%` }}
      />
    </div>
  );
}

/** Theme-coloured top progress bar for admin navigations, filter transitions and GET form submits. */
export default function TopLoader() {
  return (
    <Suspense fallback={null}>
      <Bar />
    </Suspense>
  );
}
