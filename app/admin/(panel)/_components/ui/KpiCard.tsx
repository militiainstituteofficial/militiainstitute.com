import Delta, { type DeltaProps } from '@/app/admin/(panel)/_components/ui/Delta';
import { Sparkline } from '@/app/admin/(panel)/_components/ui/charts';
import { CARD } from '@/app/admin/(panel)/_components/ui/styles';

export default function KpiCard({
  label,
  value,
  unit,
  delta,
  spark,
  size = 'hero',
  info,
}: {
  label: string;
  value: string;
  unit?: string;
  delta?: DeltaProps;
  spark?: number[];
  size?: 'hero' | 'compact';
  info?: string;
}) {
  const hero = size === 'hero';
  return (
    <article className={`${CARD} flex flex-col gap-3 ${hero ? 'p-5' : 'p-4'}`}>
      <h3 className="text-sm font-medium text-body">{label}</h3>
      <div className="flex items-end justify-between gap-3">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className={`${hero ? 'text-3xl' : 'text-2xl'} font-semibold tracking-tight tabular-nums text-ink`}>{value}</span>
          {unit && <span className="text-sm tabular-nums text-body">{unit}</span>}
        </p>
        {spark && hero && (
          <span className="hidden sm:block">
            <Sparkline values={spark} label={`${label} trend`} />
          </span>
        )}
      </div>
      {info && <p className="text-xs text-body">{info}</p>}
      {delta && (
        <div className="mt-auto">
          <Delta {...delta} />
        </div>
      )}
    </article>
  );
}
