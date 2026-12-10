import Image from 'next/image';
import Link from 'next/link';
import Shell, { JsonLd } from '@/app/components/Shell';
import Icon from '@/app/components/Icon';
import { CtaPanel, H2, IconTile, Photo, PrimaryButton, Section, TextLink, VisitDetails, Wrap } from '@/app/components/ui';
import { keyFacts, principles } from '@/app/about/data';
import { enquiryHref } from '@/app/courses/data';
import { breadcrumbJsonLd } from '@/app/lib/breadcrumbs';
import { SITE, accreditationLogos, certifications, hours, img, orgNode, org, tel } from '@/app/data';
import { pageMeta } from '@/app/lib/meta';

const title = 'About Militia: Smartphone Engineering Institute in Kerala';
const description = 'Militia, a smartphone engineering institute in Kerala, has run its mobile repairing course and service centre in Mavelikara since 2017. Our history, vision and mission.';

export const metadata = pageMeta({ title, description, path: '/about' });

type Cert = (typeof certifications)[number];
const cert = (name: string) => certifications.find((c) => c.name === name)!;
const [essc, ncvet, sted] = ['ESSC', 'NCVET', 'STED Council'].map(cert);

function CertHead({ c }: { c: Cert }) {
  return (
    <>
      <IconTile name="award" />
      <h3 className="text-xl leading-6 font-semibold text-ink">{c.name}</h3>
      <p className="text-lead font-semibold text-blue-deep">{c.fullName}</p>
    </>
  );
}

// Opens the full-size scan in a new tab.
function CertDoc({ doc, sizes, className }: { doc: NonNullable<Cert['doc']>; sizes: string; className?: string }) {
  return (
    <figure className={`grid content-start gap-2 ${className ?? ''}`}>
      <a href={doc.src} target="_blank" rel="noopener" aria-label={`${doc.caption} (opens full size)`} className="block overflow-hidden rounded-btn border border-line bg-white p-2 transition-transform duration-500 hover:-translate-y-1">
        <Image className="h-auto w-full rounded-md" src={doc.src} width={doc.width} height={doc.height} alt={doc.alt} sizes={sizes} />
      </a>
      <figcaption className="text-sm leading-5 text-body">{doc.caption}</figcaption>
    </figure>
  );
}

