// Run: node --test app/lib/track/server.test.ts   (Node 22.6+ strips types natively)
import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error node needs the .ts extension; tsc (bundler resolution) accepts it only with allowImportingTsExtensions
import { channelOf, isBot, parseUa, requestMeta, sameOrigin, visitorHash } from './server.ts';
// @ts-expect-error see above
import { parsePayload } from './validate.ts';

const ok = (o: object) => JSON.stringify({ name: 'page_view', path: '/', ...o });

test('channel classifier', () => {
  assert.equal(channelOf(null, null), 'direct');
  assert.equal(channelOf('www.google.co.in', null), 'google');
  assert.equal(channelOf('l.instagram.com', null), 'instagram');
  assert.equal(channelOf('m.facebook.com', null), 'facebook');
  assert.equal(channelOf('youtu.be', null), 'youtube');
  assert.equal(channelOf('wa.me', null), 'whatsapp');
  assert.equal(channelOf('example.com', null), 'other');
  assert.equal(channelOf('example.com', 'IG'), 'instagram'); // utm wins over referrer
  assert.equal(channelOf(null, 'newsletter'), 'direct');
});

test('ua classifier and bots', () => {
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
  const win = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36 Edg/120.0';
  assert.deepEqual(parseUa(iphone), { device: 'mobile', browser: 'Safari', os: 'iOS' });
  assert.deepEqual(parseUa(win), { device: 'desktop', browser: 'Edge', os: 'Windows' });
  assert.equal(isBot('Googlebot/2.1'), true);
  assert.equal(isBot('HeadlessChrome/120'), true);
  assert.equal(isBot(''), true);
  assert.equal(isBot('Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)'), true);
  assert.equal(isBot('facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'), true);
  assert.equal(isBot('Mozilla/5.0 (Linux; Android 12; CUBOT X30) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36'), false);
  assert.equal(isBot('Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)'), true);
  assert.equal(isBot('TelegramBot (like TwitterBot)'), true);
  assert.equal(isBot('Mozilla/5.0 (compatible; Google-InspectionTool/1.0)'), true);
  assert.equal(isBot(iphone), false);
  assert.equal(requestMeta(new Headers({ 'x-vercel-ip-city': 'Mavelikara%20North', 'x-vercel-ip-country': 'IN' })).city, 'Mavelikara North');
});

test('visitor hash is stable, 32 hex, host/ua sensitive', () => {
  process.env.ANALYTICS_SALT = 'x';
  const h = (ua: string) => new Headers({ host: 'a.com', 'x-real-ip': '1.2.3.4', 'user-agent': ua });
  assert.match(visitorHash(h('u')), /^[0-9a-f]{32}$/);
  assert.equal(visitorHash(h('u')), visitorHash(h('u')));
  assert.notEqual(visitorHash(h('u')), visitorHash(h('v')));
});

test('visitor hash ignores a spoofed x-forwarded-for first hop', () => {
  process.env.ANALYTICS_SALT = 'x';
  const h = (xff: string) => new Headers({ host: 'a.com', 'x-forwarded-for': xff, 'user-agent': 'u' });
  assert.equal(visitorHash(h('6.6.6.6, 1.2.3.4')), visitorHash(h('7.7.7.7, 1.2.3.4')));
  assert.notEqual(visitorHash(h('1.2.3.4, 5.5.5.5')), visitorHash(h('1.2.3.4, 1.2.3.4')));
});

test('same-origin', () => {
  const r = (h: Record<string, string>) => new Request('https://a.com/api/track', { method: 'POST', headers: h });
  assert.equal(sameOrigin(r({ origin: 'https://a.com', host: 'a.com' })), true);
  assert.equal(sameOrigin(r({ origin: 'https://evil.com', host: 'a.com' })), false);
  assert.equal(sameOrigin(r({ host: 'a.com' })), false);
});

test('payload rejection and shaping', () => {
  assert.equal(parsePayload('not json', 'a.com'), null);
  assert.equal(parsePayload(ok({ name: 'application_submit' }), 'a.com'), null); // server-only event
  assert.equal(parsePayload(ok({ name: 'nope' }), 'a.com'), null);
  assert.equal(parsePayload(ok({ path: 'x' }), 'a.com'), null);
  assert.equal(parsePayload(ok({ path: '/' + 'a'.repeat(300) }), 'a.com'), null);
  assert.equal(parsePayload(JSON.stringify(Array(21).fill({ name: 'page_view', path: '/' })), 'a.com'), null);
  assert.equal(parsePayload(ok({ props: { pad: 'x'.repeat(9000) } }), 'a.com'), null); // > 8 KB
  const [row] = parsePayload(
    ok({ name: 'whatsapp_click', path: '/courses?x=1', search: '?utm_source=ig&phone=999', ref: 'https://a.com/x',
         props: { place: 'hero', course: 5, evil: 'drop me' } }), 'a.com')!;
  assert.equal(row.path, '/courses');
  assert.equal(row.referrer_host, null); // same host
  assert.equal(row.utm_source, 'ig');
  assert.deepEqual(row.props, { place: 'hero', course: 5 }); // unknown key dropped
  assert.equal(parsePayload(ok({ ref: 'https://l.instagram.com/' }), 'a.com')![0].referrer_host, 'l.instagram.com');
});
