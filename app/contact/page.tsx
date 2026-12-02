import Shell, { JsonLd } from '@/app/components/Shell';
import EnquiryCta from '@/app/components/EnquiryCta';
import { Section, VisitDetails, Wrap } from '@/app/components/ui';
import { hours, serviceCentreNode } from '@/app/data';
import { breadcrumbJsonLd } from '@/app/lib/breadcrumbs';
import { pageMeta } from '@/app/lib/meta';

export const metadata = pageMeta({
  title: 'Contact Militia Institute, Mavelikara',
  description: 'Contact Militia in Mavelikara, Alappuzha: call, WhatsApp or visit our mobile technician training institute and mobile phone repair service centre.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <Shell>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }])} />
      <JsonLd data={{ '@context': 'https://schema.org', ...serviceCentreNode }} />
      <Section aria-labelledby="contact-title" className="pt-10 pb-0 md:pt-16">
        <Wrap className="grid gap-5 md:grid-cols-12 md:items-end md:gap-12">
          <h1 id="contact-title" className="split text-display text-balance text-ink md:col-span-7">Contact us</h1>
          <p className="reveal max-w-prose text-lead text-body md:col-span-5">Call, WhatsApp or walk in. We are open {hours.spoken}.</p>
        </Wrap>
      </Section>
      <EnquiryCta />
      <Section aria-label="Visit us" className="pt-0">
        <Wrap>
          <VisitDetails />
        </Wrap>
      </Section>
    </Shell>
  );
}
