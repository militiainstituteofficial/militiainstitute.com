import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Shell, { JsonLd } from '@/app/blog/Shell';
import Icon from '@/app/components/Icon';
import EventCard from '@/app/events/EventCard';
import { upcoming } from '@/app/events/data';
import { H2, IconTile, Photo, PrimaryButton, Section, TextLink, Wrap } from '@/app/events/ui';
import { APPLY, courses, enquiryHref, syllabusTopics, type Course } from '@/app/courses/data';
import { FaqList, LevelBadge, itemListJsonLd } from '@/app/courses/ui';
import { org, tel } from '@/app/data';

const title = 'Smartphone engineering courses in Mavelikara';
const description = 'Diploma, Advanced Diploma and Master Diploma in Smart Phone Engg at Militia, Mavelikara, Alappuzha. Compare the three levels and enquire on WhatsApp.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/courses' },
  openGraph: { type: 'website', siteName: org.name, locale: 'en_IN', title: `${title} | ${org.name}`, description, url: '/courses', images: ['/assets/hero-lab.webp'] },
  twitter: { card: 'summary_large_image', title: `${title} | ${org.name}`, description, images: ['/assets/hero-lab.webp'] },
};

const rows: { label: string; value: (c: Course) => string }[] = [
  { label: 'What you learn', value: (c) => c.summary },
  { label: 'Duration', value: (c) => c.duration },
  { label: 'Fee', value: (c) => c.fee },
  { label: 'Eligibility', value: (c) => c.eligibility },
  { label: 'Certificate', value: (c) => `${c.certificate} ${c.certificateBody}` },
];

const why: { icon: string; title: string; text: string }[] = [
  { icon: 'store', title: 'A working service centre', text: 'You train in a lab attached to a real phone service centre, on real devices, not demo units.' },
  { icon: 'users', title: 'Trainers from smartphone companies', text: 'Your trainers are working technicians with experience at smartphone companies.' },
  { icon: 'cpu', title: 'A lab with modern equipment', text: 'Hardware and software classes run in a lab with up-to-date tools and equipment.' },
  { icon: 'brief', title: 'Placement assistance', text: 'We help you find your first job once you finish.' },
  { icon: 'award', title: 'Training for entrepreneurs', text: 'Special training if you plan to open your own shop, including help with taking bank loans.' },
];

