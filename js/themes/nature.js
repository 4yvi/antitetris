/* Themes from nature. */
import { N, TAU, back, hash } from '../shared.js';
import { calm, now } from '../clock.js';
import { box, edges, shade, body, lift, poly, dot, lin, wells } from '../draw.js';
import { spriteTheme } from './sprite-theme.js';

export const cats = spriteTheme('cats', {
  c: ['#f39a3d', '#8d97a6', '#3c3a44', '#f6ead8', '#b98256', '#d9b48a', '#6d86a8'],
  bg: '#ffd9c9',
  well: '#f7c3b0',
  ink: '#4a2230',
  acc: '#e2385a',
  base: 440,
  bit: 'heart',
  exit: 'rise',
  grav: 4,
  n: 3,
  v: () => 0,
  cell(g, s, k, n, v, c) {
    g.fillStyle = shade(c, -0.3);
    body(g, s, n, 0.04, 0.36);
    g.fill();
    g.save();
    g.clip();
    lift(g, s, n, 0.04, 0.36, 0.07, c);
    if (k != 2 && k != 3) {
      g.strokeStyle = shade(c, -0.28);
      g.lineWidth = s * 0.075;
      g.beginPath();
      for (const x of [0.2, 0.5, 0.8]) {
        g.moveTo(s * x, s * (n & 4 ? -0.1 : 0.06));
        g.lineTo(s * x, s * (n & 4 ? 0.14 : 0.24));
      }
      g.stroke();
    }
    if (k == 2 || k == 6) {
      g.fillStyle = '#fff';
      if (!(n & 8)) {
        g.beginPath();
        g.ellipse(s / 2, s * 1.02, s * 0.3, s * 0.16, 0, 0, TAU);
        g.fill();
      }
    }
    g.restore();
  },
  over(g, list, s, E, q) {
    for (const l of q) {
      const f = l.find((o) => !(o.n & 4)) || l[0],
        c = this.c[l[0].k],
        x = f.x + s / 2,
        y = f.y + s * 0.52,
        dk = l[0].k == 2,
        sh = !calm && (now / 1000 + l[0].pid * 1.7) % 5 < 0.16;
      for (const e of [-1, 1]) {
        poly(
          g,
          [
            [x + e * s * 0.38, y - s * 0.22],
            [x + e * s * 0.34, y - s * 0.55],
            [x + e * s * 0.1, y - s * 0.36],
          ],
          shade(c, -0.12),
        );
        poly(
          g,
          [
            [x + e * s * 0.32, y - s * 0.28],
            [x + e * s * 0.31, y - s * 0.45],
            [x + e * s * 0.17, y - s * 0.35],
          ],
          '#ff9fae',
        );
      }
      const dx = E.look.x - x,
        dy = E.look.y - y,
        L = Math.hypot(dx, dy) || 1;
      for (const e of [-1, 1]) {
        const X = x + e * s * 0.18;
        if (sh) {
          g.strokeStyle = dk ? '#fff' : '#2a1620';
          g.lineWidth = s * 0.04;
          g.beginPath();
          g.moveTo(X - s * 0.09, y);
          g.lineTo(X + s * 0.09, y);
          g.stroke();
        } else {
          g.fillStyle = dk ? '#ffd84d' : '#fff';
          g.beginPath();
          g.ellipse(X, y, s * 0.11, s * 0.125, 0, 0, TAU);
          g.fill();
          g.fillStyle = '#1c1018';
          g.beginPath();
          g.ellipse(X + (dx / L) * s * 0.04, y + (dy / L) * s * 0.04, s * 0.045, s * 0.09, 0, 0, TAU);
          g.fill();
        }
      }
      poly(
        g,
        [
          [x - s * 0.05, y + s * 0.12],
          [x + s * 0.05, y + s * 0.12],
          [x, y + s * 0.18],
        ],
        '#ff7d92',
      );
      g.strokeStyle = dk ? '#fff' : '#2a1620';
      g.lineWidth = Math.max(0.8, s * 0.025);
      g.beginPath();
      for (const e of [-1, 1])
        for (const h of [0.13, 0.21]) {
          g.moveTo(x + e * s * 0.2, y + s * h);
          g.lineTo(x + e * s * 0.42, y + s * (h * 1.3 - 0.05));
        }
      g.stroke();
    }
  },
});

