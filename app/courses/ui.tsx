import { SITE, org } from '@/app/data';
import type { Course } from '@/app/courses/data';

// Level badge on cards and photos (labels are uppercase only on badges).
export function LevelBadge({ level }: { level: number }) {
  return <span className="inline-flex h-7 items-center rounded-chip bg-mist px-3 text-[13px] leading-none font-semibold tracking-[1.5px] text-blue-deep uppercase">Level {level} of 3</span>;
}

const provider = { '@type': 'EducationalOrganization', name: org.name, url: SITE };

// Course structured data. `offers` and `hasCourseInstance` appear only once a real fee / duration exists.
export function courseJsonLd(c: Course) {
  const url = `${SITE}/courses/${c.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: c.name,
    description: c.metaDescription,
    url,
    provider,
    educationalCredentialAwarded: c.certificate,
    ...(c.feeInr != null && { offers: { '@type': 'Offer', price: c.feeInr, priceCurrency: 'INR', category: 'Paid', url } }),
    ...(c.durationIso && { hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'onsite', courseWorkload: c.durationIso, location: { '@type': 'Place', name: org.name, address: { '@type': 'PostalAddress', streetAddress: org.streetAddress, addressLocality: org.locality, addressRegion: org.region, addressCountry: org.country } } } }),
  };
}

export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: `${SITE}${t.path}` })),
  };
}

export function itemListJsonLd(list: Course[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: `${SITE}/courses/${c.slug}` })),
  };
}
