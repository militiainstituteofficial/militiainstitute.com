import { SITE, org, orgNode } from '@/app/data';
import type { Course } from '@/app/courses/data';

// Level badge on cards and photos (labels are uppercase only on badges).
export function LevelBadge({ level }: { level?: number }) {
  return <span className="inline-flex h-7 items-center rounded-chip bg-mist px-3 text-[13px] leading-none font-semibold tracking-[1.5px] text-blue-deep uppercase">{level ? `Level ${level} of 3` : 'Flagship programme'}</span>;
}

// Same entity as the home page org node (matched by @id).
const provider = { '@type': 'EducationalOrganization', '@id': `${SITE}/#org`, name: org.name, url: SITE };

// Course structured data. `offers` appears only once a real fee exists; the on-site instance is always emitted, workload only once known.
export function courseJsonLd(c: Course) {
  const url = `${SITE}/courses/${c.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: c.name,
    description: c.metaDescription,
    url,
    provider,
    // The flagship's certificate wording makes no recognition claim, so it stays out of the credential property.
    ...(c.level && { educationalCredentialAwarded: c.certificate }),
    ...(c.feeInr != null && { offers: { '@type': 'Offer', price: c.feeInr, priceCurrency: 'INR', category: 'Paid', url } }),
    hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Onsite', ...(c.durationIso && { courseWorkload: c.durationIso }), location: { '@type': 'Place', name: org.name, address: orgNode.address } },
  };
}

export function itemListJsonLd(list: Course[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: `${SITE}/courses/${c.slug}` })),
  };
}
