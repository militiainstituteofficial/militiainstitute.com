'use client';
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Icon from '@/app/components/Icon';
import { courses } from '@/app/data';
import { cx, EVT, setInert, store, trapFocus } from '@/app/lib/dom';
import useOverlay from '@/app/lib/useOverlay';
import { track } from '@/app/lib/track/client';

// Client: first-visit admissions popup (localStorage flag, focus trap, Esc, backdrop click, focus restored).
// Boot waits for the intro event from RevealObserver; closing it asks Toast to show via EVT.toast.
export default function Popup() {
  const modal = useOverlay(320);
  const { show, hide } = modal;
  const modalRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<Element | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showToast = () => window.dispatchEvent(new Event(EVT.toast));

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const onIntro = (e: Event) => {
      if (!(e instanceof CustomEvent)) return;
      timers.push(setTimeout(() => {
        if (store('local', 'militia-popup-seen') === '1' || !document.getElementById('sheet')?.hidden) {
          timers.push(setTimeout(showToast, 1500));
        } else {
          opener.current = document.activeElement;
          store('local', 'militia-popup-seen', '1');
          show();
          track('banner_view', { banner: 'welcome-popup' });
        }
      }, e.detail + 1200));
    };
    window.addEventListener(EVT.intro, onIntro);
    return () => {
      window.removeEventListener(EVT.intro, onIntro);
      timers.forEach(clearTimeout);
      clearTimeout(toastTimer.current);
    };
  }, [show]);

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
    toastTimer.current = setTimeout(showToast, 4000);
  };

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
          <Image src="/assets/hero-institution.webp" alt="Militia institute reception" width={1600} height={900} sizes="(max-width: 700px) 100vw, 520px" />
          <span className="tag tag--light modal__badge">New batch</span>
          <p className="modal__caption"><strong>Militia Smartphone Institute</strong>Mavelikara, Alappuzha</p>
        </div>
        <div className="modal__body">
          <button className="modal__close" type="button" aria-label="Close" ref={closeRef} onClick={close}><Icon name="x" /></button>
          <p className="chip chip--dot">Admissions open</p>
          <h2 id="modal-title">Admissions are open for our new batch.</h2>
          <p id="modal-desc">Join Kerala’s hands-on mobile technician course and start your career in smartphone repair.</p>
          <ul className="modal__list">
            {courses.map((c) => (
              <li key={c}><span className="ck"><Icon name="check" /></span>{c}</li>
            ))}
          </ul>
          <div className="modal__btns">
            <a className="btn btn--lg btn--shimmer" href="/application">Apply now <Icon name="arrow" /></a>
            <a className="tlink ulink hit" href="https://wa.me/919562660320" rel="noopener" target="_blank"><Icon name="wa" /><span>WhatsApp us</span></a>
          </div>
        </div>
      </div>
    </div>
  );
}