const aboutLd = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: title,
  description,
  url: `${SITE}/about`,
  mainEntity: orgNode,
};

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
            <H2 id="story-title">Our history</H2>
          </div>
          <div className="reveal grid max-w-prose gap-4 text-lead text-body md:col-span-7">
            <p>Militia started in 2017 with a simple aim: make good mobile phone service available to everyone. We opened a service centre at Pulimoodu Junction, Mavelikara, offering quality service for all branded smartphones and base models.</p>
            <p>The same building also trains the next generation of technicians. Our diploma courses, in three levels, are taught in a lab attached to the service centre.</p>
          </div>
        </Wrap>
        <Wrap>
          <dl className="reveal-group mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line shadow-card md:grid-cols-3">
            {keyFacts.map((f) => (
              <div key={f.label} className="reveal grid gap-1 bg-white p-5 md:p-6">
                <dt className="text-sm leading-5 text-body">{f.label}</dt>
                <dd className="text-xl leading-6 font-semibold text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Wrap>
        <Wrap>
          <div className="reveal-group mt-12 grid gap-6 md:grid-cols-2">
            <article className="reveal grid content-start gap-4 rounded-card border border-line bg-white p-6 shadow-card md:p-10">
              <IconTile name="star" />
              <h3 className="text-xl leading-6 font-semibold text-ink">Our Vision</h3>
              <p className="text-lead font-semibold text-blue-deep">Shaping the Future of Smartphone Technology</p>
              <p className="max-w-prose text-body">Our vision is to become a leading centre for smartphone engineering education and technical excellence. At Militia Smartphone Institute, we aspire to create a generation of skilled professionals who can innovate, adapt, and excel in the ever-growing smartphone industry. We strive to bridge the gap between education and industry through advanced practical learning, modern training facilities, and career-focused development.</p>
            </article>
            <article className="reveal grid content-start gap-4 rounded-card border border-line bg-white p-6 shadow-card md:p-10">
              <IconTile name="award" />
              <h3 className="text-xl leading-6 font-semibold text-ink">Our Mission</h3>
              <p className="text-lead font-semibold text-blue-deep">Building Skilled Smartphone Engineering Professionals</p>
              <p className="max-w-prose text-body">At Militia Smartphone Institute, our mission is to empower aspiring individuals with industry-focused smartphone engineering education. Through practical training in hardware, software, and chip-level technology, we aim to develop highly skilled technicians who are ready to meet the evolving demands of the mobile technology industry. We are committed to transforming passion into professional skills and creating opportunities for a successful future.</p>
            </article>
          </div>
        </Wrap>
      </Section>

      <Section aria-labelledby="certifications-title">
        <Wrap className="grid gap-4 md:grid-cols-12 md:items-end md:gap-16">
          <H2 id="certifications-title" className="md:col-span-6">Certifications</H2>
          <p className="reveal max-w-prose text-lead text-body md:col-span-6">Militia is an approved ESSC Training Provider, certified by NCVET and STED Council. Tap a certificate to see it in full.</p>
        </Wrap>
        <Wrap className="reveal-group mt-10 grid gap-6 md:mt-12">
          <article className="reveal grid gap-8 rounded-card border border-line bg-white p-6 shadow-card md:grid-cols-12 md:items-center md:gap-12 md:p-10">
            <div className="grid content-start gap-4 md:col-span-5">
              <CertHead c={essc} />
              <p className="max-w-prose text-body">{essc.text}</p>
              {essc.facts && (
                <dl className="mt-2 grid grid-cols-3 gap-px overflow-hidden rounded-btn border border-line bg-line">
                  {essc.facts.map((f) => (
                    <div key={f.label} className="grid gap-1 bg-lab p-3">
                      <dt className="text-sm leading-5 text-body">{f.label}</dt>
                      <dd className="leading-6 font-semibold text-ink tabular-nums">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            {essc.doc && <CertDoc doc={essc.doc} className="md:col-span-7" sizes="(min-width: 768px) 640px, 100vw" />}
          </article>
          <div className="grid gap-6 md:grid-cols-2">
            <article className="reveal grid content-start gap-4 rounded-card border border-line bg-white p-6 shadow-card md:p-10">
              <CertHead c={ncvet} />
              <p className="max-w-prose text-body">{ncvet.text}</p>
              <figure className="mt-2 grid gap-2 border-t border-line pt-6">
                <Image className="h-auto w-full max-w-sm rounded-btn" {...accreditationLogos} sizes="384px" />
                <figcaption className="text-sm leading-5 text-body">Under the Skill India mission</figcaption>
              </figure>
            </article>
            <article className="reveal grid gap-6 rounded-card border border-line bg-white p-6 shadow-card sm:grid-cols-[1fr_minmax(0,0.8fr)] md:p-10">
              <div className="grid content-start gap-4">
                <CertHead c={sted} />
                <p className="max-w-prose text-body">{sted.text}</p>
              </div>
              {sted.doc && <CertDoc doc={sted.doc} sizes="(min-width: 768px) 240px, 50vw" />}
            </article>
          </div>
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
              <div><TextLink light icon="arrow" href="/repairs">See repair services</TextLink></div>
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
                <div className="grid gap-1">
                  <h3 className="text-xl leading-6 font-semibold text-ink">{p.title}</h3>
                  <span className="text-body">{p.text}</span>
                </div>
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
          <VisitDetails className="md:col-span-7" />
        </Wrap>
      </Section>

      <CtaPanel
        title="Thinking of training with us?"
        text={`Message us and we will help you pick a level. Open ${hours.spoken}.`}
        actions={
          <>
            <PrimaryButton href={wa} target="_blank" rel="noopener" tone="white">Talk to us on WhatsApp</PrimaryButton>
            <TextLink light icon="phone" href={tel(org.phones[0])}>or call {org.phones[0]}</TextLink>
            <Link className="inline-flex min-h-11 items-center text-white/75 underline" href="/courses">Explore courses</Link>
          </>
        }
      />
    </Shell>
  );
}
