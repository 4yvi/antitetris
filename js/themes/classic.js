/* Five themes that draw whole figures by hand: neon tubes, liquid glass, jelly, ink and a city. */
import { N, TAU, back, clamp, ease, hash } from '../shared.js';
import { calm, now } from '../clock.js';
import { box, edges, groups, shade } from '../draw.js';

// The slowly moving colour field behind (and refracted by) the glass.
let auraC;
function aura(t) {
  if (!auraC) {
    auraC = document.createElement('canvas');
    auraC.width = 60;
    auraC.height = 80;
  }
  const g = auraC.getContext('2d');
  g.globalAlpha = 1;
  g.fillStyle = '#ff6a48';
  g.fillRect(0, 0, 60, 80);
  [
    ['#1746ff', 0.2, 0.25, 38],
    ['#ffd9b0', 0.85, 0.15, 30],
    ['#ff2f78', 0.8, 0.62, 34],
    ['#00b9b0', 0.15, 0.85, 34],
    ['#1746ff', 0.75, 0.98, 26],
  ].forEach(([c, x, y, r], i) => {
    const X = 60 * x + 9 * Math.sin(t / 2600 + i * 2),
      Y = 80 * y + 10 * Math.cos(t / 3100 + i * 1.7),
      q = g.createRadialGradient(X, Y, 0, X, Y, r);
    q.addColorStop(0, c);
    q.addColorStop(1, c + '00');
    g.fillStyle = q;
    g.fillRect(0, 0, 60, 80);
  });
}

// One paint blot, drawn once per colour and variant.
const blots = {};
function blot(k, v, col) {
  const id = k + '_' + v;
  if (blots[id]) return blots[id];
  const c = (blots[id] = document.createElement('canvas'));
  c.width = c.height = 120;
  const g = c.getContext('2d');
  const pts = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU,
      sq = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
    pts.push([
      60 + Math.cos(a) * (39 * Math.min(sq, 1.2) + hash(k * 31 + v * 7 + i) * 8),
      60 + Math.sin(a) * (39 * Math.min(sq, 1.2) + hash(k * 17 + v * 5 + i + 90) * 8),
    ]);
  }
  const path = () => {
    g.beginPath();
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % 14],
        mx = (p[0] + q[0]) / 2,
        my = (p[1] + q[1]) / 2;
      i ? g.quadraticCurveTo(...p, mx, my) : g.moveTo(mx, my);
    });
    const q = pts[1];
    g.quadraticCurveTo(...pts[0], (pts[0][0] + q[0]) / 2, (pts[0][1] + q[1]) / 2);
  };
  const q = g.createRadialGradient(48, 44, 4, 60, 60, 54);
  q.addColorStop(0, shade(col, 0.32));
  q.addColorStop(1, col);
  path();
  g.fillStyle = q;
  g.globalAlpha = 0.88;
  g.fill();
  g.globalAlpha = 0.3;
  g.strokeStyle = shade(col, -0.35);
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = col;
  g.globalAlpha = 0.7;
  for (let i = 0; i < 4; i++) {
    const a = hash(v * 9 + i + k) * TAU;
    g.beginPath();
    g.arc(60 + Math.cos(a) * 54, 60 + Math.sin(a) * 54, 1 + hash(i + v) * 2, 0, TAU);
    g.fill();
  }
  return c;
}

