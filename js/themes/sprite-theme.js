/* Base for themes described by a single cell: cell(g, s, k, n, v, c), where k is the colour index, n the neighbours
   of the same figure, v the variant and c the colour. A cell is drawn once into a 96x96 sprite; appearing,
   vanishing and particles are shared. */
import { N, TAU, back, clamp, hash } from '../shared.js';
import { calm, now } from '../clock.js';
import { dot, groups, poly, starP, wells } from '../draw.js';

const Z = 96,
  sprites = new Map();
function sprite(t, k, n, v) {
  const id = t.id + k + '_' + n + '_' + v;
  let c = sprites.get(id);
  if (c) return c;
  if (sprites.size > 1200) sprites.clear();
  c = document.createElement('canvas');
  c.width = c.height = Z;
  const g = c.getContext('2d');
  g.lineCap = g.lineJoin = 'round';
  t.cell(g, Z, k, n, v, t.c[k]);
  sprites.set(id, c);
  return c;
}
const EXIT = {
  pop: (p) => [0, 0, 0, 1 + p * 0.5, 1],
  fall: (p, h) => [(h - 0.5) * p * 2, p * p * 7, (h - 0.5) * p * 4, 1, 1],
  rise: (p, h) => [(h - 0.5) * p, -p * p * 7, (h - 0.5) * p * 2, 1, 1],
  spin: (p) => [0, 0, p * 5, 1 - p, 1 - p],
  fly: (p, h) => [p * p * 8, -p * p * (2 + h * 3), -p * 0.7, 1 - p * 0.4, 1 - p * 0.4],
  wipe: (p) => [-0.5 * p, 0, 0, 1 - p, 1],
  flash: (p) => [0, 0, 0, 1 + p * 0.5, Math.max(0.02, 1 - p * 1.4)],
};
const BITS = {
  dot: (g, z) => dot(g, 0, 0, z * 0.13, g.fillStyle),
  square: (g, z) => g.fillRect(-z * 0.12, -z * 0.12, z * 0.24, z * 0.24),
  shard: (g, z) =>
    poly(
      g,
      [
        [-z * 0.25, -z * 0.18],
        [z * 0.28, -z * 0.05],
        [-z * 0.04, z * 0.3],
      ],
      g.fillStyle,
    ),
  petal: (g, z) => {
    g.beginPath();
    g.ellipse(0, 0, z * 0.2, z * 0.1, 0, 0, TAU);
    g.fill();
  },
  star: (g, z) => poly(g, starP(0, 0, z * 0.3, z * 0.07), g.fillStyle),
  ring: (g, z) => {
    g.strokeStyle = g.fillStyle;
    g.lineWidth = z * 0.05;
    dot(g, 0, 0, z * 0.17);
    g.stroke();
  },
  heart: (g, z) => {
    z *= 0.2;
    g.beginPath();
    g.moveTo(0, z);
    g.bezierCurveTo(-z * 2, -z * 0.4, -z * 0.7, -z * 1.5, 0, -z * 0.4);
    g.bezierCurveTo(z * 0.7, -z * 1.5, z * 2, -z * 0.4, 0, z);
    g.fill();
  },
  note: (g, z) => {
    g.beginPath();
    g.ellipse(-z * 0.08, z * 0.16, z * 0.12, z * 0.09, -0.4, 0, TAU);
    g.fill();
    g.fillRect(z * 0.01, -z * 0.28, z * 0.045, z * 0.44);
    g.fillRect(z * 0.01, -z * 0.28, z * 0.18, z * 0.08);
  },
  plane: (g, z) => {
    poly(
      g,
      [
        [z * 0.35, 0],
        [-z * 0.3, -z * 0.22],
        [-z * 0.12, 0],
      ],
      g.fillStyle,
    );
    g.globalAlpha *= 0.65;
    poly(
      g,
      [
        [z * 0.35, 0],
        [-z * 0.3, z * 0.2],
        [-z * 0.12, 0],
      ],
      g.fillStyle,
    );
  },
  thread: (g, z) => {
    g.strokeStyle = g.fillStyle;
    g.lineWidth = z * 0.06;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-z * 0.3, 0);
    g.bezierCurveTo(-z * 0.1, -z * 0.3, z * 0.1, z * 0.3, z * 0.3, 0);
    g.stroke();
  },
  glyph: (g, z, p) => {
    g.font = `700 ${z * 0.45}px ui-monospace,Menlo,monospace`;
    g.fillText('01+=<>#*'[Math.floor((p.r * 8) / TAU) % 8], 0, 0);
  },
};
const defaults = {
  wave: 'triangle',
  base: 294,
  n: 4,
  slow: 1.4,
  exit: 'pop',
  bit: 'dot',
  grav: 16,
  up: 2.5,
  bob: 0,
  bg: '#111',
  back(g, w, h) {
    g.fillStyle = this.bg;
    g.fillRect(0, 0, w, h);
  },
  field(g, s) {
    wells(g, s, this.well);
  },
  v: (o) => Math.floor(hash(o.sd + 5) * 4),
  draw(g, list, s, E) {
    const A = g.globalAlpha,
      q = groups(list);
    for (const l of q) {
      const z = calm ? 1 : back(clamp(l[0].age / 360, 0, 1));
      let mx = 0,
        my = 0;
      for (const o of l) {
        mx += o.x;
        my += o.y;
      }
      mx = mx / l.length + s / 2;
      my = my / l.length + s / 2;
      if (z !== 1) {
        g.save();
        g.translate(mx, my);
        g.scale(Math.max(0.01, z), Math.max(0.01, z));
        g.translate(-mx, -my);
      }
      for (const o of l)
        g.drawImage(
          sprite(this, o.k, o.n, this.v(o)),
          o.x,
          o.y + (this.bob && !calm ? Math.sin(now / 600 + o.pid) * this.bob * s : 0),
          s,
          s,
        );
      if (z !== 1) g.restore();
    }
    if (this.over) {
      g.save();
      this.over(g, list, s, E, q, A);
      g.restore();
    }
    g.globalAlpha = A;
  },
  die(g, d, p, s) {
    const [x, y, r, a, b] = EXIT[this.exit](p, hash(d.sd + 2));
    g.save();
    g.globalAlpha = 1 - p * p;
    g.translate(d.x + s / 2 + x * s, d.y + s / 2 + y * s);
    g.rotate(r);
    g.scale(Math.max(0.01, a), Math.max(0.01, b));
    g.drawImage(sprite(this, d.k, 0, this.v(d)), -s / 2, -s / 2, s, s);
    g.restore();
  },
  part(g, p, a, s) {
    g.save();
    g.translate(p.x, p.y);
    g.rotate(this.bit == 'glyph' || this.bit == 'note' || this.bit == 'heart' ? 0 : p.r + p.a * p.w * 0.5);
    g.globalAlpha = Math.min(1, a * 1.6);
    g.fillStyle = this.c[p.k];
    g.textAlign = 'center';
    BITS[this.bit](g, s * p.z, p);
    g.restore();
  },
};

export const spriteTheme = (id, theme) => Object.assign(Object.create(defaults), { id }, theme);
