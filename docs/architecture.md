# Architecture

A static page without a build step: `index.html`, `style.css` and ES modules that the browser loads as they are. GitHub Pages serves the root of `main`.

## Modules

| Module | What is in it |
| --- | --- |
| `js/rules.js` | the rules: shapes, placing, lines, score, levels, blasts, dealing, checking a saved game; no DOM |
| `js/play.js` | one visitor's play: the current game, undo, the best score, the armed blast; reports events through `notify` |
| `js/board.js` | everything on the canvas: the board, the tray, the selection, the effects of a move |
| `js/input.js` | gestures on the board: swipe, tap, drag |
| `js/themes/` | 25 themes; `sprite-theme.js` is the base for those described by a single cell |
| `js/gallery.js` | the *All themes* tab |
| `js/sound.js` | sounds made with WebAudio, no files |
| `js/i18n.js` | every text, in English and Russian |
| `js/storage.js` | what the browser remembers |
| `js/install.js` | the offer to put the game on the home screen |
| `js/offline.js`, `sw.js` | the service worker |
| `js/app.js` | the window; puts the rest together |
| `js/shared.js`, `js/clock.js`, `js/draw.js` | numbers, the time of the frame, canvas helpers |

## A move

1. `input.js` turns the pointer into cells and gives them to `play`.
2. `play` asks `rules.js` whether they make one of the two shapes, places it and reports what has changed.
3. `app.js` passes that on: `board.js` starts the effects, `sound.js` plays, `storage.js` saves.

The dealing of shapes comes from a seed kept in the game itself. So undoing a move and making it again brings the same next shape, and a reload cannot be used to draw another one.

## What is stored

- **Settings** (best score, theme, language, sound, whether the offer to install was closed): one cookie, renewed at every start, and a copy in `localStorage`. If one is lost, the other brings it back. The best score only grows: the highest of the two and of the current one is written.
- **The unfinished game**: `localStorage` only, because a cookie travels with every request.

Two open tabs follow each other: a tab takes over what the other has saved since, and never writes an older game over a newer one.

Everything read back is checked in full. What does not fit is thrown away, and the game starts afresh instead of failing.

## Offline and updates

`sw.js` keeps all files of one version in one cache and always serves them together, so an old page never meets a new script. `VERSION` and the hash of every file are written by `scripts/stamp.mjs`. A file that does not match its hash, as may happen while the host is halfway through an update, makes the installation fail; the browser tries again later.

A new version is downloaded in the background and waits. It is switched on at the next start: the page reloads once, only within its first two seconds and only if the visitor has not touched it. If the browser takes longer, the game goes on and the new version comes with the start after.

## Adding a file

Add it to `SHELL` in `sw.js` as `'path': ''` and run `node scripts/stamp.mjs`.

## Adding a theme

1. Describe it in a file of `js/themes/` and add it to `js/themes/index.js`.
2. Add its name and line to both languages in `js/i18n.js`.
3. Run `node --test` and `node scripts/stamp.mjs`.