export const neon = {
  grav: 16,
  up: 2.5,
  ink: '#f4f7f8',
  acc: '#ff2d6f',
  c: ['#19e3ff', '#ffe14a', '#ff2d6f', '#5dff6b', '#ff7a2e', '#4d7dff', '#ff6df0'],
  wave: 'sawtooth',
  base: 220,
  back(g, w, h) {
    g.fillStyle = '#050507';
    g.fillRect(0, 0, w, h);
  },
  field(g, s, t) {
    g.strokeStyle = '#23252f';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 0; i <= N; i++) {
      g.moveTo(i * s, 0);
      g.lineTo(i * s, N * s);
      g.moveTo(0, i * s);
      g.lineTo(N * s, i * s);
    }
    g.stroke();
    if (calm) return;
    for (let i = 0; i < 5; i++) {
      const p = (t / (2600 + i * 500) + i * 0.37) % 1.3,
        k = 1 + (Math.floor(hash(i + Math.floor(t / (2600 + i * 500) + i * 0.37)) * 9) * s) / s,
        x = p * N * s;
      g.strokeStyle = this.c[i];
      g.globalAlpha = 0.6;
      g.lineWidth = 1.5;
      g.beginPath();
      if (i % 2) {
        g.moveTo(Math.max(0, x - s), k * s);
        g.lineTo(Math.min(N * s, x), k * s);
      } else {
        g.moveTo(k * s, Math.max(0, x - s));
        g.lineTo(k * s, Math.min(N * s, x));
      }
      if (x - s < N * s) g.stroke();
      g.globalAlpha = 1;
    }
  },
  draw(g, list, s) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    const A = g.globalAlpha;
    for (const q of groups(list)) {
      const c = this.c[q[0].k],
        age = q[0].age;
      let a = A;
      if (age < 420 && !calm) a *= Math.sin(age * 0.09) > -0.2 ? 0.5 + age / 840 : 0.12;
      g.fillStyle = c;
      g.globalAlpha = a * 0.13;
      g.beginPath();
      q.forEach((o) => box(g, o, s, s * 0.14, s * 0.2));
      g.fill();
      g.beginPath();
      q.forEach((o) => edges(g, o, s, s * 0.16, s * 0.2));
      g.strokeStyle = c;
      for (const [w, k] of [
        [0.42, 0.09],
        [0.26, 0.16],
        [0.15, 0.35],
        [0.085, 1],
      ]) {
        g.lineWidth = s * w;
        g.globalAlpha = a * k;
        g.stroke();
      }
      g.strokeStyle = '#fff';
      g.globalAlpha = a * 0.85;
      g.lineWidth = s * 0.032;
      g.stroke();
    }
    g.restore();
  },
  die(g, d, p, s) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 1 - p;
    g.fillStyle = p < 0.3 ? '#fff' : this.c[d.k];
    const k = s * (1 - p) * 0.5;
    g.fillRect(
      d.x - (d.h ? s * 0.5 * p : 0),
      d.y + s / 2 - (d.h ? k : s / 2),
      d.h ? s * (1 + p) : s,
      d.h ? k * 2 : s,
    );
    g.restore();
  },
  n: 7,
  part(g, p, a) {
    g.strokeStyle = this.c[p.k];
    g.globalAlpha = a;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05);
    g.stroke();
  },
};

