// Run: node --test app/lib/headings.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error node needs the .ts extension; tsc (bundler resolution) accepts it only with allowImportingTsExtensions
import { headings } from './headings.ts';

test('headings skips fenced code and strips markup', () => {
  const md = '# One\n\n```sh\n# not a heading\n```\n\n~~~\n## nor this\n~~~\n\n## Two **bold** [link](http://x)\n\n```\n# unclosed';
  assert.deepEqual(headings(md), [[1, 'One'], [2, 'Two bold link']]);
});
