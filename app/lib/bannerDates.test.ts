// Run: node --test app/lib/bannerDates.test.ts   (Node 22.6+ strips types natively)
import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error node needs the .ts extension; tsc (bundler resolution) accepts it only with allowImportingTsExtensions
import { bannerBadge, isLive } from './bannerDates.ts';

const b = (startsOn: string, endsOn: string | null, enabled = true) => ({ enabled, startsOn, endsOn });
const T = '2026-11-27';

test('bannerBadge edge cases', () => {
  const cases: [ReturnType<typeof b>, string | null, string][] = [
    [b(T, null), 'New', 'starts today'],
    [b('2026-11-21', null), 'New', 'day 7 (6 days after start)'],
    [b('2026-11-20', null), null, 'day 8: no longer new'],
    [b('2026-11-01', T), 'Last day', 'ends today'],
    [b('2026-11-01', '2026-11-30'), 'Ends soon', '3 days left'],
    [b('2026-11-01', '2026-12-01'), null, '4 days left'],
    [b(T, T), 'Last day', 'one-day banner: ending beats new'],
    [b('2026-11-25', '2026-11-29'), 'Ends soon', 'short banner: ending beats new'],
    [b('2026-11-28', null), null, 'not started yet'],
    [b('2026-11-01', '2026-11-26'), null, 'already ended'],
    [b(T, null, false), null, 'switched off'],
  ];
  for (const [x, want, why] of cases) assert.equal(bannerBadge(x, T), want, why);
  assert.equal(bannerBadge(b('2028-02-20', '2028-03-01'), '2028-02-28'), 'Ends soon', 'counts Feb 29 in a leap year');
  assert.equal(bannerBadge(b('2026-12-28', '2027-01-30'), '2027-01-02'), 'New', 'across the new year');
});

test('isLive window is inclusive', () => {
  assert.ok(isLive(b(T, T), T));
  assert.ok(!isLive(b(T, T), '2026-11-28'));
  assert.ok(!isLive(b(T, null), '2026-11-26'));
});
