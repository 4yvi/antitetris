/* The window: tabs, counters, buttons, language, theme, and the start of everything. */
import { setNow } from './clock.js';
import { LINES_PER_LEVEL, levelOf, linesPerBlast } from './rules.js';
import { DEFAULT_THEME, THEMES, THEME_IDS, isTheme } from './themes/index.js';
import { pickLanguage, translator } from './i18n.js';
import { createStorage } from './storage.js';
import { createPlay } from './play.js';
import { createBoard } from './board.js';
import { attachInput } from './input.js';
import { createSound } from './sound.js';
import { createGallery } from './gallery.js';
import { createBackdrop } from './backdrops/layer.js';
import { createInstall, isStandalone } from './install.js';
import { startOffline } from './offline.js';

const $ = (id) => document.getElementById(id);

const storage = createStorage({ page: document, getLocal: () => localStorage, address: location.href });
const saved = storage.loadSettings();
const settings = {
  theme: themeFromAddress() ?? saved.theme ?? DEFAULT_THEME,
  language: saved.language, // stays empty until the visitor chooses
  sound: saved.sound ?? true,
  installClosed: saved.installClosed,
};

let view = 'game';
let language = pickLanguage(settings.language, navigator.languages);
let words = translator(language);
let record = false; // the finished game set a new best

const sound = createSound();
const play = createPlay({ game: storage.loadGame() ?? undefined, best: saved.best, notify });
const board = createBoard($('game'), play, (key, value) => words.t(key, value));
const input = attachInput($('game'), { area: $('window'), board, play, sound });
const install = createInstall(showInstall);
const backdrop = createBackdrop($('backdrop'));
const gallery = createGallery($('cards'), (id) => {
  const keyboard = usesKeyboard();
  show('game');
  chooseTheme(id);
  if (keyboard) $('tab-game').focus(); // the card is hidden now
});

// --- the game

function notify(event, details) {
  if (event === 'placed') {
    board.showPlaced(details);
    if (details.lines) sound.chime(details.lines + details.combo);
    else sound.pop();
  } else if (event === 'blasted') {
    board.showBlast(details);
    sound.boom();
    sound.chime(2);
  } else if (event === 'stuck') {
    input.cancel();
    board.showStuck();
  } else if (event === 'over') {
    record = details.record;
    if (!details.adopted) sound.gameOver();
  } else if (event === 'armed') {
    input.cancel();
  } else if (event === 'replaced') {
    input.cancel();
    board.clearEffects();
  } else if (event === 'change') {
    board.selection = [];
    takeSettings();
    save();
    showCounters();
  }
}

function save() {
  play.best = storage.saveSettings({ ...settings, best: play.best });
  if (!storage.saveGame(play.game)) followOtherTab();
}

// --- other tabs with the same game

/** Catches up with another tab, but never under the visitor's finger. */
function followOtherTab() {
  if (input.busy) return; // pointerup brings us back here
  if (takeSettings()) showCounters();
  const game = storage.takeNewerGame();
  if (game) play.adopt(game);
}

function takeSettings() {
  const newer = storage.takeNewerSettings();
  if (!newer) return false;
  const { best = 0, ...rest } = newer;
  const { theme } = settings;
  Object.assign(settings, rest);
  play.best = Math.max(play.best, best);
  language = pickLanguage(settings.language, navigator.languages);
  words = translator(language);
  showLanguage();
  if (settings.theme === theme) showThemeName();
  else showTheme();
  return true;
}

function showCounters() {
  const { game, best, over, armed } = play;
  const { t, number } = words;
  const level = levelOf(game);
  const linesDone = game.lines % LINES_PER_LEVEL;
  const linesNeeded = linesPerBlast(level);
  $('score').textContent = number(game.score);
  $('best').textContent = number(best);
  $('combo').textContent = `×${Math.max(1, game.combo)}`;
  for (const element of document.querySelectorAll('[data-level]')) element.textContent = level;
  for (const element of document.querySelectorAll('[data-blasts]')) element.textContent = game.bombs;
  $('level-bar').style.width = `${(linesDone / LINES_PER_LEVEL) * 100}%`;
  $('level-text').textContent = t('linesLeft', LINES_PER_LEVEL - linesDone);
  $('blast-bar').style.width = `${(game.charge / linesNeeded) * 100}%`;
  $('blast-text').textContent = t('blastsLeft', linesNeeded - game.charge);
  $('undo').disabled = !play.canUndo;
  $('blast').disabled = !game.bombs;
  $('blast').setAttribute('aria-pressed', armed);
  $('over').hidden = !over;
  $('final').textContent = number(game.score);
  $('final-text').textContent = record ? t('newRecord') : t('bestWas', number(best));
}

// --- themes

function themeFromAddress() {
  const id = location.hash.slice(1);
  return isTheme(id) ? id : null;
}

function showTheme() {
  const { theme } = settings;
  board.setTheme(THEMES[theme]);
  sound.theme = THEMES[theme];
  gallery.select(theme);
  backdrop.show(theme);
  showThemeName();
}

