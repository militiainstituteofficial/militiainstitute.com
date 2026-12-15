/** YouTube video ids are 11 characters of [A-Za-z0-9_-]. */
export const YT_ID = /^[A-Za-z0-9_-]{11}$/;

/** The video id from a YouTube link (Shorts, watch, youtu.be, embed, live), or null if it isn't one. */
export function youtubeId(link: string): string | null {
  let u: URL;
  const s = link.trim();
  try { u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`); } catch { return null; } // links pasted without https://
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  const parts = u.pathname.split('/').filter(Boolean);
  let id: string | null | undefined;
  if (host === 'youtu.be') id = parts[0];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = parts[0] === 'watch' ? u.searchParams.get('v') : ['shorts', 'embed', 'live', 'v'].includes(parts[0]) ? parts[1] : null;
  }
  return id && YT_ID.test(id) ? id : null;
}
