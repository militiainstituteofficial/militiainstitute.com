// Run: node --test "app/**/*.test.ts"
import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error node needs the .ts extension; tsc (bundler resolution) accepts it only with allowImportingTsExtensions
import { validateGallery, altFromFilename, splitBulk, MAX_BULK, cleanPhotoIds } from './gallery.ts';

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

test('altFromFilename turns a meaningful filename into alt text', () => {
  assert.equal(altFromFilename('students-at-lab_bench.jpg'), 'Students at lab bench');
  assert.equal(altFromFilename('  robotics.team..2024.png'), 'Robotics team 2024');
  assert.equal(altFromFilename(`${'a'.repeat(300)}.jpg`).length, 200);
});

test('altFromFilename returns empty for camera or meaningless names', () => {
  for (const n of ['IMG_2034.jpg', 'DSC00012.JPG', 'PXL_20240101_123456.jpg', 'Screenshot 2024-01-01 at 10.00.00.png', 'photo.jpg', 'image (3).png', '1234.png']) {
    assert.equal(altFromFilename(n), '', n);
  }
});

test('splitBulk keeps images up to the limit and counts the rest as skipped', () => {
  const img = (name: string) => ({ name, type: 'image/jpeg' });
  const r = splitBulk([img('a'), { name: 'b.pdf', type: 'application/pdf' }, img('c')]);
  assert.deepEqual(r.accepted.map((f) => f.name), ['a', 'c']);
  assert.equal(r.skipped, 1);
  const many = Array.from({ length: MAX_BULK + 3 }, (_, i) => img(String(i)));
  assert.equal(splitBulk(many).accepted.length, MAX_BULK);
  assert.equal(splitBulk(many).skipped, 3);
  assert.deepEqual(splitBulk(many, 2).accepted.length, 2);
  assert.deepEqual(splitBulk([img('a')], 0), { accepted: [], skipped: 1 });
});

test('cleanPhotoIds accepts a list of photo ids and drops duplicates', () => {
  const a = '11111111-1111-4111-8111-111111111111', b = '22222222-2222-4222-8222-222222222222';
  assert.deepEqual(cleanPhotoIds([a, b, a]), [a, b]);
});

test('cleanPhotoIds rejects anything that is not a non-empty list of ids', () => {
  const a = '11111111-1111-4111-8111-111111111111';
  for (const v of [undefined, null, a, [], [a, 'nope'], [a, 42], Array.from({ length: 201 }, () => a)]) {
    assert.equal(cleanPhotoIds(v), null, JSON.stringify(v)?.slice(0, 40));
  }
});
