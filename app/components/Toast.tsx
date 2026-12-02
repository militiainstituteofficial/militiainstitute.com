'use client';
import { useEffect, useRef, useState } from 'react';
import BannerImage from '@/app/components/BannerImage';
import type { BannerPhoto } from '@/app/lib/banners';
import Icon from '@/app/components/Icon';
import { cx, store, type CSSVars } from '@/app/lib/dom';
import { useOverlays } from '@/app/components/Overlays';
import useOverlay from '@/app/lib/useOverlay';
import { track } from '@/app/lib/track/client';
import { MONTHS } from '@/app/lib/date';
import { org, tel } from '@/app/data';
import NavLink from '@/app/components/NavLink';

// Client: corner toast. Shown when Popup asks (askToast, after it closes or is skipped); auto-hides after 12s,
// pausing while hovered or focused. Dismissing stores a session flag.
// Once it has been seen this session, a megaphone button stays in the corner to bring it back
// (no auto-hide when opened that way). `badge` is "New" / "Ends soon" / "Last day" from the banner's dates.
// A thin bar along the bottom shows the auto-hide countdown and freezes while paused.
const AUTO_MS = 12000;

export default function Toast({ title, body, icon, badge, endsOn, photo }: { title: string; body: string; icon: string; badge: string | null; endsOn: string | null; photo: BannerPhoto | null }) {
  const toast = useOverlay(400);
  const { show, hide, isWanted } = toast;
  const el = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const remaining = useRef(AUTO_MS);
  // Countdown bar: null when the toast was opened by hand (no auto-hide).
  const [clock, setClock] = useState<{ run: number; paused: boolean } | null>(null);
  const startedAt = useRef(0);
  const paused = useRef(false);
  const manual = useRef(false);
  const [seen, setSeen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);

  useEffect(() => {
    if (store('session', 'militia-toast-seen') === '1' || store('session', 'militia-toast') === '1') setSeen(true);
  }, []);

  const hideToast = (dismissed: boolean) => {
    clearTimeout(timer.current);
    if (dismissed) { store('session', 'militia-toast', '1'); track('banner_close', { banner: 'corner-toast' }); }
    // Hand focus back to the launcher only if focus was inside the toast (not on an auto-hide).
    refocus.current = !!el.current?.contains(document.activeElement);
    hide();
  };
  const startTimer = () => {
    paused.current = false;
    setClock((c) => c && { ...c, paused: false });
    startedAt.current = Date.now();
    timer.current = setTimeout(() => hideToast(false), remaining.current);
  };
  const pauseTimer = () => {
    if (paused.current) return;
    paused.current = true;
    setClock((c) => c && { ...c, paused: true });
    clearTimeout(timer.current);
    remaining.current -= Date.now() - startedAt.current;
  };
  const resumeTimer = (next: Element | null) => {
    const node = el.current;
    if (manual.current) return;
    if (paused.current && node && !node.matches(':hover') && !node.contains(next)) startTimer();
  };

  // Keep latest handlers reachable from the one-time event listener below.
  const showRef = useRef<() => void>(() => {});
  useEffect(() => {
    showRef.current = () => {
      // Auto-show once per session (dismissed or already shown); after that the launcher brings it back.
      if (store('session', 'militia-toast') === '1' || store('session', 'militia-toast-seen') === '1' || isWanted()) return;
      manual.current = false;
      store('session', 'militia-toast-seen', '1');
      setSeen(true);
      show();
      track('banner_view', { banner: 'corner-toast' });
      remaining.current = AUTO_MS;
      setClock((c) => ({ run: (c?.run ?? 0) + 1, paused: false }));
      startTimer();
    };
  });
  const { toastAsks, setLift } = useOverlays();
  useEffect(() => { if (toastAsks) showRef.current(); }, [toastAsks]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const reopen = () => {
    if (isWanted()) return;
    clearTimeout(timer.current);
    manual.current = true;
    setClock(null);
    show();
  };

  // Opened from the launcher: move focus in. Closed back: return focus to the launcher once it is back.
  useEffect(() => {
    if (toast.open && manual.current) closeRef.current?.focus();
  }, [toast.open]);
  useEffect(() => {
    if (toast.hidden && refocus.current) { refocus.current = false; launcherRef.current?.focus(); }
  }, [toast.hidden]);

  // Close on a press anywhere outside the card (or Esc), counted as a dismiss like the × button.
  // Presses on the launcher are ignored so they can't close and reopen in one go.
  const hideRef = useRef(hideToast);
  hideRef.current = hideToast;
  useEffect(() => {
    if (!toast.want) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!el.current?.contains(t) && !launcherRef.current?.contains(t)) hideRef.current(true);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') hideRef.current(true); };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [toast.want]);

  // Lift the floating WhatsApp button clear of the card while the toast is up.
  useEffect(() => {
    const node = el.current;
    if (!toast.want || !node) return;
    setLift('toast', node.offsetHeight + 16);
    return () => setLift('toast', 0);
  }, [toast.want, setLift]);

  return (
    <>
    <aside
      data-place="toast"
      data-banner="corner-toast"
      className={cx('toast', toast.open && 'is-open')}
      id="toast"
      aria-label="Offer notice"
      hidden={toast.hidden}
      ref={el}
      onMouseEnter={pauseTimer}
      onMouseLeave={() => resumeTimer(document.activeElement)}
      onFocus={pauseTimer}
      onBlur={(e) => resumeTimer(e.relatedTarget)}
    >
      <div className="toast__media">
        <BannerImage src={photo?.src ?? '/assets/hero-lab.webp'} alt="" x={photo?.x} y={photo?.y} zoom={photo?.zoom} eager sizes="(max-width: 600px) 100vw, 376px" />
        {badge && <span className="tag tag--light toast__badge">{badge}</span>}
        <button className="toast__close" type="button" aria-label="Dismiss" ref={closeRef} onClick={() => hideToast(true)}><Icon name="x" /></button>
      </div>
      <div className="toast__body">
        <span className="toast__icon" aria-hidden="true"><Icon name={icon} /></span>
        <h2>{title}</h2>
        {body && <p>{body}</p>}
        {endsOn && <p className="toast__until"><Icon name="clock" />Open until {+endsOn.slice(8, 10)} {MONTHS[+endsOn.slice(5, 7) - 1].slice(0, 3)}</p>}
        <div className="toast__btns">
          <NavLink className="btn btn--sm toast__cta" href="/application">Apply now <Icon name="arrow" /></NavLink>
          <a className="toast__call ulink hit" href={tel(org.phones[0])}><Icon name="phone" />Call us</a>
        </div>
      </div>
      {clock && <span key={clock.run} aria-hidden="true" className={cx('toast__timer', clock.paused && 'is-paused')} style={{ '--toast-ms': `${AUTO_MS}ms` } as CSSVars} />}
    </aside>
    {seen && toast.hidden && (
      <button type="button" className="toast-launcher" ref={launcherRef} onClick={reopen} aria-controls="toast" aria-expanded="false" aria-label={`Show announcement: ${title}${badge ? ` (${badge})` : ''}`}>
        <span className="toast-launcher__tip" aria-hidden="true">{badge && <em>{badge}</em>}<strong>{title}</strong></span>
        <span className="toast-launcher__btn">
          <Icon name="megaphone" />
          {badge && <span className="toast-launcher__dot" aria-hidden="true" />}
        </span>
      </button>
    )}
    </>
  );
}
