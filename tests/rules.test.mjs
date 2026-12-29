import test from 'node:test';
import assert from 'node:assert/strict';
import { N } from '../js/shared.js';
import {
  LINES_PER_LEVEL,
  blastAt,
  createGame,
  dealOdds,
  levelOf,
  linesPerBlast,
  makePiece,
  parseCells,
  placePiece,
  placements,
  restoreGame,
} from '../js/rules.js';
import { createPlay } from '../js/play.js';

const copy = (value) => JSON.parse(JSON.stringify(value));
const line = makePiece(0, parseCells('1111'));

/** A game whose last row and first column miss only cells 90..93 and 90. */
function almostFull() {
  const game = createGame(1);
  for (let i = 4; i < N; i++) game.grid[N - 1][i] = { k: 1, p: 1 };
  for (let i = 0; i < N - 1; i++) game.grid[i][0] = { k: 2, p: 2 };
  game.nextId = 3;
  game.tray[0] = line;
  return game;
}

test('a row and a column cleared together score 10 per cell plus 100 x lines squared x streak', () => {
  const game = almostFull();
  const move = placePiece(game, 0, [90, 91, 92, 93]);
  assert.equal(move.lines, 2);
  assert.equal(game.score, 40 + 100 * 4);
  assert.ok(game.grid.flat().every((cell) => cell === null));
});

test('a blast clears 3x3 and stays inside the board', () => {
  const game = almostFull();
  blastAt(game, 0, 0);
  assert.equal(game.bombs, 0);
  assert.equal(game.grid[1][0], null);
  assert.ok(game.grid[2][0]);
});

test('undo and the same move again deal the same shape', () => {
  const play = createPlay({ game: createGame(42) });
  play.begin();
  const move = play.moves[0][0];
  play.place(0, move);
  const after = copy(play.game);
  play.undo();
  play.place(0, move);
  assert.deepEqual(copy(play.game), after);
});

test('placing a shape disarms the blast', () => {
  const play = createPlay({ game: createGame(7) });
  play.begin();
  play.toggleBlast();
  assert.equal(play.armed, true);
  play.place(0, play.moves[0][0]);
  assert.equal(play.armed, false);
});

test('without moves the blast arms itself, and without blasts the game is over', () => {
  const full = createGame(3);
  full.grid = full.grid.map((row, r) => row.map((_, c) => ((r + c) % 2 ? null : { k: 0, p: 1 })));
  full.nextId = 2;
  const play = createPlay({ game: copy(full) });
  play.begin();
  assert.deepEqual([play.armed, play.over], [true, false]);
  const lost = createPlay({ game: { ...copy(full), bombs: 0 } });
  lost.begin();
  assert.equal(lost.over, true);
});

test('a saved game comes back unchanged and its figure ids go on', () => {
  const game = createGame(5);
  placePiece(game, 0, placements(game.grid, game.tray[0])[0]);
  const restored = restoreGame(copy(game));
  assert.deepEqual(restored, game);
  const taken = new Set(restored.grid.flat().map((cell) => cell?.p));
  const cells = placements(restored.grid, restored.tray[1])[0];
  placePiece(restored, 1, cells);
  assert.ok(!taken.has(restored.grid[Math.floor(cells[0] / N)][cells[0] % N].p));
});

test('a damaged saved game is thrown away', () => {
  const damage = [
    (game) => (game.grid[3] = []),
    (game) => (game.grid[0][0] = { k: 9, p: 1 }),
    (game) => (game.grid[0][0] = { k: 1, p: 99 }),
    (game) => (game.tray[0].cells = [[0, 0]]),
    (game) => (game.tray[1] = null),
    (game) => (game.score = '100'),
    (game) => (game.bombs = 6),
    (game) => delete game.seed,
  ];
  for (const change of damage) {
    const game = copy(createGame(5));
    change(game);
    assert.equal(restoreGame(game), null, change.toString());
  }
  for (const junk of [null, 5, 'text', [], {}]) assert.equal(restoreGame(junk), null);
});

/** The shape dealt after a move that leaves the board as `grid`. */
function dealtOn(grid, level, seed) {
  const game = createGame(seed);
  game.grid = copy(grid);
  game.lines = (level - 1) * LINES_PER_LEVEL;
  placePiece(game, 0, []);
  return game.tray[0];
}

