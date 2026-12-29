/* Canvas helpers shared by the board and the themes. In every helper `g` is a 2D context and `s` the cell size. */
import { N, TAU } from './shared.js';

// Lighten (k>0) or darken (k<0) a #rrggbb colour.
export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16),
    f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/* Cells of one figure melt together. `n` is a bit mask of neighbours that belong to the same figure:
   1 left, 2 right, 4 up, 8 down, 16 up-left, 32 up-right, 64 down-left, 128 down-right. */
const isIn = (at, r, c) => {
  const me = at(r, c);
  return (a, b) => {
    const other = at(r + a, c + b);
    return other && other.p === me.p;
  };
};
export function neighbours(at, r, c) {
  const q = isIn(at, r, c);
  return (
    (q(0, -1) && 1) |
    (q(0, 1) && 2) |
    (q(-1, 0) && 4) |
    (q(1, 0) && 8) |
    (q(-1, -1) && 16) |
    (q(-1, 1) && 32) |
    (q(1, -1) && 64) |
    (q(1, 1) && 128)
  );
}

// Turns the [row, column] cells of one figure into drawable cells with its corner at x, y.
export function figure(cells, k, s, x, y, pid, age) {
  const at = (r, c) => (cells.some((p) => p[0] == r && p[1] == c) ? { p: 1 } : null);
  return cells.map(([r, c]) => ({
    x: x + c * s,
    y: y + r * s,
    k,
    pid,
    n: neighbours(at, r, c),
    age,
    sd: r * 7 + c * 3 + k * 13,
  }));
}

// The path of one cell, corners rounded only where the figure ends.
export function box(g, c, s, gap, r) {
  const n = c.n,
    l = n & 1,
    R = n & 2,
    u = n & 4,
    d = n & 8,
    x = c.x + (l ? 0 : gap),
    y = c.y + (u ? 0 : gap);
  g.roundRect(x, y, c.x + s - (R ? 0 : gap) - x, c.y + s - (d ? 0 : gap) - y, [
    l || u ? 0 : r,
    R || u ? 0 : r,
    R || d ? 0 : r,
    l || d ? 0 : r,
  ]);
}

// The outline of one cell, drawn only along the outer edge of the figure.
export function edges(g, c, s, gap, r) {
  const n = c.n,
    l = n & 1,
    R = n & 2,
    u = n & 4,
    d = n & 8,
    x = c.x,
    y = c.y,
    a = x + gap,
    b = x + s - gap,
    e = y + gap,
    f = y + s - gap;
  const L = (p, q, v, w) => {
      g.moveTo(p, q);
      g.lineTo(v, w);
    },
    Q = (p, q, h, k, v, w) => {
      g.moveTo(p, q);
      g.quadraticCurveTo(h, k, v, w);
    };
  if (!u) L(l ? x : a + r, e, R ? x + s : b - r, e);
  if (!d) L(l ? x : a + r, f, R ? x + s : b - r, f);
  if (!l) L(a, u ? y : e + r, a, d ? y + s : f - r);
  if (!R) L(b, u ? y : e + r, b, d ? y + s : f - r);
  if (!u && !l) Q(a, e + r, a, e, a + r, e);
  if (!u && !R) Q(b - r, e, b, e, b, e + r);
  if (!d && !l) Q(a, f - r, a, f, a + r, f);
  if (!d && !R) Q(b - r, f, b, f, b, f - r);
  if (l && u && !(n & 16)) Q(x, e, a, e, a, y);
  if (R && u && !(n & 32)) Q(x + s, e, b, e, b, y);
  if (l && d && !(n & 64)) Q(x, f, a, f, a, y + s);
  if (R && d && !(n & 128)) Q(x + s, f, b, f, b, y + s);
}

// Cells gathered by figure.
export function groups(list) {
  const m = new Map();
  for (const c of list) {
    if (!m.has(c.pid)) m.set(c.pid, []);
    m.get(c.pid).push(c);
  }
  return [...m.values()];
}

// The path of a sprite cell; `gap` and `r` are fractions of the cell size.
export const body = (g, s, n, gap, r) => {
  g.beginPath();
  box(g, { x: 0, y: 0, n }, s, gap * s, r * s);
};

// The top face, shifted up. It reaches down to the neighbour below so no seam shows.
export const lift = (g, s, n, gap, r, dy, c) => {
  g.save();
  g.translate(0, -dy * s);
  g.fillStyle = c;
  body(g, s, n, gap, r);
  g.fill();
  g.restore();
  if (n & 8) {
    g.fillStyle = c;
    const a = n & 1 ? 0 : gap * s;
    g.fillRect(a, s / 2, s - a - (n & 2 ? 0 : gap * s), s / 2);
  }
};

export const poly = (g, p, f) => {
  g.beginPath();
  p.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])));
  g.closePath();
  if (f) {
    g.fillStyle = f;
    g.fill();
  }
};

export const dot = (g, x, y, r, f) => {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  if (f) {
    g.fillStyle = f;
    g.fill();
  }
};

// A linear gradient with evenly spaced colours.
export const lin = (g, x, y, X, Y, ...c) => {
  const q = g.createLinearGradient(x, y, X, Y);
  c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v));
  return q;
};

// Points of a star: centre, outer and inner radius, number of rays, rotation.
export const starP = (x, y, a, b, m = 4, r = 0) =>
  Array.from({ length: m * 2 }, (_, i) => {
    const q = (i / m) * Math.PI + r - Math.PI / 2,
      l = i % 2 ? b : a;
    return [x + Math.cos(q) * l, y + Math.sin(q) * l];
  });

// The empty cells of the board.
export const wells = (g, s, col, gap = 0.05, r = 0.2) => {
  g.fillStyle = col;
  g.beginPath();
  for (let i = 0; i < N * N; i++)
    g.roundRect(
      (i % N) * s + gap * s,
      Math.floor(i / N) * s + gap * s,
      s * (1 - 2 * gap),
      s * (1 - 2 * gap),
      r * s,
    );
  g.fill();
};

// Grid lines over the board.
export const grid = (g, s, col, w = 1) => {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.beginPath();
  for (let i = 0; i <= N; i++) {
    g.moveTo(i * s, 0);
    g.lineTo(i * s, N * s);
    g.moveTo(0, i * s);
    g.lineTo(N * s, i * s);
  }
  g.stroke();
};
