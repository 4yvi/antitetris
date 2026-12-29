[![Antitetris on a phone: painting shapes, clearing lines, different themes and the gallery](docs/screenshots/hero.gif)](https://antitetris.4yvi.ru)

<img src="docs/icon.png" width="128" alt="">

# Antitetris

[![CI](https://github.com/4yvi/antitetris/actions/workflows/ci.yml/badge.svg)](https://github.com/4yvi/antitetris/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A puzzle for the browser where nothing falls: you choose one of two shapes and paint it on the board yourself. 25 themes, no ads, installs on a phone and works offline. Written in plain JavaScript without a single dependency. English | [Русский](README.ru.md)

**[Play at antitetris.4yvi.ru](https://antitetris.4yvi.ru)**

![The game in the Code theme](docs/screenshots/game.png)

## How to play

- **Paint** either of the two shapes: swipe across the cells, tap them one by one, or drag the shape up from below. A swipe need not be exact: the game shows the shape it sees and places it when you let go. Shapes do not rotate.
- **Clear lines**: a full row or column goes away. Several at once, or move after move, bring more points.
- **Blast** a 3×3 square when you are stuck: slide the frame into place and let go; let go outside the board to change your mind. You start with one and earn another for every 10 lines at first, for more lines later.
- **Levels**: every 8 lines. How hard the next shape is comes down to chance, but the higher the level, the more often it is one that hardly fits the board. Blasts slowly get rarer too, up to a limit.
- **Undo** takes back a move.

## Features

- **25 themes**, each drawn in code with its own shapes, movement, effects and sounds: falling symbols, long cats that watch your finger, planets, lava, fish, sushi, stained glass, a growing city. On a tablet or a computer a living scene of the theme surrounds the window.
- **Installs on a phone** and opens full screen, without the browser around it.
- **Works offline** after the first visit.
- **Remembers** your best score, theme, language, sound and the unfinished game.
- **English and Russian**: the language of the browser is used at first, a button switches it.
- **Phone, tablet and computer**, upright or on its side, by touch or with a mouse.

![Eight of the themes on the same board](docs/screenshots/boards.png)

![The gallery of themes](docs/screenshots/themes.png)

## Install

- **iPhone and iPad**: open [antitetris.4yvi.ru](https://antitetris.4yvi.ru) in Safari, tap **Share**, then **Add to Home Screen**.
- **Android and computers**: press the download button at the top of the game, or **Install** in the menu of Chrome or Edge.

A link may name a theme, for example [antitetris.4yvi.ru/#cats](https://antitetris.4yvi.ru/#cats).

## Privacy

No accounts, no analytics, no ads, no requests to other sites. The best score and the settings are kept in your browser, in one cookie and in `localStorage`; the unfinished game in `localStorage` only. The site is hosted by GitHub Pages, which, like any host, sees your IP address and that cookie.

Clearing the data of the site clears the score. Safari may also do so by itself after about a week without a visit; a game added to the home screen is safer from that.

## Build

There is nothing to build. Any static server will do:

```sh
git clone https://github.com/4yvi/antitetris.git
cd antitetris
python3 -m http.server 8000    # http://localhost:8000
node --test                    # Node.js 22 or later
node scripts/stamp.mjs         # after changing any file of the site
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md), [docs/architecture.md](docs/architecture.md) and [SECURITY.md](SECURITY.md).

## Author

<img src="docs/author.gif" width="113" align="left" alt="">

Antitetris is made by **Alexey Trofimov**.

[4yvi.ru](https://4yvi.ru) · [Other projects](https://github.com/4yvi?tab=repositories) · [Report a bug](https://github.com/4yvi/antitetris/issues)

<br clear="left">

## License

[MIT](LICENSE). Antitetris is an independent game, not affiliated with or endorsed by The Tetris Company.
