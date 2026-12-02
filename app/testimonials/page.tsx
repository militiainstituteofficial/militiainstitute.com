import Shell from '@/app/components/Shell';
import { Section, Wrap } from '@/app/components/ui';
import Testimonials from '@/app/components/Testimonials';
import EnquiryCta from '@/app/components/EnquiryCta';
import { pageMeta } from '@/app/lib/meta';

export const metadata = pageMeta({
  title: 'Student testimonials',
  description: 'Hear from students who learned mobile repair at Militia in Mavelikara.',
  path: '/testimonials',
});

export default function TestimonialsPage() {
  return (
    <Shell>
      <Section aria-labelledby="testimonials-page-title" className="pt-10 pb-0 md:pt-16">
        <Wrap className="grid gap-5 md:grid-cols-12 md:items-end md:gap-12">
          <h1 id="testimonials-page-title" className="split text-display text-balance text-ink md:col-span-7">Testimonials</h1>
          <p className="reveal max-w-prose text-lead text-body md:col-span-5">What our students say about training at Militia.</p>
        </Wrap>
      </Section>
      <Testimonials bare />
      <EnquiryCta />
    </Shell>
  );
}
