import { createClient } from '@/app/lib/supabase/server';
import { logAudit } from '@/app/admin/(panel)/_data/audit';
import { resolveRange } from '@/app/admin/(panel)/_data/range';

// report -> analytics RPC (applications reads the leads table; RLS limits both to admins).
const RPC: Record<string, string> = {
  overview: 'analytics_daily',
  funnel: 'analytics_funnel',
  sources: 'analytics_sources',
  banners: 'analytics_banners',
  contact: 'analytics_contact',
  content: 'analytics_content',
  devices: 'analytics_devices',
};
const LEAD_COLS = 'created_at,kind,name,phone,course,district,town,status,channel,utm_source,utm_campaign';

type Cell = unknown;

// Quote every field; neutralise spreadsheet formulas in text cells.
const cell = (v: Cell) => {
  let s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
  if (typeof v === 'string' && /^[=+\-@\t\r\n|]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};
const line = (r: Cell[]) => r.map(cell).join(',');

function table(rows: Record<string, Cell>[]): string[] {
  if (!rows.length) return [];
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  return [line(cols), ...rows.map((r) => line(cols.map((c) => r[c])))];
}

// RPC output -> CSV blocks: arrays become tables, plain objects become key/value, scalars go in one "metric,value" block.
function blocks(data: unknown): string[][] {
  if (Array.isArray(data)) return [table(data as Record<string, Cell>[])];
  const obj = (data ?? {}) as Record<string, unknown>;
  const out: string[][] = [];
  const scalars = Object.entries(obj).filter(([, v]) => v === null || typeof v !== 'object');
  if (scalars.length) out.push([line(['metric', 'value']), ...scalars.map(([k, v]) => line([k, v]))]);
  for (const [k, v] of Object.entries(obj)) {
    if (Array.isArray(v)) out.push([line([k]), ...table(v as Record<string, Cell>[])]);
    else if (v && typeof v === 'object') out.push([line([k]), ...Object.entries(v).map(([a, b]) => line([a, b]))]);
  }
  return out;
}

export async function GET(req: Request) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return new Response('Unauthorized', { status: 401 });
  const { data: admin } = await supabase.from('admins').select('role').eq('user_id', auth.claims.sub).maybeSingle();
  if (!admin) return new Response('Forbidden', { status: 403 });

  const url = new URL(req.url);
  const report = url.searchParams.get('report') ?? '';
  const r = resolveRange(Object.fromEntries(url.searchParams));

  let data: unknown;
  if (report === 'applications') {
    const res = await supabase
      .from('leads')
      .select(LEAD_COLS)
      .gte('created_at', `${r.from}T00:00:00+05:30`)
      .lt('created_at', new Date(Date.parse(`${r.to}T00:00:00+05:30`) + 86400000).toISOString())
      .order('created_at', { ascending: false })
      .limit(10000);
    if (res.error) return new Response('Export failed', { status: 500 });
    data = res.data;
  } else if (RPC[report]) {
    const res = await supabase.rpc(RPC[report], { p_from: r.from, p_to: r.to });
    if (res.error) return new Response('Export failed', { status: 500 });
    data = res.data;
  } else {
    return new Response('Unknown report', { status: 400 });
  }

  await logAudit(
    { userId: String(auth.claims.sub), email: String(auth.claims.email ?? '') },
    { action: 'export.csv', targetType: 'report', targetId: report, targetLabel: report, details: { from: r.from, to: r.to } },
  );

  const csv = blocks(data).filter((b) => b.length).map((b) => b.join('\r\n')).join('\r\n\r\n');
  return new Response(`﻿${csv}\r\n`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="militia-${report}-${r.from}-${r.to}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
