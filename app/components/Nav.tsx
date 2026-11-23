'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Icon from '@/app/components/Icon';
import NavLink from '@/app/components/NavLink';
import { navLinks, type NavItem } from '@/app/data';
import { cx, prefersReducedMotion, type CSSVars, setInert, trapFocus } from '@/app/lib/dom';
import useOverlay from '@/app/lib/useOverlay';

// Scroll-spy: sections in page order, and the nav link each one highlights (null = none).
const spy: [string, string | null][] = [['#services', '#services'], ['#divisions', '#divisions'], ['#students', null], ['#testimonials', null], ['#contact', '#contact']];

// Client: smart-hide on scroll, scroll-spy active link, mobile menu sheet (focus trap, Esc, inert page).
export default function Nav() {
  const navRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastY = useRef(0);
  const pathname = usePathname();
  const home = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string | null>('#top');
  const sheet = useOverlay(300);
  const { hide } = sheet;

  useEffect(() => {
    lastY.current = scrollY;
    let tick = false;
    const onScroll = () => {
      tick = false;
      const y = scrollY;
      setScrolled(y > 20);
      if (!prefersReducedMotion() && Math.abs(y - lastY.current) > 6) {
        const down = y > lastY.current && y > 320;
        setHidden(down && !navRef.current?.contains(document.activeElement));
        lastY.current = y;
      }
      let current: string | null = '#top';
      spy.forEach(([id, href]) => {
        const sec = document.querySelector(id);
        if (sec && sec.getBoundingClientRect().top < innerHeight * 0.35) current = href;
      });
      setActive(current);
    };
    const onScrollEvt = () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } };
    addEventListener('scroll', onScrollEvt, { passive: true });
    onScroll();
    return () => removeEventListener('scroll', onScrollEvt);
  }, []);

  // Page locked + inert while the sheet is wanted open.
  useEffect(() => {
    if (!sheet.want) return;
    const el = sheetRef.current;
    document.documentElement.style.overflow = 'hidden';
    setInert(el, true);
    closeBtnRef.current?.focus();
    return () => {
      document.documentElement.style.overflow = '';
      setInert(el, false);
    };
  }, [sheet.want]);

  useEffect(() => {
    const mq = matchMedia('(min-width: 1101px)');
    const onChange = (m: MediaQueryListEvent) => { if (m.matches) hide(); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [hide]);

  // Home: scroll-spy decides ("/#services" -> "#services", "/" -> "#top"). Other routes: exact path match.
  const isActive = (l: NavItem) => (home ? active === (l.href === '/' ? '#top' : l.href.slice(1)) : l.href === pathname || pathname.startsWith(l.href + '/'));

  const closeSheet = (returnFocus = true) => {
    if (hide() && returnFocus) toggleRef.current?.focus();
  };

  return (
    <>
      <header
        className={cx('nav', scrolled && 'is-scrolled', hidden && 'is-hidden')}
        id="nav"
        ref={navRef}
        onFocus={() => setHidden(false)}
      >
        <div className="container nav__inner">
          <NavLink className="nav__logo" href="/" aria-label="Militia home"><Image src="/assets/logo.png" alt="Militia" width={201} height={54} sizes="201px" priority /></NavLink>
          <nav className="nav__links" aria-label="Primary">
            {navLinks.map((l) => {
              const on = isActive(l);
              return (
                <NavLink key={l.label} className={cx('ulink', on && 'is-active')} href={l.href} aria-current={on ? 'page' : undefined}>{l.label}</NavLink>
              );
            })}
          </nav>
          <a className="btn btn--sm btn--shimmer nav__cta" href="https://www.militiainstitute.com/application" data-magnetic>Apply now <Icon name="arrow" /></a>
          <button className="nav__toggle" type="button" aria-expanded={sheet.want} aria-controls="sheet" aria-label="Open menu" ref={toggleRef} onClick={sheet.show}><Icon name="menu" /></button>
        </div>
      </header>

      <div
        className={cx('sheet', sheet.open && 'is-open')}
        id="sheet"
        ref={sheetRef}
        hidden={sheet.hidden}
        onKeyDown={(e) => { if (e.key === 'Escape') closeSheet(); else if (sheetRef.current) trapFocus(sheetRef.current, e); }}
      >
        <div className="sheet__head">
          <Image src="/assets/logo.png" alt="" width={149} height={40} sizes="149px" />
          <button className="sheet__close" type="button" aria-label="Close menu" ref={closeBtnRef} onClick={() => closeSheet()}><Icon name="x" /></button>
        </div>
        <nav className="sheet__links" aria-label="Mobile">
          {navLinks.map((l, i) => (
            <NavLink key={l.label} href={l.href} style={{ '--i': i } as CSSVars} onClick={() => closeSheet(false)}>{l.label}</NavLink>
          ))}
        </nav>
        <div className="sheet__foot">
          <a className="btn" href="https://www.militiainstitute.com/application" onClick={() => closeSheet(false)}>Apply now <Icon name="arrow" /></a>
          <a className="tlink ulink hit" href="tel:+919562660320" onClick={() => closeSheet(false)}><Icon name="phone" /><span>Call +91 95626 60320</span></a>
        </div>
      </div>
    </>
  );
}
