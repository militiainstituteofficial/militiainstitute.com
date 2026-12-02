'use client';
import { useEffect, useState } from 'react';
import Icon from '@/app/components/Icon';
import { store } from '@/app/lib/dom';
import { track } from '@/app/lib/track/client';
import NavLink from '@/app/components/NavLink';

// Client: session-scoped dismiss. RevealObserver adds `intro-done` straight to #announce after the intro.
export default function AnnouncementBar({ title, body, icon }: { title: string; body: string; icon: string }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (store('session', 'militia-announce') === '1') setHidden(true);
    else track('banner_view', { banner: 'announcement-bar' });
  }, []);

  const dismiss = () => {
    setHidden(true);
    track('banner_close', { banner: 'announcement-bar' });
    store('session', 'militia-announce', '1');
    document.documentElement.classList.add('announce-off');
    document.querySelector<HTMLElement>('.nav__logo')?.focus();
  };

  return (
    <div className="announce" data-place="announce" data-banner="announcement-bar" id="announce" role="region" aria-label="Admissions announcement" hidden={hidden}>
      <div className="announce__inner">
        <Icon name={icon} />
        <strong>{title}</strong>
        {body && <span className="announce__more">· {body}</span>}
        <NavLink className="announce__btn hit" href="/application">Apply now <Icon name="arrow" /></NavLink>
      </div>
      <button className="announce__close" type="button" aria-label="Dismiss announcement" onClick={dismiss}><Icon name="x" /></button>
    </div>
  );
}
