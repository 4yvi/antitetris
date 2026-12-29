/* Themes from screens, drawings and records. */
import { N, TAU, hash } from '../shared.js';
import { calm, now } from '../clock.js';
import { edges, shade, body, lift, poly, dot, lin, starP, wells, grid } from '../draw.js';
import { spriteTheme } from './sprite-theme.js';

export const matrix = spriteTheme('matrix', {
  c: ['#27ff6a', '#9dffb8', '#12c46a', '#e9fff0', '#1fe0c0', '#86ff2e', '#3fa8ff'],
  bg: '#010502',
  ink: '#d8ffe4',
  acc: '#12a656',
  wave: 'square',
  base: 165,
  bit: 'glyph',
  exit: 'fall',
  grav: 10,
  up: 0,
  n: 3,
  v: (o) => Math.floor((calm ? 0 : now / 500) + hash(o.sd) * 12) % 6,
  field(g, s, t) {
    grid(g, s, '#0b2a17');
    g.font = `600 ${s * 0.5}px ui-monospace,Menlo,monospace`;
    g.textAlign = 'center';
    t = calm ? 0 : t;
    for (let c = 0; c < N; c++) {
      const h = (t / (210 + hash(c) * 260) + hash(c + 5) * 30) % 22;
      for (let i = 0; i < 8; i++) {
        const y = Math.floor(h) - i;
        if (y < 0 || y >= N) continue;
        g.globalAlpha = (1 - i / 8) * 0.55;
        g.fillStyle = i ? '#1c9a4b' : '#c8ffd8';
        g.fillText(
          'アイウエカキ0123ЖФЯ'[Math.floor(hash(c * 7 + y * 3 + Math.floor(t / 900)) * 13)],
          (c + 0.5) * s,
          (y + 0.68) * s,
        );
      }
    }
    g.globalAlpha = 1;
  },
  cell(g, s, k, n, v, c) {
    g.fillStyle = '#03130a';
    body(g, s, n, 0.03, 0.08);
    g.fill();
    g.fillStyle = c;
    g.globalAlpha = 0.2;
    g.fill();
    g.globalAlpha = 1;
    g.strokeStyle = c;
    g.lineWidth = s * 0.03;
    g.beginPath();
    edges(g, { x: 0, y: 0, n }, s, s * 0.05, s * 0.07);
    g.stroke();
    g.fillStyle = c;
    g.shadowColor = c;
    g.shadowBlur = 14;
    g.font = `700 ${s * 0.58}px ui-monospace,Menlo,monospace`;
    g.textAlign = 'center';
    g.fillText('アエЖ7Ф#ウ3Я+カ0'[(v * 2 + k) % 12], s / 2, s * 0.71);
  },
});

export const circuit = spriteTheme('circuit', {
  c: ['#ff4b4b', '#4bd5ff', '#ffe04b', '#5dff8a', '#ff9a3d', '#ffffff', '#d67bff'],
  bg: '#0c4a36',
  ink: '#fff',
  acc: '#e0483c',
  wave: 'square',
  base: 330,
  bit: 'square',
  exit: 'flash',
  n: 5,
  v: () => 0,
  field(g, s) {
    g.strokeStyle = '#1b6a4e';
    g.lineWidth = s * 0.07;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i < 34; i++) {
      const x = Math.floor(hash(i) * 10) + 0.5,
        y = Math.floor(hash(i + 60) * 10) + 0.5,
        l = 1 + Math.floor(hash(i + 99) * 3),
        d = i % 2;
      g.moveTo(x * s, y * s);
      d
        ? (g.lineTo(Math.min(9.5, x + l) * s, y * s),
          g.lineTo(Math.min(9.8, x + l + 0.4) * s, Math.min(9.8, y + 0.4) * s))
        : g.lineTo(x * s, Math.min(9.5, y + l) * s);
    }
    g.stroke();
    for (let i = 0; i < N * N; i++) {
      const x = ((i % N) + 0.5) * s,
        y = (Math.floor(i / N) + 0.5) * s;
      dot(g, x, y, s * 0.12, '#d9a441');
      dot(g, x, y, s * 0.055, '#06281d');
    }
  },
  cell(g, s, k, n, v, c) {
    g.fillStyle = '#e3c27a';
    for (const t of [0.22, 0.42, 0.62]) {
      if (!(n & 1)) g.fillRect(0, s * t, s * 0.14, s * 0.08);
      if (!(n & 2)) g.fillRect(s * 0.86, s * t, s * 0.14, s * 0.08);
      if (!(n & 4)) g.fillRect(s * t, 0, s * 0.08, s * 0.14);
      if (!(n & 8)) g.fillRect(s * t, s * 0.86, s * 0.08, s * 0.14);
    }
    g.fillStyle = '#14171c';
    body(g, s, n, 0.09, 0.08);
    g.fill();
    g.strokeStyle = '#3a414c';
    g.lineWidth = s * 0.025;
    g.beginPath();
    edges(g, { x: 0, y: 0, n }, s, s * 0.11, s * 0.07);
    g.stroke();
    dot(g, s / 2, s / 2, s * 0.2, '#2a2f38');
    dot(g, s / 2, s / 2, s * 0.14, c);
    dot(g, s * 0.46, s * 0.46, s * 0.045, '#ffffffc0');
  },
  over(g, list, s, E, q, A) {
    g.globalCompositeOperation = 'lighter';
    for (const o of list) {
      const a = calm ? 0.3 : 0.5 + 0.5 * Math.sin(now / 260 + o.sd * 1.9 + o.pid);
      if (a < 0.35) continue;
      g.globalAlpha = A * a * 0.3;
      dot(g, o.x + s / 2, o.y + s / 2, s * 0.34, this.c[o.k]);
    }
  },
});

