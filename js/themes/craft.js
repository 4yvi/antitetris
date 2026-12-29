/* Themes made by hand: crafts and food. */
import { N, TAU, hash } from '../shared.js';
import { calm, now } from '../clock.js';
import { box, edges, shade, body, lift, poly, dot, lin, wells } from '../draw.js';
import { spriteTheme } from './sprite-theme.js';

export const sushi = spriteTheme('sushi', {
  c: ['#ff7f5c', '#7fc85a', '#e23b52', '#ff9d70', '#ffd24a', '#ff6a2b', '#b7d46a'],
  bg: '#23272c',
  well: '#2d3238',
  ink: '#fff',
  acc: '#e23b52',
  base: 349,
  bit: 'petal',
  exit: 'fly',
  n: 5,
  v: () => 0,
  cell(g, s, k, n, v, c) {
    g.fillStyle = '#0f1114';
    body(g, s, n, 0.03, 0.2);
    g.fill();
    g.save();
    g.clip();
    lift(
      g,
      s,
      n,
      0.03,
      0.2,
      0.04,
      ['#d9b98c', '#8fb0b8', '#e9dcc5', '#d9b98c', '#7a4b3a', '#e9dcc5', '#8fb0b8'][k],
    );
    g.restore();
    const x = s / 2,
      y = s * 0.47;
    if (k == 0 || k == 3 || k == 4) {
      g.fillStyle = '#fff';
      g.beginPath();
      g.roundRect(s * 0.17, s * 0.27, s * 0.66, s * 0.42, s * 0.17);
      g.fill();
      g.fillStyle = c;
      g.beginPath();
      g.roundRect(s * 0.13, s * 0.2, s * 0.74, s * 0.38, s * 0.15);
      g.fill();
      g.save();
      g.clip();
      if (k == 4) {
        g.fillStyle = '#1c2a22';
        g.fillRect(s * 0.42, 0, s * 0.16, s);
      } else {
        g.strokeStyle = '#fff';
        g.globalAlpha = 0.8;
        g.lineWidth = s * 0.035;
        for (let i = 0; i < 5; i++) {
          g.beginPath();
          g.moveTo(s * (0.1 + i * 0.18), s * 0.62);
          g.quadraticCurveTo(s * (0.2 + i * 0.18), s * 0.4, s * (0.16 + i * 0.2), s * 0.15);
          g.stroke();
        }
      }
      g.restore();
    } else {
      dot(g, x, y, s * 0.35, '#17231d');
      dot(g, x, y, s * 0.29, '#fff');
      if (k == 5) {
        dot(g, x, y, s * 0.3, '#c43d10');
        for (let i = 0; i < 12; i++) {
          const a = i * 2.4,
            r = s * 0.07 * Math.sqrt(i);
          dot(g, x + Math.cos(a) * r, y + Math.sin(a) * r, s * 0.065, c);
          dot(g, x + Math.cos(a) * r - s * 0.015, y + Math.sin(a) * r - s * 0.015, s * 0.018, '#ffe0c0');
        }
      } else {
        g.fillStyle = c;
        g.beginPath();
        g.roundRect(s * 0.38, s * 0.35, s * 0.24, s * 0.24, s * 0.07);
        g.fill();
        if (k == 6) dot(g, x + s * 0.05, y, s * 0.07, '#ff7f5c');
      }
      for (let i = 0; i < 7 && k != 5; i++)
        dot(g, x + Math.cos(i * 0.9) * s * 0.22, y + Math.sin(i * 0.9) * s * 0.22, s * 0.02, '#dfe4e4');
    }
  },
});

