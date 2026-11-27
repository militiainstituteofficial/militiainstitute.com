// 20px line icons for the admin nav, 1.75 stroke per DESIGN.md. Keyed by route.
const PATHS: Record<string, React.ReactNode> = {
  '/admin': (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  '/admin/funnel': <path d="M4 5h16l-6 7.5V18l-4 2v-7.5z" />,
  '/admin/applications': <path d="M9 3h6v3H9zM7 4.5H6a2 2 0 00-2 2V19a2 2 0 002 2h12a2 2 0 002-2V6.5a2 2 0 00-2-2h-1M8 12h8M8 16h5" />,
  '/admin/sources': (
    <>
      <circle cx="6" cy="12" r="2.25" />
      <circle cx="18" cy="6" r="2.25" />
      <circle cx="18" cy="18" r="2.25" />
      <path d="M8 11l8-4M8 13l8 4" />
    </>
  ),
  '/admin/banners': (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <rect x="12" y="10" width="6" height="6" rx="1" />
    </>
  ),
  '/admin/contact': <path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2H9l-5 4z" />,
  '/admin/content': <path d="M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6" />,
  '/admin/devices': (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2" />
      <path d="M11 18h2" />
    </>
  ),
  '/admin/blog': <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" />,
  '/admin/events': (
    <>
      <rect x="4" y="5" width="16" height="16" rx="2" />
      <path d="M4 10h16M8 3v4M16 3v4" />
    </>
  ),
  '/admin/gallery': (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="M21 16l-5-5-9 8" />
    </>
  ),
  '/admin/site-banners': <path d="M2 10.5l13-4.5v12L2 13.5zM9.4 16.3a2.6 2.6 0 11-5-1.5M18 9.5a3.5 3.5 0 010 5M20.5 7a7 7 0 010 10" />,
  '/admin/testimonials': <path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v9a2 2 0 01-2 2h-6l-4 4v-4H6a2 2 0 01-2-2zM9 9.5v2M15 9.5v2" />,
  '/admin/users': (
    <>
      <circle cx="9" cy="8" r="3.25" />
      <path d="M3 20a6 6 0 0112 0M16 4.9a3.25 3.25 0 010 6.2M18 14.3A6 6 0 0121 20" />
    </>
  ),
  '/admin/audit': (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  '/admin/reports': <path d="M6 16v-5a6 6 0 0112 0v5l2 2H4zM10 21h4" />,
};

export default function NavIcon({ href }: { href: string }) {
  const icon = PATHS[href];
  if (!icon) return null;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icon}
    </svg>
  );
}
