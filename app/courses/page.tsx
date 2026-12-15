import Image from 'next/image';
import Link from 'next/link';
import Shell, { JsonLd } from '@/app/components/Shell';
import Icon from '@/app/components/Icon';
import EventCard from '@/app/events/EventCard';
import { upcoming } from '@/app/events/data';
import { CtaPanel, Faq, H2, IconTile, Photo, PrimaryButton, Section, TextLink, Wrap } from '@/app/components/ui';
import { APPLY, compareFacts, courses, enquiryHref, syllabusTopics, whyMilitia, type Course } from '@/app/courses/data';
import ScrollTimeline from '@/app/courses/ScrollTimeline';
import { LevelBadge, itemListJsonLd } from '@/app/courses/ui';
import { faqJsonLd, hours, img, org, tel } from '@/app/data';
import { pageMeta } from '@/app/lib/meta';

const title = 'Smartphone Engineering Course in Kerala';
const description = 'Smartphone engineering and smartphone repairing course in Kerala at Militia, Mavelikara: chip-level training from Diploma to Master level.';

export const metadata = pageMeta({ title, description, path: '/courses', image: img.lab.src });

const tone = {
  dark: 'border-navy bg-navy text-white md:gap-16',
  mist: 'border-line bg-mist',
  plain: 'border-line bg-white',
};

// The flagship programme, then the path from level 1 to 3: a vertical timeline with the line on the left, animated by ScrollTimeline (GSAP).
function LevelStep({ c }: { c: Course }) {
  return (
    <li className="tl-step relative pl-14 md:pl-20">
      <span aria-hidden="true" className="tl-node absolute top-0 left-5 grid size-10 -translate-x-1/2 place-items-center rounded-chip bg-blue text-lg font-bold text-white tabular-nums ring-8 ring-lab">{c.level ?? <Icon name="star" />}</span>
      <article data-course={c.slug} className="tl-body group relative grid overflow-hidden rounded-card border border-line bg-white shadow-card transition-[translate,box-shadow] duration-500 ease-spring focus-within:shadow-lift hover:shadow-lift motion-safe:hover:-translate-y-1 motion-reduce:transition-none md:grid-cols-12">
        <div className="relative aspect-video overflow-hidden bg-navy md:col-span-5 md:aspect-auto md:min-h-64">
          <Image src={c.image.src} alt={c.image.alt} width={c.image.width} height={c.image.height} sizes="(max-width: 768px) 100vw, 420px" className="absolute inset-0 size-full h-full! object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out-expo motion-safe:group-hover:scale-105" />
          <span className="absolute top-4 left-4"><LevelBadge level={c.level} /></span>
        </div>
        <div className="flex flex-col gap-4 p-6 md:col-span-7 md:p-8">
          <h3 className="text-2xl leading-8 font-semibold text-balance text-ink">
            <Link href={`/courses/${c.slug}`} className="after:absolute after:inset-0 after:content-['']">{c.name}</Link>
          </h3>
          <p className="text-body">{c.summary}</p>
          <dl className="grid gap-x-8 gap-y-3 rounded-xl bg-lab p-4 sm:grid-cols-2">
            {compareFacts.map((f) => (
              <div key={f.label} className="text-sm leading-5">
                <dt className="text-body">{f.label}</dt>
                <dd className="font-semibold text-ink tabular-nums">{f.value(c)}</dd>
              </div>
            ))}
          </dl>
          <span className="mt-auto inline-flex items-center gap-2 font-semibold text-blue-deep">View course <Icon name="arrow" className="text-lg motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-spring motion-safe:group-hover:translate-x-1" /></span>
        </div>
      </article>
    </li>
  );
}

