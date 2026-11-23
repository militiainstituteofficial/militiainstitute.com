import type { ComponentProps, ReactNode } from 'react';
import Image from 'next/image';
import Icon from '@/app/components/Icon';
import TypeBadge from '@/app/events/TypeBadge';
import type { EventImage } from '@/app/events/data';

const join = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

// Page-width wrapper: 1200px content, fluid gutters from the theme.
export function Wrap({ className, ...props }: ComponentProps<'div'>) {
  return <div className={join('mx-auto w-full max-w-page px-gutter', className)} {...props} />;
}

export function Section({ className, ...props }: ComponentProps<'section'>) {
  return <section className={join('pt-sec-top pb-sec-bot', className)} {...props} />;
}

// H2s get the masked line reveal via .split (RevealObserver).
export function H2({ className, ...props }: ComponentProps<'h2'>) {
  return <h2 className={join('split text-h2 text-balance text-ink', className)} {...props} />;
}

// Primary action: one per view. `data-magnetic` hooks the Magnetic leaning effect.
export function PrimaryButton({ href, children, tone = 'blue', className, ...props }: ComponentProps<'a'> & { href: string; tone?: 'blue' | 'white' }) {
  return (
    <a
      href={href}
      data-magnetic
      className={join(
        'group relative top-0 inline-flex h-13 items-center justify-center gap-2.5 rounded-btn px-6 text-base leading-none font-semibold whitespace-nowrap shadow-pop',
        'translate-x-(--mx) translate-y-(--my) transition-[background-color,translate,scale,top] duration-300 ease-out-expo',
        'hover:-top-px active:scale-98 motion-reduce:transition-none motion-reduce:hover:top-0',
        tone === 'blue' ? 'bg-blue text-white hover:bg-blue-deep' : 'bg-white text-navy hover:bg-mist',
        className,
      )}
      {...props}
    >
      {children}
      <Icon name="arrow" className="text-lg motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-spring motion-safe:group-hover:translate-x-1" />
    </a>
  );
}

// Secondary action: icon + text with an underline that draws from the left on hover.
export function TextLink({ icon, children, light = false, ...props }: ComponentProps<'a'> & { icon: string; light?: boolean }) {
  return (
    <a
      className={join('group inline-flex min-h-11 items-center gap-2 text-base font-semibold transition-colors duration-300 ease-out-expo', light ? 'text-white' : 'text-navy hover:text-blue-deep')}
      {...props}
    >
      <Icon name={icon} className={join('text-lg', light ? 'text-white' : 'text-blue')} />
      <span className="relative after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-300 after:ease-out-expo group-hover:after:origin-left group-hover:after:scale-x-100 motion-reduce:after:transition-none">{children}</span>
    </a>
  );
}

// 48px icon tile: Blue Mist fill, blue line icon.
export function IconTile({ name }: { name: string }) {
  return (
    <span className="grid size-12 flex-none place-items-center rounded-btn bg-mist text-2xl text-blue">
      <Icon name={name} />
    </span>
  );
}

export function Fact({ icon, label, children }: { icon: string; label: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-4">
      <IconTile name={icon} />
      <span className="grid">
        <span className="text-sm leading-5 text-body">{label}</span>
        <span className="leading-6 font-semibold text-ink tabular-nums">{children}</span>
      </span>
    </li>
  );
}

// Photo with the clip reveal (.clip + .px come from the home motion CSS).
export function Photo({ photo, sizes, className, badge, priority }: { photo: EventImage; sizes?: string; className?: string; badge?: string; priority?: boolean }) {
  return (
    <figure className={join('clip relative overflow-hidden rounded-photo bg-navy', className)}>
      <div className="px">
        <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes={sizes} priority={priority} />
      </div>
      {badge && <figcaption className="absolute top-4 left-4"><TypeBadge>{badge}</TypeBadge></figcaption>}
    </figure>
  );
}