export const knit = spriteTheme('knit', {
  c: ['#d8433b', '#2f6f9f', '#efe6d6', '#3f8a63', '#e8a53a', '#8a5a8f', '#e58a9b'],
  bg: '#5d4037',
  well: '#4e342c',
  ink: '#fff',
  acc: '#d8433b',
  base: 233,
  bit: 'thread',
  exit: 'wipe',
  grav: 8,
  n: 4,
  v: () => 0,
  cell(g, s, k, n, v, c) {
    body(g, s, n, 0.03, 0.18);
    g.fillStyle = shade(c, -0.38);
    g.fill();
    g.save();
    g.clip();
    const w = s / 4,
      m = k % 3;
    for (let r = -1; r < 5; r++)
      for (let q = 0; q < 4; q++) {
        const alt = m == 0 ? r % 4 == 1 : m == 1 ? (r + q) % 4 == 0 : q % 2 && r % 2;
        const f = alt ? shade(c, k == 2 ? -0.35 : 0.6) : c;
        for (const e of [-1, 1]) {
          g.save();
          g.translate((q + 0.5 + e * 0.23) * w, (r + 0.5) * w);
          g.rotate(-e * 0.5);
          g.beginPath();
          g.ellipse(0, 0, w * 0.2, w * 0.56, 0, 0, TAU);
          g.fillStyle = f;
          g.fill();
          g.strokeStyle = '#0000002e';
          g.lineWidth = 1.5;
          g.stroke();
          g.restore();
        }
      }
    g.restore();
  },
});

export const stained = spriteTheme('stained', {
  c: ['#e02b3c', '#1e62d6', '#ffb81f', '#1d9a5b', '#ff6d1f', '#7a3fd0', '#19b3c4'],
  bg: '#15151b',
  well: '#22232c',
  ink: '#fff',
  acc: '#ffb81f',
  wave: 'sine',
  base: 262,
  bit: 'shard',
  exit: 'flash',
  n: 6,
  cell(g, s, k, n, v, c) {
    body(g, s, n, 0.045, 0.06);
    g.save();
    g.clip();
    const x = s * (0.35 + v * 0.1),
      y = s * (0.6 - v * 0.09),
      C = [
        [0, 0],
        [s, 0],
        [s, s],
        [0, s],
      ],
      M = [
        [s * 0.6, 0],
        [s, s * 0.45],
        [s * 0.4, s],
        [0, s * 0.55],
      ];
    const P = [];
    C.forEach((p, i) => P.push(p, M[i]));
    P.forEach((p, i) => {
      poly(
        g,
        [p, P[(i + 1) % 8], [x, y]],
        shade(c, [0.38, 0.05, -0.18, 0.22, -0.3, 0, 0.3, -0.1][(i + v) % 8]),
      );
      g.strokeStyle = '#15151b';
      g.lineWidth = s * 0.045;
      g.stroke();
    });
    g.fillStyle = lin(g, 0, 0, s, s, '#ffffff55', '#ffffff00', '#00000030');
    g.fillRect(0, 0, s, s);
    g.restore();
    g.strokeStyle = '#0b0b0f';
    g.lineWidth = s * 0.09;
    g.beginPath();
    edges(g, { x: 0, y: 0, n }, s, s * 0.045, s * 0.05);
    g.stroke();
  },
  over(g, list, s, E, q, A) {
    if (E.tray || !list.length) return;
    g.beginPath();
    list.forEach((o) => box(g, o, s, s * 0.09, s * 0.04));
    g.clip();
    g.globalCompositeOperation = 'lighter';
    const x = (calm ? 0.4 : ((now / 5200) % 1.6) - 0.3) * E.W,
      l = g.createLinearGradient(x - s * 2, 0, x + s * 2, s * 2);
    l.addColorStop(0, '#fff0');
    l.addColorStop(0.5, '#fff2c066');
    l.addColorStop(1, '#fff0');
    g.fillStyle = l;
    g.fillRect(0, 0, E.W, E.H);
  },
});

