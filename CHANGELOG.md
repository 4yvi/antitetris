# Changelog

All notable changes are documented here. Format: [Keep a Changelog](https://keepachangelog.com/), versioning: [SemVer](https://semver.org/).

## [Unreleased]

## [1.1.0] - 2026-12-29

### Added

- A living scene behind the window for each of the 25 themes, instead of the same circles for all. It stands still if the system asks for less motion.

### Changed

- The window is opaque and takes the colour of the theme, on a phone too.
- Only the seven classic shapes of four cells are dealt. In an unfinished game, a shape of five cells still waiting to be placed is replaced; the board and the score stay.
- A swipe forgives cut corners, touched neighbours and slips over the edge: the game shows the shape it sees and places it when you let go.
- The frame of a blast appears at once, follows the finger and stands out on every theme. The blast goes off on release; letting go outside the board keeps it.

### Fixed

- On a touch screen a blast went off at the first touch, before it could be aimed.

## [1.0.0] - 2026-12-29

### Added

- The game: a 10×10 board, two shapes to choose from, painting by swipe, tap or drag, lines, streaks, levels, 3×3 blasts and undo.
- 25 themes with their own drawing, effects and sounds, and a gallery to pick from.
- Installing on a phone or a computer, and playing offline.
- The best score, theme, language, sound and the unfinished game are kept in the browser.
- English and Russian.
