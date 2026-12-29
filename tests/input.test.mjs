import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, makePiece, parseCells } from '../js/rules.js';
import { createPlay } from '../js/play.js';
import { attachInput } from '../js/input.js';

/** A board of 10-pixel cells with the tray below y = 100, holding a 1x4 and a 1x5 shape. */
function setup() {
  const canvas = new EventTarget();
  canvas.getBoundingClientRect = () => ({ left: 0, top: 0 });
  canvas.setPointerCapture = () => {};
  const game = createGame(1);
  game.tray = [makePiece(0, parseCells('1111')), makePiece(0, parseCells('11111'))];
  const board = {
    cell: 10,
    selection: [],
    drag: null,
    reject() {},
    cellAt: ({ x, y }) => (y < 100 ? Math.floor(y / 10) * 10 + Math.floor(x / 10) : -1),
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
  return { board, send, painted };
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

test('the last tap may be held longer than the wait: the shape lands on release', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { send, painted } = setup();
  for (const x of [5, 15, 25]) tap(send, x, 5);
  send('pointerdown', 35, 5);
  t.mock.timers.tick(900);
  assert.equal(painted(), 0);
  send('pointerup', 35, 5);
  assert.equal(painted(), 4);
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
