/* Pointer gestures on the board: swipe over cells, tap them one by one, drag a shape up from the tray,
   or move the frame of a blast. Everything happens on release. */
import { N } from './shared.js';
import { EDGE, PATH_STEP, cellUnder, distance, matchPath } from './match.js';

const DRAG_THRESHOLD = 8;
const SLIP = 0.25; // a tap may slide this far into the next cell and is still a tap
const REACH = 0.6; // a swipe may start this far outside the board, in cells
const MIDDLE = (N / 2) * N + N / 2; // where the frame of a blast waits for the finger

/** `area` is an element around the canvas: a finger that lands just beside the board counts too. */
export function attachInput(canvas, { area = canvas, board, play, sound }) {
  let stroke = null; // a finger painting cells
  let aiming = null; // the pointer that moves the frame of a blast

  const position = (event) => {
    const bounds = canvas.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  };
  const inCells = ({ x, y }) => ({ x: x / board.cell, y: y / board.cell });
  const isNear = ({ x, y }) => Math.min(x, y) > -REACH && Math.max(x, y) < N + REACH;
  const fits = (cells) =>
    play.moves.some((moves) => moves.some((move) => cells.every((i) => move.includes(i))));
  const isFree = (i) => !play.game.grid[Math.floor(i / N)][i % N];

  /** Drops whatever is in progress without changing the game. */
  function cancel() {
    stroke = null;
    aiming = null;
    board.drag = null;
    board.selection = [];
    board.aim = MIDDLE;
  }

  function down(event) {
    if (play.over || event.button !== 0) return;
    const beside = event.target !== canvas;
    if (beside && (event.target.closest('button') || !canvas.clientWidth)) return; // hidden by the gallery
    const at = position(event);
    const inTray = !beside && board.isTray(at);
    const point = inCells(at);
    if (!inTray && !isNear(point)) return;
    if (stroke || board.drag || aiming !== null) {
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
    board.pointer = at;
    if (inTray) {
      board.selection = [];
      board.drag = {
        index: board.traySlot(at),
        id: event.pointerId,
        x: at.x,
        y: at.y,
        from: at,
        moving: false,
      };
    } else if (play.armed) {
      aiming = event.pointerId;
      board.aim = cellUnder(point);
    } else {
      startStroke(event.pointerId, point);
    }
  }

  function startStroke(id, point) {
    const cell = cellUnder(point);
    const again = board.selection.includes(cell);
    const paintable = cell >= 0 && !again && fits([cell]);
    if (paintable && !fits([...board.selection, cell])) board.selection = [];
    stroke = {
      id,
      cell, // where it started
      again,
      paintable,
      tapped: board.selection, // cells chosen by earlier taps
      path: [point],
      visited: [], // free cells on the way
      drawing: false, // it has gone on to another cell, so it is not a tap
      match: null, // the shape it looks like
    };
    if (paintable) visit(cell);
    else if (cell >= 0 && isFree(cell)) stroke.visited.push(cell);
  }

  function visit(cell) {
    stroke.visited.push(cell);
    board.selection = [...new Set([...stroke.tapped, ...stroke.visited])];
    sound.tick(board.selection.length - 1);
  }

  function draw(to) {
    const { path, tapped, visited } = stroke;
    // Walk along the path so that a fast swipe does not skip cells.
    const from = path.at(-1);
    const steps = Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / PATH_STEP);
    for (let j = 1; j <= steps; j++) {
      const point = { x: from.x + ((to.x - from.x) * j) / steps, y: from.y + ((to.y - from.y) * j) / steps };
      path.push(point);
      const cell = cellUnder(point, EDGE);
      if (cell < 0 || cell === stroke.cell) continue;
      if (!stroke.drawing && stroke.cell >= 0 && distance(point, [stroke.cell]) < SLIP) continue;
      stroke.drawing = true;
      if (isFree(cell) && !visited.includes(cell)) visit(cell);
    }
    if (!stroke.drawing) return;
    // Earlier taps belong to the shape, unless the swipe makes sense only without them.
    stroke.match = matchPath(path, play.moves, tapped);
    if (!stroke.match && tapped.length) stroke.match = matchPath(path, play.moves);
    board.selection = stroke.match?.cells ?? [...new Set([...tapped, ...visited])];
  }

  function move(event) {
    const at = (board.pointer = position(event));
    const { drag } = board;
    if (drag?.id === event.pointerId) {
      drag.x = at.x;
      drag.y = at.y;
      if (Math.hypot(at.x - drag.from.x, at.y - drag.from.y) > DRAG_THRESHOLD) drag.moving = true;
    } else if (stroke?.id === event.pointerId) {
      draw(inCells(at));
    } else if (play.armed && (aiming ?? event.pointerId) === event.pointerId) {
      board.aim = cellUnder(inCells(at)); // the mouse moves the frame without a button too
      if (board.aim < 0) leave();
    }
  }

  // Without a button pressed, a mouse outside the board leaves the frame in the middle.
  function leave() {
    if (aiming === null) board.aim = MIDDLE;
  }

  function up(event) {
    const { drag } = board;
    if (drag?.id === event.pointerId) {
      const target = drag.moving && board.dropTarget();
      board.drag = null;
      if (target) play.place(drag.index, target);
    } else if (aiming === event.pointerId) {
      const cell = cellUnder(inCells(position(event)));
      cancel();
      if (cell >= 0) play.blast(Math.floor(cell / N), cell % N);
    } else if (stroke?.id === event.pointerId) {
      const { drawing, match } = stroke;
      if (!drawing) endTap();
      else if (match) finish(match);
      else {
        cancel();
        sound.reject();
      }
    }
  }

  function endTap() {
    const { cell, again, paintable } = stroke;
    stroke = null;
    if (again) {
      board.selection = board.selection.filter((i) => i !== cell);
    } else if (paintable) {
      const { selection } = board;
      const isWhole = (move) => move.length === selection.length && move.every((i) => selection.includes(i));
      const index = play.moves.findIndex((moves) => moves.some(isWhole));
      if (index >= 0) finish({ index, cells: selection });
    } else if (cell >= 0) {
      board.reject(cell);
    }
  }

  function finish({ index, cells }) {
    cancel();
    play.place(index, cells);
  }

  // The system took the pointer away: a call, a gesture, a lost capture.
  function abort(event) {
    if ([stroke?.id, board.drag?.id, aiming].includes(event.pointerId)) cancel();
  }

  area.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerleave', leave);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', abort);
  canvas.addEventListener('lostpointercapture', abort);

  return {
    cancel,
    /** A finger or the mouse button is down. */
    get busy() {
      return Boolean(stroke || board.drag || aiming !== null);
    },
  };
}
