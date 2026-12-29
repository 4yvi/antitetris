import test from 'node:test';
import assert from 'node:assert/strict';
import { N } from '../js/shared.js';
import {
  blastAt,
  createGame,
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

test('only the seven shapes of four cells are dealt, about equally often, at any level', () => {
  const game = createGame(11);
  game.lines = 200;
  const dealt = Array(7).fill(0);
  for (let i = 0; i < 1400; i++) {
    game.grid = createGame(1).grid;
    placePiece(game, 0, placements(game.grid, game.tray[0])[0]);
    assert.equal(game.tray[0].cells.length, 4);
    dealt[game.tray[0].k]++;
  }
  assert.ok(Math.min(...dealt) > 150 && Math.max(...dealt) < 250, dealt.join());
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
