import Image from 'next/image';
import { H2, Section, Wrap } from '@/app/components/ui';
import { directors, faculty } from '@/app/about/data';
import type { Img } from '@/app/data';

// The portraits have white backgrounds; multiply lets the tile colour show through instead.
function Portrait({ photo, sizes, className }: { photo: Img; sizes: string; className: string }) {
  return <Image className={`block mix-blend-multiply ${className}`} {...photo} sizes={sizes} />;
}

// Directors and faculty, shared by the home and About pages.
export default function Team() {
  return (
    <Section className="bg-lab" aria-labelledby="team-title">
      <Wrap>
        <div className="text-center">
          <H2 id="team-title">Our directors</H2>
          <p className="reveal mt-4 text-lead text-body">Meet the people who lead Militia.</p>
        </div>
        <ul className="reveal-group mx-auto mt-10 grid max-w-4xl gap-6 sm:grid-cols-2 md:mt-12">
          {directors.map((m) => (
            <li key={m.name} className="reveal relative overflow-hidden rounded-card bg-mist shadow-card">
              <Portrait photo={m.photo} sizes="(min-width: 640px) 400px, 100vw" className="h-auto w-full" />
              <div className="absolute inset-x-0 bottom-0 grid gap-1 bg-linear-to-t from-navy via-navy/75 to-transparent p-6 pt-16 text-center text-white">
                <h3 className="text-2xl leading-8 font-semibold">{m.name}</h3>
                <p className="text-white/85">{m.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </Wrap>
      <Wrap className="mt-20 md:mt-28">
        <div className="text-center">
          <H2 id="faculty-title">Our faculty</H2>
          <p className="reveal mx-auto mt-4 max-w-prose text-lead text-body">The people who teach you at the bench. Our trainers have experience at smartphone companies.</p>
        </div>
        <ul aria-labelledby="faculty-title" className="reveal-group mt-10 grid gap-6 sm:grid-cols-3 md:mt-12">
          {faculty.map((m) => (
            <li key={m.name} className="reveal grid grid-cols-[2fr_3fr] overflow-hidden rounded-card border border-line bg-white shadow-card sm:grid-cols-1 sm:grid-rows-[auto_1fr]">
              <div className="bg-mist">
                <Portrait photo={m.photo} sizes="(min-width: 640px) 33vw, 40vw" className="h-auto w-full" />
              </div>
              <div className="grid content-center justify-items-start gap-1 p-5 sm:content-start sm:justify-items-center sm:text-center md:p-6">
                <h3 className="text-xl leading-6 font-semibold text-ink">{m.name}</h3>
                <p className="text-body">Faculty</p>
                <p className="mt-3 rounded-chip bg-mist px-3 py-1 text-sm leading-5 font-semibold text-blue-deep tabular-nums">{m.years} years of experience</p>
              </div>
            </li>
          ))}
        </ul>
      </Wrap>
    </Section>
  );
}
