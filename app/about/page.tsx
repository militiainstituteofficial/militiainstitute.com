import type { Metadata } from 'next';
import Link from 'next/link';
import Shell, { JsonLd } from '@/app/blog/Shell';
import Icon from '@/app/components/Icon';
import { H2, IconTile, Photo, PrimaryButton, Section, TextLink, Wrap } from '@/app/events/ui';
import { enquiryHref } from '@/app/courses/data';
import { breadcrumbJsonLd } from '@/app/courses/ui';
import { SITE, brands, org, orgNode, tel } from '@/app/data';

const title = 'About Militia: mobile training and service in Mavelikara';
const description = 'Militia has trained mobile technicians and repaired phones in Mavelikara since 2017: a training institute and a working service centre under one roof.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/about' },
  openGraph: { type: 'website', siteName: org.name, locale: 'en_IN', title: `${title} | ${org.name}`, description, url: '/about', images: ['/assets/hero-institution.webp'] },
  twitter: { card: 'summary_large_image', title: `${title} | ${org.name}`, description, images: ['/assets/hero-institution.webp'] },
};

const aboutLd = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: title,
  description,
  url: `${SITE}/about`,
  mainEntity: orgNode,
};

const img = {
  institution: { src: '/assets/hero-institution.webp', width: 1600, height: 900, alt: 'Militia institute reception with the illuminated Militia logo' },
  lab: { src: '/assets/hero-lab.webp', width: 1600, height: 900, alt: 'Militia training lab with workbenches and microscopes' },
  service: { src: '/assets/division-service.webp', width: 1600, height: 900, alt: 'Inauguration of the Militia service centre with a traditional lamp lighting' },
};

const keyFacts: { label: string; value: string }[] = [
  { label: 'Operating', value: 'Since 2017' },
  { label: 'Diploma levels', value: '3' },
  { label: 'Open', value: 'Mon–Sat, 9am–10pm' },
  { label: 'Brands serviced', value: 'All major' }, // live About: "all branded smartphones and also base models"
];

const principles: { title: string; text: string }[] = [
  { title: 'Hands-on first', text: 'Classes run in a lab with modern equipment, so you spend your time on the bench, not just in a classroom.' },
  { title: 'Real devices', text: 'You work on real phones from brands such as iPhone, Samsung, Xiaomi, Oppo, HTC and Nokia.' },
  { title: 'Working technicians', text: 'Your trainers have experience at smartphone companies, and the service centre shows how the job is done every day.' },
  { title: 'Support for your career', text: 'We offer placement assistance, and special training for entrepreneurs, including help with taking bank loans.' },
];

const mapsHref = `https://maps.google.com/?q=${encodeURIComponent(`${org.name}, ${org.streetAddress}, ${org.locality}`)}`;