export const blueprint = spriteTheme('blueprint', {
  c: ['#ffffff', '#ffe27a', '#9fe8ff', '#ffb3a1', '#b7ffc9', '#ffffff', '#ffd0f0'],
  bg: '#1450a8',
  ink: '#fff',
  acc: '#e8492f',
  wave: 'sine',
  base: 294,
  bit: 'dot',
  exit: 'wipe',
  grav: 6,
  n: 3,
  v: () => 0,
  field(g, s) {
    grid(g, s / 2, '#2c68bf', 0.7);
    g.strokeStyle = '#2c68bf';
    g.lineWidth = 0.7;
    g.beginPath();
    for (let i = 0; i <= 20; i++) {
      g.moveTo((i * s) / 2, 0);
      g.lineTo((i * s) / 2, N * s);
      g.moveTo(0, (i * s) / 2);
      g.lineTo(N * s, (i * s) / 2);
    }
    g.stroke();
    grid(g, s, '#4f86d6', 1);
  },
  cell(g, s, k, n, v, c) {
    body(g, s, n, 0.06, 0.03);
    g.fillStyle = '#1450a8';
    g.fill();
    g.save();
    g.clip();
    g.strokeStyle = c;
    g.globalAlpha = 0.6;
    g.lineWidth = s * 0.02;
    g.beginPath();
    for (let i = -4; i < 8; i++) {
      const x = (i * s) / 4;
      if (k % 3 == 0) {
        g.moveTo(x, s);
        g.lineTo(x + s, 0);
      } else if (k % 3 == 1) {
        g.moveTo(x, 0);
        g.lineTo(x + s, s);
      } else {
        g.moveTo(0, x);
        g.lineTo(s, x);
        g.moveTo(x, 0);
        g.lineTo(x, s);
      }
    }
    g.stroke();
    g.restore();
    g.strokeStyle = c;
    g.lineWidth = s * 0.05;
    g.beginPath();
    edges(g, { x: 0, y: 0, n }, s, s * 0.07, s * 0.02);
    g.stroke();
    dot(g, s / 2, s / 2, s * 0.13, '#1450a8');
    g.lineWidth = s * 0.025;
    g.stroke();
    g.beginPath();
    g.moveTo(s * 0.3, s / 2);
    g.lineTo(s * 0.7, s / 2);
    g.moveTo(s / 2, s * 0.3);
    g.lineTo(s / 2, s * 0.7);
    g.stroke();
  },
});

export const pixel = spriteTheme('pixel', {
  c: ['#0f380f', '#306230', '#0f380f', '#306230', '#0f380f', '#306230', '#0f380f'],
  bg: '#9bbc0f',
  ink: '#0f380f',
  acc: '#0f380f',
  wave: 'square',
  base: 392,
  bit: 'square',
  exit: 'flash',
  grav: 10,
  n: 6,
  v: () => 0,
  field(g, s) {
    g.fillStyle = '#8bac0f';
    const p = s / 8;
    for (let i = 0; i < N * N; i++)
      g.fillRect((i % N) * s + 3 * p, Math.floor(i / N) * s + 3 * p, 2 * p, 2 * p);
  },
  cell(g, s, k, n) {
    const p = s / 8,
      D = '#0f380f',
      M = '#306230',
      L = '#8bac0f',
      B = '#9bbc0f',
      px = (x, y, c) => {
        g.fillStyle = c;
        g.fillRect(x * p, y * p, p + 0.5, p + 0.5);
      };
    const f = [
      (x, y) => ((x == 2 && y < 5) || (y == 2 && x < 5) ? B : M),
      (x, y) => ((x + y) % 2 ? D : L),
      (x, y) => (x > 1 && x < 6 && y > 1 && y < 6 ? (x > 2 && x < 5 && y > 2 && y < 5 ? D : B) : M),
      (x, y) => (y % 2 ? L : M),
      (x, y) => (x == y || x == 7 - y ? B : D),
      (x, y) => (x % 3 == 1 && y % 3 == 1 ? B : M),
      (x, y) => ((x > 2 && x < 5) || (y > 2 && y < 5) ? L : D),
    ][k];
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        const e =
          (x == 0 && !(n & 1)) || (x == 7 && !(n & 2)) || (y == 0 && !(n & 4)) || (y == 7 && !(n & 8));
        px(x, y, e ? D : f(x, y));
      }
  },
});