export const glass = {
  grav: 16,
  up: 2.5,
  ink: '#fff',
  acc: '#fff',
  c: ['#ffffff', '#ffe9a8', '#ff9fb8', '#9fffe2', '#ffc08a', '#9cc0ff', '#ffb3f4'],
  wave: 'sine',
  base: 523,
  back(g, w, h, t) {
    aura(calm ? 0 : t);
    g.drawImage(auraC, 0, 0, w, h);
  },
  field(g, s) {
    g.fillStyle = '#08144a33';
    g.beginPath();
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++) g.roundRect(c * s + 2, r * s + 2, s - 4, s - 4, s * 0.24);
    g.fill();
  },
  draw(g, list, s, E) {
    const A = g.globalAlpha;
    for (const q of groups(list)) {
      const p = calm ? 1 : clamp(q[0].age / 320, 0, 1),
        a = A * p,
        z = 1 + (1 - ease(p)) * 0.5,
        mx = q.reduce((v, o) => v + o.x, 0) / q.length + s / 2,
        my = q.reduce((v, o) => v + o.y, 0) / q.length + s / 2;
      g.save();
      g.translate(mx, my);
      g.scale(z, z);
      g.translate(-mx, -my);
      g.globalAlpha = a * 0.25;
      g.fillStyle = '#050d3a';
      g.save();
      g.translate(0, s * 0.12);
      g.beginPath();
      q.forEach((o) => box(g, o, s, s * 0.05, s * 0.28));
      g.fill();
      g.restore();
      g.save();
      g.beginPath();
      q.forEach((o) => box(g, o, s, s * 0.05, s * 0.28));
      g.clip();
      g.globalAlpha = a;
      const w = E.W * 2.1,
        h = E.H * 2.1;
      g.drawImage(auraC, mx - (1 - mx / E.W) * w, my - (1 - my / E.H) * h, w, h);
      g.globalAlpha = a * 0.42;
      g.fillStyle = this.c[q[0].k];
      g.fillRect(mx - s * 6, my - s * 6, s * 12, s * 12);
      q.forEach((o) => {
        if (!(o.n & 4)) {
          const v = g.createLinearGradient(0, o.y, 0, o.y + s * 0.6);
          v.addColorStop(0, '#ffffffd0');
          v.addColorStop(1, '#ffffff00');
          g.globalAlpha = a * 0.7;
          g.fillStyle = v;
          g.fillRect(o.x, o.y, s, s * 0.6);
        }
      });
      g.restore();
      g.globalAlpha = a * 0.95;
      g.strokeStyle = '#fff';
      g.lineWidth = Math.max(1, s * 0.04);
      g.beginPath();
      q.forEach((o) => edges(g, o, s, s * 0.06, s * 0.27));
      g.stroke();
      g.restore();
    }
  },
  die(g, d, p, s) {
    if (p > 0.4) return;
    g.globalAlpha = 1 - p * 2.5;
    g.fillStyle = '#fff';
    g.fillRect(d.x + 2, d.y + 2, s - 4, s - 4);
  },
  n: 6,
  part(g, p, a, s) {
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.r + p.a * p.w);
    g.scale(1, Math.cos(p.a * p.w * 2));
    g.globalAlpha = a * 0.85;
    g.fillStyle = this.c[p.k];
    g.beginPath();
    g.moveTo(-p.z * s * 0.28, -p.z * s * 0.2);
    g.lineTo(p.z * s * 0.3, -p.z * s * 0.05);
    g.lineTo(-p.z * s * 0.05, p.z * s * 0.32);
    g.fill();
    g.restore();
  },
};

