/* What the browser remembers. Settings live in a cookie with a copy in localStorage, the unfinished game only in
   localStorage (a cookie would travel to the server with every request). Anything unreadable is ignored:
   a blocked or damaged storage must never stop the game from starting. */
import { restoreGame } from './rules.js';
import { isTheme } from './themes/index.js';
import { isLanguage } from './i18n.js';

const VERSION = 1;
const COOKIE = 'antitetris';
const SETTINGS_KEY = 'antitetris.settings';
const GAME_KEY = 'antitetris.game';
const YEAR = 365 * 24 * 60 * 60;
const MAX_SCORE = 1e9;

const attempt = (action, fallback = null) => {
  try {
    return action();
  } catch {
    return fallback;
  }
};

const parse = (text) => {
  const data = attempt(() => JSON.parse(text));
  return data && typeof data === 'object' && data.v === VERSION ? data : null;
};

/** Keeps only the fields that make sense. */
export function cleanSettings(data) {
  const clean = {};
  if (!data) return clean;
  if (Number.isInteger(data.best) && data.best >= 0 && data.best <= MAX_SCORE) clean.best = data.best;
  if (isTheme(data.theme)) clean.theme = data.theme;
  if (isLanguage(data.language)) clean.language = data.language;
  if (typeof data.sound === 'boolean') clean.sound = data.sound;
  if (typeof data.installClosed === 'boolean') clean.installClosed = data.installClosed;
  return clean;
}

/** `page` is the document, `getLocal` returns localStorage (reading that property may throw), `address` the page URL. */
export function createStorage({ page, getLocal, address }) {
  // What this tab last read or wrote. Different text in localStorage means another tab was here since.
  const known = {};
  const { protocol } = new URL(address);
  const path = new URL('./', address).pathname;

  const readText = (key) => attempt(() => getLocal().getItem(key));
  const readLocal = (key) => parse(readText(key));
  const remember = (key) => (known[key] = readText(key));
  const isForeign = (key) => readText(key) !== known[key];
  function writeLocal(key, data) {
    attempt(() => getLocal().setItem(key, JSON.stringify({ v: VERSION, ...data })));
    remember(key);
  }

  function readCookie() {
    const prefix = `${COOKIE}=`;
    const found = attempt(() => page.cookie, '')
      .split('; ')
      .find((part) => part.startsWith(prefix));
    return found ? parse(attempt(() => decodeURIComponent(found.slice(prefix.length)))) : null;
  }

  function readSettings() {
    const local = cleanSettings(readLocal(SETTINGS_KEY));
    const cookie = cleanSettings(readCookie());
    return {
      ...local,
      ...cookie,
      best: Math.max(local.best ?? 0, cookie.best ?? 0),
      installClosed: Boolean(local.installClosed || cookie.installClosed),
    };
  }

  /** Saves and returns the best score, which another tab may have raised meanwhile. */
  function saveSettings(settings) {
    const saved = readSettings();
    const merged = {
      ...cleanSettings(settings),
      best: Math.min(MAX_SCORE, Math.max(settings.best, saved.best)),
      installClosed: settings.installClosed || saved.installClosed,
    };
    writeLocal(SETTINGS_KEY, merged);
    attempt(() => {
      const value = encodeURIComponent(JSON.stringify({ v: VERSION, ...merged }));
      const secure = protocol === 'https:' ? '; Secure' : '';
      page.cookie = `${COOKIE}=${value}; Max-Age=${YEAR}; Path=${path}; SameSite=Lax${secure}`;
    });
    return merged.best;
  }

  function loadSettings() {
    remember(SETTINGS_KEY);
    return readSettings();
  }

  /** Settings changed by another tab since, or null. The cookie may lag behind, so it is not asked. */
  function takeNewerSettings() {
    if (!isForeign(SETTINGS_KEY)) return null;
    const data = parse(remember(SETTINGS_KEY));
    return data && cleanSettings(data);
  }

  const loadGame = () => restoreGame(parse(remember(GAME_KEY)));

  /** The game another tab has saved since, or null. */
  const takeNewerGame = () => (isForeign(GAME_KEY) ? loadGame() : null);

  /** Saves the game, unless another tab has saved a valid one since: returns false then. */
  function saveGame(game) {
    if (isForeign(GAME_KEY) && restoreGame(readLocal(GAME_KEY))) return false;
    writeLocal(GAME_KEY, game);
    return true;
  }

  return { loadSettings, saveSettings, takeNewerSettings, loadGame, saveGame, takeNewerGame };
}
