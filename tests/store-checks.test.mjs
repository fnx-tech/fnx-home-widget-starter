// Builds the widget and runs the store's own checks on it. The checker is not part of this repo: it lives in fnx-tech/fnx-home-widgets,
// so clone that repo, run `npm install` in it, and point FNX_WIDGETS_DIR at it (default: a folder named fnx-home-widgets beside this one).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

const kit = resolve(import.meta.dirname, '..');
const store = resolve(process.env.FNX_WIDGETS_DIR ?? join(kit, '..', 'fnx-home-widgets'));

test('the store checker is where FNX_WIDGETS_DIR says', () => {
  assert.ok(existsSync(join(store, 'checker', 'cli.mjs')), `No checker in ${store}. Clone fnx-tech/fnx-home-widgets there and run npm install in it, or set FNX_WIDGETS_DIR.`);
});

test('the built widget passes every store check', async () => {
  execFileSync('node', ['build.mjs'], { cwd: kit });
  const { readFolder, formatFindings } = await import(pathToFileURL(join(store, 'checker', 'cli.mjs')).href);
  const { runChecks } = await import(pathToFileURL(join(store, 'checker', 'checker.mjs')).href);
  const { loadRulebook } = await import(pathToFileURL(join(store, 'checker', 'load.mjs')).href);
  const result = await runChecks(readFolder(kit), { ...loadRulebook(), where: 'store' });
  assert.equal(result.ok, true, formatFindings(result, 'en'));
});
