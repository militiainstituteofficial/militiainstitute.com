import Image from 'next/image';
import Link from 'next/link';
import Icon from '@/app/components/Icon';
import DateBlock from '@/app/events/DateBlock';
import TypeBadge from '@/app/events/TypeBadge';
import type { Event } from '@/app/events/data';

// Selectable card. One link only: the title link stretches over the whole card (after:absolute inset-0).
// `reveal` sits on the <li> so the card's own hover transitions are never overridden.
export default function EventCard({ event }: { event: Event }) {
  return (
    <li className="reveal">
      <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-card transition-[translate,box-shadow] duration-500 ease-spring focus-within:shadow-lift hover:shadow-lift motion-safe:hover:-translate-y-1 motion-reduce:transition-none">
        <div className="relative aspect-video overflow-hidden bg-navy">
          <Image
            src={event.image.src}
            alt={event.image.alt}
            width={event.image.width}
            height={event.image.height}
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 380px"
            className="size-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out-expo motion-safe:group-hover:scale-105"
          />
          <span className="absolute top-4 left-4"><TypeBadge>{event.type}</TypeBadge></span>
        </div>
        <div className="flex flex-1 gap-4 p-5">
          <DateBlock startDate={event.startDate} />
          <div className="grid content-start gap-2">
            <h3 className="text-xl leading-6 font-semibold text-balance text-ink">
              <Link href={`/events/${event.slug}`} className="after:absolute after:inset-0 after:content-['']">{event.title}</Link>
            </h3>
            <ul className="grid gap-1 text-sm leading-5 text-body">
              <li className="flex items-center gap-2"><Icon name="clock" className="text-base text-blue" />{event.timeLabel}</li>
              <li className="flex items-center gap-2"><Icon name="pin" className="text-base text-blue" />{event.venue.name}, {event.venue.town}</li>
              <li className="flex items-center gap-2"><Icon name="award" className="text-base text-blue" />{event.feeLabel}</li>
            </ul>
          </div>
        </div>
      </article>
    </li>
  );
}
