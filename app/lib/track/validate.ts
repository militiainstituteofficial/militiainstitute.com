// Pure payload validation for /api/track (trust boundary). No imports so `node --test` can run it.
export const MAX_BODY = 8192;
export const MAX_EVENTS = 20;

// Browser-sendable events and the props keys each may carry. application_submit / enquiry_submit are
// written by the submit_lead RPC only, so they are deliberately absent.
const PROPS: Record<string, string[]> = {
  page_view: [], course_view: ['course'], apply_click: ['place'], whatsapp_click: ['place', 'course'],
  call_click: ['place'], email_click: ['place'], maps_click: ['place'],
  banner_view: ['banner'], banner_click: ['banner'], banner_close: ['banner'],
  web_vital: ['metric', 'value', 'rating'], form_error: ['field'],
};

export type Row = {
  name: string; path: string; referrer_host: string | null;
  utm_source: string | null; utm_medium: string | null; utm_campaign: string | null; utm_content: string | null;
  props: Record<string, string | number>;
};

const str = (v: unknown, max: number) => (typeof v === 'string' && v ? v.slice(0, max) : null);

/** Returns validated rows, or null to drop the whole request. `host` is our own host (for same-host referrers). */
export function parsePayload(text: string, host: string): Row[] | null {
  if (text.length > MAX_BODY) return null;
  let body: unknown;
  try { body = JSON.parse(text); } catch { return null; }
  const list = Array.isArray(body) ? body : [body];
  if (list.length < 1 || list.length > MAX_EVENTS) return null;
  const rows: Row[] = [];
  for (const e of list) {
    if (!e || typeof e !== 'object') return null;
    const ev = e as Record<string, unknown>;
    const keys = typeof ev.name === 'string' && Object.hasOwn(PROPS, ev.name) ? PROPS[ev.name] : null;
    if (!keys || typeof ev.path !== 'string') return null;
    const path = ev.path.split(/[?#]/)[0];
    if (!path.startsWith('/') || path.length > 300) return null;

    const props: Row['props'] = {};
    const raw = ev.props && typeof ev.props === 'object' ? (ev.props as Record<string, unknown>) : {};
    for (const k of keys) {
      const v = raw[k];
      if (typeof v === 'number' && Number.isFinite(v)) props[k] = v;
      else if (str(v, 80)) props[k] = str(v, 80)!;
    }

    const q = new URLSearchParams(typeof ev.search === 'string' ? ev.search.slice(0, 1000) : '');
    let ref: string | null = null;
    try { ref = ev.ref ? new URL(String(ev.ref)).host.slice(0, 120) : null; } catch {}
    rows.push({
      name: ev.name as string, path, referrer_host: ref && ref !== host ? ref : null,
      utm_source: str(q.get('utm_source'), 80), utm_medium: str(q.get('utm_medium'), 80),
      utm_campaign: str(q.get('utm_campaign'), 80), utm_content: str(q.get('utm_content'), 80), props,
    });
  }
  return rows;
}
