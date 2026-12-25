// Runs the committed dist/widget.js in a page that behaves like the homepage's frame (see frame-dom.mjs).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { buttons, inputs, openWidget } from './frame-dom.mjs';

const dist = await readFile(new URL('../dist/widget.js', import.meta.url), 'utf8');
const words = JSON.parse(/^\/\*! fnx-widget (.*) \*\/\n/.exec(dist)[1].replace(/\*\\\//g, '*/')).words;

async function opened() {
  const page = openWidget(dist);
  page.send({ type: 'fnx:language', code: 'en', direction: 'ltr' });
  page.send({ type: 'fnx:settings', settings: {} });
  await page.settle();
  return page;
}

test('the built file leaves no __WORDS__ token', () => {
  assert.equal(dist.includes('__WORDS__'), false);
});

test('it draws its first text', async () => {
  const page = await opened();
  assert.ok(page.text().includes(words.en.title));
  assert.ok(page.text().includes(words.en.needName));
});

function openSettings(page) {
  buttons(page.root).find((button) => button.textContent === words.en.settings).click();
  return inputs(page.root)[0];
}

test('Save sends fnx:save with what was typed', async () => {
  const page = await opened();
  openSettings(page).value = ' Sara ';
  buttons(page.root).find((button) => button.textContent === words.en.save).click();
  const save = page.sent.find((message) => message.type === 'fnx:save');
  assert.equal(save.settings.name, 'Sara');
  assert.ok(page.text().includes('Sara'));
});

test('Enter in the field sends fnx:save too', async () => {
  const page = await opened();
  const field = openSettings(page);
  field.value = 'Sara';
  field.fire('keydown', { key: 'Enter' });
  assert.equal(page.sent.find((message) => message.type === 'fnx:save').settings.name, 'Sara');
});
