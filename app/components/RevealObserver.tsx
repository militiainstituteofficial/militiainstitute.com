'use client';
import { useEffect } from 'react';
import { prefersReducedMotion } from '@/app/lib/dom';
import { useOverlays } from '@/app/components/Overlays';

type Word = { html: string } | { t: string; cls: string };

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Client, renders nothing. Keeps every section a server component: it drives the scroll-reveal
// motion on the server-rendered markup by class/attribute (.split, .reveal, .clip, .stats,
// .reveal-group, data-count, ...), plus the lazy-image fade and the page intro
// (announce -> nav -> H1 lines -> collage). Once the intro starts it reports how long it runs (setIntro), which Popup waits on.
export default function RevealObserver() {
  const { setIntro } = useOverlays();
  useEffect(() => {
    const root = document.documentElement;
    const reduced = prefersReducedMotion();
    const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s);
    const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => [...c.querySelectorAll<T>(s)];
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (fn: () => void, ms: number) => {
      const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
      timers.add(id);
    };
    const cleanups: (() => void)[] = [];
    let cancelled = false;

    /* Lazy images fade in once decoded */
    $$<HTMLImageElement>('img[loading="lazy"]').forEach((img) => {
      if (img.complete) return;
      img.classList.add('fade-img');
      const done = () => img.classList.add('is-decoded');
      const onLoad = () => (img.decode ? img.decode().then(done, done) : done());
      img.addEventListener('load', onLoad, { once: true });
      img.addEventListener('error', done, { once: true });
      cleanups.push(() => { img.removeEventListener('load', onLoad); img.removeEventListener('error', done); });
    });

    /* Masked line reveal */
    function splitLines(el: HTMLElement) {
      if (!el.dataset.orig) el.dataset.orig = el.innerHTML;
      const words: (Word | null)[] = [];
      const walk = (node: Node, cls: string): void => node.childNodes.forEach((n) => {
        if (n.nodeType === 3) {
          (n.textContent ?? '').split(/(\s+)/).forEach((t) => {
            if (!t) return;
            words.push(/^\s+$/.test(t) ? null : { t, cls });
          });
        } else if (n instanceof Element && n.classList.contains('hchip')) words.push({ html: n.outerHTML }); // inline photo chip stays atomic
        else if (n instanceof Element) walk(n, n.className || cls);
      });
      walk(el, '');
      el.innerHTML = words.map((w) => (!w ? ' ' : 'html' in w ? `<span class="wd">${w.html}</span>` : `<span class="wd ${w.cls}">${esc(w.t)}</span>`)).join('');
      const lines: string[][] = [];
      let top: number | null = null;
      $$('.wd', el).forEach((s) => {
        if (top === null || Math.abs(s.offsetTop - top) > 4) { lines.push([]); top = s.offsetTop; }
        lines[lines.length - 1].push(s.outerHTML);
      });
      el.innerHTML = lines.map((ws, i) => `<span class="line"><span class="line__in" style="--l:${i}">${ws.join(' ')}</span></span>`).join('');
      el.classList.add('is-split');
      return lines.length;
    }
    function revealLines(el: HTMLElement) {
      if (reduced) { el.classList.add('is-split', 'in'); return 0; }
      const n = splitLines(el);
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
      const total = 900 + (n - 1) * 80 + 100;
      // Restore the authored markup afterwards so text reflows naturally on resize.
      later(() => { el.innerHTML = el.dataset.orig ?? ''; }, total);
      return total;
    }
    // If the effect is torn down mid-reveal (Strict Mode, unmount), put split headings back.
    cleanups.push(() => $$('[data-orig]').forEach((el) => { el.innerHTML = el.dataset.orig ?? ''; }));

    /* Count-up (for [data-count]; other values just fade) */
    function countUp(el: HTMLElement) {
      const to = parseFloat(el.dataset.count ?? '');
      const suffix = el.dataset.suffix || '';
      if (isNaN(to) || reduced) { if (!isNaN(to)) el.textContent = to + suffix; return; }
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / 1600);
        el.textContent = Math.round(to * (1 - Math.pow(2, -10 * p))) + suffix;
        if (p < 1) requestAnimationFrame(tick); else el.textContent = to + suffix;
      };
      requestAnimationFrame(tick);
    }

    /* Featured testimonial: words + stars animate in */
    const fq = $('.tfeat [data-featured] > .quote');
    if (fq && !reduced) {
      const q = $('.quote__text', fq);
      if (q) q.innerHTML = (q.textContent ?? '').trim().split(/\s+/).map((w, i) => `<span class="w" style="--w:${i}">${esc(w)}</span>`).join(' ');
      $$<SVGElement>('.stars .i', fq).forEach((s, i) => s.style.setProperty('--s', String(i)));
    }

    /* Stagger indices */
    $$('.reveal-group').forEach((g) => $$(':scope > .reveal', g).forEach((el, i) => el.style.setProperty('--i', String(i))));
    $$('section').forEach((sec) => $$('.clip', sec).forEach((el, i) => {
      if (!el.closest('.hero')) el.style.setProperty('--d', `${i * 120}ms`);
    }));

    function show(el: HTMLElement): void {
      if (el.classList.contains('split')) { revealLines(el); return; }
      el.classList.add('in');
      if (el.classList.contains('reveal')) {
        const i = parseInt(getComputedStyle(el).getPropertyValue('--i'), 10) || 0;
        // Hand transform back to the element's own hover transitions once revealed.
        later(() => { el.classList.remove('reveal', 'in'); el.style.removeProperty('--i'); }, reduced ? 0 : 760 + i * 70);
      }
      if (el.classList.contains('clip')) {
        const d = parseInt(el.style.getPropertyValue('--d'), 10) || 0;
        later(() => el.classList.add('done'), reduced ? 0 : 1150 + d);
      }
      if (el.classList.contains('stats')) $$('.stat-num', el).forEach((n) => { n.classList.add('in'); if (n.dataset.count) countUp(n); });
      if (el === fq) el.classList.add('lit');
      $$('.clip', el).forEach(show);
    }

    const targets = $$('.split, .reveal, .clip, .stats')
      .filter((el) => !el.closest('.hero') || el.closest('.features'))
      .filter((el) => !el.classList.contains('clip') || !el.parentElement?.closest('.reveal')); // nested clips are shown by their card
    if (fq) targets.push(fq);
    // A fully clipped element never "intersects", so clip targets are watched through their parent.
    const watch = new Map<Element, HTMLElement>(targets.map((el): [Element, HTMLElement] => [el.classList.contains('clip') ? (el.parentElement ?? el) : el, el]));
    if ('IntersectionObserver' in window) {
      const done = (w: Element) => { io.unobserve(w); const t = watch.get(w); watch.delete(w); if (t) show(t); };
      const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) done(e.target); }),
        { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
      watch.forEach((_, w) => io.observe(w));
      // Fast jumps (anchor links) can skip past elements without an intersection: reveal anything above the fold.
      // rAF-throttled and dropped once everything is revealed, so it never competes with smooth scrolling.
      let sweep = false;
      let sweepRaf = 0;
      const onSweep = () => {
        if (sweep) return;
        sweep = true;
        sweepRaf = requestAnimationFrame(() => {
          sweep = false;
          watch.forEach((_, w) => { if (w.getBoundingClientRect().bottom < 0) done(w); });
          if (!watch.size) removeEventListener('scroll', onSweep);
        });
      };
      addEventListener('scroll', onSweep, { passive: true });
      cleanups.push(() => { io.disconnect(); removeEventListener('scroll', onSweep); cancelAnimationFrame(sweepRaf); });
    } else targets.forEach(show);

    /* Intro: announce -> nav -> H1 lines -> collage */
    async function intro(): Promise<number | null> {
      await Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), wait(1500)]);
      if (cancelled) return null;
      root.classList.add('is-loaded');
      requestAnimationFrame(() => $('#announce')?.classList.add('intro-done'));
      if (reduced) {
        $$('.hero .split, .hero .fade-up, .hero .clip').forEach((el) => el.classList.add('in', 'is-split', 'done'));
        return 0;
      }
      await wait(120);
      if (cancelled) return null;
      const title = $('#hero-title');
      if (title) revealLines(title);
      $$('.hero__copy .fade-up').forEach((el, i) => { el.style.setProperty('--d', `${300 + i * 90}ms`); el.classList.add('in'); });
      $$('.collage .clip').forEach((el, i) => { el.style.setProperty('--d', `${200 + i * 120}ms`); show(el); });
      const fc = $('.float-card');
      if (fc) { fc.style.setProperty('--d', '750ms'); fc.classList.add('in'); }
      return 1300;
    }
    intro().then((ms) => {
      if (ms !== null && !cancelled) setIntro(ms);
    });

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
      cleanups.forEach((c) => c());
    };
  }, []);

  return null;
}
