/** Fire-and-forget event. No-op under /admin and for automated browsers. Server derives visitor, geo, device. */
export function track(name: string, props?: Record<string, string | number>) {
  try {
    if (location.pathname.startsWith('/admin') || navigator.webdriver) return;
    const body = JSON.stringify({ name, path: location.pathname, search: location.search, ref: document.referrer, props });
    if (navigator.sendBeacon?.('/api/track', new Blob([body], { type: 'application/json' }))) return;
    fetch('/api/track', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true }).catch(() => {});
  } catch {}
}
