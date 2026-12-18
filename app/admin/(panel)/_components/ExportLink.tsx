'use client';

import { useState, type MouseEvent, type ReactNode } from 'react';
import { sileo } from 'sileo';

/** CSV download link. Without JS it is a plain download; with JS it fetches first so a failed export shows an error toast instead of a broken file. */
export default function ExportLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const [busy, setBusy] = useState(false);

  async function onClick(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch(href);
      if (!res.ok) throw new Error(String(res.status));
      const name = /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') ?? '')?.[1] ?? 'export.csv';
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
      sileo.success({ title: 'CSV downloaded' });
    } catch {
      sileo.error({ title: 'Could not export the CSV. Check your connection and try again.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <a href={href} download onClick={onClick} aria-disabled={busy} className={`${className ?? ''} ${busy ? 'pointer-events-none opacity-60' : ''}`}>
      {children}
    </a>
  );
}
