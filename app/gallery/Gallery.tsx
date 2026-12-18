'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import Icon from '@/app/components/Icon';
import TypeBadge from '@/app/events/TypeBadge';
import type { Photo } from '@/app/lib/gallery';

const BTN = 'grid size-11 place-items-center rounded-btn bg-white/10 text-xl text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-white';

// Client: category filter, masonry grid, and a native <dialog> lightbox (Esc closes, arrows step).
export default function Gallery({ photos }: { photos: Photo[] }) {
  const cats = ['All', ...new Set(photos.map((p) => p.cat))];
  const [cat, setCat] = useState('All');
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = cat === 'All' ? photos : photos.filter((p) => p.cat === cat);
  const current = open === null ? null : shown[open];

  const show = (i: number) => { setOpen(i); dialog.current?.showModal(); };
  const step = (d: number) => setOpen((i) => (i === null ? i : (i + d + shown.length) % shown.length));

  return (
    <>
      <div role="group" aria-label="Filter photos" className="flex flex-wrap gap-2">
        {cats.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={cat === c}
            onClick={() => setCat(c)}
            className="h-11 rounded-btn border border-line bg-white px-5 font-semibold text-navy transition-colors hover:border-blue aria-pressed:border-blue aria-pressed:bg-blue aria-pressed:text-white focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue"
          >
            {c}
          </button>
        ))}
      </div>

      <ul key={cat} className="mt-8 columns-1 gap-6 sm:columns-2 lg:columns-3">
        {shown.map((p, i) => (
          <li key={p.src} className="mb-6 break-inside-avoid motion-safe:animate-rise" style={{ animationDelay: `${i * 70}ms` }}>
            <button
              type="button"
              onClick={() => show(i)}
              aria-label={`Open photo: ${p.caption || p.alt}`}
              className="group relative block w-full overflow-hidden rounded-photo bg-navy shadow-card transition-[translate,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <Image src={p.src} alt={p.alt} width={p.width} height={p.height} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px" className="block h-auto w-full transition-transform duration-700 ease-out-expo group-hover:scale-104 motion-reduce:transition-none" />
              <span className="absolute top-4 left-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:opacity-100"><TypeBadge>{p.cat}</TypeBadge></span>
              {p.caption && (
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-navy/85 to-transparent p-5 pt-12 text-left font-semibold text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 max-sm:opacity-100">
                  {p.caption}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label="Photo viewer"
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}
        className="m-auto max-h-dvh w-full max-w-5xl border-0 bg-transparent p-4 outline-none backdrop:bg-navy/85 open:motion-safe:animate-rise"
      >
        {current && (
          <figure className="grid gap-4">
            <Image src={current.src} alt={current.alt} width={current.width} height={current.height} sizes="(max-width: 1024px) 100vw, 1024px" className="mx-auto block max-h-[75dvh] w-auto rounded-photo object-contain" />
            <figcaption className="flex flex-wrap items-center justify-between gap-4 text-white">
              <span className="grid">
                {current.caption && <span className="font-semibold">{current.caption}</span>}
                <span className="text-sm text-white/70 tabular-nums">{(open ?? 0) + 1} of {shown.length}</span>
              </span>
              <span className="flex gap-2">
                <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={BTN}><Icon name="arrow" className="rotate-180" /></button>
                <button type="button" onClick={() => step(1)} aria-label="Next photo" className={BTN}><Icon name="arrow" /></button>
                <button type="button" onClick={() => dialog.current?.close()} aria-label="Close" className={BTN}><Icon name="x" /></button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
