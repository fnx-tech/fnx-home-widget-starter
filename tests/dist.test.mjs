// The committed dist/widget.js must be what the build writes today from src/, words/ and widget.json.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { buildText } from '../build.mjs';

test('dist/widget.js equals a fresh build', async () => {
  const committed = await readFile(new URL('../dist/widget.js', import.meta.url), 'utf8');
  assert.equal(committed, await buildText(), 'dist/widget.js is out of date: run `npm run build` and commit it.');
});
