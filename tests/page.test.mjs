/* Texts, installation and the offline copy: things that quietly rot when a file or a string is added. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STRINGS, pickLanguage } from '../js/i18n.js';
import { DEFAULT_THEME, THEME_IDS, isTheme } from '../js/themes/index.js';
import { installWay } from '../js/install.js';
import { readWorker, shellFiles, stamp } from '../scripts/stamp.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => readFileSync(join(ROOT, path), 'utf8');

test('English and Russian have the same strings and every theme is named', () => {
  const keys = ({ themes, ...rest }) => Object.keys(rest).sort();
  assert.deepEqual(keys(STRINGS.en), keys(STRINGS.ru));
  for (const { themes, ...rest } of Object.values(STRINGS)) {
    assert.deepEqual(Object.keys(themes).sort(), [...THEME_IDS].sort());
    for (const [name, line] of Object.values(themes)) assert.ok(name && line);
    for (const text of Object.values(rest)) assert.ok(text);
  }
});

test('the page uses only known strings and starts with the English ones', () => {
  const page = read('index.html');
  for (const [, key] of page.matchAll(/data-(?:text|label)="(\w+)"/g)) assert.ok(STRINGS.en[key], key);
  for (const [, key, text] of page.matchAll(/data-text="(\w+)"\s*>([^<]*)</g))
    assert.equal(text.trim().replace(/\s+/g, ' '), STRINGS.en[key]);
});

test('language: the saved choice, then the first browser language, then English', () => {
  assert.equal(pickLanguage('en', ['ru-RU']), 'en');
  assert.equal(pickLanguage(undefined, ['ru-RU', 'en']), 'ru');
  assert.equal(pickLanguage(undefined, ['de', 'ru']), 'en');
  assert.equal(pickLanguage(undefined, undefined), 'en');
});

test('the default theme is Code, inherited names are not themes', () => {
  assert.equal(DEFAULT_THEME, 'matrix');
  assert.equal(isTheme('constructor'), false);
  assert.equal(isTheme('cats'), true);
});

test('installation is offered only where it is possible', () => {
  const iphone = {
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)',
    platform: 'iPhone',
    touchPoints: 5,
  };
  const mac = { userAgent: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel', touchPoints: 0 };
  assert.equal(installWay(iphone), 'share');
  assert.equal(installWay({ ...mac, touchPoints: 5 }), 'share'); // iPad
  assert.equal(installWay(mac), 'none');
  assert.equal(installWay({ ...mac, hasPrompt: true }), 'prompt');
  assert.equal(installWay({ ...iphone, standalone: true }), 'none');
});

test('the offline copy lists every file of the site', () => {
  const folder = (path) =>
    readdirSync(join(ROOT, path), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
      .map((entry) => relative(ROOT, join(entry.parentPath, entry.name)));
  const linked = [...read('index.html').matchAll(/(?:src|href)="([^":]+)"/g)].map(([, path]) => path);
  const icons = JSON.parse(read('manifest.webmanifest')).icons.map(({ src }) => src);
  const needed = new Set(['index.html', ...linked, ...icons, ...folder('js'), ...folder('icons')]);
  assert.deepEqual([...shellFiles()].sort(), [...needed].sort());
});

test('sw.js carries the hashes and the version of the current files', () => {
  assert.ok(readWorker() === stamp(), 'run: node scripts/stamp.mjs');
});
