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
          {/* Group headings: smaller and quieter than the links, not clickable. */}
          <h2 id={headingId} className="px-3 pb-1.5 text-[13px] font-semibold text-muted">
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
                className={`relative flex min-h-11 w-full items-center gap-3 group/nav rounded-btn py-1 pl-2 pr-3 text-sm transition-[background-color,color] duration-200 motion-reduce:transition-none ${FOCUS} ${
                  active ? 'bg-mist font-semibold text-blue-deep' : 'font-medium text-ink hover:bg-lab'
                }`}
              >
                {active && (
                  <span aria-hidden="true" className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-chip bg-blue" />
                )}
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-chip border transition-colors duration-200 ${
                    active ? 'border-blue/25 bg-white text-blue' : 'border-transparent text-body group-hover/nav:border-line group-hover/nav:bg-white group-hover/nav:text-blue-deep'
                  }`}
                >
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