export const origami = spriteTheme('origami', {
  c: ['#ff5a4f', '#2f8fe8', '#ffc534', '#27b08b', '#ff8fb1', '#6a6fe0', '#ff8b3d'],
  bg: '#f4f5f7',
  ink: '#23283a',
  acc: '#ff5a4f',
  base: 392,
  bit: 'plane',
  exit: 'fly',
  grav: -5,
  up: 0,
  n: 2,
  field(g, s) {
    wells(g, s, '#e4e7ec', 0.03, 0.02);
    g.strokeStyle = '#fff';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 0; i < N * N; i++) {
      const x = (i % N) * s,
        y = Math.floor(i / N) * s;
      (i + Math.floor(i / N)) % 2
        ? (g.moveTo(x, y), g.lineTo(x + s, y + s))
        : (g.moveTo(x + s, y), g.lineTo(x, y + s));
    }
    g.stroke();
  },
  cell(g, s, k, n, v, c) {
    g.save();
    body(g, s, n, 0.03, 0.02);
    g.fillStyle = c;
    g.fill();
    g.clip();
    const h = s / 2,
      t = [shade(c, 0.3), c, shade(c, -0.22), shade(c, -0.08)];
    if (v < 2) {
      [
        [
          [0, 0],
          [s, 0],
          [h, h],
        ],
        [
          [s, 0],
          [s, s],
          [h, h],
        ],
        [
          [s, s],
          [0, s],
          [h, h],
        ],
        [
          [0, s],
          [0, 0],
          [h, h],
        ],
      ].forEach((p, i) => poly(g, p, t[i]));
      if (v)
        poly(
          g,
          [
            [h, s * 0.2],
            [s * 0.8, h],
            [h, s * 0.8],
            [s * 0.2, h],
          ],
          shade(c, 0.48),
        );
    } else if (v == 2) {
      poly(
        g,
        [
          [0, 0],
          [s, 0],
          [0, s],
        ],
        t[0],
      );
      poly(
        g,
        [
          [s, 0],
          [s, s],
          [0, s],
        ],
        t[2],
      );
      poly(
        g,
        [
          [s * 0.35, s * 0.65],
          [s * 0.65, s * 0.35],
          [s * 0.72, s * 0.72],
        ],
        shade(c, 0.5),
      );
    } else {
      poly(
        g,
        [
          [0, 0],
          [h, h],
          [0, s],
        ],
        t[3],
      );
      poly(
        g,
        [
          [0, 0],
          [s, 0],
          [s, s],
          [h, h],
        ],
        t[0],
      );
      poly(
        g,
        [
          [0, s],
          [h, h],
          [s, s],
        ],
        t[2],
      );
    }
    g.restore();
  },
});

export const wood = spriteTheme('wood', {
  c: ['#d9a066', '#8a5433', '#b5472f', '#ecd3a4', '#5b3a29', '#c98a3c', '#7f9a7a'],
  bg: '#3a2519',
  well: '#2b1a11',
  ink: '#fff3df',
  acc: '#c9552f',
  base: 196,
  bit: 'square',
  exit: 'fall',
  n: 6,
  cell(g, s, k, n, v, c) {
    g.fillStyle = shade(c, -0.45);
    body(g, s, n, 0.025, 0.1);
    g.fill();
    g.save();
    g.clip();
    g.translate(0, -s * 0.05);
    body(g, s, n, 0.025, 0.1);
    g.fillStyle = lin(g, 0, 0, 0, s, shade(c, 0.18), c);
    g.fill();
    g.clip();
    g.strokeStyle = shade(c, -0.28);
    g.globalAlpha = 0.7;
    for (let i = 0; i < 7; i++) {
      g.lineWidth = s * (0.012 + hash(i + v) * 0.02);
      const y = (s * (i + 0.5)) / 7;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(s * 0.3, y + (v - 1.5) * s * 0.05, s * 0.7, y - (v - 1.5) * s * 0.05, s, y);
      g.stroke();
    }
    if (v == 2)
      for (const r of [0.13, 0.08, 0.035]) {
        g.beginPath();
        g.ellipse(s * 0.55, s * 0.5, s * r * 1.5, s * r, 0, 0, TAU);
        g.stroke();
      }
    g.globalAlpha = 1;
    g.restore();
  },
});

