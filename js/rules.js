/* The rules of the game. No DOM, no clock: everything random comes from the seed stored in the game,
   so undoing a move and repeating it deals the same shape. */
import { N } from './shared.js';

export const COLOURS = 7;
export const MAX_BLASTS = 5;
export const LINES_PER_LEVEL = 8;

// How likely the next shape is an easy or a hard one: on level 1, the change with every level, the limit.
// The rest are ordinary.
const EASY_CHANCE = 0.2;
const EASY_STEP = 0.01;
const MIN_EASY = 0.1;
const HARD_CHANCE = 0.1;
const HARD_STEP = 0.04;
const MAX_HARD = 0.6;
const HARDEST = 2; // a hard shape is one of so many with the fewest places
const NEARLY_EMPTY = 20; // with fewer cells painted, places say little: T, S and Z are the hard ones

const LINES_PER_BLAST = 10;
const LEVELS_PER_EXTRA_LINE = 2;
const MAX_LINES_PER_BLAST = 25;
const MAX_SAVED_CHARGE = 29; // version 1.2 asked for up to 30 lines

// [colour, rows of the shape]
const EASY = [
  [0, '1111'],
  [1, '11/11'],
  [5, '100/111'],
  [6, '001/111'],
];
const AWKWARD = [
  [2, '111/010'],
  [3, '011/110'],
  [4, '110/011'],
];
const SHAPES = [...EASY, ...AWKWARD];
// Shapes of version 1.0, dealt no more; a game saved with one of them still opens.
const RETIRED = [
  [1, '110/111'],
  [2, '101/111'],
  [3, '010/111/010'],
  [0, '11111'],
  [5, '100/100/111'],
  [4, '100/110/011'],
];

/** '10/11' -> [[0, 0], [1, 0], [1, 1]] */
export const parseCells = (rows) =>
  rows.split('/').flatMap((row, r) => [...row].flatMap((mark, c) => (mark === '1' ? [[r, c]] : [])));

export function makePiece(k, cells) {
  const sorted = [...cells].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return {
    k,
    cells: sorted,
    h: 1 + Math.max(...sorted.map((cell) => cell[0])),
    w: 1 + Math.max(...sorted.map((cell) => cell[1])),
  };
}

const turn = (piece) =>
  makePiece(
    piece.k,
    piece.cells.map(([r, c]) => [c, piece.h - 1 - r]),
  );

const pieceKey = (k, cells) => `${k}:${cells.join('/')}`;

/** Every shape of the list in every rotation, to recognise a saved one. */
function rotations(shapes) {
  const found = new Map();
  for (const [k, rows] of shapes) {
    let piece = makePiece(k, parseCells(rows));
    for (let i = 0; i < 4; i++) {
      found.set(pieceKey(k, piece.cells), piece);
      piece = turn(piece);
    }
  }
  return found;
}
const KNOWN = rotations(SHAPES);
const KNOWN_RETIRED = rotations(RETIRED);