export const jelly = {
  grav: 16,
  up: 2.5,
  ink: '#3a1430',
  acc: '#ff3f6c',
  c: ['#ff4568', '#2f8cff', '#4cc22f', '#ff8a1c', '#955bea', '#10b9b5', '#ff7ccb'],
  wave: 'triangle',
  base: 330,
  back(g, w, h) {
    g.fillStyle = '#fff6da';
    g.fillRect(0, 0, w, h);
  },
  field(g, s) {
    g.fillStyle = '#f6dfa4';
    g.beginPath();
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++) g.roundRect(c * s + 2, r * s + 2, s - 4, s - 4, s * 0.3);
    g.fill();
  },
  draw(g, list, s, E) {
    const A = g.globalAlpha;
    for (const q of groups(list)) {
      const col = this.c[q[0].k],
        age = q[0].age,
        x0 = Math.min(...q.map((o) => o.x)),
        x1 = Math.max(...q.map((o) => o.x)) + s,
        y1 = Math.max(...q.map((o) => o.y)) + s,
        mx = (x0 + x1) / 2;
      let k = 0;
      if (!calm) {
        k = 0.3 * Math.exp(-age / 190) * Math.cos(age / 42);
        const j = now - (E.kick || -9e9);
        if (j < 900) k += 0.07 * Math.exp(-j / 260) * Math.sin(j / 38 + q[0].pid);
      }
      g.save();
      g.translate(mx, y1);
      g.scale(1 + k * 0.7, 1 - k);
      g.translate(-mx, -y1);
      const body = () => {
        g.beginPath();
        q.forEach((o) => box(g, o, s, s * 0.045, s * 0.34));
        g.fill();
      };
      g.fillStyle = shade(col, -0.28);
      body();
      g.save();
      g.beginPath();
      q.forEach((o) => box(g, o, s, s * 0.045, s * 0.34));
      g.clip();
      g.translate(0, -s * 0.1);
      g.fillStyle = col;
      body();
      g.fillStyle = shade(col, 0.45);
      g.globalAlpha = A * 0.8;
      q.forEach((o) => {
        if (!(o.n & 4)) {
          g.beginPath();
          g.roundRect(
            o.x + (o.n & 1 ? 0 : s * 0.24),
            o.y + s * 0.22,
            s - (o.n & 1 ? 0 : s * 0.24) - (o.n & 2 ? 0 : s * 0.24),
            s * 0.1,
            o.n & 3 ? 0 : s * 0.05,
          );
          g.fill();
        }
      });
      g.restore();
      g.globalAlpha = A;
      const f = q[Math.floor(q.length / 2)],
        cx = f.x + s / 2,
        cy = f.y + s * 0.5,
        dx = E.look.x - cx,
        dy = E.look.y - cy,
        L = Math.hypot(dx, dy) || 1,
        bl = !calm && (now / 1000 + q[0].pid * 1.37) % 4 < 0.13;
      for (const e of [-1, 1]) {
        const ex = cx + e * s * 0.17;
        if (bl) {
          g.strokeStyle = '#2a0c22';
          g.lineWidth = s * 0.05;
          g.beginPath();
          g.moveTo(ex - s * 0.1, cy);
          g.lineTo(ex + s * 0.1, cy);
          g.stroke();
        } else {
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(ex, cy, s * 0.145, 0, TAU);
          g.fill();
          g.fillStyle = '#2a0c22';
          g.beginPath();
          g.arc(ex + (dx / L) * s * 0.06, cy + (dy / L) * s * 0.06, s * 0.078, 0, TAU);
          g.fill();
        }
      }
      g.strokeStyle = '#2a0c22';
      g.lineWidth = s * 0.05;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(cx, cy + s * 0.17, s * 0.08, 0.2, Math.PI - 0.2);
      g.stroke();
      g.restore();
    }
  },
  die(g, d, p, s) {
    if (p > 0.45) return;
    const k = 1 + p * 1.2;
    g.globalAlpha = 1 - p * 2.2;
    g.fillStyle = this.c[d.k];
    g.beginPath();
    g.arc(d.x + s / 2, d.y + s / 2, s * 0.5 * k, 0, TAU);
    g.fill();
  },
  n: 7,
  part(g, p, a, s) {
    g.globalAlpha = 1;
    g.fillStyle = this.c[p.k];
    g.beginPath();
    g.arc(p.x, p.y, p.z * s * 0.17 * Math.sqrt(a), 0, TAU);
    g.fill();
  },
};

