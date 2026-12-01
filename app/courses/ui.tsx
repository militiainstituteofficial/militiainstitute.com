import Icon from '@/app/components/Icon';
import { SITE, org } from '@/app/data';
import type { Course, Faq as FaqItem } from '@/app/courses/data';

// Leading chevron-free FAQ row: native <details>, height animates via ::details-content where supported.
export const faqBox = 'group border-b border-line [interpolate-size:allow-keywords] [&::details-content]:h-0 [&::details-content]:overflow-clip [&::details-content]:transition-[height,content-visibility] [&::details-content]:duration-300 [&::details-content]:ease-out-expo [&::details-content]:transition-discrete open:[&::details-content]:h-auto motion-reduce:[&::details-content]:transition-none';

export function Faq({ q, a }: FaqItem) {
  return (
    <details className={faqBox}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-3 text-lg font-semibold text-ink transition-colors duration-300 ease-out-expo marker:content-none hover:text-blue-deep motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
        {q}
        <Icon name="arrow" className="text-xl text-blue motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out-expo group-open:rotate-90" />
      </summary>
      <p className="max-w-prose pb-5 leading-relaxed text-body">{a}</p>
    </details>
  );
}

export function FaqList({ items }: { items: FaqItem[] }) {
  return <div className="reveal border-t border-line">{items.map((f) => <Faq key={f.q} {...f} />)}</div>;
}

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