function showThemeName() {
  const { theme } = settings;
  $('theme-name').textContent = words.themeName(theme);
  $('theme-line').textContent = words.themeLine(theme);
}

function chooseTheme(id) {
  settings.theme = id;
  showTheme();
  sound.wake();
  sound.chime(0);
  save();
}

// A link like #lava opens that theme once; after that the visitor's own choice counts.
function takeThemeFromAddress() {
  const id = themeFromAddress();
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  if (id && id !== settings.theme) chooseTheme(id);
}

// --- the page

function show(name) {
  view = name;
  input.cancel();
  $('window').dataset.view = name;
  for (const other of ['game', 'themes']) {
    $(`view-${other}`).hidden = other !== name;
    $(`tab-${other}`).setAttribute('aria-selected', other === name);
  }
  if (name === 'themes') gallery.paintAll();
  else fit();
}

function fit() {
  const stage = $('stage');
  const style = getComputedStyle(stage);
  const width = stage.clientWidth - parseFloat(style.paddingLeft) * 2;
  const height = stage.clientHeight - parseFloat(style.paddingTop) * 2;
  if (width > 0 && height > 0) board.resize(width, height);
}

function showLanguage() {
  document.documentElement.lang = language;
  document.title = words.t('name');
  for (const element of document.querySelectorAll('[data-text]'))
    element.textContent = words.t(element.dataset.text);
  for (const element of document.querySelectorAll('[data-label]'))
    element.setAttribute('aria-label', words.t(element.dataset.label));
  gallery.translate(words);
  showSound();
  showInstall();
}

function showSound() {
  $('sound').setAttribute('aria-label', words.t(settings.sound ? 'soundOff' : 'soundOn'));
  $('sound').dataset.on = settings.sound;
  sound.on = settings.sound;
}

function showInstall(open = !settings.installClosed && matchMedia('(pointer: coarse)').matches) {
  const { way } = install;
  $('install').hidden = way === 'none';
  $('install-bar').hidden = way === 'none' || !open;
  $('install-now').hidden = way !== 'prompt';
  $('install-text').textContent = words.t(way === 'share' ? 'installShare' : 'installPrompt');
}

function closeInstall() {
  settings.installClosed = true;
  save();
  showInstall();
}

async function askInstall() {
  if (install.way === 'share') {
    showInstall($('install-bar').hidden);
    return;
  }
  settings.installClosed = true;
  save();
  await install.ask();
}

// Focus is moved only for the keyboard: after a tap or a click a focus ring would be noise.
const usesKeyboard = () => document.activeElement?.matches(':focus-visible') ?? false;

function undo() {
  const keyboard = usesKeyboard();
  play.undo();
  if (keyboard && $('undo').disabled) $('game').focus();
}

function bindControls() {
  $('tab-game').onclick = () => show('game');
  $('tab-themes').onclick = () => show('themes');
  $('random').onclick = () => {
    const others = THEME_IDS.filter((id) => id !== settings.theme);
    show('game');
    chooseTheme(others[Math.floor(Math.random() * others.length)]);
  };
  $('sound').onclick = () => {
    settings.sound = !settings.sound;
    showSound();
    sound.wake();
    save();
  };
  $('language').onclick = () => {
    language = settings.language = language === 'en' ? 'ru' : 'en';
    words = translator(language);
    showLanguage();
    showThemeName();
    showCounters();
    save();
  };
  $('undo').onclick = undo;
  $('blast').onclick = play.toggleBlast;
  $('new').onclick = play.restart;
  $('again').onclick = play.restart;
  $('help').onclick = () => $('rules').showModal();
  $('rules').onclick = (event) => {
    const { left, top, right, bottom } = $('rules').getBoundingClientRect();
    const { clientX: x, clientY: y, target } = event;
    const outside = x < left || x > right || y < top || y > bottom;
    if (target === $('rules') && outside) $('rules').close();
  };
  $('install').onclick = askInstall;
  $('install-now').onclick = askInstall;
  $('install-close').onclick = closeInstall;

  addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.code === 'KeyZ' && view === 'game') {
      event.preventDefault();
      undo();
    }
  });
  addEventListener('hashchange', takeThemeFromAddress);
  addEventListener('blur', input.cancel);
  for (const type of ['storage', 'pointerup', 'pointercancel']) addEventListener(type, followOtherTab);
  document.addEventListener('visibilitychange', () => document.hidden || followOtherTab());
  addEventListener('resize', fit);
  new ResizeObserver(fit).observe($('stage'));
  for (const type of ['pointerdown', 'pointerup']) addEventListener(type, sound.wake, { capture: true });
  // Safari zooms on a pinch whatever touch-action says.
  addEventListener('gesturestart', (event) => view === 'game' && event.preventDefault(), { passive: false });
}

function frame(ms) {
  requestAnimationFrame(frame);
  if (view === 'game') {
    board.draw(ms);
  } else {
    setNow(ms);
    gallery.animate();
  }
}

setNow(performance.now());
bindControls();
showLanguage();
showTheme();
show('game');
play.begin();
takeThemeFromAddress();
requestAnimationFrame(frame);
startOffline();
if (isStandalone()) navigator.storage?.persist?.().catch(() => {});
