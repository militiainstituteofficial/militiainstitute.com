import Link from 'next/link';
import { connection } from 'next/server';
import { createClient } from '@/app/lib/supabase/server';
import { resolveRange, rangeQuery, istDate, istStart, nextDay, one, type Params } from '@/app/admin/(panel)/_data/range';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import { CARD, CARD_HEAD, FOCUS } from '@/app/admin/(panel)/_components/ui/styles';
import AcademicYear from '@/app/admin/(panel)/applications/_components/AcademicYear';
import LeadsTable, { type Lead } from '@/app/admin/(panel)/applications/_components/LeadsTable';
import { STATUS_LABELS } from '@/app/admin/(panel)/_data/constants';

const KINDS = ['application', 'enquiry'];
const KIND_TABS = [{ value: '', label: 'All' }, { value: 'application', label: 'Applications' }, { value: 'enquiry', label: 'Enquiries' }];
const CAP = 500;
const TAB = `inline-flex min-h-[44px] items-center justify-center gap-2 px-4 text-sm font-semibold transition-colors ${FOCUS}`;
const ON = 'bg-mist text-blue-deep';
const OFF = 'bg-white text-body hover:text-ink';

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<Params> }) {
  await connection(); // resolveRange reads Date.now(), which needs request time under cacheComponents
  const sp = await searchParams;
  const r = resolveRange(sp);
  const kindP = one(sp.kind);
  const statusP = one(sp.status);
  const kind = kindP && KINDS.includes(kindP) ? kindP : '';
  const status = statusP && statusP in STATUS_LABELS ? statusP : '';

  const supabase = await createClient();
  const from = istStart(r.from);
  const to = istStart(nextDay(r.to));
  let q = supabase
    .from('leads')
    .select('id, created_at, kind, name, phone, course, district, town, message, notes, channel, status')
    .gte('created_at', from)
    .lt('created_at', to)
    .order('created_at', { ascending: false })
    .limit(CAP + 1); // one extra row tells us the cap was hit
  if (kind) q = q.eq('kind', kind);
  if (status) q = q.eq('status', status);

  // Pipeline counts follow the date range and type, not the status filter.
  const count = async (s: string) => {
    let c = supabase.from('leads').select('id', { count: 'exact', head: true }).gte('created_at', from).lt('created_at', to);
    if (kind) c = c.eq('kind', kind);
    if (s) c = c.eq('status', s);
    return (await c).count ?? 0;
  };
  const stages = [{ value: '', label: 'All' }, ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))];

  const [{ data, error }, counts, { data: setting }] = await Promise.all([
    q,
    Promise.all(stages.map((s) => count(s.value))),
    // Missing table (SQL not run yet) just leaves the value empty.
    supabase.from('app_settings').select('value').eq('key', 'academic_year').maybeSingle(),
  ]);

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

  const href = (k: string, s: string) => `/admin/applications?${rangeQuery(r)}${k ? `&kind=${k}` : ''}${s ? `&status=${s}` : ''}`;

  return (
    <div className="space-y-5">
      <section aria-labelledby="leads-title" className={`${CARD_HEAD} items-center`}>
        <div className="min-w-0">
          <h2 id="leads-title" className="text-base font-semibold text-ink">Applications and enquiries</h2>
          <p className="mt-1 text-sm text-body">Follow each lead from first contact to enrolment.</p>
        </div>
        <AcademicYear value={setting?.value ?? ''} />
      </section>

      <nav aria-label="Pipeline status" className="flex flex-wrap gap-2">
        {stages.map((s, i) => (
          <Link
            key={s.value}
            href={href(kind, s.value)}
            aria-current={status === s.value ? 'page' : undefined}
            className={`${TAB} rounded-btn border ${status === s.value ? `border-blue ${ON}` : `border-line ${OFF}`}`}
          >
            {s.label}
            <span className="tabular-nums">{counts[i]}</span>
          </Link>
        ))}
      </nav>

      <nav aria-label="Type" className="flex w-full divide-x divide-line overflow-hidden rounded-btn border border-line sm:w-fit">
        {KIND_TABS.map((k) => (
          <Link key={k.value} href={href(k.value, status)} aria-current={kind === k.value ? 'page' : undefined} className={`${TAB} flex-1 sm:flex-none ${kind === k.value ? ON : OFF}`}>
            {k.label}
          </Link>
        ))}
      </nav>

      <div className={`${CARD} p-5 sm:p-6`}>
        {capped && <p className="mb-5 text-sm text-body">{`Showing the latest ${CAP}. Narrow the date range or filters to see older ones.`}</p>}
        {error ? (
          <EmptyState art="error" title="Could not load applications" hint="Reload the page to try again." />
        ) : rows.length === 0 ? (
          <EmptyState title="No applications or enquiries for this period" hint="Try a longer date range, or pick All." />
        ) : (
          <LeadsTable rows={rows} />
        )}
      </div>
    </div>
  );
}
