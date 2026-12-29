/* Pointer gestures on the board: swipe over cells, tap them one by one, or drag a shape up from the tray. */
import { N } from './shared.js';

// A selection that is a whole shape but could still grow into the other one waits this long.
const SETTLE_MS = 700;
const DRAG_THRESHOLD = 8;

export function attachInput(canvas, { board, play, sound }) {
  let stroke = null; // a finger painting cells
  let timer = 0;
  let settled = false; // the wait ended while the finger was still down

  const position = (event) => {
    const bounds = canvas.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  };
  const includesAll = (move, cells) => cells.every((i) => move.includes(i));
  const fits = (cells) => play.moves.some((moves) => moves.some((move) => includesAll(move, cells)));
  const canGrow = (cells) =>
    play.moves.some((moves) => moves.some((move) => move.length > cells.length && includesAll(move, cells)));
  const wholePiece = (cells) =>
    play.moves.findIndex((moves) =>
      moves.some((move) => move.length === cells.length && includesAll(move, cells)),
    );

  function placeSelection() {
    const index = wholePiece(board.selection);
    if (index < 0) return false;
    clearTimeout(timer);
    play.place(index, board.selection);
    return true;
  }

  /** Adds a cell to the selection; true if that completed a shape. */
  function paint(i) {
    if (board.selection.includes(i)) return false;
    const cells = [...board.selection, i];
    if (!fits(cells)) {
      board.reject(i);
      return false;
    }
    board.selection = cells;
    sound.tick(cells.length - 1);
    clearTimeout(timer);
    settled = false;
    if (wholePiece(cells) < 0) return false;
    if (!canGrow(cells)) return placeSelection();
    timer = setTimeout(() => {
      if (stroke) settled = true;
      else placeSelection();
    }, SETTLE_MS);
    return false;
  }

  /** Drops whatever is in progress without changing the game. */
  function cancel() {
    clearTimeout(timer);
    stroke = null;
    settled = false;
    board.drag = null;
    board.selection = [];
  }

  function down(event) {
    if (play.over || event.button !== 0) return;
    if (stroke || board.drag) {
      // A second finger is ignored; a new first finger means the previous gesture never ended.
      if (!event.isPrimary) return;
      cancel();
    }
    event.preventDefault();
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // The pointer is already gone.
    }
    const at = (board.pointer = position(event));
    if (board.isTray(at)) {
      clearTimeout(timer);
      board.selection = [];
      board.drag = {
        index: board.traySlot(at),
        id: event.pointerId,
        x: at.x,
        y: at.y,
        from: at,
        moving: false,
      };
      return;
    }
    const i = board.cellAt(at);
    if (i < 0) return;
    if (play.armed) {
      play.blast(Math.floor(i / N), i % N);
      return;
    }
    if (play.game.grid[Math.floor(i / N)][i % N]) {
      board.reject(i);
      return;
    }
    const again = board.selection.includes(i);
    if (!again && board.selection.length && !fits([...board.selection, i])) board.selection = [];
    settled = false;
    stroke = { id: event.pointerId, last: at, cell: i, steps: 1, again, done: false };
    if (paint(i)) stroke.done = true;
  }

  function move(event) {
    const at = (board.pointer = position(event));
    const { drag } = board;
    if (drag?.id === event.pointerId) {
      drag.x = at.x;
      drag.y = at.y;
      if (Math.hypot(at.x - drag.from.x, at.y - drag.from.y) > DRAG_THRESHOLD) drag.moving = true;
      return;
    }
    if (!stroke || stroke.done || stroke.id !== event.pointerId) return;
    // Walk along the path so that a fast swipe does not skip cells.
    const from = stroke.last;
    const steps = Math.max(1, Math.ceil(Math.hypot(at.x - from.x, at.y - from.y) / (board.cell / 4)));
    for (let j = 1; j <= steps && !stroke.done; j++) {
      const point = { x: from.x + ((at.x - from.x) * j) / steps, y: from.y + ((at.y - from.y) * j) / steps };
      const i = board.cellAt(point, 0.14);
      if (i < 0 || i === stroke.cell) continue;
      stroke.cell = i;
      stroke.steps++;
      if (paint(i)) stroke.done = true;
    }
    stroke.last = at;
  }

  function up(event) {
    const { drag } = board;
    if (drag?.id === event.pointerId) {
      const target = drag.moving && board.dropTarget();
      board.drag = null;
      if (target) play.place(drag.index, target);
      return;
    }
    if (!stroke || stroke.id !== event.pointerId) return;
    const { done, steps, again, cell } = stroke;
    stroke = null;
    if (done) return;
    if (steps > 1) {
      if (!placeSelection()) {
        board.selection = [];
        sound.reject();
      }
    } else if (again) {
      board.selection = board.selection.filter((i) => i !== cell);
    } else if (settled) {
      placeSelection();
    }
  }

  // The system took the pointer away: a call, a gesture, a lost capture.
  function abort(event) {
    if (stroke?.id === event.pointerId || board.drag?.id === event.pointerId) cancel();
  }

  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', abort);
  canvas.addEventListener('lostpointercapture', abort);

  return {
    cancel,
    /** A finger or the mouse button is down. */
    get busy() {
      return Boolean(stroke || board.drag);
    },
  };
}
