import Icon from '@/app/components/Icon';
import { H2, IconTile, Photo, Section, TextLink, Wrap } from '@/app/components/ui';
import { enquiryHref, syllabusTopics } from '@/app/courses/data';
import { img } from '@/app/data';

// Syllabus topics, shared by the home and Courses pages.
export default function Syllabus() {
  return (
    <Section data-place="syllabus" className="bg-lab" aria-labelledby="syllabus-title">
      <Wrap className="grid gap-10 md:grid-cols-12 md:items-start md:gap-12">
        {/* Left: heading, photo and the syllabus enquiry, sticky on desktop. Right: the topics as flat (non-link) tiles. */}
        <div className="grid gap-6 md:sticky md:top-[calc(var(--nav-h)+2rem)] md:col-span-5">
          <H2 id="syllabus-title">What you study</H2>
          <p className="reveal max-w-prose text-lead text-body">The hands-on topics our courses cover. Ask us for the level-by-level syllabus.</p>
          <Photo photo={img.board} badge="Lab" sizes="(max-width: 768px) 100vw, 460px" className="aspect-4/3" />
          <div className="reveal"><TextLink icon="wa" href={enquiryHref()} target="_blank" rel="noopener">Ask for the full syllabus</TextLink></div>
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
  );
}