// Desktop: a real table read across three columns, with arrows showing the climb. Mobile: one stacked card per level.
function Comparison() {
  return (
    <>
      <div className="reveal hidden overflow-hidden rounded-card border border-line bg-white shadow-card md:block">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Comparison of the three diploma levels</caption>
          <thead>
            <tr className="border-b border-line bg-lab align-bottom">
              <td className="w-44 p-5" />
              {courses.map((c) => (
                <th key={c.slug} scope="col" className="p-5 align-bottom">
                  <span className="flex items-center justify-between gap-3">
                    <LevelBadge level={c.level} />
                    {c.level < 3 && <Icon name="arrow" className="text-xl text-blue" />}
                  </span>
                  <Link href={`/courses/${c.slug}`} className="mt-3 inline-block min-h-11 text-xl leading-6 font-semibold text-ink hover:text-blue-deep">{c.name}</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-line last:border-b-0">
                <th scope="row" className="p-5 align-top text-sm leading-5 font-semibold text-ink">{r.label}</th>
                {courses.map((c) => <td key={c.slug} className="p-5 align-top text-body">{r.value(c)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ol className="reveal-group grid gap-0 md:hidden">
        {courses.map((c) => (
          <li key={c.slug} className="reveal relative border-l-2 border-blue pb-8 pl-6 last:pb-0">
            <span aria-hidden="true" className="absolute top-0 -left-3.5 grid size-7 place-items-center rounded-chip bg-blue text-sm font-bold text-white">{c.level}</span>
            <LevelBadge level={c.level} />
            <h3 className="mt-3 text-xl leading-6 font-semibold text-ink"><Link href={`/courses/${c.slug}`} className="inline-block min-h-11 hover:text-blue-deep">{c.name}</Link></h3>
            <dl className="mt-3 grid gap-3">
              {rows.map((r) => (
                <div key={r.label}>
                  <dt className="text-sm leading-5 font-semibold text-ink">{r.label}</dt>
                  <dd className="text-body">{r.value(c)}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ol>
    </>
  );
}

function CourseCard({ c }: { c: Course }) {
  return (
    <li className="reveal">
      <article data-course={c.slug} className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-card transition-[translate,box-shadow] duration-500 ease-spring focus-within:shadow-lift hover:shadow-lift motion-safe:hover:-translate-y-1 motion-reduce:transition-none">
        <div className="relative aspect-video overflow-hidden bg-navy">
          <Image src={c.image.src} alt={c.image.alt} width={c.image.width} height={c.image.height} sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 380px" className="size-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out-expo motion-safe:group-hover:scale-105" />
          <span className="absolute top-4 left-4"><LevelBadge level={c.level} /></span>
        </div>
        <div className="grid flex-1 content-start gap-3 p-5">
          <h3 className="text-xl leading-6 font-semibold text-balance text-ink">
            <Link href={`/courses/${c.slug}`} className="after:absolute after:inset-0 after:content-['']">{c.name}</Link>
          </h3>
          <p className="text-body">{c.summary}</p>
          <span className="mt-1 inline-flex items-center gap-2 font-semibold text-blue-deep">View course <Icon name="arrow" className="text-lg" /></span>
        </div>
      </article>
    </li>
  );
}

export default async function CoursesPage() {
  const next = (await upcoming()).slice(0, 2);
  const faq = courses[0].faq;
  const wa = enquiryHref();
  return (
    <Shell>
      <JsonLd data={itemListJsonLd(courses)} />
      <section data-place="course" aria-labelledby="courses-title" className="pt-10 pb-sec-top md:pt-16">
        <Wrap className="grid gap-10 md:grid-cols-12 md:items-center md:gap-12">
          <div className="md:col-span-7">
            <h1 id="courses-title" className="split text-display text-balance text-ink">Smartphone engineering courses in Mavelikara</h1>
            <p className="reveal mt-5 max-w-prose text-lead text-body">Three diploma levels, taught in a lab attached to a working phone service centre in Alappuzha. Tell us where you are starting from and we will point you to the right level.</p>
            <div id="hero-cta" className="reveal mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
              <PrimaryButton href={wa} target="_blank" rel="noopener">Talk to us on WhatsApp</PrimaryButton>
              <TextLink icon="phone" href={tel(org.phones[0])}>or call {org.phones[0]}</TextLink>
            </div>
          </div>
          <Photo photo={courses[0].image} badge="Training" priority sizes="(max-width: 768px) 100vw, 480px" className="aspect-4/3 md:col-span-5 md:aspect-4/5" />
        </Wrap>
      </section>

      <Section className="bg-lab" aria-labelledby="compare-title">
        <Wrap>
          <div className="mb-10 grid gap-4 md:grid-cols-12 md:items-end md:gap-12">
            <H2 id="compare-title" className="md:col-span-6">Choose your level</H2>
            <p className="reveal max-w-prose text-lead text-body md:col-span-6">The three diplomas run in order, from level 1 to level 3. Items in [brackets] are being confirmed with the institute.</p>
          </div>
          <Comparison />
          <div className="reveal mt-8"><TextLink icon="arrow" href={APPLY}>Apply now</TextLink></div>
        </Wrap>
      </Section>

      <Section aria-labelledby="all-title">
        <Wrap>
          <H2 id="all-title">All courses</H2>
          <ul className="reveal-group mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{courses.map((c) => <CourseCard key={c.slug} c={c} />)}</ul>
        </Wrap>
      </Section>

      <Section className="bg-lab" aria-labelledby="why-title">
        <Wrap className="grid gap-10 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-5">
            <H2 id="why-title">Why learn at Militia</H2>
            <p className="reveal mt-4 max-w-prose text-lead text-body">One business, one roof: you train where phones are repaired every day.</p>
          </div>
          <ul className="reveal-group divide-y divide-line rounded-card border border-line bg-white shadow-card md:col-span-7">
            {why.map((w) => (
              <li key={w.title} className="reveal flex items-start gap-4 p-6">
                <IconTile name={w.icon} />
                <span className="grid gap-1">
                  <h3 className="text-xl leading-6 font-semibold text-ink">{w.title}</h3>
                  <span className="text-body">{w.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </Wrap>
      </Section>

      <Section aria-labelledby="syllabus-title">
        <Wrap className="grid gap-10 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-5">
            <H2 id="syllabus-title">What you study</H2>
            <p className="reveal mt-4 max-w-prose text-lead text-body">Topics from the institute’s course page. The level-by-level syllabus is [to be confirmed].</p>
          </div>
          <ol className="reveal-group md:col-span-7">
            {syllabusTopics.map((t, i) => (
              <li key={t.title} className="reveal flex gap-6 border-b border-line px-4 py-5">
                <span className="w-8 flex-none text-xl font-bold text-blue-deep tabular-nums">{i + 1}</span>
                <span className="grid gap-1">
                  <h3 className="text-xl leading-6 font-semibold text-ink">{t.title}</h3>
                  <span className="text-body">{t.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </Wrap>
      </Section>

      {next.length > 0 && (
        <Section className="bg-lab" aria-labelledby="events-title">
          <Wrap>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <H2 id="events-title">Meet us at an event</H2>
              <TextLink icon="arrow" href="/events">All events</TextLink>
            </div>
            <ul className="reveal-group mt-10 grid gap-6 md:grid-cols-2">{next.map((e) => <EventCard key={e.slug} event={e} />)}</ul>
          </Wrap>
        </Section>
      )}

      <Section aria-labelledby="faq-title">
        <Wrap className="grid gap-10 md:grid-cols-12 md:gap-16">
          <H2 id="faq-title" className="md:col-span-5">Questions</H2>
          <div className="md:col-span-7"><FaqList items={faq} /></div>
        </Wrap>
      </Section>

      <section data-place="course" id="final-cta" aria-labelledby="cta-title" className="pb-sec-top">
        <Wrap>
          <div className="reveal relative flex transform-none flex-col gap-8 overflow-hidden rounded-card bg-navy p-8 text-white md:flex-row md:items-center md:justify-between md:gap-12 md:p-16">
            <span aria-hidden="true" className="pointer-events-none absolute -top-40 left-3/5 size-225 rounded-full bg-blue/35" />
            <div className="relative max-w-xl">
              <h2 id="cta-title" className="split text-h2 text-balance">Ready to start your career as a mobile technician?</h2>
              <p className="mt-4 text-white/75">Apply online, or message us and we will help you pick a level. Open Monday to Saturday, 9am to 10pm.</p>
            </div>
            <div className="relative grid flex-none justify-items-start gap-2">
              <PrimaryButton href={APPLY} tone="white">Apply now</PrimaryButton>
              <TextLink light icon="wa" href={wa} target="_blank" rel="noopener">Talk to us on WhatsApp</TextLink>
              <TextLink light icon="phone" href={tel(org.phones[0])}>or call {org.phones[0]}</TextLink>
            </div>
          </div>
        </Wrap>
      </section>
    </Shell>
  );
}
