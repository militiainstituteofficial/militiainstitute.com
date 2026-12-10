import Link from 'next/link';
import PlacementPartners from '@/app/components/PlacementPartners';
import Shell, { JsonLd } from '@/app/components/Shell';
import { CtaPanel, H2, IconTile, Photo, PrimaryButton, Section, TextLink, Wrap } from '@/app/components/ui';
import { APPLY, enquiryHref } from '@/app/courses/data';
import { breadcrumbJsonLd } from '@/app/lib/breadcrumbs';
import { SITE, hours, img, org, tel } from '@/app/data';
import { pageMeta } from '@/app/lib/meta';

const title = 'Mobile Technician Jobs & Placements in Kerala';
const description = 'Mobile technician placements from Militia, Kerala\'s smartphone engineering institute: career guidance, interview preparation and jobs across Kerala, Bangalore and Tamil Nadu.';

export const metadata = pageMeta({ title, description, path: '/placements', image: img.graduate.src });

const pageLd = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: title,
  description,
  url: `${SITE}/placements`,
};

const support: { icon: string; title: string; text: string }[] = [
  { icon: 'award', title: '100% Placement Assistance', text: 'Dedicated support to help students explore relevant career opportunities.' },
  { icon: 'store', title: 'Industry Connections', text: 'Opportunities to connect with smartphone service centres and technical employers.' },
  { icon: 'cap', title: 'Career Guidance', text: 'Professional guidance to prepare students for employment.' },
  { icon: 'users', title: 'Interview Preparation', text: 'Support in developing communication and interview skills.' },
  { icon: 'wrench', title: 'Practical Skill Development', text: 'Hands-on training aligned with industry requirements.' },
  { icon: 'pin', title: 'Employment Opportunities', text: 'Placement opportunities across Kerala, Bangalore, and Tamil Nadu.' },
];

export default function PlacementsPage() {
  const wa = enquiryHref();
  return (
    <Shell>
      <JsonLd data={pageLd} />
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Placements', path: '/placements' }])} />

      <section aria-labelledby="placements-title" className="pt-10 pb-sec-top md:pt-16">
        <Wrap className="grid gap-10 md:grid-cols-12 md:items-center md:gap-12">
          <div className="md:col-span-7">
            <h1 id="placements-title" className="split text-display text-balance text-ink">Career Opportunities &amp; Placement Support</h1>
            <p className="reveal mt-5 max-w-prose text-lead font-semibold text-blue-deep">Turning Technical Skills into Successful Careers</p>
            <p className="reveal mt-4 max-w-prose text-lead text-body">At Militia Smartphone Institute, we believe that quality education should lead to meaningful career opportunities. Our placement support programme is designed to help students transition from technical training to professional careers in the smartphone service industry.</p>
            <div className="reveal mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
              <PrimaryButton href={APPLY}>Apply now</PrimaryButton>
              <TextLink icon="wa" href={wa} target="_blank" rel="noopener">Message us on WhatsApp</TextLink>
            </div>
          </div>
          <Photo photo={img.graduate} priority sizes="(max-width: 768px) 100vw, 480px" className="aspect-4/3 md:col-span-5 md:aspect-4/5" />
        </Wrap>
      </section>

      <Section className="bg-lab" aria-labelledby="learners-title">
        <Wrap className="grid gap-10 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-5">
            <H2 id="learners-title">1,000+ Successful Learners</H2>
            <p className="reveal mt-4 max-w-prose text-lead text-body">Shaping future smartphone engineers through expert guidance, practical training, and industry-oriented learning.</p>
          </div>
          <p className="reveal max-w-prose text-lead text-body md:col-span-7">Through industry-oriented practical training, career guidance, and placement assistance, we prepare students to meet the expectations of employers and build successful careers as smartphone engineering professionals.</p>
        </Wrap>
      </Section>

      <Section aria-labelledby="support-title">
        <Wrap>
          <H2 id="support-title" className="max-w-3xl">Our Placement Support Includes</H2>
          <ul className="reveal-group mt-10 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {support.map((s) => (
              <li key={s.title} className="reveal grid content-start gap-4 rounded-card border border-line bg-white p-6 shadow-card md:p-8">
                <IconTile name={s.icon} />
                <h3 className="text-xl leading-6 font-semibold text-ink">{s.title}</h3>
                <p className="text-body">{s.text}</p>
              </li>
            ))}
          </ul>
        </Wrap>
      </Section>

      <PlacementPartners bare />

      <Section aria-labelledby="confidence-title">
        <Wrap className="grid gap-10 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-5">
            <H2 id="confidence-title">Build Your Career with Confidence</H2>
          </div>
          <div className="reveal grid max-w-prose gap-4 text-lead text-body md:col-span-7">
            <p>Our commitment extends beyond technical education. We aim to develop competent professionals who are ready to contribute to the smartphone technology and service industry.</p>
            <p className="font-semibold text-ink">Learn. Develop. Get Skilled. Build Your Future.</p>
          </div>
        </Wrap>
      </Section>

      <CtaPanel
        title="Start your journey towards a rewarding career with Militia Smartphone Institute."
        text={`Apply online, or message us and we will guide you. Open ${hours.spoken}.`}
        actions={
          <>
            <PrimaryButton href={APPLY} tone="white">Apply now</PrimaryButton>
            <TextLink light icon="wa" href={wa} target="_blank" rel="noopener">Talk to us on WhatsApp</TextLink>
            <TextLink light icon="phone" href={tel(org.phones[0])}>or call {org.phones[0]}</TextLink>
            <Link className="inline-flex min-h-11 items-center text-white/75 underline" href="/courses">Explore courses</Link>
          </>
        }
      />
    </Shell>
  );
}
