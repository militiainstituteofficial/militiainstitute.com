import Image from 'next/image';
import Shell, { JsonLd } from '@/app/components/Shell';
import { TestimonialCard, getOrderedTestimonials } from '@/app/components/Testimonials';
import { getVideoTestimonials } from '@/app/lib/videoTestimonials';
import VideoReels from '@/app/components/VideoReels';
import { CtaPanel, H2, PrimaryButton, Section, TextLink, Wrap } from '@/app/components/ui';
import { APPLY, enquiryHref } from '@/app/courses/data';
import { hours, org, tel } from '@/app/data';
import { breadcrumbJsonLd } from '@/app/lib/breadcrumbs';
import { pageMeta } from '@/app/lib/meta';

export const metadata = pageMeta({
  title: 'Student Reviews: Smartphone Course in Kerala',
  description: 'Student success stories from Militia, Mavelikara: alumni now working at Apple, OPPO service centres and in Dubai, Malaysia and Bahrain.',
  path: '/testimonials',
});

const stats = [
  { value: '1,000+', label: 'Successful learners' },
  { value: '100%', label: 'Placement assistance' },
  { value: '2017', label: 'Training since' },
];

export default async function TestimonialsPage() {
  const all = await getOrderedTestimonials();
  const faces = all.filter((t) => t.photo).slice(0, 7);
  const reels = await getVideoTestimonials();
  const wa = enquiryHref();
  return (
    <Shell>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Testimonials', path: '/testimonials' }])} />

      <section aria-labelledby="testimonials-page-title" className="pt-10 pb-sec-top md:pt-16">
        <Wrap className="grid gap-10 md:grid-cols-12 md:items-center md:gap-12">
          <div className="md:col-span-7">
            <p className="reveal text-sm font-semibold tracking-[1.5px] text-blue-deep uppercase">Student success stories</p>
            <h1 id="testimonials-page-title" className="split mt-4 text-display text-balance text-ink">Transforming Skills into Successful Careers</h1>
            <p className="reveal mt-6 max-w-prose text-lead text-body">At Militia Smartphone Institute, student success is at the heart of everything we do. Through industry-focused training, hands-on practical experience, and expert guidance, we empower students to turn their passion for technology into rewarding career opportunities.</p>
            <dl className="reveal mt-8 grid max-w-xl grid-cols-3 gap-6 border-t border-line pt-6">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col">
                  <dt className="text-sm text-body">{s.label}</dt>
                  <dd className="-order-1 text-3xl leading-10 font-bold text-blue">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <figure className="reveal relative overflow-hidden rounded-card bg-navy p-8 text-white md:col-span-5 md:p-10">
            <span aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-blue/35" />
            <blockquote className="relative text-3xl leading-tight font-semibold text-balance">“Success is not just a destination, it’s our discipline.”</blockquote>
            <figcaption className="relative mt-8 flex flex-wrap items-center gap-4 border-t border-white/15 pt-6">
              {faces.length > 0 && (
                <ul className="flex -space-x-3" aria-hidden="true">
                  {faces.map((t) => (
                    <li key={t.name} className="size-11 overflow-hidden rounded-full border-2 border-navy bg-white">
                      <Image src={t.photo!} alt="" width={44} height={44} sizes="44px" className="size-full object-cover" />
                    </li>
                  ))}
                </ul>
              )}
              <span className="text-sm text-white/75">Voices of Militia</span>
            </figcaption>
          </figure>
        </Wrap>
      </section>

      {reels.length > 0 && (
        <Section aria-labelledby="reels-title">
          <Wrap>
            <div className="grid gap-4 md:grid-cols-12 md:items-end md:gap-12">
              <H2 id="reels-title" className="md:col-span-7">Watch their stories</H2>
              <p className="reveal max-w-prose text-lead text-body md:col-span-5">Our students, in their own words. Tap a video to play it.</p>
            </div>
            <div className="reveal mt-12"><VideoReels reels={reels} /></div>
          </Wrap>
        </Section>
      )}

      {all.length > 0 && (
        <Section className="bg-lab" aria-labelledby="stories-title">
          <Wrap>
            <div className="grid gap-4 md:grid-cols-12 md:items-end md:gap-12">
              <H2 id="stories-title" className="md:col-span-7">Voices of Militia</H2>
              <p className="reveal max-w-prose text-lead text-body md:col-span-5">Explore the journeys, achievements, and experiences of our students as they build their future in smartphone engineering.</p>
            </div>
            {/* Managed in admin (Manage site > Testimonials). Masonry columns: cards differ in length. */}
            <ul className="mt-12 gap-6 md:columns-2 lg:columns-3">
              {all.map((t) => <li key={t.name + t.text.slice(0, 16)} className="reveal mb-6 break-inside-avoid"><TestimonialCard t={t} /></li>)}
            </ul>
          </Wrap>
        </Section>
      )}

      <CtaPanel
        title="Your Success Story Begins at Militia."
        text={`Apply online, or message us and we will guide you to the right course. Open ${hours.spoken}.`}
        actions={
          <>
            <PrimaryButton href={APPLY} tone="white">Apply now</PrimaryButton>
            <TextLink light icon="wa" href={wa} target="_blank" rel="noopener">Talk to us on WhatsApp</TextLink>
            <TextLink light icon="phone" href={tel(org.phones[0])}>or call {org.phones[0]}</TextLink>
          </>
        }
      />
    </Shell>
  );
}
