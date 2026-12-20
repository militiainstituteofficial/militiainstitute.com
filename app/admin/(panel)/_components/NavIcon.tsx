// Admin icon family: 24px grid, 1.75 stroke, round caps and joins. Most glyphs carry one tinted
// shape (currentColor at 16%) as their second tone; plain UI glyphs (menu, close, arrows) stay single-tone.
const T = { fill: 'currentColor', fillOpacity: 0.16, stroke: 'none' } as const;

const ICONS = {
  overview: (
    <>
      <rect {...T} x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </>
  ),
  funnel: (
    <>
      <path {...T} d="M4 5h16l-3.6 4.5H7.6z" />
      <path d="M4 5h16l-6 7.5V18l-4 2v-7.5zM7.6 9.5h8.8" />
    </>
  ),
  applications: (
    <>
      <rect {...T} x="5" y="5" width="14" height="16" rx="1.5" />
      <path d="M8 5H6.5A1.5 1.5 0 005 6.5v13A1.5 1.5 0 006.5 21h11a1.5 1.5 0 001.5-1.5v-13A1.5 1.5 0 0017.5 5H16" />
      <rect x="8" y="3" width="8" height="4" rx="1" />
      <path d="M9 13.5l2 2 4-4" />
    </>
  ),
  sources: (
    <>
      <circle {...T} cx="6" cy="12" r="4" />
      <circle cx="6" cy="12" r="2.25" />
      <circle cx="18" cy="6" r="2.25" />
      <circle cx="18" cy="18" r="2.25" />
      <path d="M8 11l8-4M8 13l8 4" />
    </>
  ),
  banners: (
    <>
      <rect {...T} x="11.5" y="9.5" width="7" height="6.5" rx="1" />
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <path d="M3 8h18" />
      <rect x="11.5" y="9.5" width="7" height="6.5" rx="1" />
    </>
  ),
  contact: (
    <>
      <path {...T} d="M4 6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2H9l-5 4z" />
      <path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2H9l-5 4zM8.5 8.5h7M8.5 12h4" />
    </>
  ),
  content: (
    <>
      <path {...T} d="M14 3v5h5z" />
      <path d="M7 3h7l5 5v11.5a1.5 1.5 0 01-1.5 1.5h-9A1.5 1.5 0 017 19.5zM14 3v5h5M10 17v-2M13 17v-4M16 17v-3" />
    </>
  ),
  devices: (
    <>
      <rect {...T} x="8.5" y="5" width="7" height="12" rx="1" />
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M11 19h2" />
    </>
  ),
  blog: (
    <>
      <path {...T} d="M4 16v4h4z" />
      <path d="M4 20h4L18.5 9.5a2.83 2.83 0 00-4-4L4 16zM13 7l4 4M13 20h7" />
    </>
  ),
  events: (
    <>
      <path {...T} d="M4 7a2 2 0 012-2h12a2 2 0 012 2v3H4z" />
      <rect x="4" y="5" width="16" height="16" rx="2" />
      <path d="M4 10h16M8 3v4M16 3v4M8.5 14.5h2M13.5 14.5h2M8.5 17.5h2" />
    </>
  ),
  'site-banners': (
    <>
      <path {...T} d="M3 10.5l12-4.5v12L3 13.5z" />
      <path d="M3 10.5l12-4.5v12L3 13.5zM9.4 16.3a2.6 2.6 0 11-5-1.5M18 9.5a3.5 3.5 0 010 5M20.5 7a7 7 0 010 10" />
    </>
  ),
  testimonials: (
    <>
      <path {...T} d="M4 6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2h-6l-4 4v-4H6a2 2 0 01-2-2z" />
      <path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2h-6l-4 4v-4H6a2 2 0 01-2-2zM9 8.5v3M15 8.5v3" />
    </>
  ),
  gallery: (
    <>
      <path {...T} d="M21 15.5L16 11l-9 8.5h12a2 2 0 002-2z" />
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <circle cx="9" cy="10" r="1.75" />
      <path d="M21 15.5L16 11l-9 8.5" />
    </>
  ),
  users: (
    <>
      <circle {...T} cx="9" cy="8" r="3.25" />
      <circle cx="9" cy="8" r="3.25" />
      <path d="M3 20a6 6 0 0112 0M16 4.9a3.25 3.25 0 010 6.2M18 14.3A6 6 0 0121 20" />
    </>
  ),
  audit: (
    <>
      <circle {...T} cx="12" cy="12" r="8.5" />
      <path d="M3.5 12A8.5 8.5 0 106 6M3.5 3.5V8H8M12 7.5V12l3 2" />
    </>
  ),
  reports: (
    <>
      <path {...T} d="M6 16v-5a6 6 0 0112 0v5l2 2H4z" />
      <path d="M6 16v-5a6 6 0 0112 0v5l2 2H4zM10 21h4" />
    </>
  ),
  // Non-route glyphs used across the shell and overview.
  visits: (
    <>
      <path {...T} d="M3 6.5a2 2 0 012-2h14a2 2 0 012 2V9H3z" />
      <rect x="3" y="4.5" width="18" height="15" rx="2" />
      <path d="M3 9h18M11 12.5l5.5 2.2-2.3 1-1 2.3z" />
    </>
  ),
  target: (
    <>
      <circle {...T} cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="5" />
      <path d="M12 12h.01" strokeWidth={3} />
    </>
  ),
  chat: (
    <>
      <path {...T} d="M12 3.5a8.5 8.5 0 00-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1012 3.5z" />
      <path d="M12 3.5a8.5 8.5 0 00-7.4 12.7L3.5 20.5l4.4-1.1A8.5 8.5 0 1012 3.5zM9 10.5h6M9 13.5h4" />
    </>
  ),
  phone: (
    <>
      <path {...T} d="M5.5 3.5h3l1.5 4-2 1.5a11 11 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2 2A16 16 0 013.5 5.5a2 2 0 012-2z" />
      <path d="M5.5 3.5h3l1.5 4-2 1.5a11 11 0 006 6l1.5-2 4 1.5v3a2 2 0 01-2 2A16 16 0 013.5 5.5a2 2 0 012-2z" />
    </>
  ),
  alert: (
    <>
      <path {...T} d="M10.3 4.2a2 2 0 013.4 0l7.4 12.8a2 2 0 01-1.7 3H4.6a2 2 0 01-1.7-3z" />
      <path d="M10.3 4.2a2 2 0 013.4 0l7.4 12.8a2 2 0 01-1.7 3H4.6a2 2 0 01-1.7-3zM12 9.5v4M12 16.5h.01" />
    </>
  ),
  check: (
    <>
      <circle {...T} cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.5 12.5l2.5 2.5 4.5-5" />
    </>
  ),
  'sign-out': (
    <>
      <path {...T} d="M6 4h8v16H6a2 2 0 01-2-2V6a2 2 0 012-2z" />
      <path d="M14 4H6a2 2 0 00-2 2v12a2 2 0 002 2h8M10 12h10M16.5 8.5L20 12l-3.5 3.5" />
    </>
  ),
  eye: (
    <>
      <circle {...T} cx="12" cy="12" r="3" />
      <path d="M2.5 12C3.8 8 7.5 5 12 5s8.2 3 9.5 7c-1.3 4-5 7-9.5 7s-8.2-3-9.5-7z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  'eye-off': (
    <>
      <path d="M10.6 5.1A9.7 9.7 0 0112 5c4.5 0 8.2 3 9.5 7a10 10 0 01-2.4 3.8M6.3 6.6A10 10 0 002.5 12c1.3 4 5 7 9.5 7a9.6 9.6 0 005.4-1.6M9.9 9.9a3 3 0 004.2 4.2M3 3l18 18" />
    </>
  ),
  download: <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M4.5 19.5h15" />,
  'arrow-right': <path d="M5 12h14M13.5 6.5L19 12l-5.5 5.5" />,
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
} satisfies Record<string, React.ReactNode>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name]}
    </svg>
  );
}

/** Icon for a nav route: the route slug is the icon name ("/admin" is the overview). */
export default function NavIcon({ href, className }: { href: string; className?: string }) {
  const name = href === '/admin' ? 'overview' : href.replace('/admin/', '');
  return name in ICONS ? <Icon name={name as IconName} className={className} /> : null;
}
