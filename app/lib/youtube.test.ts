// Run: node --test app/lib/youtube.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error node needs the .ts extension; tsc (bundler resolution) accepts it only with allowImportingTsExtensions
import { youtubeId } from './youtube.ts';

test('youtube links', () => {
  const id = 'dQw4w9WgXcQ';
  for (const l of [`https://www.youtube.com/shorts/${id}`, `https://youtube.com/shorts/${id}?si=abc`, `https://youtu.be/${id}?t=3`, `https://m.youtube.com/watch?v=${id}&feature=share`, `https://www.youtube.com/embed/${id}`, ` https://www.youtube.com/live/${id} `, `youtube.com/shorts/${id}`]) assert.equal(youtubeId(l), id, l);
  for (const l of ['', id, 'https://vimeo.com/123', `https://evil.com/shorts/${id}`, 'https://youtube.com/shorts/short', `javascript:alert(1)//youtu.be/${id}`, 'https://www.youtube.com/@militia']) assert.equal(youtubeId(l), null, l);
});