test('all seven shapes are dealt at any level, hard ones more often later, up to a limit', () => {
  const empty = createGame(1).grid;
  const shares = [1, 5, 10, 60].map((level) => {
    const dealt = Array(7).fill(0);
    for (let seed = 0; seed < 1500; seed++) dealt[dealtOn(empty, level, seed * 7919).k]++;
    assert.ok(Math.min(...dealt) > 0, `level ${level}: ${dealt}`);
    return (dealt[2] + dealt[3] + dealt[4]) / 1500;
  });
  assert.ok(shares[0] < shares[1] && shares[1] < shares[2] && shares[2] < shares[3], shares.join());
  assert.deepEqual(dealOdds(60), dealOdds(600));
  const { easy, hard } = dealOdds(600);
  assert.ok(easy >= 0.1 && hard <= 0.6 && 1 - easy - hard >= 0.25);
});

/** How often a standing I is dealt on this board. */
function standingShare(grid, level) {
  let standing = 0;
  for (let seed = 0; seed < 1500; seed++) {
    const { k, h } = dealtOn(grid, level, seed * 7919);
    standing += k === 0 && h === 4;
  }
  return standing / 1500;
}

test('an easy shape closes a line if any shape can', () => {
  // Only a standing I closes the last column.
  const grid = createGame(1).grid.map((row, r) =>
    row.map((_, c) => (c === N - 1 && r > 3 ? { k: 1, p: 1 } : null)),
  );
  assert.ok(standingShare(grid, 1) > dealOdds(1).easy);
  assert.ok(standingShare(createGame(1).grid, 1) < dealOdds(1).easy);
});

test('a hard shape is one with the fewest places on the board', () => {
  // Nothing fits into the chequered rows; in the four free ones a standing I has the fewest places.
  const grid = createGame(1).grid.map((row, r) =>
    row.map((_, c) => (r < 6 && (r + c) % 2 ? { k: 1, p: 1 } : null)),
  );
  assert.ok(standingShare(grid, 60) > dealOdds(60).hard / 3);
  assert.ok(standingShare(grid, 1) < dealOdds(60).hard / 3);
});

test('a blast takes more lines with the level, but never more than promised before the move', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 31, 60].map(linesPerBlast), [10, 10, 11, 11, 12, 25, 25]);
  // This move clears two lines and takes the game from level 2 to level 3.
  const cross = (charge) => {
    const game = almostFull();
    Object.assign(game, { lines: 15, charge });
    placePiece(game, 0, [90, 91, 92, 93]);
    assert.equal(levelOf(game), 3);
    assert.deepEqual(restoreGame(copy(game)), game);
    return [game.bombs, game.charge];
  };
  assert.deepEqual(cross(9), [2, 1]);
  assert.deepEqual(cross(8), [2, 0]);
  assert.deepEqual(cross(7), [1, 9]);
});

test('a game saved by an older version keeps the lines collected towards a blast', () => {
  for (const lines of [9, 39, 400]) {
    const saved = { ...copy(createGame(5)), lines, charge: 9 }; // the most version 1.1 could save
    assert.deepEqual(restoreGame(saved), saved);
  }
  // Version 1.2 asked for up to 30 lines: now a single one is left to go.
  const saved = { ...copy(createGame(5)), lines: 21 * LINES_PER_LEVEL, charge: 29 };
  assert.deepEqual(restoreGame(saved), { ...saved, charge: linesPerBlast(22) - 1 });
  assert.equal(restoreGame({ ...saved, charge: 30 }), null);
});

test('a game saved with a shape of five cells goes on with another one instead', () => {
  const game = almostFull();
  game.score = 777;
  game.tray[1] = makePiece(3, parseCells('010/111/010'));
  const restored = restoreGame(copy(game));
  assert.equal(restored.score, 777);
  assert.deepEqual(restored.grid, game.grid);
  assert.deepEqual(restored.tray[0], line);
  assert.equal(restored.tray[1].cells.length, 4);
  assert.deepEqual(restoreGame(copy(game)), restored); // a reload cannot be used to draw another one
});
