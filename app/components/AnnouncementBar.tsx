'use client';
import { useEffect, useState } from 'react';
import Icon from '@/app/components/Icon';
import { store } from '@/app/lib/dom';

// Client: session-scoped dismiss. RevealObserver adds `intro-done` straight to #announce after the intro.
export default function AnnouncementBar() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (store('session', 'militia-announce') === '1') setHidden(true);
  }, []);

  const dismiss = () => {
    setHidden(true);
    store('session', 'militia-announce', '1');
    document.querySelector<HTMLElement>('.nav__logo')?.focus();
  };

  return (
    <div className="announce" id="announce" role="region" aria-label="Announcement" hidden={hidden}>
      <div className="announce__inner">
        <Icon name="cap" />
        <strong>Admissions open for the new batch</strong>
        <span className="announce__more">· Diploma, Advanced &amp; Master Diploma in Smart Phone Engg</span>
        <a className="announce__btn hit" href="https://www.militiainstitute.com/application">Apply now <Icon name="arrow" /></a>
      </div>
      <button className="announce__close" type="button" aria-label="Dismiss announcement" onClick={dismiss}><Icon name="x" /></button>
    </div>
  );
}
