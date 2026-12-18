'use client';

import { useId } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_GROUPS, navItemFor } from '@/app/admin/_components/nav';
import NavIcon from '@/app/admin/(panel)/_components/NavIcon';
import { FOCUS } from '@/app/admin/(panel)/_components/ui/styles';

export default function NavList({ onNavigate, label = 'Admin' }: { onNavigate?: () => void; label?: string }) {
  const pathname = usePathname();
  const uid = useId();

  return (
    <nav aria-label={label}>
      {NAV_GROUPS.map((group, i) => {
        const headingId = `${uid}-nav-${i}`;
        return (
        <div key={group.label} className={i > 0 ? 'mt-6' : ''}>
          {/* Group headings: small caps-style label, muted, not clickable, so they read differently from links. */}
          <h2 id={headingId} className="px-3 pb-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            {group.label}
          </h2>
          <ul aria-labelledby={headingId} className="space-y-0.5">
          {group.items.map((item) => {
            const active = navItemFor(pathname)?.href === item.href;
            return (
              <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-11 w-full items-center lg:min-h-10 gap-3 group/nav rounded-btn px-3 text-sm transition-[background-color,color] duration-200 ${FOCUS} ${
                  active ? 'bg-mist font-semibold text-blue-deep' : 'font-medium text-ink hover:bg-lab motion-reduce:transition-none'
                }`}
              >
                {active && (
                  <span aria-hidden="true" className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-chip bg-blue" />
                )}
                <span className={`transition-colors duration-200 ${active ? 'text-blue' : 'text-body group-hover/nav:text-ink'}`}>
                  <NavIcon href={item.href} />
                </span>
                <span className="min-w-0 truncate">{item.name}</span>
              </Link>
              </li>
            );
          })}
          </ul>
        </div>
        );
      })}
    </nav>
  );
}
