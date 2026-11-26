import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import IconSprite from '@/app/components/IconSprite';
import Topbar from '@/app/components/Topbar';
import Nav from '@/app/components/Nav';
import Footer from '@/app/components/Footer';
import FloatingWhatsApp from '@/app/components/FloatingWhatsApp';
import RevealObserver from '@/app/components/RevealObserver';
import Magnetic from '@/app/components/Magnetic';
import Icon from '@/app/components/Icon';
import { JsonLd } from '@/app/blog/Shell';
import PostCard from '@/app/blog/PostCard';
import StickyRegister from '@/app/events/StickyRegister';
import { Fact, H2, Photo, PrimaryButton, Section, TextLink, Wrap } from '@/app/events/ui';
import { APPLY, courses, enquiryHref, getCourse, nextLevel } from '@/app/courses/data';
import { FaqList, LevelBadge, breadcrumbJsonLd, courseJsonLd } from '@/app/courses/ui';
import { org, tel } from '@/app/data';
import { getAllPosts, type Post } from '@/app/lib/posts';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => courses.map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCourse((await params).slug);
  if (!c) return {};
  const url = `/courses/${c.slug}`;
  const full = `${c.seoTitle} | ${org.name}`;
  return {
    title: c.seoTitle,
    description: c.metaDescription,
    alternates: { canonical: url },
    openGraph: { type: 'website', siteName: org.name, locale: 'en_IN', title: full, description: c.metaDescription, url, images: [c.image.src] },
    twitter: { card: 'summary_large_image', title: full, description: c.metaDescription, images: [c.image.src] },
  };
}

// Posts in category "Courses" first, then the most recent others; duplicates (canonical set) are skipped.
async function relatedPosts(): Promise<Post[]> {
  const all = (await getAllPosts()).filter((p) => !p.canonical);
  return [...all.filter((p) => p.category === 'Courses'), ...all.filter((p) => p.category !== 'Courses')].slice(0, 3);
}