/** The next number in [0, 1); advances the seed (mulberry32). */
function random(game) {
  game.seed = (game.seed + 0x6d2b79f5) >>> 0;
  let t = game.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const newSeed = () => Math.floor(Math.random() * 4294967296);

export const levelOf = (game) => 1 + Math.floor(game.lines / LINES_PER_LEVEL);

/** The chances of an easy and of a hard shape, from 0 to 1. */
export const dealOdds = (level) => ({
  easy: Math.max(MIN_EASY, EASY_CHANCE - EASY_STEP * (level - 1)),
  hard: Math.min(MAX_HARD, HARD_CHANCE + HARD_STEP * (level - 1)),
});

/** How many lines earn a blast. Grows by no more than one a level, so the bar of the next blast never goes back. */
export const linesPerBlast = (level) =>
  Math.min(MAX_LINES_PER_BLAST, LINES_PER_BLAST + Math.floor((level - 1) / LEVELS_PER_EXTRA_LINE));

const isAwkward = ({ piece }) => AWKWARD.some(([k]) => k === piece.k);

const closesLine = (grid, cells) =>
  cells.some((i) => {
    const row = Math.floor(i / N);
    const column = i % N;
    return (
      grid[row].every((cell, c) => cell || cells.includes(row * N + c)) ||
      grid.every((line, r) => line[column] || cells.includes(r * N + column))
    );
  });

/** Every shape that fits, in every rotation, with the number of its places. */
const fittingPieces = (grid) =>
  [...KNOWN.values()]
    .map((piece) => {
      const places = placements(grid, piece);
      return { piece, places: places.length, closes: places.some((cells) => closesLine(grid, cells)) };
    })
    .filter(({ places }) => places);

/** The shapes that close a line right now; if there are none, those of I, O, J and L that fit. */
function easyPieces(grid) {
  const fitting = fittingPieces(grid);
  const closing = fitting.filter(({ closes }) => closes);
  return closing.length ? closing : fitting.filter((option) => !isAwkward(option));
}

/** The shapes that fit but close nothing and have the fewest places. */
function hardPieces(grid) {
  const useless = fittingPieces(grid).filter(({ closes }) => !closes);
  if (grid.flat().filter(Boolean).length < NEARLY_EMPTY) return useless.filter(isAwkward);
  return useless.sort((a, b) => a.places - b.places).slice(0, HARDEST);
}

/** Draws how hard the next shape is, then the shape. */
function deal(game) {
  const { easy, hard } = dealOdds(levelOf(game));
  const draw = random(game);
  let options = [];
  if (draw < easy) options = easyPieces(game.grid);
  else if (draw < easy + hard) options = hardPieces(game.grid);
  if (options.length) return options[Math.floor(random(game) * options.length)].piece;
  const [k, rows] = SHAPES[Math.floor(random(game) * SHAPES.length)];
  let piece = makePiece(k, parseCells(rows));
  for (let turns = Math.floor(random(game) * 4); turns > 0; turns--) piece = turn(piece);
  return piece;
}

/** Tries a few times to deal something that fits. */
function dealFitting(game) {
  let piece;
  let tries = 0;
  do piece = deal(game);
  while (++tries < 6 && !placements(game.grid, piece).length);
  return piece;
}

export function createGame(seed = newSeed()) {
  const game = {
    grid: Array.from({ length: N }, () => Array(N).fill(null)), // null or { k: colour, p: figure id }
    score: 0,
    lines: 0,
    combo: 0,
    bombs: 1,
    charge: 0, // lines collected towards the next blast
    tray: [],
    seed: seed >>> 0,
    nextId: 1, // figure ids never repeat, otherwise neighbours would melt together
  };
  game.tray = [deal(game), deal(game)];
  return game;
}

/** Every position where the piece fits; a position is a list of cell indices (row * N + column). */
export function placements(grid, piece) {
  const found = [];
  for (let r = 0; r + piece.h <= N; r++)
    for (let c = 0; c + piece.w <= N; c++) {
      const cells = piece.cells.map(([a, b]) => (r + a) * N + c + b);
      if (cells.every((i) => !grid[Math.floor(i / N)][i % N])) found.push(cells);
    }
  return found;
}

function clearCell(game, r, c, removed) {
  const cell = game.grid[r]?.[c];
  if (!cell) return;
  removed.push({ r, c, k: cell.k });
  game.grid[r][c] = null;
}

/** Paints a tray piece at `cells`, clears full lines, scores and deals the next piece. Changes `game`. */
export function placePiece(game, index, cells) {
  const { k } = game.tray[index];
  const p = game.nextId++;
  for (const i of cells) game.grid[Math.floor(i / N)][i % N] = { k, p };

  const rows = [];
  const columns = [];
  for (let i = 0; i < N; i++) {
    if (game.grid[i].every(Boolean)) rows.push(i);
    if (game.grid.every((row) => row[i])) columns.push(i);
  }
  const lines = rows.length + columns.length;
  const inRows = [];
  const inColumns = [];
  let gain = cells.length * 10;
  let newBlasts = 0;
  if (lines) {
    const needed = linesPerBlast(levelOf(game)); // as promised before the move, even if it ends the level
    game.combo++;
    gain += 100 * lines * lines * game.combo;
    game.lines += lines;
    game.charge += lines;
    if (game.charge >= needed) {
      game.charge -= needed;
      game.bombs = Math.min(MAX_BLASTS, game.bombs + 1);
      newBlasts++;
    }
    for (const r of rows) for (let c = 0; c < N; c++) clearCell(game, r, c, inRows);
    for (const c of columns) for (let r = 0; r < N; r++) clearCell(game, r, c, inColumns);
  } else {
    game.combo = 0;
  }
  game.score += gain;

  game.tray[index] = dealFitting(game);

  return { index, cells, lines, combo: game.combo, gain, newBlasts, inRows, inColumns };
}

/** Clears the 3x3 square around a cell and spends one blast. Changes `game`. */
export function blastAt(game, row, column) {
  const removed = [];
  game.bombs--;
  for (let r = row - 1; r <= row + 1; r++)
    for (let c = column - 1; c <= column + 1; c++) clearCell(game, r, c, removed);
  return { row, column, removed };
}

const isCount = (value, max = 1e9) => Number.isInteger(value) && value >= 0 && value <= max;

/** The piece, 'retired' for a shape that is dealt no more, or null for anything else. */
function restorePiece(saved) {
  if (!Array.isArray(saved?.cells) || saved.cells.length > 5) return null;
  if (!saved.cells.every((cell) => Array.isArray(cell) && cell.length === 2)) return null;
  const key = pieceKey(saved.k, saved.cells);
  return KNOWN.get(key) ?? (KNOWN_RETIRED.has(key) ? 'retired' : null);
}

/** Checks a saved game completely. Returns a clean copy, or null if anything is off. */
export function restoreGame(saved) {
  if (!saved || typeof saved !== 'object') return null;
  const { grid, tray, score, lines, combo, bombs, charge, seed, nextId } = saved;
  if (![score, lines, combo].every((value) => isCount(value))) return null;
  if (!isCount(bombs, MAX_BLASTS) || !isCount(charge, MAX_SAVED_CHARGE)) return null;
  if (!isCount(seed, 0xffffffff) || !isCount(nextId) || nextId < 1) return null;
  if (!Array.isArray(grid) || grid.length !== N) return null;
  if (!grid.every((row) => Array.isArray(row) && row.length === N)) return null;
  const isCell = (cell) =>
    cell === null || (isCount(cell?.k, COLOURS - 1) && isCount(cell.p) && cell.p > 0 && cell.p < nextId);
  if (!grid.every((row) => row.every(isCell))) return null;
  if (!Array.isArray(tray) || tray.length !== 2) return null;
  const pieces = tray.map(restorePiece);
  if (pieces.includes(null)) return null;
  const game = {
    grid: grid.map((row) => row.map((cell) => cell && { k: cell.k, p: cell.p })),
    score,
    lines,
    combo,
    bombs,
    charge: Math.min(charge, linesPerBlast(levelOf(saved)) - 1), // at least one line stays to go
    tray: pieces,
    seed,
    nextId,
  };
  game.tray = pieces.map((piece) => (piece === 'retired' ? dealFitting(game) : piece));
  return game;
}
