import Shell, { JsonLd } from '@/app/components/Shell';
import { H2, Section, TextLink, VisitDetails, Wrap } from '@/app/components/ui';
import { pageMeta } from '@/app/lib/meta';
import { breadcrumbJsonLd } from '@/app/lib/breadcrumbs';
import { brands, hours, serviceCentreNode } from '@/app/data';
import Services from '@/app/components/Services';
import EnquiryCta from '@/app/components/EnquiryCta';

export const metadata = pageMeta({
  title: 'Mobile Phone Repair Shop in Mavelikara',
  description: 'Mobile phone repair shop in Mavelikara, Alappuzha: screen and battery repair, software updates, unlocking and pick-up and delivery, with quality parts.',
  path: '/repairs',
});

const brandNames = brands.map((b) => b.name).join(', ');

export default function RepairsPage() {
  return (
    <Shell>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Repairs', path: '/repairs' }])} />
      <JsonLd data={{ '@context': 'https://schema.org', ...serviceCentreNode }} />
      <Section aria-labelledby="repairs-title" className="pt-10 pb-0 md:pt-16">
        <Wrap className="grid gap-5 md:grid-cols-12 md:items-end md:gap-12">
          <h1 id="repairs-title" className="split text-display text-balance text-ink md:col-span-7">Mobile Phone Repair in Mavelikara</h1>
          <p className="reveal max-w-prose text-lead text-body md:col-span-5">Our mobile phone repair shop in Mavelikara, Alappuzha, fixes every kind of phone damage with high-quality parts, at fair prices.</p>
        </Wrap>
      </Section>
      <Services bare />
      <Section aria-labelledby="visit-title" className="pt-0">
        <Wrap className="grid gap-10 md:grid-cols-12 md:gap-12">
          <div className="grid content-start gap-4 md:col-span-6">
            <H2 id="visit-title">Brands we repair, and where to find us</H2>
            <p className="reveal max-w-prose text-body">We service {brandNames} and other major brands. Bring your phone in, or ask us to collect it. We are open {hours.spoken}.</p>
            <p className="reveal max-w-prose text-body">The repair centre sits beside our training lab, so your phone is handled by working technicians.</p>
            <div className="reveal grid justify-items-start">
              <TextLink icon="arrow" href="/contact">Contact us</TextLink>
              <TextLink icon="arrow" href="/courses">Learn to repair phones: see our courses</TextLink>
            </div>
          </div>
          <VisitDetails className="md:col-span-6" />
        </Wrap>
      </Section>
      <EnquiryCta />
    </Shell>
  );
}
