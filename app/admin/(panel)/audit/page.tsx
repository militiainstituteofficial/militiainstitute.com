import { connection } from 'next/server';
import { createClient } from '@/app/lib/supabase/server';
import { requireAdmin } from '@/app/admin/(panel)/_data/auth';
import { resolveRange, rangeQuery, fmtDay, type Params } from '@/app/admin/(panel)/_data/range';
import FilterForm from '@/app/admin/(panel)/_components/FilterForm';
import EmptyState from '@/app/admin/(panel)/_components/ui/EmptyState';
import SectionCard from '@/app/admin/(panel)/_components/ui/SectionCard';
import DataTable from '@/app/admin/(panel)/_components/ui/DataTable';
import { BTN_SECONDARY, FOCUS, LABEL } from '@/app/admin/(panel)/_components/ui/styles';
import { STATUS_LABELS } from '@/app/admin/(panel)/applications/_components/LeadsTable';

type Entry = {
  id: number;
  at: string;
  actor_email: string | null;
  action: string;
  target_label: string | null;
  details: Record<string, unknown> | null;
};

const GROUPS: Record<string, string> = { applications: 'Applications', users: 'Users', exports: 'Exports' };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const nextDay = (d: string) => new Date(Date.parse(`${d}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
const SELECT = `min-h-[44px] rounded-btn border border-line bg-lab px-3 text-base text-ink ${FOCUS}`;
const ROLE: Record<string, string> = { admin: 'Admin', viewer: 'Viewer', none: 'No access' };
const role = (v: unknown) => ROLE[String(v)] ?? String(v);
const status = (v: unknown) => STATUS_LABELS[String(v)] ?? String(v);

function when(at: string) {
  const ist = new Date(Date.parse(at) + 19800000).toISOString();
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
    case 'user.delete':
      return `Deleted user ${t}`;
    case 'export.csv': {
      const name = t.charAt(0).toUpperCase() + t.slice(1);
      return `Exported ${name} CSV (${fmtDay(String(d.from))} – ${fmtDay(String(d.to))})`;
    }
    case 'banner.edit':
      return d.enabled === false ? `Turned off ${t}` : d.enabled === true ? `Turned on ${t}` : `Edited ${t}`;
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

  const supabase = await createClient();
  let q = supabase
    .from('audit_log')
    .select('id, at, actor_email, action, target_label, details')
    .gte('at', `${r.from}T00:00:00+05:30`)
    .lt('at', `${nextDay(r.to)}T00:00:00+05:30`)
    .order('at', { ascending: false })
    .limit(300);
  if (group === 'applications') q = q.like('action', 'lead.%');
  if (group === 'users') q = q.like('action', 'user.%');
  if (group === 'exports') q = q.eq('action', 'export.csv');
  // Auth check and query run together; nothing is rendered unless the caller is an admin.
  const [me, { data, error }] = await Promise.all([requireAdmin(), q]);
  if (!me) return <EmptyState title="Only admins can see the audit log." hint="Ask an admin if you need access." />;

  const all = (data ?? []) as Entry[];
  const actors = [...new Set(all.map((e) => e.actor_email).filter((a): a is string => !!a))].sort();
  const actorP = one(sp.actor) ?? '';
  const actor = actors.includes(actorP) ? actorP : '';
  const rows = actor ? all.filter((e) => e.actor_email === actor) : all;

  const rangeParams = rangeQuery(r).split('&').map((p) => p.split('=') as [string, string]);

  return (
    <div className="space-y-5">
      <FilterForm className="flex flex-wrap items-end gap-3">
        {rangeParams.map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <div>
          <label htmlFor="f-group" className={LABEL}>Action</label>
          <select id="f-group" name="group" defaultValue={group} className={SELECT}>
            <option value="">All</option>
            {Object.entries(GROUPS).map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-actor" className={LABEL}>Who</label>
          <select id="f-actor" name="actor" defaultValue={actor} className={SELECT}>
            <option value="">All</option>
            {actors.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
        <button type="submit" className={BTN_SECONDARY}>Apply filters</button>
      </FilterForm>

      <SectionCard id="audit-title" title="Audit log" description="Kept for 2 years. Entries can't be edited or deleted.">
        {error ? (
          <EmptyState title="Could not load the audit log" hint="Reload the page to try again." />
        ) : rows.length === 0 ? (
          <EmptyState title="No activity for this period" hint="Try a longer date range or clear the filters." />
        ) : (
          <DataTable
            caption="Audit log"
            rows={rows}
            rowKey={(e) => String(e.id)}
            columns={[
              { key: 'at', label: 'When', render: (e) => when(e.at), mobile: 'meta' },
              { key: 'actor_email', label: 'Who', render: (e) => e.actor_email ?? '-', mobile: 'meta' },
              { key: 'action', label: 'Action', render: sentence, mobile: 'primary' },
            ]}
          />
        )}
      </SectionCard>
    </div>
  );
}
