import { connection } from 'next/server';
import { createClient } from '@/app/lib/supabase/server';
import { resolveRange, rangeQuery, istDate, istStart, nextDay, one, type Params } from '@/app/admin/(panel)/_data/range';
import FilterForm from '@/app/admin/(panel)/_components/FilterForm';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import { BTN_SECONDARY, CARD, FOCUS, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import AcademicYear from '@/app/admin/(panel)/applications/_components/AcademicYear';
import LeadsTable, { type Lead } from '@/app/admin/(panel)/applications/_components/LeadsTable';
import { STATUS_LABELS } from '@/app/admin/(panel)/_data/constants';
import Select from '@/app/admin/(panel)/_components/ui/Select';

const KINDS = ['application', 'enquiry'];
const CAP = 500;
const FILTER = `${CARD} flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-end`;
const SELECT = `min-h-[44px] w-full rounded-btn border border-line bg-lab px-3 text-base text-ink ${FOCUS}`;

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<Params> }) {
  await connection(); // resolveRange reads Date.now(), which needs request time under cacheComponents
  const sp = await searchParams;
  const r = resolveRange(sp);
  const kindP = one(sp.kind);
  const statusP = one(sp.status);
  const kind = kindP && KINDS.includes(kindP) ? kindP : '';
  const status = statusP && statusP in STATUS_LABELS ? statusP : '';

  const supabase = await createClient();
  let q = supabase
    .from('leads')
    .select('id, created_at, kind, name, phone, course, district, town, message, notes, channel, status')
    .gte('created_at', istStart(r.from))
    .lt('created_at', istStart(nextDay(r.to)))
    .order('created_at', { ascending: false })
    .limit(CAP + 1); // one extra row tells us the cap was hit
  if (kind) q = q.eq('kind', kind);
  if (status) q = q.eq('status', status);
  const { data, error } = await q;

  // Missing table (SQL not run yet) just leaves the value empty.
  const { data: setting } = await supabase.from('app_settings').select('value').eq('key', 'academic_year').maybeSingle();

  const capped = (data?.length ?? 0) > CAP;
  const rows: Lead[] = (data ?? []).slice(0, CAP).map((l) => ({
    id: l.id,
    day: istDate(l.created_at),
    kind: l.kind,
    name: l.name,
    phone: l.phone,
    course: l.course,
    district: l.district ?? '',
    town: l.town ?? '',
    message: l.message ?? '',
    notes: l.notes ?? '',
    place: [l.district, l.town].filter(Boolean).join(' / ') || '-',
    channel: l.channel,
    status: l.status,
  }));

  const rangeParams = rangeQuery(r).split('&').map((p) => p.split('=') as [string, string]);

  return (
    <div className="space-y-5">
      <AcademicYear value={setting?.value ?? ''} />

      <FilterForm className={FILTER}>
        {rangeParams.map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <div className="min-w-0 sm:w-44">
          <label htmlFor="f-kind" className={LABEL}>Type</label>
          <Select id="f-kind" name="kind" defaultValue={kind} className={SELECT} options={[{ value: '', label: 'All' }, { value: 'application', label: 'Applications' }, { value: 'enquiry', label: 'Enquiries' }]} />
        </div>
        <div className="min-w-0 sm:w-44">
          <label htmlFor="f-status" className={LABEL}>Status</label>
          <Select id="f-status" name="status" defaultValue={status} className={SELECT} options={[{ value: '', label: 'All' }, ...Object.entries(STATUS_LABELS).map(([k, label]) => ({ value: k, label }))]} />
        </div>
        <button type="submit" className={`${BTN_SECONDARY} w-full sm:w-auto`}>Apply filters</button>
      </FilterForm>

      <SectionCard id="leads-title" title="Applications and enquiries" description={capped ? `Showing the latest ${CAP}. Narrow the date range or filters to see older ones.` : undefined}>
        {error ? (
          <EmptyState art="error" title="Could not load applications" hint="Reload the page to try again." />
        ) : rows.length === 0 ? (
          <EmptyState title="No applications or enquiries for this period" hint="Try a longer date range or clear the filters." />
        ) : (
          <LeadsTable rows={rows} />
        )}
      </SectionCard>
    </div>
  );
}
