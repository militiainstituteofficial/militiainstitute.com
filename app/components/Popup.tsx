'use client';
import { useEffect, useRef } from 'react';
import BannerImage from '@/app/components/BannerImage';
import type { BannerPhoto } from '@/app/lib/banners';
import Icon from '@/app/components/Icon';
import { courseNames, org, waLink } from '@/app/data';
import { cx, setInert, store, trapFocus } from '@/app/lib/dom';
import { useOverlays } from '@/app/components/Overlays';
import useOverlay from '@/app/lib/useOverlay';
import { track } from '@/app/lib/track/client';
import NavLink from '@/app/components/NavLink';

// Client: first-visit admissions popup (localStorage flag, focus trap, Esc, backdrop click, focus restored).
// Boot waits for the hero intro (RevealObserver sets it); closing it asks the corner toast to show.
// When turned off in admin it renders nothing but still hands over to the corner toast.
export default function Popup({ enabled, title, body, photo }: { enabled: boolean; title: string; body: string; photo: BannerPhoto | null }) {
  const modal = useOverlay(320);
  const { show, hide } = modal;
  const modalRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const { intro, askToast } = useOverlays();

  // Once the hero intro is under way: open after it settles, or hand over to the corner toast
  // (popup off, already seen, mobile viewport, or the mobile menu sheet is open).
  useEffect(() => {
    if (intro === null) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(setTimeout(() => {
      if (!enabled || matchMedia('(max-width: 767px)').matches || store('local', 'militia-popup-seen') === '1' || !document.getElementById('sheet')?.hidden) {
        timers.push(setTimeout(askToast, 1500));
      } else {
        opener.current = document.activeElement;
        store('local', 'militia-popup-seen', '1');
        show();
        track('banner_view', { banner: 'welcome-popup' });
      }
    }, intro + 1200));
    return () => timers.forEach(clearTimeout);
  }, [intro, show, enabled, askToast]);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  // Page locked + inert while the popup is wanted open.
  useEffect(() => {
    if (!modal.want) return;
    const el = modalRef.current;
    document.documentElement.style.overflow = 'hidden';
    setInert(el, true);
    closeRef.current?.focus();
    return () => {
      document.documentElement.style.overflow = '';
      setInert(el, false);
    };
  }, [modal.want]);

  const close = () => {
    if (!hide()) return;
    track('banner_close', { banner: 'welcome-popup' });
    const o = opener.current;
    if (o instanceof HTMLElement && o !== document.body && document.contains(o)) o.focus();
    toastTimer.current = setTimeout(askToast, 4000);
  };

  if (!enabled) return null;

  return (
    <div
      data-place="popup"
      data-banner="welcome-popup"
      className={cx('modal', modal.open && 'is-open')}
      id="modal"
      ref={modalRef}
      hidden={modal.hidden}
      onKeyDown={(e) => { if (e.key === 'Escape') close(); else if (cardRef.current) trapFocus(cardRef.current, e); }}
    >
      <div className="modal__backdrop" onClick={close}></div>
      <div className="modal__card" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-desc" ref={cardRef}>
        <div className="modal__photo">
          <BannerImage src={photo?.src ?? '/assets/hero-institution.webp'} alt={photo ? photo.alt : 'Militia institute reception'} x={photo?.x} y={photo?.y} zoom={photo?.zoom} sizes="(max-width: 700px) 100vw, 360px" />
          <span className="tag tag--light modal__badge">New batch</span>
          <p className="modal__caption"><strong>{org.name}</strong>{org.locality}, {org.district}</p>
        </div>
        <div className="modal__body">
          <button className="modal__close" type="button" aria-label="Close" ref={closeRef} onClick={close}><Icon name="x" /></button>
          <p className="chip chip--dot">Admissions open</p>
          <h2 id="modal-title">{title}</h2>
          <p id="modal-desc">{body}</p>
          <ul className="modal__list">
            {courseNames.map((c) => (
              <li key={c}><span className="ck"><Icon name="check" /></span>{c}</li>
            ))}
          </ul>
          <div className="modal__btns">
            <NavLink className="btn btn--lg btn--shimmer" href="/application">Apply now <Icon name="arrow" /></NavLink>
            <a className="tlink ulink hit" href={waLink()} rel="noopener" target="_blank"><Icon name="wa" /><span>WhatsApp us</span></a>
          </div>
        </div>
      </div>
    </div>
  );
}
