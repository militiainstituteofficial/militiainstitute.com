'use client';

import { useEffect, useRef, useState } from 'react';
import type { VideoTestimonial } from '@/app/lib/videoTestimonials';

type Reel = Pick<VideoTestimonial, 'id' | 'videoId'>;

const STAGGER_MS = 1500; // each reel starts this long after the one before it
const embed = (videoId: string, muted: boolean) =>
  `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0&${muted ? `mute=1&loop=1&playlist=${videoId}&controls=0&disablekb=1` : 'controls=1'}`;

/**
 * Student video testimonials as a swipeable row of 9:16 reels. Once the row scrolls into view each reel autoplays
 * muted and looping, one after another (staggered). Tapping a reel restarts it with sound and controls.
 * With reduced motion, nothing autoplays: reels show their thumbnail until tapped.
 */
export default function VideoReels({ reels }: { reels: Reel[] }) {
  const list = useRef<HTMLUListElement>(null);
  const [started, setStarted] = useState(0); // how many reels (from the left) have begun their muted autoplay
  const [withSound, setWithSound] = useState<string | null>(null); // id of the reel the visitor tapped

  useEffect(() => {
    const el = list.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timers: number[] = [];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      reels.forEach((_, i) => timers.push(window.setTimeout(() => setStarted((n) => Math.max(n, i + 1)), i * STAGGER_MS)));
    }, { threshold: 0.25 });
    io.observe(el);
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, [reels]);

  return (
    <ul ref={list} className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-4 md:mx-0 md:scroll-px-0 md:px-0" aria-label="Video testimonials">
      {reels.map((r, i) => {
        const sound = withSound === r.id, live = sound || i < started;
        return (
          <li key={r.id} className="w-[min(240px,70vw)] shrink-0 snap-start">
            <div className="relative aspect-[9/16] overflow-hidden rounded-card bg-navy">
              {/* eslint-disable-next-line @next/next/no-img-element -- YouTube's own thumbnail; Shorts thumbnails fill a 9:16 crop */}
              <img src={`https://i.ytimg.com/vi/${r.videoId}/hqdefault.jpg`} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
              {live && (
                <iframe
                  key={sound ? 'sound' : 'muted'}
                  className={`absolute inset-0 size-full ${sound ? '' : 'pointer-events-none'}`}
                  src={embed(r.videoId, !sound)}
                  title={`Student video testimonial ${i + 1}`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  tabIndex={sound ? 0 : -1}
                />
              )}
              {!sound && (
                <button type="button" onClick={() => setWithSound(r.id)} aria-label={`Play student video testimonial ${i + 1} with sound`} className="group absolute inset-0 size-full cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white">
                  {live ? (
                    <span aria-hidden="true" className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-navy/70 text-white transition-transform duration-300 group-hover:scale-110">
                      {/* muted speaker: tap for sound */}
                      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H3v6h3l5 4z" /><path d="m22 9-6 6M16 9l6 6" /></svg>
                    </span>
                  ) : (
                    <span aria-hidden="true" className="absolute top-1/2 left-1/2 grid size-16 -translate-1/2 place-items-center rounded-full bg-white/90 text-navy shadow-lg transition-transform duration-300 group-hover:scale-110">
                      <svg viewBox="0 0 24 24" className="ml-1 size-7 fill-current"><path d="M8 5.5v13l10.5-6.5z" /></svg>
                    </span>
                  )}
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
