import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, makePiece, parseCells } from '../js/rules.js';
import { createPlay } from '../js/play.js';
import { attachInput } from '../js/input.js';

/** A board of 10-pixel cells with the tray below y = 100, holding a line and an L. */
function setup() {
  const canvas = new EventTarget();
  canvas.getBoundingClientRect = () => ({ left: 0, top: 0 });
  canvas.setPointerCapture = () => {};
  const game = createGame(1);
  game.tray = [makePiece(0, parseCells('1111')), makePiece(5, parseCells('100/111'))];
  const board = {
    cell: 10,
    selection: [],
    drag: null,
    reject() {},
    isTray: ({ y }) => y >= 100,
    traySlot: () => 0,
    dropTarget: () => [0, 1, 2, 3],
  };
  const play = createPlay({ game, notify: (event) => event === 'change' && (board.selection = []) });
  play.begin();
  attachInput(canvas, { board, play, sound: { tick() {}, reject() {} } });
  const send = (type, x, y, pointerId = 1, isPrimary = true, button = 0) =>
    canvas.dispatchEvent(
      Object.assign(new Event(type), { clientX: x, clientY: y, pointerId, isPrimary, button }),
    );
  const painted = () => play.game.grid.flat().filter(Boolean).length;
  const cells = () => play.game.grid.flat().flatMap((cell, i) => (cell ? [i] : []));
  return { board, play, send, painted, cells };
}

const tap = (send, x, y) => {
  send('pointerdown', x, y);
  send('pointerup', x, y);
};

test('a swipe over a whole shape places it on release', () => {
  const { send, painted } = setup();
  send('pointerdown', 5, 5);
  send('pointermove', 35, 5);
  assert.equal(painted(), 0);
  send('pointerup', 35, 5);
  assert.equal(painted(), 4);
});

test('a cancelled pointer places nothing, neither a swipe nor a drag', () => {
  const { board, send, painted } = setup();
  send('pointerdown', 5, 5);
  send('pointermove', 35, 5);
  send('pointercancel', 35, 5);
  send('pointerdown', 5, 120);
  send('pointermove', 25, 45);
  assert.equal(board.drag.moving, true);
  send('pointercancel', 25, 45);
  assert.equal(painted(), 0);
  assert.equal(board.drag, null);
  assert.deepEqual(board.selection, []);
});

test('taps one by one place the shape with the last of them', () => {
  const { board, send, painted } = setup();
  for (const x of [5, 15, 25]) tap(send, x, 5);
  assert.deepEqual([painted(), board.selection], [0, [0, 1, 2]]);
  tap(send, 35, 5);
  assert.equal(painted(), 4);
});

const swipe = (send, points) => {
  send('pointerdown', ...points[0]);
  for (const point of points.slice(1)) send('pointermove', ...point);
  send('pointerup', ...points.at(-1));
};

test('a sloppy swipe places the shape it was meant for', () => {
  const { board, send, cells } = setup();
  board.reject = () => assert.fail('a swipe rejects no single cell');
  swipe(send, [[3, -4], [8, 8], [12, 13], [24, 17], [32, 14]]); // starts above the board, cuts the corner
  assert.deepEqual(cells(), [0, 10, 11, 12]);
});

test('a line that runs almost half a cell into the next one, at either end, is still that line', () => {
  for (const [from, to] of [[25, 64.5], [15.5, 55]]) {
    const { send, cells } = setup();
    swipe(send, [[from, 45], [40, 45], [to, 45]]);
    assert.deepEqual(cells(), [42, 43, 44, 45]);
  }
});

test('a tap that slides a little into the next cell counts for the cell it began in', () => {
  const { board, send, cells } = setup();
  for (const x of [5, 15]) tap(send, x, 5);
  swipe(send, [[25, 5], [32, 5]]);
  assert.deepEqual([cells(), board.selection], [[], [0, 1, 2]]);
});

test('a swipe that is too short or fits two places alike is refused', () => {
  const { board, send, painted } = setup();
  swipe(send, [[45, 5], [55, 5]]);
  swipe(send, [[45, 5], [65, 5]]); // three of the four cells of a line, to the left or to the right
  assert.equal(painted(), 0);
  assert.deepEqual(board.selection, []);
});

test('a blast is aimed by moving and goes off on release, but not outside the board', () => {
  const { board, play, send, painted } = setup();
  swipe(send, [[5, 5], [35, 5]]);
  play.toggleBlast();
  send('pointerdown', 75, 75);
  send('pointermove', 5, -20);
  send('pointerup', 5, -20);
  send('pointerdown', 5, 5);
  send('pointercancel', 5, 5);
  assert.deepEqual([play.armed, play.game.bombs, painted()], [true, 1, 4]);
  send('pointerdown', 75, 75);
  send('pointermove', 15, 15);
  assert.deepEqual([board.aim, painted()], [11, 4]);
  send('pointerup', 15, 15);
  assert.deepEqual([play.armed, play.game.bombs, painted()], [false, 0, 1]);
});

test('a gesture that never ended does not block the next one', () => {
  const { board, send, painted } = setup();
  send('pointerdown', 5, 120, 1); // its pointerup is lost
  send('pointerdown', 5, 5, 2, false); // a second finger is ignored
  assert.equal(board.drag.id, 1);
  send('pointerdown', 5, 5, 3);
  send('pointermove', 35, 5, 3);
  send('pointerup', 35, 5, 3);
  assert.equal(painted(), 4);
});

test('only the main mouse button plays', () => {
  const { board, send } = setup();
  send('pointerdown', 5, 5, 1, true, 2);
  send('pointerdown', 5, 120, 1, true, 1);
  assert.deepEqual([board.selection, board.drag], [[], null]);
});
