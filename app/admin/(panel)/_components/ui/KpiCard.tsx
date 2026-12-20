import Delta, { type DeltaProps } from '@/app/admin/(panel)/_components/ui/Delta';
import { Sparkline } from '@/app/admin/(panel)/_components/ui/charts';
import { CARD } from '@/app/admin/(panel)/_components/ui/styles';
import { Icon, type IconName } from '@/app/admin/(panel)/_components/NavIcon';

export default function KpiCard({
  label,
  value,
  unit,
  delta,
  spark,
  size = 'hero',
  info,
  icon,
  className = '',
}: {
  label: string;
  value: string;
  unit?: string;
  delta?: DeltaProps;
  spark?: number[];
  size?: 'hero' | 'compact';
  info?: string;
  icon?: IconName;
  className?: string;
}) {
  const hero = size === 'hero';
  return (
    <article className={`${CARD} @container flex min-w-0 flex-col gap-3 ${hero ? 'p-5 sm:p-6' : 'p-4 sm:p-6'} ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-body">{label}</h3>
        {/* Negative margin keeps the row at text height, so the skeleton still matches. */}
        {icon && (
          <span aria-hidden="true" className="-my-1.5 flex size-8 shrink-0 items-center justify-center rounded-chip bg-mist text-blue">
            <Icon name={icon} />
          </span>
        )}
      </div>
      <div className="flex items-end justify-between gap-3">
        <p className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <span className={`${hero ? 'text-3xl' : 'text-2xl'} font-semibold tracking-tight tabular-nums text-ink`}>{value}</span>
          {unit && <span className="text-sm tabular-nums text-body">{unit}</span>}
        </p>
        {spark && hero && (
          <span className="hidden @min-[16rem]:block">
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