export const memphis = spriteTheme('memphis', {
  c: ['#ff5fa2', '#ffd400', '#00b8a9', '#2f5bff', '#ff6a3d', '#111111', '#b79cff'],
  bg: '#fff',
  ink: '#111',
  acc: '#2f5bff',
  base: 523,
  bit: 'square',
  exit: 'spin',
  n: 8,
  v: () => 0,
  field(g, s) {
    wells(g, s, '#eef0f3', 0.03, 0.04);
    g.lineWidth = 2;
    for (let i = 0; i < 22; i++) {
      const x = (Math.floor(hash(i) * 10) + 0.5) * s,
        y = (Math.floor(hash(i + 31) * 10) + 0.5) * s;
      g.strokeStyle = '#d3d7de';
      g.beginPath();
      if (i % 3 == 0) g.arc(x, y, s * 0.14, 0, TAU);
      else if (i % 3 == 1) {
        g.moveTo(x - s * 0.2, y);
        g.lineTo(x - s * 0.07, y - s * 0.12);
        g.lineTo(x + s * 0.07, y + s * 0.05);
        g.lineTo(x + s * 0.2, y - s * 0.07);
      } else {
        g.moveTo(x - s * 0.12, y);
        g.lineTo(x + s * 0.12, y);
        g.moveTo(x, y - s * 0.12);
        g.lineTo(x, y + s * 0.12);
      }
      g.stroke();
    }
  },
  cell(g, s, k, n, v, c) {
    body(g, s, n, 0.03, 0.05);
    g.fillStyle = c;
    g.fill();
    g.save();
    g.clip();
    const a = k == 1 ? '#111' : '#fff';
    g.fillStyle = g.strokeStyle = a;
    g.lineWidth = s * 0.06;
    if (k == 0)
      for (let i = 0; i < 9; i++)
        dot(g, (s * ((i % 3) + 0.5)) / 3, (s * (Math.floor(i / 3) + 0.5)) / 3, s * 0.055, a);
    else if (k == 1)
      for (const y of [0.25, 0.75]) {
        g.beginPath();
        for (let i = 0; i <= 4; i++) g.lineTo((i * s) / 4, s * (y + (i % 2 ? 0.1 : -0.1)));
        g.stroke();
      }
    else if (k == 2)
      for (let i = -3; i < 6; i++) {
        g.beginPath();
        g.moveTo((i * s) / 4, 0);
        g.lineTo((i * s) / 4 + s, s);
        g.lineWidth = s * 0.07;
        g.stroke();
      }
    else if (k == 3) {
      g.lineWidth = s * 0.035;
      g.beginPath();
      for (const t of [0.25, 0.75]) {
        g.moveTo(s * t, 0);
        g.lineTo(s * t, s);
        g.moveTo(0, s * t);
        g.lineTo(s, s * t);
      }
      g.stroke();
    } else if (k == 4) {
      poly(
        g,
        [
          [s * 0.2, s * 0.42],
          [s * 0.35, s * 0.15],
          [s * 0.5, s * 0.42],
        ],
        '#111',
      );
      dot(g, s * 0.7, s * 0.65, s * 0.14, '#ffd400');
    } else if (k == 5) {
      for (let i = 0; i < 8; i++) {
        g.save();
        g.translate(s * (0.15 + hash(i) * 0.7), s * (0.15 + hash(i + 20) * 0.7));
        g.rotate(i);
        g.fillStyle = ['#ff5fa2', '#ffd400', '#00b8a9', '#fff'][i % 4];
        g.fillRect(-s * 0.09, -s * 0.025, s * 0.18, s * 0.05);
        g.restore();
      }
    } else
      for (const y of [0.3, 0.72]) {
        g.strokeStyle = '#111';
        g.lineWidth = s * 0.05;
        g.beginPath();
        g.moveTo(s * 0.1, s * y);
        g.bezierCurveTo(s * 0.3, s * (y - 0.3), s * 0.45, s * (y + 0.3), s * 0.6, s * y);
        g.quadraticCurveTo(s * 0.75, s * (y - 0.2), s * 0.9, s * y);
        g.stroke();
      }
    g.restore();
    g.strokeStyle = '#111';
    g.lineWidth = s * 0.05;
    g.beginPath();
    edges(g, { x: 0, y: 0, n }, s, s * 0.045, s * 0.04);
    g.stroke();
  },
});

