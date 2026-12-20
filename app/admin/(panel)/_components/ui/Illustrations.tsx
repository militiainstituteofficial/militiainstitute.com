import type { ReactNode } from 'react';

// Decorative spot illustrations for the admin: flat line + tint, repair-lab themed, drawn only with
// palette tokens (ink lines, mist and blue fills, navy accents) so they follow the theme. No motion.

const W = 'fill-white';
const MIST = 'fill-mist stroke-none';
const TINT = 'fill-blue/20 stroke-none';
const ACCENT = 'fill-blue stroke-none';

/** Soft backdrop and floor line shared by the spots. */
const Ground = () => (
  <>
    <circle cx="80" cy="60" r="48" className={MIST} />
    <path d="M30 104h100" className="stroke-blue/30" />
  </>
);

/** Phone body (front) on the 160x120 grid, with an optional screen fill. */
const Phone = ({ screen = 'fill-mist', children }: { screen?: string; children?: ReactNode }) => (
  <>
    <rect x="56" y="14" width="48" height="88" rx="9" className={W} />
    <rect x="62" y="24" width="36" height="66" rx="3" className={`${screen} stroke-none`} />
    <path d="M75 19h10" />
    {children}
  </>
);

const SPOTS = {
  chart: (
    <>
      <Ground />
      <Phone>
        <rect x="67" y="62" width="6" height="20" rx="1.5" className={TINT} />
        <rect x="77" y="54" width="6" height="28" rx="1.5" className={TINT} />
        <rect x="87" y="66" width="6" height="16" rx="1.5" className={TINT} />
        <path d="M66 44h28" strokeDasharray="3 4" className="stroke-blue" />
      </Phone>
      <rect x="104" y="36" width="36" height="26" rx="5" className={W} />
      <path d="M110 54l7-7 5 4 11-10" className="stroke-blue" />
      <path d="M28 40v8M24 44h8" className="stroke-navy" />
    </>
  ),
  inbox: (
    <>
      <Ground />
      <rect x="60" y="18" width="40" height="44" rx="4" className={W} />
      <path d="M68 30h24M68 38h24M68 46h14" className="stroke-blue/60" />
      <path d="M38 66l13-26h58l13 26v26a6 6 0 01-6 6H44a6 6 0 01-6-6z" className={W} />
      <path d="M66 75h28l4-9h24v26a6 6 0 01-6 6H44a6 6 0 01-6-6V66h24z" className={TINT} />
      <path d="M38 66h24l4 9h28l4-9h24" />
    </>
  ),
  photos: (
    <>
      <Ground />
      <rect x="40" y="28" width="68" height="52" rx="6" transform="rotate(-8 74 54)" className="fill-blue/15" />
      <rect x="48" y="32" width="68" height="54" rx="6" className={W} />
      <rect x="54" y="38" width="56" height="36" rx="3" className={MIST} />
      <path d="M54 72V66l16-14 12 10 8-6 20 14v2z" className="fill-blue/30 stroke-none" />
      <path d="M54 66l16-14 12 10 8-6 20 14" />
      <circle cx="98" cy="48" r="4.5" className={ACCENT} />
      <path d="M124 30v8M120 34h8" className="stroke-navy" />
    </>
  ),
  calendar: (
    <>
      <Ground />
      <rect x="44" y="24" width="72" height="72" rx="8" className={W} />
      <path d="M44 32a8 8 0 018-8h56a8 8 0 018 8v10H44z" className={ACCENT} />
      <rect x="44" y="24" width="72" height="72" rx="8" />
      <path d="M44 42h72M60 18v12M100 18v12" />
      {[54, 70, 86, 102].flatMap((x) => [52, 66, 80].map((y) => <rect key={`${x}-${y}`} x={x - 4} y={y} width="8" height="8" rx="2" className={x === 86 && y === 66 ? 'fill-blue/30' : MIST} />))}
      <rect x="82" y="66" width="8" height="8" rx="2" className="stroke-blue" />
    </>
  ),
  people: (
    <>
      <Ground />
      <rect x="76" y="24" width="44" height="58" rx="6" transform="rotate(8 98 53)" className={MIST} />
      <rect x="76" y="24" width="44" height="58" rx="6" transform="rotate(8 98 53)" />
      <rect x="42" y="32" width="46" height="62" rx="6" className={W} />
      <path d="M58 32v-6h14v6" />
      <circle cx="65" cy="54" r="8" className={TINT} />
      <circle cx="65" cy="54" r="8" />
      <path d="M52 80a13 13 0 0126 0" />
      <path d="M52 88h26" className="stroke-blue/60" />
    </>
  ),
  document: (
    <>
      <Ground />
      <path d="M52 18h38l16 16v56a6 6 0 01-6 6H52a6 6 0 01-6-6V24a6 6 0 016-6z" className={W} />
      <path d="M90 18v16h16" />
      <path d="M90 18l16 16H90z" className={TINT} />
      <path d="M56 46h36M56 56h36M56 66h24" className="stroke-blue/60" />
      <path d="M104 96l26-26 6 6-26 26-9 3z" className="fill-blue/25" />
      <path d="M124 76l6 6" />
    </>
  ),
  lock: (
    <>
      <Ground />
      <path d="M66 52V40a14 14 0 0128 0v12" />
      <rect x="54" y="52" width="52" height="42" rx="8" className={W} />
      <rect x="60" y="58" width="40" height="30" rx="5" className="fill-blue/15 stroke-none" />
      <circle cx="80" cy="69" r="4.5" className="fill-navy stroke-none" />
      <path d="M80 72v8" className="stroke-navy" strokeWidth={3} />
    </>
  ),
  error: (
    <>
      <Ground />
      <Phone>
        <path d="M70 30l9 13-7 7 11 10-5 11 6 9" className="stroke-navy" />
      </Phone>
      <g transform="rotate(-35 122 74)">
        <rect x="116" y="38" width="12" height="28" rx="4" className={ACCENT} />
        <path d="M122 66v28" strokeWidth={3} />
      </g>
      <path d="M32 52l6 6M38 52l-6 6" className="stroke-navy" />
    </>
  ),
  quote: (
    <>
      <Ground />
      <path d="M34 30a8 8 0 018-8h76a8 8 0 018 8v42a8 8 0 01-8 8H72l-16 14V80H42a8 8 0 01-8-8z" className={W} />
      <path d="M50 46a6 6 0 016-6h4v12h-6v4a4 4 0 004 4M64 46a6 6 0 016-6h4v12h-6v4a4 4 0 004 4" className="stroke-blue" strokeWidth={3} />
      <path d="M86 44h26M86 54h20M86 64h14" className="stroke-blue/60" />
    </>
  ),
  // Overview welcome: a phone with a rising chart, a stat card and a screwdriver.
  welcome: (
    <>
      <Ground />
      <Phone screen="fill-white">
        <path d="M66 80l8-10 7 5 12-18" className="stroke-blue" strokeWidth={2.5} />
        <path d="M66 82V80l8-10 7 5 12-18v25z" className={TINT} />
        <rect x="66" y="30" width="18" height="4" rx="2" className={TINT} />
        <rect x="66" y="38" width="12" height="7" rx="2" className={ACCENT} />
      </Phone>
      <rect x="20" y="40" width="40" height="28" rx="5" className={W} />
      <rect x="26" y="47" width="14" height="4" rx="2" className={TINT} />
      <path d="M26 59h22" className="stroke-blue" strokeWidth={3} />
      <g transform="rotate(30 124 62)">
        <rect x="118" y="30" width="12" height="28" rx="4" className="fill-navy stroke-none" />
        <path d="M124 58v32" strokeWidth={3} />
      </g>
    </>
  ),
} satisfies Record<string, ReactNode>;

