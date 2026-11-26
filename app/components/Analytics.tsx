'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useReportWebVitals } from 'next/web-vitals';
import { track } from '@/app/lib/track/client';

// Stable reference: Next re-reports metrics when the callback identity changes.
const onVital = (m: { name: string; value: number; rating?: string }) =>
  track('web_vital', { metric: m.name, value: Math.round(m.value * 1000) / 1000, rating: m.rating ?? '' });

const place = (el: Element) => el.closest<HTMLElement>('[data-place]')?.dataset.place ?? 'inline';

function onClick(e: MouseEvent) {
  const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href]') : null;
  if (!a) return;
  let u: URL;
  try { u = new URL(a.href, location.href); } catch { return; }
  const p = place(a);
  const banner = a.closest<HTMLElement>('[data-banner]')?.dataset.banner;
  const course = a.closest<HTMLElement>('[data-course]')?.dataset.course;
  if (u.protocol === 'tel:') track('call_click', { place: p });
  else if (u.protocol === 'mailto:') track('email_click', { place: p });
  else if (u.host === 'wa.me') track('whatsapp_click', course ? { place: p, course } : { place: p });
  else if (/(^|\.)maps\.google\./.test(u.host)) track('maps_click', { place: p });
  else if (u.origin === location.origin && u.pathname === '/application') track('apply_click', { place: p });
  if (banner) track('banner_click', { banner });
}

export default function Analytics() {
  const pathname = usePathname();
  const last = useRef<string | null>(null);
  useReportWebVitals(onVital);

  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    track('page_view');
    const slug = /^\/courses\/([^/]+)$/.exec(pathname)?.[1];
    if (slug) track('course_view', { course: slug });
  }, [pathname]);

  useEffect(() => {
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}