export const ink = {
  grav: 9,
  up: 0,
  ink: '#191c2b',
  acc: '#2340c4',
  c: ['#2746d8', '#ff4a2a', '#00a294', '#ffb200', '#e2247f', '#38a8ec', '#3b3f52'],
  wave: 'sine',
  base: 262,
  back(g, w, h) {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, w, h);
  },
  field(g, s) {
    g.strokeStyle = '#aeb6cf';
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 0; i <= N; i++) {
      for (const v of [0, 1]) {
        const P = (k) => [(k * s * N) / 8, i * s + (hash(i * 9 + k + v * 77) - 0.5) * 1.8];
        for (let k = 0; k < 8; k++) {
          const a = P(k),
            b = P(k + 1);
          v ? (g.moveTo(a[1], a[0]), g.lineTo(b[1], b[0])) : (g.moveTo(...a), g.lineTo(...b));
        }
      }
    }
    g.stroke();
  },
  draw(g, list, s) {
    g.save();
    g.globalCompositeOperation = 'multiply';
    for (const o of list) {
      const p = calm ? 1 : clamp(o.age / 650, 0, 1),
        z = s * 1.42 * (0.25 + 0.75 * ease(p)),
        v = Math.floor(hash(o.x * 3 + o.y * 7 + o.k) * 4);
      g.drawImage(blot(o.k, v, this.c[o.k]), o.x + s / 2 - z / 2, o.y + s / 2 - z / 2, z, z);
    }
    g.restore();
  },
  die(g, d, p, s) {
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = (1 - p) * 0.9;
    const z = s * 1.42,
      k = p * p;
    g.drawImage(
      blot(d.k, 1, this.c[d.k]),
      d.x + s / 2 - (z / 2) * (1 - k * 0.6),
      d.y + s / 2 - z / 2 + k * s,
      z * (1 - k * 0.6),
      z * (1 + k * 3 * (0.5 + hash(d.x + d.y))),
    );
    g.restore();
  },
  slow: 1.8,
  n: 3,
  part(g, p, a, s) {
    g.globalAlpha = a * 0.8;
    g.fillStyle = this.c[p.k];
    g.beginPath();
    g.ellipse(p.x, p.y, p.z * s * 0.07, p.z * s * 0.12, 0, 0, TAU);
    g.fill();
  },
};