export type SpotName = keyof typeof SPOTS;

const SVG_PROPS = {
  'aria-hidden': true,
  fill: 'none',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export function Spot({ name, className = 'w-40' }: { name: SpotName; className?: string }) {
  return (
    <svg viewBox="0 0 160 120" className={`stroke-ink ${className}`} {...SVG_PROPS}>
      {SPOTS[name]}
    </svg>
  );
}

/** Login panel scene: a repair mat with an opened phone, its screen showing a chart, and tools. */
export function LabScene({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 240" className={`stroke-ink ${className}`} {...SVG_PROPS}>
      <rect x="36" y="46" width="252" height="168" rx="18" className={W} />
      <path d="M36 88h252M36 130h252M36 172h252M100 46v168M164 46v168M228 46v168" className="stroke-blue/15" strokeWidth={1.5} />
      <rect x="36" y="46" width="252" height="168" rx="18" />

      {/* opened phone: board and battery */}
      <g transform="rotate(-6 110 132)">
        <rect x="70" y="70" width="80" height="124" rx="13" className={W} />
        <rect x="78" y="80" width="64" height="104" rx="6" className="fill-navy stroke-none" />
        <rect x="86" y="88" width="22" height="16" rx="2" className={ACCENT} />
        <path d="M108 96h12v-6h14M97 104v10M114 104h18" className="stroke-mist" strokeWidth={1.5} />
        <rect x="86" y="118" width="48" height="56" rx="4" className="fill-blue/40 stroke-none" />
        <path d="M104 140l-4 9h8l-4 9" className="stroke-mist" strokeWidth={1.75} />
      </g>

      {/* detached screen with a rising chart */}
      <rect x="170" y="76" width="76" height="120" rx="13" className={W} />
      <rect x="178" y="88" width="60" height="96" rx="4" className={MIST} />
      <rect x="186" y="150" width="9" height="24" rx="2" className={TINT} />
      <rect x="199" y="138" width="9" height="36" rx="2" className={TINT} />
      <rect x="212" y="124" width="9" height="50" rx="2" className={ACCENT} />
      <path d="M186 112l14-8 12 5 16-11" className="stroke-blue" strokeWidth={2.5} />
      <path d="M200 80h16" />

      {/* screwdriver and screws */}
      <g transform="rotate(38 66 186)">
        <rect x="60" y="150" width="13" height="30" rx="4.5" className={ACCENT} />
        <path d="M66.5 180v30" strokeWidth={3} />
      </g>
      {[[262, 104], [262, 124], [254, 146]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="5" className={W} />
          <path d={`M${x - 2} ${y}h4M${x} ${y - 2}v4`} strokeWidth={1.5} />
        </g>
      ))}

      {/* floating stat card */}
      <rect x="18" y="20" width="88" height="44" rx="9" className={W} />
      <rect x="28" y="30" width="26" height="5" rx="2.5" className={TINT} />
      <path d="M28 52l13-8 11 5 18-12" className="stroke-blue" strokeWidth={2.5} />
      <circle cx="70" cy="37" r="3.5" className={ACCENT} />
    </svg>
  );
}