export default async function CoursePage({ params }: Props) {
  const c = getCourse((await params).slug);
  if (!c) notFound();
  const next = nextLevel(c);
  const posts = await relatedPosts();
  const wa = enquiryHref(c);
  const path = `/courses/${c.slug}`;
  return (
    <>
      <JsonLd data={courseJsonLd(c)} />
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Courses', path: '/courses' }, { name: c.name, path }])} />
      <IconSprite />
      <a className="skip" href="#main">Skip to content</a>
      <Topbar />
      <Nav />
      <main id="main" data-place="course" data-course={c.slug}>
        <section aria-labelledby="course-title" className="pt-6 pb-sec-top md:pt-10">
          <Wrap>
            <nav aria-label="Breadcrumb" className="mb-6 md:mb-8">
              <ol className="m-0 flex list-none flex-wrap items-center gap-x-2 p-0 text-sm leading-5 text-body">
                <li className="flex items-center gap-2"><Link href="/" className="inline-flex min-h-11 items-center hover:text-blue-deep">Home</Link><Icon name="arrow" className="text-base text-blue" /></li>
                <li className="flex items-center gap-2"><Link href="/courses" className="inline-flex min-h-11 items-center hover:text-blue-deep">Courses</Link><Icon name="arrow" className="text-base text-blue" /></li>
                <li aria-current="page" className="font-semibold text-ink">{c.name}</li>
              </ol>
            </nav>
          </Wrap>
          <Wrap className="grid gap-10 md:grid-cols-12 md:items-center md:gap-12">
            <div className="md:col-span-7">
              <LevelBadge level={c.level} />
              <h1 id="course-title" className="split mt-4 text-display text-balance text-ink">{c.name}</h1>
              <p className="reveal mt-5 max-w-prose text-lead text-body">{c.summary}</p>
              <ul className="reveal mt-8 grid gap-5 sm:grid-cols-2">
                <Fact icon="clock" label="Duration">{c.duration}</Fact>
                <Fact icon="brief" label="Fee">{c.fee}</Fact>
                <Fact icon="users" label="Eligibility">{c.eligibility}</Fact>
                <Fact icon="award" label="Certificate">{c.certificate}</Fact>
              </ul>
              <div id="hero-cta" className="reveal mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
                <PrimaryButton href={wa} target="_blank" rel="noopener">Talk to us on WhatsApp</PrimaryButton>
                <TextLink icon="phone" href={tel(org.phones[0])}>or call {org.phones[0]}</TextLink>
              </div>
              <p className="reveal mt-3 text-sm leading-5 text-body">Opens WhatsApp with your question prefilled. <a className="text-blue underline underline-offset-4 hover:text-blue-deep" href={APPLY}>Apply now</a></p>
            </div>
            <Photo photo={c.image} badge="Training" priority sizes="(max-width: 768px) 100vw, 480px" className="aspect-4/3 md:col-span-5 md:aspect-4/5" />
          </Wrap>
        </section>

        <Section className="bg-lab" aria-labelledby="modules-title">
          <Wrap className="grid gap-10 md:grid-cols-12 md:gap-16">
            <div className="md:col-span-5">
              <H2 id="modules-title">What you study</H2>
              <div className="reveal mt-6 grid max-w-prose gap-4 text-lead text-body">{c.description.map((p) => <p key={p}>{p}</p>)}</div>
            </div>
            <ol className="reveal-group md:col-span-7">
              {c.modules.map((m, i) => (
                <li key={m.title} className="reveal flex gap-6 border-b border-line px-4 py-5">
                  <span className="w-8 flex-none text-xl font-bold text-blue-deep tabular-nums">{i + 1}</span>
                  <span className="grid gap-1">
                    <h3 className="text-xl leading-6 font-semibold text-ink">{m.title}</h3>
                    <span className="text-body">{m.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Wrap>
        </Section>

        <Section aria-labelledby="outcomes-title">
          <Wrap className="grid gap-12 md:grid-cols-12 md:gap-16">
            <div className="md:col-span-7">
              <H2 id="outcomes-title">What you will be able to do</H2>
              <ul className="mt-8 grid gap-4">
                {c.outcomes.map((o) => (
                  <li key={o} className="reveal flex items-center gap-3 text-lg text-ink"><Icon name="check" className="flex-none text-2xl text-blue" />{o}</li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-5">
              <H2>Who it is for</H2>
              <ul className="reveal mt-8 divide-y divide-line rounded-card border border-line bg-white shadow-card">
                {c.audience.map((a) => <li key={a} className="p-5 text-body">{a}</li>)}
              </ul>
            </div>
          </Wrap>
        </Section>

        <Section className="bg-lab" aria-labelledby="next-title">
          <Wrap className="reveal grid gap-6 md:grid-cols-12 md:items-center md:gap-12">
            <H2 id="next-title" className="md:col-span-6">{next ? 'Next level' : 'Compare all levels'}</H2>
            <div className="grid gap-4 md:col-span-6">
              {next ? (
                <>
                  <p className="text-lead text-body">After this, continue to level {next.level} of 3: {next.name}.</p>
                  <div><TextLink icon="arrow" href={`/courses/${next.slug}`}>{next.name}</TextLink></div>
                </>
              ) : (
                <>
                  <p className="text-lead text-body">This is the highest of the three levels. See how all three compare.</p>
                  <div><TextLink icon="arrow" href="/courses">Compare the courses</TextLink></div>
                </>
              )}
            </div>
          </Wrap>
        </Section>

        <Section aria-labelledby="faq-title">
          <Wrap className="grid gap-10 md:grid-cols-12 md:gap-16">
            <H2 id="faq-title" className="md:col-span-5">Questions</H2>
            <div className="md:col-span-7"><FaqList items={c.faq} /></div>
          </Wrap>
        </Section>

        {posts.length > 0 && (
          <Section className="bg-lab" aria-labelledby="posts-title">
            <Wrap>
              <H2 id="posts-title">From the blog</H2>
              <ul className="reveal-group mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{posts.map((p) => <PostCard key={p.slug} post={p} />)}</ul>
            </Wrap>
          </Section>
        )}

        <section id="final-cta" aria-labelledby="cta-title" className="pt-sec-top pb-sec-top">
          <Wrap>
            <div className="reveal relative flex transform-none flex-col gap-8 overflow-hidden rounded-card bg-navy p-8 text-white md:flex-row md:items-center md:justify-between md:gap-12 md:p-16">
              <span aria-hidden="true" className="pointer-events-none absolute -top-40 left-3/5 size-225 rounded-full bg-blue/35" />
              <div className="relative max-w-xl">
                <h2 id="cta-title" className="split text-h2 text-balance">Start the {c.name}</h2>
                <p className="mt-4 text-white/75">Apply online, or message us for the fee, duration and next batch. Open Monday to Saturday, 9am to 10pm.</p>
              </div>
              <div className="relative grid flex-none justify-items-start gap-2">
                <PrimaryButton href={APPLY} tone="white">Apply now</PrimaryButton>
                <TextLink light icon="wa" href={wa} target="_blank" rel="noopener">Talk to us on WhatsApp</TextLink>
                <TextLink light icon="phone" href={tel(org.phones[0])}>or call {org.phones[0]}</TextLink>
              </div>
            </div>
          </Wrap>
        </section>
      </main>
      <div className="pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <Footer />
      </div>
      <StickyRegister href={wa} date={c.name} label="Enquire" />
      <FloatingWhatsApp />
      <RevealObserver />
      <Magnetic />
    </>
  );
}
