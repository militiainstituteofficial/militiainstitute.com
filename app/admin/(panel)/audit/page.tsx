import { connection } from 'next/server';
import { createClient } from '@/app/lib/supabase/server';
import { requireAdmin } from '@/app/admin/(panel)/_data/auth';
import { resolveRange, rangeQuery, fmtDay, istStart, nextDay, one, IST_OFFSET_MS, type Params } from '@/app/admin/(panel)/_data/range';
import FilterForm from '@/app/admin/(panel)/_components/FilterForm';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import DataTable from '@/app/admin/(panel)/_components/ui/DataTable';
import { BTN_SECONDARY, CARD, FOCUS, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import { ROLE_LABELS, SECTIONS, STATUS_LABELS, type Role, type Section } from '@/app/admin/(panel)/_data/constants';
import Select from '@/app/admin/(panel)/_components/ui/Select';

type Entry = {
  id: number;
  at: string;
  actor_email: string | null;
  action: string;
  target_label: string | null;
  details: Record<string, unknown> | null;
};

// Filter groups: the action prefix each one matches (actions are logged as "<prefix>.<verb>").
const GROUPS: Record<string, { label: string; prefix: string }> = {
  applications: { label: 'Applications', prefix: 'lead.' },
  settings: { label: 'Settings', prefix: 'settings.' },
  users: { label: 'Users', prefix: 'user.' },
  posts: { label: 'Blog posts', prefix: 'post.' },
  banners: { label: 'Banners', prefix: 'banner.' },
  testimonials: { label: 'Testimonials', prefix: 'testimonial.' },
  events: { label: 'Events', prefix: 'event.' },
  gallery: { label: 'Gallery', prefix: 'gallery.' },
  exports: { label: 'Exports', prefix: 'export.' },
};
const CAP = 300;
const FILTER = `${CARD} flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-end`;
const SELECT = `min-h-[44px] w-full rounded-btn border border-line bg-lab px-3 text-base text-ink ${FOCUS}`;
const role = (v: unknown) => ROLE_LABELS[String(v) as Role] ?? String(v);
const status = (v: unknown) => STATUS_LABELS[String(v)] ?? String(v);

function when(at: string) {
  const ist = new Date(Date.parse(at) + IST_OFFSET_MS).toISOString();
  return `${fmtDay(ist.slice(0, 10))}, ${ist.slice(11, 16)}`;
}

function sentence(e: Entry): string {
  const d = e.details ?? {};
  const t = e.target_label || 'unknown';
  switch (e.action) {
    case 'lead.status':
      return `Changed status of ${t} from ${status(d.from)} to ${status(d.to)}`;
    case 'lead.edit': {
      const f = Array.isArray(d.fields) ? d.fields.join(', ') : '';
      return `Edited ${t}${f ? ` (${f})` : ''}`;
    }
    case 'lead.delete':
      return `Deleted ${d.kind === 'enquiry' ? 'enquiry' : 'application'} from ${t}`;
    case 'user.create':
      return `Added user ${t} as ${role(d.role)}`;
    case 'user.role':
      return `Changed ${t} from ${role(d.from)} to ${role(d.to)}`;
    case 'user.sections': {
      const s = Array.isArray(d.sections) ? d.sections.map((k) => SECTIONS[String(k) as Section] ?? String(k)).join(', ') : '';
      return `Set ${t} to edit: ${s || 'nothing'}`;
    }
    case 'user.delete':
      return `Deleted user ${t}`;
    case 'export.csv': {
      const name = t.charAt(0).toUpperCase() + t.slice(1);
      return `Exported ${name} CSV (${fmtDay(String(d.from))} – ${fmtDay(String(d.to))})`;
    }
    case 'banner.edit':
      return d.enabled === false ? `Turned off ${t}` : d.enabled === true ? `Turned on ${t}` : `Edited ${t}`;
    case 'post.create':
      return `Created ${d.status === 'published' ? 'and published ' : 'draft '}post ${t}`;
    case 'post.edit': {
      const f = Array.isArray(d.fields) ? d.fields.join(', ') : '';
      return `Edited post ${t}${f ? ` (${f})` : ''}`;
    }
    case 'post.delete':
      return `Deleted post ${t}`;
    case 'testimonial.create':
      return `Added testimonial from ${t}`;
    case 'testimonial.edit':
      return `Edited testimonial from ${t}`;
    case 'testimonial.delete':
      return `Deleted testimonial from ${t}`;
    case 'testimonial.reorder':
      return `Moved testimonial from ${t} to position ${d.to}`;
    case 'event.create':
      return `Added event ${t}`;
    case 'event.edit':
      return `Edited event ${t}`;
    case 'event.delete':
      return `Deleted event ${t}`;
    case 'gallery.create':
      return `Added gallery photo ${t}`;
    case 'gallery.edit':
      return `Edited gallery photo ${t}`;
    case 'gallery.delete':
      return `Deleted gallery photo ${t}`;
    case 'gallery.reorder':
      return `Moved gallery photo ${t} to position ${d.to}`;
    case 'settings.academic_year':
      return `Changed the current academic year from ${d.from ?? 'not set'} to ${d.to}`;
    default:
      return e.action;
  }
}

export default async function AuditPage({ searchParams }: { searchParams: Promise<Params> }) {
  await connection(); // resolveRange reads Date.now(), which needs request time under cacheComponents
  const sp = await searchParams;
  const r = resolveRange(sp);
  const groupP = one(sp.group) ?? '';
  const group = groupP in GROUPS ? groupP : '';

  const me = await requireAdmin();
  if (!me) return <EmptyState art="lock" title="Only admins can see the audit log." hint="Ask an admin if you need access." />;

  const actor = one(sp.actor) ?? '';
  const supabase = await createClient();
  const inRange = <T extends { gte: (c: string, v: string) => T; lt: (c: string, v: string) => T }>(b: T) => b.gte('at', istStart(r.from)).lt('at', istStart(nextDay(r.to)));
  let q = inRange(supabase.from('audit_log').select('id, at, actor_email, action, target_label, details'))
    .order('at', { ascending: false })
    .limit(CAP);
  if (group) q = q.like('action', `${GROUPS[group].prefix}%`);
  if (actor) q = q.eq('actor_email', actor);
  // "Who" options come from their own small query so the filter never depends on the capped list. Capped, so a very busy range may omit rare actors.
  const [{ data, error }, { data: who }] = await Promise.all([
    q,
    inRange(supabase.from('audit_log').select('actor_email')).order('at', { ascending: false }).limit(1000),
  ]);

  const rows = (data ?? []) as Entry[];
  const actors = [...new Set([actor, ...(who ?? []).map((e) => e.actor_email)].filter((a): a is string => !!a))].sort();

  const rangeParams = rangeQuery(r).split('&').map((p) => p.split('=') as [string, string]);

  return (
    <div className="space-y-5">
      <FilterForm className={FILTER}>
        {rangeParams.map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <div className="min-w-0 sm:w-44">
          <label htmlFor="f-group" className={LABEL}>Action</label>
          <Select id="f-group" name="group" defaultValue={group} className={SELECT} options={[{ value: '', label: 'All' }, ...Object.entries(GROUPS).map(([k, g]) => ({ value: k, label: g.label }))]} />
        </div>
        <div className="min-w-0 sm:w-72">
          <label htmlFor="f-actor" className={LABEL}>Who</label>
          <Select id="f-actor" name="actor" defaultValue={actor} className={SELECT} options={[{ value: '', label: 'All' }, ...actors.map((a) => ({ value: a, label: a }))]} />
        </div>
        <button type="submit" className={`${BTN_SECONDARY} w-full sm:w-auto`}>Apply filters</button>
      </FilterForm>

      <SectionCard id="audit-title" title="Audit log" description="Kept for 2 years. Entries can't be edited or deleted.">
        {error ? (
          <EmptyState art="error" title="Could not load the audit log" hint="Reload the page to try again." />
        ) : rows.length === 0 ? (
          <EmptyState art="document" title="No activity for this period" hint="Try a longer date range or clear the filters." />
        ) : (
          <>
            <DataTable
              caption="Audit log"
              rows={rows}
              rowKey={(e) => String(e.id)}
              columns={[
                { key: 'at', label: 'When', render: (e) => <span className="whitespace-nowrap tabular-nums">{when(e.at)}</span>, mobile: 'meta' },
                { key: 'actor_email', label: 'Who', render: (e) => <span title={e.actor_email ?? undefined} className="block break-all sm:max-w-[16rem] sm:truncate">{e.actor_email ?? '-'}</span>, mobile: 'meta' },
                { key: 'action', label: 'Action', render: (e) => <span className="block sm:min-w-[18rem]">{sentence(e)}</span>, mobile: 'primary' },
              ]}
            />
            {rows.length >= CAP && <p className="mt-3 text-sm text-body">Showing the latest {CAP} entries. Narrow the date range or filters to see older ones.</p>}
          </>
        )}
      </SectionCard>
    </div>
  );
}