export const planets = spriteTheme('planets', {
  c: ['#ff9a5c', '#6ec6ff', '#ffd976', '#ff6f7d', '#8fe3b0', '#c9d2e3', '#e59cff'],
  bg: '#060918',
  ink: '#fff',
  acc: '#ff6f7d',
  wave: 'sine',
  base: 220,
  bit: 'star',
  exit: 'spin',
  grav: 0,
  up: 0,
  n: 6,
  v: () => 0,
  field(g, s, t) {
    for (let i = 0; i < 70; i++) {
      const a = 0.35 + 0.5 * Math.abs(Math.sin((calm ? 0 : t / 1400) + i));
      g.globalAlpha = a;
      g.fillStyle = i % 7 ? '#cfdcff' : '#ffd9a8';
      const z = 0.6 + hash(i + 9) * 1.6;
      g.fillRect(hash(i) * N * s, hash(i + 300) * N * s * 1.3, z, z);
    }
    g.globalAlpha = 0.5;
    g.fillStyle = '#4a5a92';
    g.beginPath();
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++) {
        g.moveTo((c + 0.5) * s + 1.5, (r + 0.5) * s);
        g.arc((c + 0.5) * s, (r + 0.5) * s, 1.5, 0, TAU);
      }
    g.fill();
    g.globalAlpha = 1;
  },
  cell(g, s, k, n, v, c) {
    g.fillStyle = c;
    g.globalAlpha = 0.17;
    body(g, s, n, 0.04, 0.3);
    g.fill();
    g.globalAlpha = 1;
    const x = s / 2,
      r = s * (k == 2 ? 0.27 : 0.34);
    if (k == 2) {
      g.strokeStyle = '#fff2c4';
      g.lineWidth = s * 0.05;
      g.beginPath();
      g.ellipse(x, x, s * 0.46, s * 0.13, -0.35, Math.PI, TAU);
      g.stroke();
    }
    g.save();
    dot(g, x, x, r, c);
    g.clip();
    g.fillStyle = shade(c, -0.25);
    if (k == 0 || k == 2 || k == 6)
      for (const y of [0.32, 0.47, 0.6]) {
        g.beginPath();
        g.ellipse(x, s * y, r * 1.1, s * 0.035, 0.1, 0, TAU);
        g.fill();
      }
    else if (k == 1) {
      g.fillStyle = '#4fbf74';
      for (const p of [
        [0.36, 0.38, 0.12],
        [0.58, 0.55, 0.14],
        [0.6, 0.3, 0.06],
      ])
        dot(g, s * p[0], s * p[1], s * p[2], '#4fbf74');
    } else
      for (const p of [
        [0.4, 0.38, 0.07],
        [0.6, 0.52, 0.09],
        [0.42, 0.62, 0.05],
        [0.62, 0.32, 0.04],
      ])
        dot(g, s * p[0], s * p[1], s * p[2], shade(c, -0.25));
    g.fillStyle = '#03051299';
    g.beginPath();
    g.rect(0, 0, s, s);
    g.arc(x - r * 0.35, x - r * 0.35, r * 1.15, 0, TAU, true);
    g.fill();
    g.restore();
    if (k == 2) {
      g.strokeStyle = '#fff2c4';
      g.lineWidth = s * 0.05;
      g.beginPath();
      g.ellipse(x, x, s * 0.46, s * 0.13, -0.35, 0, Math.PI);
      g.stroke();
    }
  },
});

export const lava = spriteTheme('lava', {
  c: ['#ff7a1a', '#ffc21a', '#ff3b1f', '#fff0b0', '#ff5a5a', '#ff9d2e', '#ff4f8b'],
  bg: '#120706',
  well: '#24100d',
  ink: '#ffe9c9',
  acc: '#ff5a1f',
  wave: 'sawtooth',
  base: 110,
  grav: -7,
  up: 1,
  n: 7,
  exit: 'flash',
  cell(g, s, k, n, v, c) {
    body(g, s, n, 0.03, 0.12);
    g.fillStyle = lin(g, 0, 0, s, s, shade(c, 0.5), c);
    g.fill();
    g.save();
    g.clip();
    const a = s * (0.42 + v * 0.05),
      b = s * (0.6 - v * 0.06),
      q = s * 0.045,
      L = n & 1 ? -9 : s * 0.07,
      R = n & 2 ? s + 9 : s * 0.93,
      U = n & 4 ? -9 : s * 0.07,
      D = n & 8 ? s + 9 : s * 0.93;
    for (const p of [
      [
        [L, U],
        [a - q, U],
        [a - q * 1.6, b * 0.8 - q],
        [L, b * 0.6 - q],
      ],
      [
        [a + q, U],
        [R, U],
        [R, b - q],
        [a + q * 2.2, b * 0.8 - q],
      ],
      [
        [L, b * 0.6 + q],
        [a - q * 2, b * 0.8 + q],
        [a * 1.1 - q, D],
        [L, D],
      ],
      [
        [a + q * 1.8, b * 0.8 + q],
        [R, b + q],
        [R, D],
        [a * 1.1 + q, D],
      ],
    ]) {
      poly(g, p, '#2b1512');
      g.strokeStyle = '#4a2620';
      g.lineWidth = s * 0.02;
      g.stroke();
    }
    g.restore();
  },
  over(g, list, s, E, q, A) {
    g.globalCompositeOperation = 'lighter';
    for (const l of q) {
      g.globalAlpha = A * (0.1 + 0.12 * (calm ? 0.5 : 0.5 + 0.5 * Math.sin(now / 480 + l[0].pid * 2)));
      g.fillStyle = this.c[l[0].k];
      g.beginPath();
      l.forEach((o) => box(g, o, s, s * 0.03, s * 0.12));
      g.fill();
    }
  },
});

