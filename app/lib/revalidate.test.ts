// Run: node --test app/lib/revalidate.test.ts   (Node 22.6+ strips types natively)
import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error node needs the .ts extension; tsc (bundler resolution) accepts it only with allowImportingTsExtensions
import { isAuthorized, tagForTable } from './revalidate.ts';

test('tagForTable maps public tables and ignores the rest', () => {
  assert.equal(tagForTable('event_listings'), 'events');
  assert.equal(tagForTable('gallery_photos'), 'gallery');
  assert.equal(tagForTable('objects'), null);
  for (const t of ['leads', 'events', '__proto__', 'constructor', '', 5, null, undefined]) assert.equal(tagForTable(t), null, String(t));
});

test('isAuthorized', () => {
  assert.equal(isAuthorized('s3cret', 's3cret'), true);
  assert.equal(isAuthorized('s3cre', 's3cret'), false);
  assert.equal(isAuthorized('wrong!', 's3cret'), false);
  assert.equal(isAuthorized(null, 's3cret'), false);
  assert.equal(isAuthorized('', ''), false);
  assert.equal(isAuthorized('x', undefined), false);
});
