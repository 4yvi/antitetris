/* Which shape did the finger mean? Compares the path of a swipe with every place where a shape fits. No DOM.
   All lengths are in cells: the point (2.5, 0.5) is the middle of the third cell of the first row. */
import { N } from './shared.js';

export const PATH_STEP = 0.25; // the points of a path are at most this far apart
export const EDGE = 0.14; // a strip along the edges of a cell where the finger does not count as inside

const MIN_ENTERED = 3; // of the four cells of a shape, this many must be on the path
const TOUCH_RADIUS = 0.5; // a cell is touched when the path comes this close to its middle
const MISSED_WEIGHT = 2; // the price of a cell left untouched, per cell of distance to the path
const STRAY_WEIGHT = 5; // what each cell of length outside the shape adds when places are compared
const MAX_COST = 0.5; // a path further from every shape means none of them
const MIN_LEAD = 0.25; // the best place must be this much better than the next one
const LIMIT = MAX_COST + MIN_LEAD;

/** The cell under a point or -1; `margin` ignores a strip along the cell's edges. */
export function cellUnder({ x, y }, margin = 0) {
  const c = Math.floor(x);
  const r = Math.floor(y);
  if (c < 0 || r < 0 || c >= N || r >= N) return -1;
  const inside = Math.min(x - c, y - r, c + 1 - x, r + 1 - y) >= margin;
  return inside ? r * N + c : -1;
}

/** How far a point is from the nearest of the cells; 0 inside them. */
export function distance({ x, y }, cells) {
  let nearest = Infinity;
  for (const i of cells) {
    const dx = Math.max(0, Math.abs(x - (i % N) - 0.5) - 0.5);
    const dy = Math.max(0, Math.abs(y - Math.floor(i / N) - 0.5) - 0.5);
    nearest = Math.min(nearest, dx * dx + dy * dy);
  }
  return Math.sqrt(nearest);
}

/** The part of a step from `out`, which is outside the cells, to `within` that passes before it enters them. */
function partOutside(out, within, cells) {
  let [low, high] = [0, 1];
  for (let n = 0; n < 10; n++) {
    const middle = (low + high) / 2;
    const point = { x: out.x + (within.x - out.x) * middle, y: out.y + (within.y - out.y) * middle };
    if (distance(point, cells)) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/** How long the path is outside the cells, and the same with every piece multiplied by its distance to them.
    Gives up as soon as the latter is over the limit. */
function outside(path, cells, limit) {
  let length = 0;
  let cost = 0;
  let before = distance(path[0], cells);
  for (let j = 1; j < path.length && cost <= limit; j++) {
    const after = distance(path[j], cells);
    if (before || after) {
      let step = Math.hypot(path[j].x - path[j - 1].x, path[j].y - path[j - 1].y);
      // The points are too far apart to tell half a cell from less.
      if (!after) step *= partOutside(path[j - 1], path[j], cells);
      else if (!before) step *= partOutside(path[j], path[j - 1], cells);
      length += step;
      cost += (step * (before + after)) / 2;
    }
    before = after;
  }
  return { length, cost };
}

/** Finds the place a path was meant for.
    `moves` holds a list of places for each tray piece, `tapped` the cells chosen before the swipe.
    Returns { index, cells }, or null if nothing is close enough or two places are equally close. */
export function matchPath(path, moves, tapped = []) {
  // Exactly the cells of a shape: nothing to guess.
  const visited = new Set(tapped);
  for (const point of path) visited.add(cellUnder(point, EDGE));
  visited.delete(-1);
  for (let index = 0; index < moves.length; index++)
    for (const cells of moves[index])
      if (cells.length === visited.size && cells.every((i) => visited.has(i))) return { index, cells };

  const entered = new Set(tapped);
  for (const point of path) entered.add(cellUnder(point));
  const missed = new Float64Array(N * N); // the price of leaving each cell out
  for (let i = 0; i < N * N; i++) {
    if (tapped.includes(i)) continue;
    const x = (i % N) + 0.5;
    const y = Math.floor(i / N) + 0.5;
    let nearest = Infinity;
    for (const point of path) nearest = Math.min(nearest, (point.x - x) ** 2 + (point.y - y) ** 2);
    missed[i] = MISSED_WEIGHT * Math.max(0, Math.sqrt(nearest) - TOUCH_RADIUS);
  }

  // A finger often starts a little early or stops a little late, and the cell it touches there may complete
  // another shape. The places are compared by how long the finger was in the cells they leave out.
  let best = null;
  let next = Infinity; // the rank of the second best place
  for (let index = 0; index < moves.length; index++)
    for (const cells of moves[index]) {
      if (!tapped.every((i) => cells.includes(i))) continue;
      if (cells.filter((i) => entered.has(i)).length < MIN_ENTERED) continue;
      let cost = 0;
      for (const i of cells) cost += missed[i];
      if (cost > LIMIT) continue;
      const stray = outside(path, cells, LIMIT - cost);
      cost += stray.cost;
      if (cost > LIMIT) continue;
      const rank = cost + STRAY_WEIGHT * stray.length;
      if (best && rank >= best.rank) {
        // Two equal shapes in the tray are not a choice.
        if (cells.some((i) => !best.cells.includes(i))) next = Math.min(next, rank);
        continue;
      }
      if (best) next = best.rank;
      best = { index, cells, cost, rank };
    }
  if (!best || best.cost > MAX_COST || next - best.rank < MIN_LEAD) return null;
  return { index: best.index, cells: best.cells };
}
