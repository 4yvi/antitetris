import test from 'node:test';
import assert from 'node:assert/strict';
import { createStorage } from '../js/storage.js';
import { createGame } from '../js/rules.js';

function browser({ cookie = '', local = {}, address = 'https://example.org/antitetris/' } = {}) {
  const written = [];
  const page = {
    get cookie() {
      return cookie;
    },
    set cookie(text) {
      written.push(text);
      cookie = text.split(';')[0];
    },
  };
  const area = { getItem: (key) => local[key] ?? null, setItem: (key, text) => (local[key] = text) };
  return { written, local, page, storage: createStorage({ page, getLocal: () => area, address }) };
}

const settings = { best: 900, theme: 'lava', language: 'ru', sound: false, installClosed: true };

test('settings survive in the cookie alone and in localStorage alone', () => {
  const { storage, written, local, page } = browser();
  storage.saveSettings(settings);
  assert.match(written[0], /; Path=\/antitetris\/; SameSite=Lax; Secure$/);
  assert.deepEqual(browser({ cookie: page.cookie }).storage.loadSettings(), settings);
  assert.deepEqual(browser({ local }).storage.loadSettings(), settings);
});

test('plain http gets a cookie without Secure, the game never goes into the cookie', () => {
  const { storage, written, local } = browser({ address: 'http://localhost:8000/index.html' });
  const game = createGame(1);
  storage.saveSettings(settings);
  storage.saveGame(game);
  assert.match(written[0], /; Path=\/; SameSite=Lax$/);
  assert.equal(written.length, 1);
  assert.deepEqual(browser({ local }).storage.loadGame(), game);
});

test('a better score from another tab is kept', () => {
  const { storage } = browser();
  storage.saveSettings(settings);
  assert.equal(storage.saveSettings({ ...settings, best: 100 }), 900);
  assert.equal(storage.loadSettings().best, 900);
});

test('damaged data is ignored field by field', () => {
  const mixed = { v: 1, best: -5, theme: 'constructor', language: 'xx', sound: 'no', installClosed: true };
  const local = { 'antitetris.settings': JSON.stringify(mixed), 'antitetris.game': '{"v":1,"grid":7}' };
  const { storage } = browser({ cookie: 'antitetris=%E0%A4%A', local });
  assert.deepEqual(storage.loadSettings(), { best: 0, installClosed: true });
  assert.equal(storage.loadGame(), null);
});

test('blocked storage does not throw', () => {
  const fail = () => {
    throw new Error('SecurityError');
  };
  const page = Object.defineProperty({}, 'cookie', { get: fail, set: fail });
  const storage = createStorage({ page, getLocal: fail, address: 'https://example.org/' });
  assert.deepEqual(storage.loadSettings(), { best: 0, installClosed: false });
  assert.equal(storage.loadGame(), null);
  assert.equal(storage.saveSettings(settings), 900);
  storage.saveGame(createGame(1));
});

test('a stale tab does not overwrite the game of another tab but takes it over', () => {
  const local = {};
  const [stale, active] = [browser({ local }).storage, browser({ local }).storage];
  const [old, fresh] = [createGame(1), createGame(2)];
  assert.equal(stale.saveGame(old), true);
  active.loadGame();
  assert.equal(active.saveGame(fresh), true);
  assert.equal(stale.saveGame(old), false);
  assert.deepEqual(stale.takeNewerGame(), fresh);
  assert.equal(stale.takeNewerGame(), null);
  assert.equal(stale.saveGame(old), true); // up to date now, its next move counts
});

test('settings of another tab are noticed once', () => {
  const local = {};
  const [one, two] = [browser({ local }).storage, browser({ local }).storage];
  one.saveSettings(settings);
  assert.equal(one.takeNewerSettings(), null);
  two.saveSettings({ ...settings, theme: 'ice' });
  assert.equal(one.takeNewerSettings().theme, 'ice');
  assert.equal(one.takeNewerSettings(), null);
});