export const ice = spriteTheme('ice', {
  c: ['#7cc4f2', '#a9e6ee', '#8aa8ee', '#c3d9ff', '#6fd9d2', '#b9b6f2', '#e4f4fb'],
  bg: '#2d6f9e',
  well: '#255f8a',
  ink: '#fff',
  acc: '#0a3556',
  wave: 'sine',
  base: 587,
  bit: 'shard',
  exit: 'fall',
  n: 6,
  cell(g, s, k, n, v, c) {
    body(g, s, n, 0.035, 0.14);
    g.fillStyle = lin(g, 0, 0, s, s, '#fff', c, shade(c, -0.18));
    g.fill();
    g.save();
    g.clip();
    g.strokeStyle = '#ffffffd0';
    g.lineWidth = s * 0.022;
    const x = s * (0.2 + v * 0.2),
      y = s * (0.75 - v * 0.15);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(s * 0.5, s * 0.45);
    g.lineTo(s * (0.8 - v * 0.1), s * 0.2);
    g.moveTo(s * 0.5, s * 0.45);
    g.lineTo(s * 0.85, s * 0.7);
    g.moveTo(x * 0.6 + s * 0.2, y * 0.5 + s * 0.2);
    g.lineTo(s * 0.2, s * 0.25);
    g.stroke();
    poly(
      g,
      [
        [0, s * 0.32],
        [s * 0.32, 0],
        [s * 0.46, 0],
        [0, s * 0.46],
      ],
      '#ffffff66',
    );
    g.restore();
    g.strokeStyle = '#fff';
    g.lineWidth = s * 0.035;
    g.beginPath();
    edges(g, { x: 0, y: 0, n }, s, s * 0.055, s * 0.12);
    g.stroke();
  },
  over(g, l, s, E) {
    if (E.tray || calm) return;
    g.fillStyle = '#fff';
    for (let i = 0; i < 26; i++) {
      const y = ((now / (9000 + hash(i) * 7000) + hash(i + 40)) % 1) * E.H,
        x = (hash(i + 9) * 1.1 * E.W + Math.sin(now / 1300 + i) * s * 0.5) % E.W;
      g.globalAlpha = 0.75;
      dot(g, x, y, s * (0.03 + hash(i + 70) * 0.05), '#fff');
    }
  },
});

