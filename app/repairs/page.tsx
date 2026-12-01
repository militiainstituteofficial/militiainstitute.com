import type { Metadata } from 'next';
import Shell from '@/app/blog/Shell';
import { Section, Wrap } from '@/app/events/ui';
import Services from '@/app/components/Services';
import EnquiryCta from '@/app/components/EnquiryCta';

export const metadata: Metadata = {
  title: 'Mobile phone repairs in Mavelikara',
  description: 'Fast, professional phone repairs with high-quality parts at the Militia service centre in Mavelikara.',
  alternates: { canonical: '/repairs' },
};

export default function RepairsPage() {
  return (
    <Shell>
      <Section aria-labelledby="repairs-title" className="pt-10 pb-0 md:pt-16">
        <Wrap className="grid gap-5 md:grid-cols-12 md:items-end md:gap-12">
          <h1 id="repairs-title" className="split text-display text-balance text-ink md:col-span-7">Repairs</h1>
          <p className="reveal max-w-prose text-lead text-body md:col-span-5">Our service centre in Mavelikara repairs every kind of phone damage with high-quality parts, at fair prices.</p>
        </Wrap>
      </Section>
      <Services bare />
      <EnquiryCta />
    </Shell>
  );
}
