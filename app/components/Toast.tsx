'use client';
import { useEffect, useRef } from 'react';
import Icon from '@/app/components/Icon';
import { cx, EVT, store } from '@/app/lib/dom';
import useOverlay from '@/app/lib/useOverlay';
import { track } from '@/app/lib/track/client';

// Client: corner toast. Shown on the EVT.toast event (sent by Popup); auto-hides after 12s,
// pausing while hovered or focused. Dismissing stores a session flag.
export default function Toast() {
  const toast = useOverlay(400);
  const { show, hide, isWanted } = toast;
  const el = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const remaining = useRef(12000);
  const startedAt = useRef(0);
  const paused = useRef(false);

  const hideToast = (dismissed: boolean) => {
    clearTimeout(timer.current);
    if (dismissed) { store('session', 'militia-toast', '1'); track('banner_close', { banner: 'corner-toast' }); }
    hide();
  };
  const startTimer = () => {
    paused.current = false;
    startedAt.current = Date.now();
    timer.current = setTimeout(() => hideToast(false), remaining.current);
  };
  const pauseTimer = () => {
    if (paused.current) return;
    paused.current = true;
    clearTimeout(timer.current);
    remaining.current -= Date.now() - startedAt.current;
  };
  const resumeTimer = (next: Element | null) => {
    const node = el.current;
    if (paused.current && node && !node.matches(':hover') && !node.contains(next)) startTimer();
  };

  // Keep latest handlers reachable from the one-time event listener below.
  const showRef = useRef<() => void>(() => {});
  useEffect(() => {
    showRef.current = () => {
      if (store('session', 'militia-toast') === '1' || isWanted()) return;
      show();
      track('banner_view', { banner: 'corner-toast' });
      remaining.current = 12000;
      startTimer();
    };
  });
  useEffect(() => {
    const onShow = () => showRef.current();
    window.addEventListener(EVT.toast, onShow);
    return () => {
      window.removeEventListener(EVT.toast, onShow);
      clearTimeout(timer.current);
    };
  }, []);

  // Reserve room for the floating WhatsApp button while the toast is up.
  useEffect(() => {
    const node = el.current;
    if (!toast.want || !node) return;
    document.documentElement.style.setProperty('--toast-h', `${node.offsetHeight + 16}px`);
    return () => document.documentElement.style.setProperty('--toast-h', '0px');
  }, [toast.want]);

  return (
    <aside
      data-place="toast"
      data-banner="corner-toast"
      className={cx('toast', toast.open && 'is-open')}
      id="toast"
      aria-label="New batch"
      hidden={toast.hidden}
      ref={el}
      onMouseEnter={pauseTimer}
      onMouseLeave={() => resumeTimer(document.activeElement)}
      onFocus={pauseTimer}
      onBlur={(e) => resumeTimer(e.relatedTarget)}
    >
      <div className="toast__head">
        <span className="toast__icon"><Icon name="cap" /></span>
        <span className="chip">New batch</span>
        <button className="toast__close" type="button" aria-label="Dismiss" onClick={() => hideToast(true)}><Icon name="x" /></button>
      </div>
      <h2>New batch starting soon</h2>
      <p>Admissions are open for the Diploma, Advanced and Master Diploma courses.</p>
      <div className="toast__btns">
        <a className="btn btn--sm" href="/application">Apply now <Icon name="arrow" /></a>
        <a className="toast__call ulink hit" href="tel:+919562660320">Call +91 95626 60320</a>
      </div>
    </aside>
  );
}
