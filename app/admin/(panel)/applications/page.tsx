import { connection } from 'next/server';
import { createClient } from '@/app/lib/supabase/server';
import { resolveRange, rangeQuery, istDate, istStart, nextDay, one, type Params } from '@/app/admin/(panel)/_data/range';
import FilterForm from '@/app/admin/(panel)/_components/FilterForm';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import { BTN_SECONDARY, FOCUS, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import LeadsTable, { type Lead } from '@/app/admin/(panel)/applications/_components/LeadsTable';
import { STATUS_LABELS } from '@/app/admin/(panel)/_data/constants';

const KINDS = ['application', 'enquiry'];
const CAP = 500;
const SELECT = `min-h-[44px] rounded-btn border border-line bg-lab px-3 text-base text-ink ${FOCUS}`;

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
      <FilterForm className="flex flex-wrap items-end gap-3">
        {rangeParams.map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <div>
          <label htmlFor="f-kind" className={LABEL}>Type</label>
          <select id="f-kind" name="kind" defaultValue={kind} className={SELECT}>
            <option value="">All</option>
            <option value="application">Applications</option>
            <option value="enquiry">Enquiries</option>
          </select>
        </div>
        <div>
          <label htmlFor="f-status" className={LABEL}>Status</label>
          <select id="f-status" name="status" defaultValue={status} className={SELECT}>
            <option value="">All</option>
            {Object.entries(STATUS_LABELS).map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
        </div>
        <button type="submit" className={BTN_SECONDARY}>Apply filters</button>
      </FilterForm>

      <SectionCard id="leads-title" title="Applications and enquiries" description={capped ? `Showing the latest ${CAP}. Narrow the date range or filters to see older ones.` : undefined}>
        {error ? (
          <EmptyState title="Could not load applications" hint="Reload the page to try again." />
        ) : rows.length === 0 ? (
          <EmptyState title="No applications or enquiries for this period" hint="Try a longer date range or clear the filters." />
        ) : (
          <LeadsTable rows={rows} />
        )}
      </SectionCard>
    </div>
  );
}
