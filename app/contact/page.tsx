import type { Metadata } from 'next';
import Shell from '@/app/blog/Shell';
import EnquiryCta from '@/app/components/EnquiryCta';
import { Section, TextLink, Wrap } from '@/app/events/ui';
import { org, tel } from '@/app/data';

export const metadata: Metadata = {
  title: 'Contact Militia',
  description: 'Call, WhatsApp or visit the Militia institute and service centre in Mavelikara.',
  alternates: { canonical: '/contact' },
};

const mapsHref = `https://maps.google.com/?q=${encodeURIComponent(`${org.name}, ${org.streetAddress}, ${org.locality}`)}`;

export default function ContactPage() {
  return (
    <Shell>
      <Section aria-labelledby="contact-title" className="pt-10 pb-0 md:pt-16">
        <Wrap className="grid gap-5 md:grid-cols-12 md:items-end md:gap-12">
          <h1 id="contact-title" className="split text-display text-balance text-ink md:col-span-7">Contact us</h1>
          <p className="reveal max-w-prose text-lead text-body md:col-span-5">Call, WhatsApp or walk in. We are open Monday to Saturday, 9am to 10pm.</p>
        </Wrap>
      </Section>
      <EnquiryCta />
      <Section aria-label="Visit us" className="pt-0">
        <Wrap>
          <div className="reveal grid gap-4">
            <address className="text-lead text-ink not-italic">{`${org.streetAddress}, ${org.locality}, ${org.district}`}</address>
            <p className="text-body">Monday–Saturday 9am–10pm. Sunday closed.</p>
            <p className="grid text-body">
              {org.phones.map((p) => <a key={p} className="inline-flex min-h-11 items-center font-semibold text-navy hover:text-blue-deep" href={tel(p)}>{p}</a>)}
            </p>
            <div><TextLink icon="pin" href={mapsHref} target="_blank" rel="noopener">Open in Google Maps</TextLink></div>
          </div>
        </Wrap>
      </Section>
    </Shell>
  );
}
