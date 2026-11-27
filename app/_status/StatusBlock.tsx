import type { ReactNode } from 'react';

// Shared body for the 404 and error pages: a big status mark, plain words, and a way onward.
export default function StatusBlock({ mark, title, children, actions }: { mark: string; title: string; children: ReactNode; actions: ReactNode }) {
  return (
    <section aria-labelledby="status-title" className="mx-auto grid w-full max-w-page gap-8 px-gutter pt-16 pb-24 md:grid-cols-12 md:items-end md:pt-24 md:pb-32">
      <p aria-hidden="true" className="text-[clamp(6rem,22vw,13rem)] leading-[.8] font-semibold tracking-[-.06em] text-mist md:col-span-5">{mark}</p>
      <div className="md:col-span-7">
        <h1 id="status-title" className="text-h2 text-balance text-ink">{title}</h1>
        <div className="mt-4 max-w-prose text-lead text-pretty text-body">{children}</div>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">{actions}</div>
      </div>
    </section>
  );
}
