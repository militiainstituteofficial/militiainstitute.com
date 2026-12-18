// Run: node --test "app/**/*.test.ts"
import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error node needs the .ts extension; tsc (bundler resolution) accepts it only with allowImportingTsExtensions
import { addDays, addMonths, clampISO, formatDisplay, monthGrid, parseISO, weekStart } from './date.ts';

test('parseISO rejects non-dates', () => {
  assert.deepEqual(parseISO('2026-12-17'), [2026, 12, 17]);
  for (const bad of ['', '2026-02-30', '2026-13-01', '26-12-17', '2026-1-1']) assert.equal(parseISO(bad), null, bad);
  assert.equal(parseISO('2028-02-29')?.[2], 29);
});

test('addDays and addMonths cross boundaries', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2026-01-15', -1), '2025-12-15');
  assert.equal(addMonths('2026-12-17', 1), '2027-01-17');
});

test('monthGrid starts on Monday and holds 42 days', () => {
  const g = monthGrid('2026-12-17');
  assert.equal(g.length, 42);
  assert.equal(g[0], '2026-11-30'); // 1 Dec 2026 is a Tuesday
  assert.ok(g.includes('2026-12-31'));
  assert.equal(weekStart('2026-12-20'), '2026-12-14'); // Sunday belongs to the week that began Monday
});

test('formatDisplay and clampISO', () => {
  assert.equal(formatDisplay('2026-12-07'), '7 Dec 2026');
  assert.equal(formatDisplay('nope'), '');
  assert.equal(clampISO('2026-12-20', undefined, '2026-12-17'), '2026-12-17');
  assert.equal(clampISO('2026-01-01', '2026-02-01'), '2026-02-01');
});
