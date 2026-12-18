// Run: node --test "app/**/*.test.ts"
import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error node needs the .ts extension; tsc (bundler resolution) accepts it only with allowImportingTsExtensions
import { validateGallery } from './gallery.ts';

const good = { caption: 'The lab', alt: 'Students at benches', category: 'Lab', width: 1600, height: 1067 };

test('validateGallery accepts a good photo', () => {
  assert.deepEqual(validateGallery(good, true), {});
  assert.deepEqual(validateGallery({ ...good, caption: '', width: 0, height: 0 }, false), {});
});

test('validateGallery rejects bad input', () => {
  assert.ok(validateGallery({ ...good, alt: '' }, false).alt);
  assert.ok(validateGallery({ ...good, alt: 'x'.repeat(201) }, false).alt);
  assert.ok(validateGallery({ ...good, caption: 'x'.repeat(121) }, false).caption);
  assert.ok(validateGallery({ ...good, category: 'Workshop' }, false).category);
  assert.ok(validateGallery({ ...good, width: 0 }, true).photo);
  assert.ok(validateGallery({ ...good, height: 4001 }, true).photo);
  assert.ok(validateGallery({ ...good, width: 1.5 }, true).photo);
});