export default function AboutPage() {
  const wa = enquiryHref();
  return (
    <Shell>
      <JsonLd data={aboutLd} />
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'About us', path: '/about' }])} />

      <section aria-labelledby="about-title" className="pt-10 pb-sec-top md:pt-16">
        <Wrap className="grid gap-10 md:grid-cols-12 md:items-center md:gap-12">
          <div className="md:col-span-7">
            <h1 id="about-title" className="split text-display text-balance text-ink">Where mobile technicians learn on real phones</h1>
            <p className="reveal mt-5 max-w-prose text-lead text-body">Militia is a training institute and a working service centre under one roof in Mavelikara, Alappuzha. We have been operating since 2017.</p>
            <div className="reveal mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
              <PrimaryButton href="/courses">Explore courses</PrimaryButton>
              <TextLink icon="wa" href={wa} target="_blank" rel="noopener">Message us on WhatsApp</TextLink>
            </div>
          </div>
          <Photo photo={img.institution} priority sizes="(max-width: 768px) 100vw, 480px" className="aspect-4/3 md:col-span-5 md:aspect-4/5" />
        </Wrap>
      </section>

      <Section className="bg-lab" aria-labelledby="story-title">
        <Wrap className="grid gap-10 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-5">
            <H2 id="story-title">Our story</H2>
          </div>
          <div className="reveal grid max-w-prose gap-4 text-lead text-body md:col-span-7">
            <p>Militia started in 2017 with a simple aim: make good mobile phone service available to everyone. We opened a service centre at Pulimoodu Junction, Mavelikara, offering quality service for all branded smartphones and base models.</p>
            <p>The same building also trains the next generation of technicians. Our diploma courses, in three levels, are taught in a lab attached to the service centre.</p>
          </div>
        </Wrap>
        <Wrap>
          <dl className="reveal-group mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line shadow-card md:grid-cols-4">
            {keyFacts.map((f) => (
              <div key={f.label} className="reveal grid gap-1 bg-white p-5 md:p-6">
                <dt className="text-sm leading-5 text-body">{f.label}</dt>
                <dd className="text-xl leading-6 font-semibold text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Wrap>
      </Section>

      <Section aria-labelledby="divisions-title">
        <Wrap>
          <H2 id="divisions-title" className="max-w-3xl">Two divisions, one roof</H2>
          <div className="mt-10 grid gap-6 md:grid-cols-12">
            <article className="reveal grid content-start gap-4 rounded-card border border-line bg-white p-6 shadow-card md:col-span-7 md:p-10">
              <IconTile name="cap" />
              <h3 className="text-xl leading-6 font-semibold text-ink">The Institute</h3>
              <p className="max-w-prose text-body">Three diploma levels in Smart Phone Engg: Diploma, Advanced Diploma and Master Diploma. Students learn hardware and software in a lab with modern equipment.</p>
              <div><TextLink icon="arrow" href="/courses">See the courses</TextLink></div>
            </article>
            <article className="reveal grid content-start gap-4 rounded-card bg-navy p-6 text-white md:col-span-5 md:mt-12 md:p-10">
              <span className="grid size-12 place-items-center rounded-btn bg-white/10 text-2xl text-white"><Icon name="store" /></span>
              <h3 className="text-xl leading-6 font-semibold">The Service Centre</h3>
              <p className="text-white/75">Mobile servicing, software updation, mobile unlocking, and pick-up and delivery, for iPhone, Samsung, Xiaomi, Oppo, HTC and Nokia.</p>
              <div><TextLink light icon="arrow" href="/#services">See repair services</TextLink></div>
            </article>
          </div>
          <p className="reveal mt-8 max-w-prose text-lead text-body">Why it matters for students: you learn on real devices, next to working technicians, instead of on demo units.</p>
        </Wrap>
      </Section>

      <Section className="bg-lab" aria-labelledby="stand-title">
        <Wrap className="grid gap-10 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-5">
            <H2 id="stand-title">How we teach</H2>
            <p className="reveal mt-4 max-w-prose text-lead text-body">Four things we hold to in every class.</p>
          </div>
          <ol className="reveal-group md:col-span-7">
            {principles.map((p, i) => (
              <li key={p.title} className="reveal flex gap-6 border-b border-line px-4 py-5">
                <span className="w-8 flex-none text-xl font-bold text-blue-deep tabular-nums">{i + 1}</span>
                <span className="grid gap-1">
                  <h3 className="text-xl leading-6 font-semibold text-ink">{p.title}</h3>
                  <span className="text-body">{p.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </Wrap>
      </Section>

      <Section aria-labelledby="facilities-title">
        <Wrap>
          <H2 id="facilities-title">Our facilities</H2>
          <div className="mt-10 grid gap-6 md:grid-cols-12">
            <figure className="reveal grid gap-3 md:col-span-7">
              <Photo photo={img.lab} sizes="(max-width: 768px) 100vw, 700px" className="aspect-video" />
              <figcaption className="text-body"><strong className="font-semibold text-ink">The lab.</strong> Workbenches and modern equipment for hardware and software classes.</figcaption>
            </figure>
            <figure className="reveal grid content-start gap-3 md:col-span-5 md:mt-16">
              <Photo photo={img.service} sizes="(max-width: 768px) 100vw, 480px" className="aspect-video" />
              <figcaption className="text-body"><strong className="font-semibold text-ink">The service centre.</strong> At Pulimoodu Junction, Mavelikara, serving all branded smartphones.</figcaption>
            </figure>
          </div>
        </Wrap>
      </Section>

      <Section className="bg-lab" aria-labelledby="trainers-title">
        <Wrap className="grid gap-10 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-5">
            <H2 id="trainers-title">Your trainers</H2>
            <p className="reveal mt-4 max-w-prose text-lead text-body">Our trainers have experience at smartphone companies.</p>
          </div>
          {/* TODO real trainer profiles (names, roles, photos) once the client supplies them. Never invent names. */}
          <ul className="reveal-group grid gap-4 sm:grid-cols-2 md:col-span-7">
            {[1, 2].map((n) => (
              <li key={n} className="reveal rounded-card border border-dashed border-line bg-white p-6">
                <p className="font-semibold text-ink">[Trainer name]</p>
                <p className="text-body">[Role and background]</p>
              </li>
            ))}
          </ul>
        </Wrap>
      </Section>

      <Section aria-labelledby="visit-title">
        <Wrap className="grid gap-10 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-5">
            <H2 id="visit-title">Visit us</H2>
            <p className="reveal mt-4 max-w-prose text-lead text-body">Walk in to see the lab and the service counter.</p>
          </div>
          {/* TODO address conflict (PRODUCT.md): the old contact page lists "Second floor, Vilayil building". Confirm with the client. This uses org.streetAddress, like the Footer. */}
          <div className="reveal grid gap-4 md:col-span-7">
            <address className="text-lead text-ink not-italic">{`${org.streetAddress}, ${org.locality}, ${org.district}`}</address>
            <p className="text-body">Monday–Saturday 9am–10pm. Sunday closed.</p>
            <p className="grid text-body">
              {org.phones.map((p) => <a key={p} className="inline-flex min-h-11 items-center font-semibold text-navy hover:text-blue-deep" href={tel(p)}>{p}</a>)}
            </p>
            <div><TextLink icon="pin" href={mapsHref} target="_blank" rel="noopener">Open in Google Maps</TextLink></div>
          </div>
        </Wrap>
      </Section>

      <section id="final-cta" aria-labelledby="cta-title" className="pb-sec-top">
        <Wrap>
          <div className="reveal relative flex transform-none flex-col gap-8 overflow-hidden rounded-card bg-navy p-8 text-white md:flex-row md:items-center md:justify-between md:gap-12 md:p-16">
            <span aria-hidden="true" className="pointer-events-none absolute -top-40 left-3/5 size-225 rounded-full bg-blue/35" />
            <div className="relative max-w-xl">
              <h2 id="cta-title" className="split text-h2 text-balance">Thinking of training with us?</h2>
              <p className="mt-4 text-white/75">Message us and we will help you pick a level. Open Monday to Saturday, 9am to 10pm.</p>
            </div>
            <div className="relative grid flex-none justify-items-start gap-2">
              <PrimaryButton href={wa} target="_blank" rel="noopener" tone="white">Talk to us on WhatsApp</PrimaryButton>
              <TextLink light icon="phone" href={tel(org.phones[0])}>or call {org.phones[0]}</TextLink>
              <Link className="inline-flex min-h-11 items-center text-white/75 underline" href="/courses">Explore courses</Link>
            </div>
          </div>
        </Wrap>
      </section>
    </Shell>
  );
}
