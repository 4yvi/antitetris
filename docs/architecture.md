# Architecture

A static page without a build step: `index.html`, `style.css`, `backdrops.css` and ES modules that the browser loads as they are. GitHub Pages serves the root of `main`.

## Modules

| Module | What is in it |
| --- | --- |
| `js/rules.js` | the rules: shapes, placing, lines, score, levels, blasts, dealing, checking a saved game; no DOM |
| `js/play.js` | one visitor's play: the current game, undo, the best score, the armed blast; reports events through `notify` |
| `js/board.js` | everything on the canvas: the board, the tray, the selection, the effects of a move |
| `js/input.js` | gestures on the board: swipe, tap, drag, aiming a blast |
| `js/match.js` | which shape a swipe was meant for; no DOM |
| `js/themes/` | 25 themes; `sprite-theme.js` is the base for those described by a single cell |
| `js/backdrops/`, `backdrops.css` | the living scene behind the window, one for each theme, and the colour of the window |
| `js/gallery.js` | the *All themes* tab |
| `js/sound.js` | sounds made with WebAudio, no files |
| `js/i18n.js` | every text, in English and Russian |
| `js/storage.js` | what the browser remembers |
| `js/install.js` | the offer to put the game on the home screen |
| `js/offline.js`, `sw.js` | the service worker |
| `js/app.js` | the window; puts the rest together |
| `js/shared.js`, `js/clock.js`, `js/draw.js` | numbers, the time of the frame, canvas helpers |

## A move

1. `input.js` collects the path of the pointer. `match.js` compares it with every place where one of the two shapes fits: what counts is how far the path strays from the shape and how far it passes from the cells it missed. Between two places about as close, the one that leaves less of the path outside wins, so a finger that starts early or stops late does no harm. The closest place is shown while the finger moves, unless it is too far off or another one is practically as good; then only the cells passed so far are shown.
2. On release that place goes to `play`, and if there is none, nothing is placed. `play` paints the shape through `rules.js` and reports what has changed.
3. `app.js` passes that on: `board.js` starts the effects, `sound.js` plays, `storage.js` saves.

The dealing of shapes comes from a seed kept in the game itself. So undoing a move and making it again brings the same next shape, and a reload cannot be used to draw another one.

## Difficulty

It depends on nothing but the level, through two functions in `rules.js`:

- `awkwardShare`: how many of the dealt shapes are T, S or Z. All seven shapes are equally likely on levels 1 and 2 (43%); then it grows by 5 points a level up to 95% on level 13.
- `linesPerBlast`: 10 lines on levels 1 and 2, then one more a level up to 30 on level 22. A move counts by the level it began on, so the number of lines shown is always enough. Lines already collected stay.

A saved game is checked against `linesPerBlast` of its level. The number must never become smaller for any level, or games saved with more lines collected would be thrown away.

## The backdrop

`#backdrop` lies under the window and holds the scene of the current theme. A scene is drawn when its theme is first chosen, as text without the DOM: one still picture and the parts that move over it, `kit.js` has the tools for both. `layer.js` puts it on the page and fades it in over the previous one, which is then removed. All random choices come from the seed of the scene, so it always looks the same.

- The window is opaque: nothing of the scene shows through while playing.
- Only `transform` and `opacity` are animated. With reduced motion the scene stands still; in a hidden tab the browser pauses it by itself.
- A scene is 4:3 and covers the screen, so a part of it is cut off. `pin-left`, `pin-right`, `pin-top` and `pin-bottom` keep a figure at its edge of the screen, `ground` keeps the bottom of a landscape in view.
- On a phone the window covers everything. There no scene is made, and the window only takes the colour of the theme. The condition is `COVERED` in `layer.js`, the same as in `style.css`.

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
3. Draw its scene and choose the colour of its window in the file of the same name in `js/backdrops/`, and add it to `js/backdrops/index.js`.
4. Run `node --test` and `node scripts/stamp.mjs`.
