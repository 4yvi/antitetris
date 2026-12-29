# Changelog

All notable changes are documented here. Format: [Keep a Changelog](https://keepachangelog.com/), versioning: [SemVer](https://semver.org/).

## [Unreleased]

## [1.3.0] - 2026-12-29

### Changed

- How hard the next shape is comes down to chance on every level: an easy one that suits the board, an ordinary one, or a hard one with few places left for it. A higher level makes hard ones more likely, but S, Z and T no longer come in endless rows.
- A blast takes one more line every second level, up to 25, instead of one more every level, up to 30. An unfinished game goes on and keeps the lines collected.

## [1.2.0] - 2026-12-29

### Changed

- The game gets harder with the level. From level 3 on, the awkward shapes S, Z and T come more often and a blast takes more lines, a little more with every level up to a limit. Levels 1 and 2 are as before, and an unfinished game goes on.
- In a low window the ? button takes the place of the rules, which used to be cut off.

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
