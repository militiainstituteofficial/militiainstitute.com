export type RangeKey = 'today' | '7d' | '30d' | 'month' | 'custom';

export const RANGES: { key: RangeKey; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: '7 days' },
  { key: '30d', label: '30 days' },
  { key: 'month', label: 'This month' },
  { key: 'custom', label: 'Custom' },
];

// Single parser for the `?range=` query param; anything unknown falls back to 30d.
export function parseRange(v: string | null | undefined): RangeKey {
  return v === 'today' || v === '7d' || v === 'month' || v === 'custom' ? v : '30d';
}

export type NavItem = { href: string; name: string; title: string; description: string };
export type NavGroup = { label: string; items: NavItem[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Analytics',
    items: [
      { href: '/admin', name: 'Overview', title: 'Overview dashboard', description: 'Are visits turning into applications and enquiries?' },
      { href: '/admin/funnel', name: 'Admissions funnel', title: 'Admissions funnel', description: 'Where prospective students drop off before enrolling.' },
      { href: '/admin/applications', name: 'Applications', title: 'Applications', description: 'Applications and enquiries, and where each one stands.' },
      { href: '/admin/sources', name: 'Lead sources', title: 'Lead sources', description: 'Which channels bring applicants, not just visits.' },
      { href: '/admin/banners', name: 'Banners & popups', title: 'Banners & popups', description: 'Which banners and popups led to applications.' },
      { href: '/admin/contact', name: 'Contact actions', title: 'Contact actions', description: 'How people prefer to reach the institute.' },
      { href: '/admin/content', name: 'Content performance', title: 'Content performance', description: 'Which pages and posts lead to enquiries.' },
      { href: '/admin/devices', name: 'Devices & technical', title: 'Devices & technical', description: 'Whether the site works well on phones.' },
    ],
  },
  {
    label: 'Manage site',
    items: [
      { href: '/admin/blog', name: 'Blog', title: 'Blog manager', description: 'Write and publish posts.' },
      { href: '/admin/events', name: 'Events', title: 'Events manager', description: 'Schedule orientations and lab demos.' },
      { href: '/admin/site-banners', name: 'Site banners', title: 'Site banners', description: 'Turn the announcement bar and popups on or off, and change their text.' },
      { href: '/admin/testimonials', name: 'Testimonials', title: 'Testimonials', description: 'Student quotes and videos shown on the site.' },
      { href: '/admin/gallery', name: 'Gallery', title: 'Gallery manager', description: 'Photos of the lab, batches and placements.' },
      { href: '/admin/users', name: 'Users', title: 'Users', description: 'Who can sign in to this admin and what they can change.' },
      { href: '/admin/audit', name: 'Audit log', title: 'Audit log', description: 'Who changed what in this admin, and when.' },
    ],
  },
  {
    label: 'Share',
    items: [
      { href: '/admin/reports', name: 'Reports & alerts', title: 'Reports & alerts', description: 'Share results without opening the dashboard.' },
    ],
  },
];

export const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

// The audit log filters by the header range, so it keeps the range controls.
export const MANAGE_HREFS = (NAV_GROUPS.find((g) => g.label === 'Manage site')?.items ?? []).map((i) => i.href).filter((h) => h !== '/admin/audit');

/** Nav item a path belongs to: exact match, else the section it sits under ("/admin/blog/new" -> Blog). */
export const navItemFor = (pathname: string) =>
  NAV_ITEMS.find((i) => i.href === pathname) ?? NAV_ITEMS.find((i) => i.href !== '/admin' && pathname.startsWith(`${i.href}/`));

/** Whether the page filters by the header date range: the manager pages and the reports page do not. */
export const showsRange = (pathname: string) => {
  const href = navItemFor(pathname)?.href ?? '';
  return !MANAGE_HREFS.includes(href) && href !== '/admin/reports';
};
