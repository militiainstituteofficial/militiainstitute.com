export const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue';
export const CARD = 'rounded-card border border-line bg-white';
/** Heading card at the top of a manage page: text on the left, an optional action on the right. */
export const CARD_HEAD = `${CARD} flex flex-wrap items-start justify-between gap-3 p-4 sm:p-6`;
export const BTN = `inline-flex min-h-[44px] items-center justify-center gap-2 rounded-btn px-4 text-sm font-semibold transition-[transform,background-color,border-color,color] duration-200 active:scale-[0.98] motion-reduce:active:scale-100 ${FOCUS}`;
export const BTN_PRIMARY = `${BTN} bg-blue text-white hover:bg-blue-deep`;
export const BTN_SECONDARY = `${BTN} border border-line bg-white text-ink hover:border-blue hover:text-blue-deep`;
export const BTN_DANGER = `${BTN} bg-error text-white hover:bg-error/90 disabled:opacity-70`;
export const LINK_BTN = `inline-flex min-h-[44px] items-center rounded-chip px-2 text-sm font-semibold text-blue transition-colors duration-200 hover:text-blue-deep ${FOCUS}`;
export const INPUT = `w-full font-sans rounded-btn border border-line bg-lab px-3 py-2.5 text-base text-ink placeholder:text-muted ${FOCUS}`;
export const LABEL = 'mb-1.5 block text-sm font-medium text-ink';

/** Bar fill animation (scaleX only); keyframes live in app/tailwind.css. */
export const GROW = 'motion-safe:animate-bar-grow';