export const city = {
  grav: -3,
  up: 2.5,
  ink: '#fff4e2',
  acc: '#ff6b4a',
  c: ['#ff7355', '#ffd08a', '#f7efe2', '#e8486b', '#4fb5c4', '#f29a3f', '#b98be0'],
  wave: 'square',
  base: 196,
  back(g, w, h) {
    g.fillStyle = '#0a343b';
    g.fillRect(0, 0, w, h);
  },
  field(g, s, t) {
    g.fillStyle = '#08282e';
    g.fillRect(0, 0, N * s, N * s);
    g.fillStyle = '#14505a';
    g.beginPath();
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++)
        g.roundRect(c * s + s * 0.09, r * s + s * 0.09, s * 0.82, s * 0.82, s * 0.1);
    g.fill();
    g.fillStyle = '#1d6a60';
    g.beginPath();
    for (let i = 0; i < N * N; i++)
      if (hash(i + 3) > 0.55) {
        const x = ((i % N) + 0.3 + hash(i) * 0.4) * s,
          y = (Math.floor(i / N) + 0.3 + hash(i + 50) * 0.4) * s;
        g.moveTo(x, y);
        g.arc(x, y, s * 0.11, 0, TAU);
      }
    g.fill();
    for (let i = 0; i < 16; i++) {
      const k = 1 + ((i * 5) % 9),
        v = calm ? 0.4 + i * 0.03 : (t / (5200 + i * 430) + i * 0.29) % 1,
        x = v * N * s,
        rev = i % 4 > 1,
        q = rev ? N * s - x : x;
      g.fillStyle = rev ? '#ff5d4a' : '#fff3b8';
      i % 2
        ? g.fillRect(q, k * s - 1.5 + (rev ? -2 : 2), s * 0.16, 2.5)
        : g.fillRect(k * s - 1.5 + (rev ? -2 : 2), q, 2.5, s * 0.16);
    }
  },
  one(g, o, s, cx, cy, h) {
    const col = this.c[o.k],
      G = s * 0.08,
      a = o.x + G,
      b = o.x + s - G,
      c = o.y + G,
      d = o.y + s - G,
      z = 1 + h * 0.027,
      X = (v) => cx + (v - cx) * z,
      Y = (v) => cy + (v - cy) * z,
      sd = hash(o.sd);
    const quad = (p, f) => {
      g.fillStyle = f;
      g.beginPath();
      p.forEach((v, i) => (i ? g.lineTo(...v) : g.moveTo(...v)));
      g.fill();
    };
    quad(
      [
        [a, c],
        [a, d],
        [X(a), Y(d)],
        [X(a), Y(c)],
      ],
      shade(col, -0.62),
    );
    quad(
      [
        [b, c],
        [b, d],
        [X(b), Y(d)],
        [X(b), Y(c)],
      ],
      shade(col, -0.52),
    );
    quad(
      [
        [a, d],
        [b, d],
        [X(b), Y(d)],
        [X(a), Y(d)],
      ],
      shade(col, -0.42),
    );
    const wh = d - Y(d);
    if (wh > s * 0.12) {
      g.fillStyle = '#ffe9a0';
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 2; j++)
          if (hash(o.sd + i * 3 + j * 11) > 0.3)
            g.fillRect(a + (b - a) * (0.1 + i * 0.22), d - wh * (0.42 + j * 0.42), s * 0.1, wh * 0.24);
    }
    const x = X(a),
      y = Y(c),
      w = X(b) - x,
      u = Y(d) - y,
      mx = x + w / 2,
      my = y + u / 2;
    g.fillStyle = shade(col, 0.35);
    g.fillRect(x, y, w, u);
    g.fillStyle = col;
    g.fillRect(x + w * 0.07, y + u * 0.07, w * 0.86, u * 0.86);
    if (sd < 0.3) {
      g.fillStyle = '#2c8a57';
      g.fillRect(x + w * 0.2, y + u * 0.2, w * 0.6, u * 0.6);
      g.fillStyle = '#63c26e';
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.arc(x + w * (0.34 + (i % 2) * 0.32), y + u * (0.36 + (i > 1) * 0.28), w * 0.13, 0, TAU);
        g.fill();
      }
    } else if (sd < 0.5) {
      g.fillStyle = '#fff';
      g.fillRect(x + w * 0.2, y + u * 0.28, w * 0.6, u * 0.42);
      g.fillStyle = '#27b7e8';
      g.fillRect(x + w * 0.25, y + u * 0.33, w * 0.5, u * 0.32);
    } else if (sd < 0.64) {
      g.strokeStyle = '#fff';
      g.lineWidth = s * 0.05;
      g.beginPath();
      g.arc(mx, my, w * 0.29, 0, TAU);
      g.moveTo(mx - w * 0.1, my - w * 0.13);
      g.lineTo(mx - w * 0.1, my + w * 0.13);
      g.moveTo(mx + w * 0.1, my - w * 0.13);
      g.lineTo(mx + w * 0.1, my + w * 0.13);
      g.moveTo(mx - w * 0.1, my);
      g.lineTo(mx + w * 0.1, my);
      g.stroke();
    } else {
      g.fillStyle = shade(col, -0.3);
      g.fillRect(x + w * 0.2, y + u * 0.22, w * 0.3, u * 0.26);
      g.fillStyle = shade(col, 0.55);
      g.fillRect(x + w * 0.2, y + u * 0.16, w * 0.3, u * 0.2);
      g.fillStyle = shade(col, -0.2);
      g.fillRect(x + w * 0.58, y + u * 0.55, w * 0.22, u * 0.22);
    }
  },
  draw(g, list, s, E) {
    const cx = E.cx,
      cy = E.cy;
    [...list]
      .sort((p, q) => Math.hypot(q.x - cx, q.y - cy) - Math.hypot(p.x - cx, p.y - cy))
      .forEach((o) =>
        this.one(
          g,
          o,
          s,
          cx,
          cy,
          (0.7 + hash(o.sd + 7) * 0.7) *
            (calm ? 1 : Math.max(0, back(clamp(o.age / 420 - hash(o.sd) * 0.3, 0, 1)))),
        ),
      );
  },
  die(g, d, p, s, E) {
    g.globalAlpha = 1 - p * p;
    this.one(g, d, s, E.cx, E.cy, 1 + p * p * 22);
  },
  slow: 1.7,
  n: 5,
  part(g, p, a, s) {
    g.globalAlpha = a * 0.6;
    g.fillStyle = a > 0.6 ? '#ffcf5a' : '#fff4e2';
    g.beginPath();
    g.arc(p.x, p.y, s * 0.1 + (1 - a) * s * 0.28 * p.z, 0, TAU);
    g.fill();
  },
};
