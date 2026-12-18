// Run: node --test app/lib/academicYear.test.ts   (Node 22.6+ strips types natively)
import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error node needs the .ts extension; tsc (bundler resolution) accepts it only with allowImportingTsExtensions
import { isAcademicYear } from './academicYear.ts';

test('isAcademicYear', () => {
  for (const ok of ['2026-27', '2099-00', '2030-31']) assert.equal(isAcademicYear(ok), true, ok);
  for (const bad of ['2026-28', '2026-26', '2026-2027', '26-27', '2026/27', ' 2026-27', '2026-27 ', '', 'abcd-ef']) assert.equal(isAcademicYear(bad), false, bad);
});