export default async function CoursesPage() {
  const next = (await upcoming()).slice(0, 2);
  const faq = courses[2].faq; // the shared answers; the flagship's and the Diploma's differ
  const wa = enquiryHref();
  return (
    <Shell>
      <JsonLd data={itemListJsonLd(courses)} />
      <JsonLd data={faqJsonLd(faq)} />
      <section data-place="course" aria-labelledby="courses-title" className="pt-10 pb-sec-top md:pt-16">
        <Wrap className="grid gap-10 md:grid-cols-12 md:items-center md:gap-16">
          <div className="md:col-span-6">
            <h1 id="courses-title" className="split text-display text-balance text-ink"><span className="text-blue">Smartphone engineering</span> courses in Mavelikara</h1>
            <p className="reveal mt-6 max-w-prose text-lead text-body">Our flagship AI Integrated Smartphone Engineering programme sits alongside our smartphone engineering course, a professional mobile technician course in Kerala with three diploma levels of chip-level mobile hardware and software training, taught in a lab attached to a working phone service centre in Mavelikara, Alappuzha, within easy reach of Kayamkulam, Chengannur, Haripad, Thiruvalla and Pathanamthitta. Tell us where you are starting from and we will point you to the right level.</p>
            <div id="hero-cta" className="reveal mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
              <PrimaryButton href={APPLY}>Apply now</PrimaryButton>
              <TextLink icon="wa" href={wa} target="_blank" rel="noopener">Chat on WhatsApp</TextLink>
              <TextLink icon="phone" href={tel(org.phones[0])}>or call {org.phones[0]}</TextLink>
            </div>
          </div>
          <Photo photo={img.lab} badge="Training" priority sizes="(max-width: 768px) 100vw, 560px" className="aspect-4/3 md:col-span-6 md:aspect-square" />
        </Wrap>
      </section>

      <Section className="bg-lab" aria-labelledby="compare-title">
        <Wrap>
          <div className="mb-10 grid gap-4 md:grid-cols-12 md:items-end md:gap-12">
            <H2 id="compare-title" className="md:col-span-6">Choose your level</H2>
            <p className="reveal max-w-prose text-lead text-body md:col-span-6">Start with our flagship programme, or take the three diplomas in order, from level 1 to level 3.</p>
          </div>
          <ScrollTimeline className="grid gap-10 md:gap-14">
            <span aria-hidden="true" className="absolute top-0 bottom-0 left-5 w-0.5 -translate-x-1/2 bg-line" />
            <span aria-hidden="true" className="tl-fill absolute top-0 bottom-0 left-5 w-0.5 -translate-x-1/2 bg-blue" />
            {courses.map((c) => <LevelStep key={c.slug} c={c} />)}
          </ScrollTimeline>
          <p className="reveal mt-8 max-w-prose text-body">The institute is an ESSC Training Provider (TP/498) and a STED Council Authorised Training Centre (486/ALY/17), certified by NCVET. <Link className="font-semibold text-blue-deep underline" href="/about#certifications-title">About our certifications</Link></p>
          <div className="reveal mt-4"><TextLink icon="arrow" href={APPLY}>Apply now</TextLink></div>
        </Wrap>
      </Section>

      <Section aria-labelledby="why-title">
        <Wrap>
          <div className="mb-10 grid gap-4 md:grid-cols-12 md:items-end md:gap-12">
            <H2 id="why-title" className="md:col-span-6">Why learn at Militia</H2>
            <p className="reveal max-w-prose text-lead text-body md:col-span-6">One business, one roof: you train where phones are repaired every day.</p>
          </div>
          <ul className="reveal-group grid gap-4 md:grid-cols-6">
            {whyMilitia.map((w) => {
              const dark = w.tone === 'dark';
              return (
                <li key={w.title} className={`reveal flex flex-col justify-between gap-8 rounded-card border p-6 md:p-8 ${w.span} ${tone[w.tone]}`}>
                  <IconTile name={w.icon} />
                  <div className="grid gap-2">
                    <h3 className={dark ? 'text-2xl leading-8 font-semibold text-balance md:text-3xl md:leading-9' : 'text-xl leading-6 font-semibold text-ink'}>{w.title}</h3>
                    <span className={dark ? 'max-w-prose text-white/75' : 'text-body'}>{w.text}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </Wrap>
      </Section>

      <Section className="bg-lab" aria-labelledby="syllabus-title">
        <Wrap className="grid gap-10 md:grid-cols-12 md:items-start md:gap-12">
          {/* Left: heading, photo and the syllabus enquiry, sticky on desktop. Right: the topics as flat (non-link) tiles. */}
          <div className="grid gap-6 md:sticky md:top-[calc(var(--nav-h)+2rem)] md:col-span-5">
            <H2 id="syllabus-title">What you study</H2>
            <p className="reveal max-w-prose text-lead text-body">Hands-on topics from the institute’s course page. Ask us for the level-by-level syllabus.</p>
            <Photo photo={img.board} badge="Lab" sizes="(max-width: 768px) 100vw, 460px" className="aspect-4/3" />
            <div className="reveal"><TextLink icon="wa" href={wa} target="_blank" rel="noopener">Ask for the full syllabus</TextLink></div>
          </div>
          <ul className="reveal-group grid gap-4 sm:grid-cols-2 md:col-span-7">
            {syllabusTopics.map((t) => (
              <li key={t.title} className="reveal flex flex-col gap-6 rounded-card border border-line bg-white p-6 md:p-8">
                <IconTile name={t.icon} />
                <div className="grid gap-2">
                  <h3 className="text-xl leading-6 font-semibold text-ink">{t.title}</h3>
                  <span className="text-body">{t.text}</span>
                </div>
              </li>
            ))}
            <li className="reveal flex flex-col justify-between gap-6 rounded-card bg-navy p-6 text-white sm:col-span-2 md:flex-row md:items-center md:p-8">
              <div className="grid gap-2">
                <h3 className="text-xl leading-6 font-semibold">Practised on real phones</h3>
                <span className="max-w-prose text-white/75">You practise on real devices, not demo units, with test equipment, soldering tools and diagnostic software.</span>
              </div>
              <Icon name="check" className="flex-none text-4xl text-white/60" />
            </li>
          </ul>
        </Wrap>
      </Section>

      {next.length > 0 && (
        <Section aria-labelledby="events-title">
          <Wrap>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <H2 id="events-title">Meet us at an event</H2>
              <TextLink icon="arrow" href="/events">All events</TextLink>
            </div>
            <ul className="reveal-group mt-10 grid gap-6 md:grid-cols-2">{next.map((e) => <EventCard key={e.slug} event={e} />)}</ul>
          </Wrap>
        </Section>
      )}

      <Section className="bg-lab" aria-labelledby="faq-title">
        <Wrap className="grid gap-10 md:grid-cols-12 md:items-start md:gap-12">
          <div className="grid gap-6 md:sticky md:top-[calc(var(--nav-h)+2rem)] md:col-span-5">
            <H2 id="faq-title">Questions</H2>
            <p className="reveal max-w-prose text-lead text-body">Answers to what students ask most. Anything else, ask us directly.</p>
            <div className="reveal grid gap-4 rounded-card bg-navy p-6 text-white md:p-8">
              <h3 className="text-xl leading-6 font-semibold">Still have a question?</h3>
              <p className="text-white/75">Open {hours.spoken}.</p>
              <div className="grid justify-items-start gap-1">
                <TextLink light icon="wa" href={wa} target="_blank" rel="noopener">Message us on WhatsApp</TextLink>
                <TextLink light icon="phone" href={tel(org.phones[0])}>Call {org.phones[0]}</TextLink>
              </div>
            </div>
          </div>
          {/* Each question is its own panel; the open one gets a blue outline. */}
          <div className="reveal-group grid gap-3 md:col-span-7">
            {faq.map((f, i) => <Faq key={f.q} {...f} panel open={i === 0} />)}
          </div>
        </Wrap>
      </Section>

      <CtaPanel
        place="course"
        title="Ready to start your career as a mobile technician?"
        text={`Apply online, or message us and we will help you pick a level. Open ${hours.spoken}.`}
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