export const vinyl = spriteTheme('vinyl', {
  c: ['#ffb52e', '#3fc1c9', '#ff5d5d', '#f7efe0', '#7ed957', '#ff8fc7', '#6f8cff'],
  bg: '#b83a26',
  well: '#a33120',
  ink: '#fff',
  acc: '#1a1a1e',
  wave: 'triangle',
  base: 220,
  bit: 'note',
  exit: 'spin',
  grav: -4,
  up: 1,
  n: 3,
  v: () => 0,
  cell(g, s, k, n, v, c) {
    g.fillStyle = shade(c, -0.35);
    body(g, s, n, 0.03, 0.1);
    g.fill();
    g.save();
    g.clip();
    lift(g, s, n, 0.03, 0.1, 0.04, c);
    g.restore();
    dot(g, s * 0.51, s * 0.52, s * 0.4, '#00000040');
    dot(g, s / 2, s / 2, s * 0.39, '#141417');
    g.strokeStyle = '#34343c';
    g.lineWidth = s * 0.012;
    for (const r of [0.34, 0.3, 0.26, 0.22]) {
      dot(g, s / 2, s / 2, s * r);
      g.stroke();
    }
    dot(g, s / 2, s / 2, s * 0.15, c);
    dot(g, s / 2, s / 2, s * 0.03, '#141417');
  },
  over(g, list, s, E, q, A) {
    g.fillStyle = '#fff';
    for (const o of list) {
      const x = o.x + s / 2,
        y = o.y + s / 2,
        a = (calm ? 1 : now / 420) + o.sd;
      g.globalAlpha = A * 0.2;
      for (const e of [0, Math.PI]) {
        g.beginPath();
        g.moveTo(x + Math.cos(a + e) * s * 0.16, y + Math.sin(a + e) * s * 0.16);
        g.arc(x, y, s * 0.38, a + e - 0.28, a + e + 0.28);
        g.fill();
      }
      g.globalAlpha = A * 0.8;
      dot(g, x + Math.cos(a) * s * 0.095, y + Math.sin(a) * s * 0.095, s * 0.025, '#141417');
    }
  },
});

export const gems = spriteTheme('gems', {
  c: ['#ff3d5e', '#2fa8ff', '#ffcb2e', '#22c77a', '#ff8a2b', '#b06bff', '#e9f6ff'],
  bg: '#0d2226',
  well: '#143036',
  ink: '#fff',
  acc: '#ff3d5e',
  wave: 'sine',
  base: 659,
  bit: 'star',
  exit: 'pop',
  n: 6,
  v: () => 0,
  cell(g, s, k, n, v, c) {
    g.fillStyle = c;
    g.globalAlpha = 0.24;
    body(g, s, n, 0.04, 0.2);
    g.fill();
    g.globalAlpha = 1;
    const m = [8, 6, 4, 8, 5, 6, 10][k],
      r = s * [0.38, 0.38, 0.41, 0.38, 0.4, 0.38, 0.38][k],
      a0 = [Math.PI / 8, 0, 0, 0, -Math.PI / 2, Math.PI / 6, 0][k],
      sq = k == 3 ? 0.78 : 1,
      P = (i, z) => [
        s / 2 + Math.cos(a0 + (i * TAU) / m) * r * z * sq,
        s / 2 + Math.sin(a0 + (i * TAU) / m) * r * z,
      ];
    for (let i = 0; i < m; i++) {
      const a = a0 + ((i + 0.5) * TAU) / m,
        l = Math.cos(a + 2.3);
      poly(g, [P(i, 1), P(i + 1, 1), P(i + 1, 0.56), P(i, 0.56)], shade(c, l > 0 ? l * 0.55 : l * 0.5));
    }
    poly(
      g,
      Array.from({ length: m }, (_, i) => P(i, 0.57)),
      lin(g, s * 0.3, s * 0.3, s * 0.7, s * 0.7, shade(c, 0.6), c),
    );
    g.strokeStyle = '#ffffff70';
    g.lineWidth = s * 0.015;
    g.stroke();
  },
  over(g, list, s, E, q, A) {
    if (calm) return;
    for (const o of list) {
      const p = (now / 2600 + hash(o.sd + 3) * 7) % 1;
      if (p > 0.16) continue;
      const z = Math.sin((p / 0.16) * Math.PI);
      g.globalAlpha = A * z;
      poly(g, starP(o.x + s * 0.36, o.y + s * 0.34, s * 0.28 * z, s * 0.045 * z), '#fff');
    }
  },
});