export const garden = spriteTheme('garden', {
  c: ['#ff5d8f', '#ffffff', '#ffcf33', '#ff6b3d', '#8f7bff', '#ff9fd0', '#e8364f'],
  bg: '#4f9d45',
  ink: '#fff',
  acc: '#e8364f',
  base: 392,
  bit: 'petal',
  exit: 'spin',
  grav: 3,
  up: 1.5,
  n: 6,
  field(g, s) {
    for (let i = 0; i < N * N; i++) {
      g.fillStyle = (i + Math.floor(i / N)) % 2 ? '#57a84c' : '#4f9d45';
      g.fillRect((i % N) * s, Math.floor(i / N) * s, s, s);
    }
    g.strokeStyle = '#7cc46a';
    g.lineWidth = 1.3;
    g.beginPath();
    for (let i = 0; i < 120; i++) {
      const x = hash(i) * N * s,
        y = hash(i + 200) * N * s;
      g.moveTo(x - 2, y - 4);
      g.lineTo(x, y);
      g.lineTo(x + 2, y - 5);
    }
    g.stroke();
  },
  cell(g, s, k, n, v, c) {
    g.fillStyle = '#1f5f33';
    body(g, s, n, 0.03, 0.3);
    g.fill();
    g.fillStyle = '#2f8045';
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate(s / 2, s / 2);
      g.rotate((i * TAU) / 4 + 0.78);
      g.beginPath();
      g.ellipse(s * 0.36, 0, s * 0.15, s * 0.08, 0, 0, TAU);
      g.fill();
      g.restore();
    }
    const m = [5, 8, 12, 6, 5, 7, 9][k],
      w = [0.15, 0.1, 0.07, 0.13, 0.14, 0.12, 0.1][k];
    for (const [f, sc] of [
      [shade(c, -0.16), 1],
      [c, 0.86],
    ])
      for (let i = 0; i < m; i++) {
        g.save();
        g.translate(s / 2, s / 2);
        g.rotate((i * TAU) / m + v * 0.4);
        g.fillStyle = f;
        g.beginPath();
        g.ellipse(s * 0.21 * sc, 0, s * 0.18 * sc, s * w * sc, 0, 0, TAU);
        g.fill();
        g.restore();
      }
    dot(g, s / 2, s / 2, s * 0.1, k == 2 ? '#7a4a1c' : '#ffd23f');
    dot(g, s * 0.48, s * 0.48, s * 0.05, k == 2 ? '#a86a2c' : '#fff0a0');
  },
  over(g, l, s, E) {
    if (E.tray || calm) return;
    for (let i = 0; i < 3; i++) {
      const x = E.W * (0.5 + 0.45 * Math.sin(now / (3100 + i * 700) + i * 2)),
        y = E.W * (0.5 + 0.42 * Math.cos(now / (2700 + i * 500) + i)),
        f = 0.35 + 0.65 * Math.abs(Math.sin(now / 90 + i));
      g.fillStyle = ['#fff', '#ffe26a', '#ffb3d6'][i];
      for (const e of [-1, 1]) {
        g.beginPath();
        g.ellipse(x + e * s * 0.13 * f, y, s * 0.14 * f, s * 0.17, e * 0.5, 0, TAU);
        g.fill();
      }
      g.fillStyle = '#3a2440';
      g.fillRect(x - 1, y - s * 0.13, 2, s * 0.26);
    }
  },
});

export const ocean = spriteTheme('ocean', {
  c: ['#ff8a3d', '#4fc3ff', '#ffe15a', '#ff5f8a', '#5fe0b0', '#b79bff', '#f5f7ff'],
  bg: '#04506e',
  ink: '#fff',
  acc: '#ff6f4d',
  wave: 'sine',
  base: 330,
  bit: 'ring',
  exit: 'rise',
  grav: -8,
  up: 0,
  bob: 0.03,
  n: 6,
  back(g, w, h) {
    g.fillStyle = lin(g, 0, 0, 0, h, '#0a86a6', '#04506e', '#032c4a');
    g.fillRect(0, 0, w, h);
  },
  field(g, s, t) {
    g.strokeStyle = '#ffffff1f';
    g.lineWidth = 2;
    t = calm ? 0 : t / 1500;
    for (let r = 0; r <= N; r += 1) {
      g.beginPath();
      for (let i = 0; i <= 20; i++) {
        const x = (i / 20) * N * s,
          y = r * s + Math.sin(i * 0.8 + t + r) * s * 0.13;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
    }
    wells(g, s, '#02334f40', 0.05, 0.4);
  },
  cell(g, s, k, n, v, c) {
    g.fillStyle = '#ffffff2b';
    body(g, s, n, 0.03, 0.42);
    g.fill();
    g.strokeStyle = '#ffffff8c';
    g.lineWidth = s * 0.025;
    g.beginPath();
    edges(g, { x: 0, y: 0, n }, s, s * 0.045, s * 0.4);
    g.stroke();
    g.save();
    if (v % 2) {
      g.translate(s, 0);
      g.scale(-1, 1);
    }
    poly(
      g,
      [
        [s * 0.34, s * 0.52],
        [s * 0.12, s * 0.34],
        [s * 0.17, s * 0.52],
        [s * 0.12, s * 0.7],
      ],
      shade(c, -0.2),
    );
    poly(
      g,
      [
        [s * 0.4, s * 0.36],
        [s * 0.56, s * 0.2],
        [s * 0.66, s * 0.38],
      ],
      shade(c, -0.2),
    );
    g.beginPath();
    g.ellipse(s * 0.54, s * 0.52, s * 0.28, s * 0.19, 0, 0, TAU);
    g.fillStyle = c;
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = k == 6 ? '#22324a' : '#ffffffb0';
    g.fillRect(s * 0.44, 0, s * 0.07, s);
    if (k % 2 == 0) g.fillRect(s * 0.58, 0, s * 0.05, s);
    g.restore();
    dot(g, s * 0.7, s * 0.47, s * 0.05, '#fff');
    dot(g, s * 0.71, s * 0.47, s * 0.028, '#0b1a2a');
    g.restore();
  },
});
