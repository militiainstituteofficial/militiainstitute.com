import { LOW_SAMPLE } from '@/app/admin/(panel)/_data/analytics';
import StatusTag from '@/app/admin/(panel)/_components/ui/StatusTag';

export type DeltaProps = {
  dir: 'up' | 'down' | 'flat';
  value: string;
  /** Comparison period, e.g. "previous 30 days". Rendered after "vs". */
  vs: string;
  lowSample?: boolean;
};

const GLYPH = { up: '▲', down: '▼', flat: '–' } as const;
const WORD = { up: 'Up', down: 'Down', flat: 'No change' } as const;

export default function Delta({ dir, value, vs, lowSample }: DeltaProps) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium tabular-nums ${lowSample ? 'text-body' : 'text-ink'}`}>
      <span>
        <span aria-hidden="true">{GLYPH[dir]} </span>
        {dir === 'flat' ? `${WORD[dir]} vs ${vs}` : `${WORD[dir]} ${value} vs ${vs}`}
      </span>
      {lowSample && <span title={`Fewer than ${LOW_SAMPLE} events in this period`}><StatusTag tone="neutral">Low sample</StatusTag></span>}
    </p>
  );
}