export const candy = spriteTheme('candy', {
  c: ['#ff7fb0', '#6b3a24', '#ffd76a', '#fff3ea', '#8edbc3', '#b79bff', '#ff8a5c'],
  bg: '#7fd3e0',
  well: '#70c4d2',
  ink: '#5a1f3d',
  acc: '#e23b7c',
  base: 523,
  bit: 'thread',
  exit: 'fly',
  n: 5,
  cell(g, s, k, n, v, c) {
    g.fillStyle = '#ffffffb8';
    body(g, s, n, 0.04, 0.3);
    g.fill();
    const x = s / 2;
    g.lineWidth = s * 0.24;
    for (const [f, dy, w] of [
      ['#b8713a', 0.03, 0.25],
      ['#e5a55d', 0, 0.24],
    ]) {
      g.strokeStyle = f;
      g.lineWidth = s * w;
      dot(g, x, x + s * dy, s * 0.25);
      g.stroke();
    }
    g.strokeStyle = shade(c, -0.14);
    g.lineWidth = s * 0.18;
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU,
        r = s * (0.25 + 0.018 * Math.sin(a * 7 + v));
      g.lineTo(x + Math.cos(a) * r, x + Math.sin(a) * r);
    }
    g.stroke();
    g.strokeStyle = c;
    g.lineWidth = s * 0.14;
    g.stroke();
    g.strokeStyle = '#ffffffa0';
    g.lineWidth = s * 0.03;
    g.beginPath();
    g.arc(x, x, s * 0.29, 3.6, 4.6);
    g.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + v,
        r = s * (0.22 + hash(i + v) * 0.07);
      g.save();
      g.translate(x + Math.cos(a) * r, x + Math.sin(a) * r);
      g.rotate(i * 1.7);
      g.fillStyle = k == 3 ? ['#ff5fa2', '#2f8fe8', '#ffc534'][i % 3] : ['#fff', '#ffe15a', '#4fd2ff'][i % 3];
      g.fillRect(-s * 0.035, -s * 0.012, s * 0.07, s * 0.024);
      g.restore();
    }
  },
});

export const bricks = spriteTheme('bricks', {
  c: ['#e3342f', '#1f6fe0', '#ffcf24', '#23a455', '#ff7f1f', '#f4f5f7', '#23b5c9'],
  bg: '#c9ced6',
  ink: '#1d2430',
  acc: '#e3342f',
  wave: 'square',
  base: 262,
  bit: 'square',
  exit: 'fall',
  v: () => 0,
  field(g, s) {
    g.fillStyle = '#b7bdc7';
    for (let i = 0; i < N * N; i++) {
      const x = ((i % N) + 0.5) * s,
        y = (Math.floor(i / N) + 0.5) * s;
      dot(g, x + s * 0.02, y + s * 0.04, s * 0.27, '#9aa1ad');
      dot(g, x, y, s * 0.26, '#d6dbe2');
    }
  },
  cell(g, s, k, n, v, c) {
    g.fillStyle = shade(c, -0.38);
    body(g, s, n, 0.015, 0.07);
    g.fill();
    g.save();
    g.clip();
    g.translate(-s * 0.015, -s * 0.055);
    g.fillStyle = c;
    body(g, s, n, 0.015, 0.07);
    g.fill();
    g.restore();
    dot(g, s * 0.51, s * 0.53, s * 0.28, shade(c, -0.42));
    dot(g, s * 0.49, s * 0.47, s * 0.28, shade(c, 0.16));
    dot(g, s * 0.5, s * 0.485, s * 0.255, c);
    g.strokeStyle = '#ffffff90';
    g.lineWidth = s * 0.035;
    g.beginPath();
    g.arc(s * 0.49, s * 0.47, s * 0.235, 3.4, 4.9);
    g.stroke();
  },
});
