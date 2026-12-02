import Shell from '@/app/components/Shell';
import EnquiryCta from '@/app/components/EnquiryCta';
import { Section, VisitDetails, Wrap } from '@/app/components/ui';
import { hours } from '@/app/data';
import { pageMeta } from '@/app/lib/meta';

export const metadata = pageMeta({
  title: 'Contact Militia',
  description: 'Call, WhatsApp or visit the Militia institute and service centre in Mavelikara.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <Shell>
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
