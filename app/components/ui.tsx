import type { ComponentProps, ReactNode } from 'react';
import Image from 'next/image';
import Icon from '@/app/components/Icon';
import NavLink from '@/app/components/NavLink';
import TypeBadge from '@/app/events/TypeBadge';
import { hours, mapsHref, org, tel, type Faq as FaqItem, type Img } from '@/app/data';
import { cx } from '@/app/lib/dom';

// Page-width wrapper: full width, fluid gutters from the theme.
export function Wrap({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cx('mx-auto w-full max-w-page px-gutter', className)} {...props} />;
}

export function Section({ className, ...props }: ComponentProps<'section'>) {
  return <section className={cx('pt-sec-top pb-sec-bot', className)} {...props} />;
}

// H2s get the masked line reveal via .split (RevealObserver).
export function H2({ className, ...props }: ComponentProps<'h2'>) {
  return <h2 className={cx('split text-h2 text-balance text-ink', className)} {...props} />;
}

// Primary action: one per view. `data-magnetic` hooks the Magnetic leaning effect.
export function PrimaryButton({ href, children, tone = 'blue', className, ...props }: ComponentProps<'a'> & { href: string; tone?: 'blue' | 'white' }) {
  return (
    <NavLink
      href={href}
      data-magnetic
      className={cx(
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
    </NavLink>
  );
}

// Secondary action: icon + text with an underline that draws from the left on hover.
export function TextLink({ icon, children, light = false, href = '', ...props }: ComponentProps<'a'> & { icon: string; light?: boolean }) {
  return (
    <NavLink
      href={href}
      className={cx('group inline-flex min-h-11 items-center gap-2 text-base font-semibold transition-colors duration-300 ease-out-expo', light ? 'text-white' : 'text-navy hover:text-blue-deep')}
      {...props}
    >
      <Icon name={icon} className={cx('text-lg', light ? 'text-white' : 'text-blue')} />
      <span className="relative after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-300 after:ease-out-expo group-hover:after:origin-left group-hover:after:scale-x-100 motion-reduce:after:transition-none">{children}</span>
    </NavLink>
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
export function Photo({ photo, sizes, className, badge, priority }: { photo: Img; sizes?: string; className?: string; badge?: string; priority?: boolean }) {
  return (
    <figure className={cx('clip relative overflow-hidden rounded-photo bg-navy', className)}>
      <div className="px">
        <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes={sizes} priority={priority} />
      </div>
      {badge && <figcaption className="absolute top-4 left-4"><TypeBadge>{badge}</TypeBadge></figcaption>}
    </figure>
  );
}


// Closing call-to-action panel (navy, with a soft circle). Text and buttons vary per page. `#final-cta`
// is what StickyRegister watches to hide itself.
export function CtaPanel({ title, text, extra, actions, place, className = 'pb-sec-top' }: { title: ReactNode; text: ReactNode; extra?: ReactNode; actions: ReactNode; place?: string; className?: string }) {
  return (
    <section data-place={place} id="final-cta" aria-labelledby="cta-title" className={className}>
      <Wrap>
        <div className="reveal relative flex transform-none flex-col gap-8 overflow-hidden rounded-card bg-navy p-8 text-white md:flex-row md:items-center md:justify-between md:gap-12 md:p-16">
          <span aria-hidden="true" className="pointer-events-none absolute -top-40 left-3/5 size-225 rounded-full bg-blue/35" />
          <div className="relative max-w-xl">
            <h2 id="cta-title" className="split text-h2 text-balance">{title}</h2>
            <p className="mt-4 text-white/75">{text}</p>
            {extra}
          </div>
          <div className="relative grid flex-none justify-items-start gap-2">{actions}</div>
        </div>
      </Wrap>
    </section>
  );
}

// FAQ row: native <details>, height animates via ::details-content where supported.
// Default is a ruled row inside a list (FaqList); `panel` is a bordered card whose open state gets a blue outline.
export function Faq({ q, a, panel = false, open }: FaqItem & { panel?: boolean; open?: boolean }) {
  return (
    <details
      open={open}
      className={cx(
        'group [interpolate-size:allow-keywords] [&::details-content]:h-0 [&::details-content]:overflow-clip [&::details-content]:transition-[height,content-visibility] [&::details-content]:duration-300 [&::details-content]:ease-out-expo [&::details-content]:transition-discrete open:[&::details-content]:h-auto motion-reduce:[&::details-content]:transition-none',
        panel ? 'reveal rounded-card border border-line bg-white px-6 open:border-blue open:shadow-card' : 'border-b border-line',
      )}
    >
      <summary className={cx('flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold text-ink transition-colors duration-300 ease-out-expo marker:content-none hover:text-blue-deep motion-reduce:transition-none [&::-webkit-details-marker]:hidden', panel ? 'min-h-16 py-4 leading-6' : 'min-h-14 py-3')}>
        {q}
        {panel ? (
          <span aria-hidden="true" className="grid size-9 flex-none place-items-center rounded-chip bg-mist text-lg text-blue motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out-expo group-open:rotate-90"><Icon name="arrow" /></span>
        ) : (
          <Icon name="arrow" className="text-xl text-blue motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out-expo group-open:rotate-90" />
        )}
      </summary>
      <p className={cx('max-w-prose leading-relaxed text-body', panel ? 'pb-6' : 'pb-5')}>{a}</p>
    </details>
  );
}

export function FaqList({ items }: { items: FaqItem[] }) {
  return <div className="reveal border-t border-line">{items.map((f) => <Faq key={f.q} {...f} />)}</div>;
}

// Address, hours, phone numbers and map link, as on /about and /contact.
// TODO address conflict (PRODUCT.md): the old contact page lists "Second floor, Vilayil building". Confirm with the client. This uses org.streetAddress, like the Footer.
export function VisitDetails({ className }: { className?: string }) {
  return (
    <div className={cx('reveal grid gap-4', className)}>
      <address className="text-lead text-ink not-italic">{`${org.streetAddress}, ${org.locality}, ${org.district}`}</address>
      <p className="text-body">{hours.line}. {hours.closed}.</p>
      <p className="grid text-body">
        {org.phones.map((p) => <a key={p} className="inline-flex min-h-11 items-center font-semibold text-navy hover:text-blue-deep" href={tel(p)}>{p}</a>)}
      </p>
      <div><TextLink icon="pin" href={mapsHref} target="_blank" rel="noopener">Open in Google Maps</TextLink></div>
    </div>
  );
}
