/* Everything on the canvas: the board, the tray below it, the selection and the effects of a move. */
import { N, TAU, back, clamp } from './shared.js';
import { calm, now, setNow } from './clock.js';
import { edges, figure, neighbours } from './draw.js';

const LONG_AGO = -9e9;
const SETTLED = 9e9; // the age of a figure that has finished appearing
const TRAY_GAP = 10;
const TRAY_ROWS = 2.6;
const FONT = '-apple-system, system-ui, sans-serif';

const random = Math.random;
const toRowColumn = (cells) => cells.map((i) => [Math.floor(i / N), i % N]);

/** `translate(key, value)` gives the words that pop up over the board. */
export function createBoard(canvas, play, translate) {
  const g = canvas.getContext('2d');
  let cell = 36;
  let width = cell * N;
  let height = 480;
  let trayTop = 374;
  let density = 0; // canvas pixels per CSS pixel, 0 until the first resize

  let born = []; // when each cell was painted
  let dying = []; // cells on their way out
  let particles = [];
  let words = [];
  let refused = null;
  let kick = LONG_AGO; // the last moment something landed
  let shakeUntil = 0;
  const arrived = [LONG_AGO, LONG_AGO];

  const board = {
    theme: null,
    pointer: { x: 180, y: 180 },
    selection: [], // cell indices being painted
    drag: null, // { index, id, x, y, from, moving }
    aim: -1, // the cell in the middle of the blast frame, -1 while the finger is off the board

    get cell() {
      return cell;
    },

    /** Fits the canvas into the given box. */
    resize(boxWidth, boxHeight) {
      const size = Math.floor(
        clamp(Math.min(boxWidth / N, (boxHeight - TRAY_GAP) / (N + TRAY_ROWS)), 14, 58),
      );
      const wanted = Math.min(3, devicePixelRatio || 1);
      if (size === cell && wanted === density) return; // resizing would only blank the canvas
      if (size !== cell) {
        dying = [];
        particles = [];
      }
      cell = size;
      width = cell * N;
      trayTop = width + TRAY_GAP;
      height = trayTop + Math.round(cell * TRAY_ROWS);
      density = wanted;
      canvas.width = width * density;
      canvas.height = height * density;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      g.setTransform(density, 0, 0, density, 0, 0);
    },

    // --- where a point is

    // A little below its real edge: a swipe along the last row may start there.
    isTray: (point) => point.y >= trayTop + cell * 0.15,
    traySlot: (point) => (point.x < width / 2 ? 0 : 1),

    /** The free cells under the dragged piece, or null. The piece floats above the finger. */
    dropTarget() {
      const { index, x, y } = board.drag;
      const piece = play.game.tray[index];
      const corner = floating(piece, x, y);
      const r = Math.round(corner.y / cell);
      const c = Math.round(corner.x / cell);
      const cells = piece.cells.map(([a, b]) => [r + a, c + b]);
      const free = cells.every(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !play.game.grid[a][b]);
      return free ? cells.map(([a, b]) => a * N + b) : null;
    },

    // --- effects

    reject(i) {
      refused = { i, at: now };
    },

    showPlaced({ index, cells, lines, combo, gain, newBlasts, inRows, inColumns }) {
      const row = Math.floor(cells[0] / N);
      const column = cells[0] % N;
      for (const i of cells) born[i] = now;
      kick = now;
      arrived[index] = now;
      if (lines) {
        for (let i = 0; i < newBlasts; i++) say('wordNewBlast', '', width / 2, 8 * cell);
        for (const o of inRows) vanish(o, 120 + Math.abs(o.c - column) * 38, 1);
        for (const o of inColumns) vanish(o, 120 + Math.abs(o.r - row) * 38, 0);
        if (lines > 2) say('wordHuge', '', width / 2, 3.6 * cell, true);
        else if (lines === 2) say('wordDouble', '', width / 2, 3.6 * cell, true);
        else if (combo > 1) say('wordStreak', combo, width / 2, 3.6 * cell, true);
        shakeUntil = now + (lines > 1 || combo > 2 ? 420 : 180);
      }
      const x = clamp((column + 1) * cell, cell * 1.5, width - cell * 1.5);
      say('wordGain', gain, x, clamp(row * cell, cell, width));
    },

    showBlast({ row, column, removed }) {
      for (const o of removed) vanish(o, Math.hypot(o.r - row, o.c - column) * 70, 0);
      shakeUntil = now + 420;
      kick = now;
    },

    showStuck: () => say('wordStuck', '', width / 2, 5 * cell),

    /** After undo or a new game nothing old should keep flying. */
    clearEffects() {
      born = [];
      dying = [];
      arrived.fill(now);
    },

    setTheme(theme) {
      board.theme = theme;
      dying = [];
      particles = [];
      kick = now;
    },

    draw,
  };

  function say(key, value, x, y, big = false) {
    words.push({ key, value, x, y, big, at: now });
  }

  function vanish({ r, c, k }, delay, horizontal) {
    dying.push({
      x: c * cell,
      y: r * cell,
      k,
      sd: r * N + c,
      t: now + delay,
      h: horizontal,
      n: 0,
      burst: false,
    });
  }

  const floating = (piece, x, y) => ({ x: x - (piece.w * cell) / 2, y: y - piece.h * cell - cell * 0.9 });

  // --- drawing

  function draw(ms) {
    const seconds = clamp(ms - now, 0, 50) / 1000;
    setNow(ms);
    const { theme } = board;
    const scene = { W: width, H: height, cx: width / 2, cy: N * cell * 1.25, look: board.pointer, kick };

    g.globalAlpha = 1;
    theme.back(g, width, height, now);
    g.save();
    if (shakeUntil > now && !calm) {
      const power = ((shakeUntil - now) / 420) * 6;
      g.translate((random() - 0.5) * power, (random() - 0.5) * power);
    }
    theme.field(g, cell, now);
    drawGhost(scene);
    drawGrid(scene);
    drawSelection(scene);
    drawRefused();
    drawBlastTarget();
    drawDying(scene);
    g.restore();

    drawTray(scene);
    drawDragged(scene);
    drawParticles(seconds);
    drawWords();
  }

  function drawGrid(scene) {
    const at = (r, c) => (r < 0 || c < 0 || r >= N || c >= N ? null : play.game.grid[r][c]);
    const list = [];
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++) {
        const o = at(r, c);
        if (!o) continue;
        const i = r * N + c;
        const age = now - (born[i] ?? LONG_AGO);
        list.push({ x: c * cell, y: r * cell, k: o.k, pid: o.p, n: neighbours(at, r, c), age, sd: i });
      }
    board.theme.draw(g, list, cell, scene);
    g.globalAlpha = 1;
  }

  // Where the dragged piece would land.
  function drawGhost(scene) {
    const target = board.drag?.moving && board.dropTarget();
    if (!target) return;
    const { k } = play.game.tray[board.drag.index];
    g.globalAlpha = 0.4;
    board.theme.draw(g, figure(toRowColumn(target), k, cell, 0, 0, 1, SETTLED), cell, scene);
    g.globalAlpha = 1;
  }

  function drawSelection(scene) {
    const { selection, theme } = board;
    if (!selection.length) return;
    const index = play.moves.findIndex((moves) =>
      moves.some((move) => selection.every((i) => move.includes(i))),
    );
    const { k } = play.game.tray[Math.max(0, index)];
    const list = figure(toRowColumn(selection), k, cell, 0, 0, 1, SETTLED);
    theme.draw(g, list, cell, scene);
    g.globalAlpha = 0.5 + 0.3 * Math.sin(now / 120);
    g.strokeStyle = theme.ink;
    g.lineWidth = 2;
    g.beginPath();
    for (const o of list) edges(g, o, cell, 1, cell * 0.25);
    g.stroke();
    g.globalAlpha = 1;
  }

  function drawRefused() {
    if (!refused || now - refused.at >= 260) return;
    g.globalAlpha = 0.6 * (1 - (now - refused.at) / 260);
    g.fillStyle = '#ff2020';
    g.fillRect((refused.i % N) * cell + 2, Math.floor(refused.i / N) * cell + 2, cell - 4, cell - 4);
    g.globalAlpha = 1;
  }

  function drawBlastTarget() {
    const { aim } = board;
    if (!play.armed || play.over || aim < 0 || board.drag?.moving) return;
    const [r, c] = [Math.floor(aim / N), aim % N];
    const x = Math.max(0, c - 1) * cell;
    const y = Math.max(0, r - 1) * cell;
    const w = Math.min(N, c + 2) * cell - x;
    const h = Math.min(N, r + 2) * cell - y;
    // White on black shows on any theme.
    g.fillStyle = '#ffffff38';
    g.fillRect(x, y, w, h);
    g.strokeStyle = '#080a0c';
    g.lineWidth = 7;
    g.strokeRect(x + 3.5, y + 3.5, w - 7, h - 7);
    g.strokeStyle = '#fff';
    g.lineWidth = 3;
    g.setLineDash([8, 5]);
    g.lineDashOffset = -now / 40;
    g.strokeRect(x + 3.5, y + 3.5, w - 7, h - 7);
    g.setLineDash([]);
  }

  function drawDying(scene) {
    const { theme } = board;
    const duration = 420 * (theme.slow || 1);
    dying = dying.filter((o) => now < o.t + duration);
    for (const o of dying) {
      const p = (now - o.t) / duration;
      if (p < 0) {
        theme.draw(g, [{ ...o, pid: -o.sd, age: SETTLED }], cell, scene);
        continue;
      }
      if (!o.burst) {
        o.burst = true;
        if (!calm) burst(o);
      }
      theme.die(g, o, clamp(p, 0, 1), cell, scene);
      g.globalAlpha = 1;
    }
  }

  function burst(o) {
    for (let i = 0; i < board.theme.n; i++) {
      const angle = random() * TAU;
      const speed = cell * (1.5 + random() * 5);
      particles.push({
        x: o.x + cell / 2,
        y: o.y + cell / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - cell * board.theme.up,
        k: o.k,
        a: 0, // age
        l: 0.5 + random() * 0.7, // life
        r: random() * TAU, // rotation
        w: (random() - 0.5) * 12, // spin
        z: 0.5 + random(), // size
      });
    }
  }

  function drawTray(scene) {
    const { tray } = play.game;
    const space = height - trayTop;
    for (let i = 0; i < tray.length; i++) {
      if (board.drag?.moving && board.drag.index === i) continue;
      const piece = tray[i];
      const full = Math.min(cell * 0.8, (space - 8) / piece.h);
      const grow = calm ? 1 : back(clamp((now - arrived[i]) / 350, 0, 1));
      const size = Math.max(2, Math.round(full * grow));
      const middle = width * (0.25 + 0.5 * i);
      const x = Math.round(middle - (piece.w * size) / 2);
      const y = Math.round(trayTop + space / 2 - (piece.h * size) / 2);
      g.globalAlpha = play.moves[i].length ? 1 : 0.28;
      const own = { ...scene, tray: true, cx: middle, cy: height + size * 6 };
      board.theme.draw(g, figure(piece.cells, piece.k, size, x, y, i + 1, SETTLED), size, own);
      g.globalAlpha = 1;
    }
  }

  function drawDragged(scene) {
    if (!board.drag?.moving) return;
    const piece = play.game.tray[board.drag.index];
    const corner = floating(piece, board.drag.x, board.drag.y);
    const x = Math.round(corner.x);
    const y = Math.round(corner.y);
    const own = { ...scene, tray: true, cx: board.drag.x, cy: y + cell * 9 };
    board.theme.draw(g, figure(piece.cells, piece.k, cell, x, y, 1, SETTLED), cell, own);
  }

  function drawParticles(seconds) {
    particles = particles.filter((p) => (p.a += seconds) < p.l);
    for (const p of particles) {
      p.vy += cell * board.theme.grav * seconds;
      p.x += p.vx * seconds;
      p.y += p.vy * seconds;
      board.theme.part(g, p, 1 - p.a / p.l, cell);
    }
    g.globalAlpha = 1;
  }

  function drawWords() {
    words = words.filter((o) => now - o.at < 1300);
    g.textAlign = 'center';
    g.lineJoin = 'round';
    for (const o of words) {
      const p = (now - o.at) / 1300;
      const text = translate(o.key, o.value);
      let size = cell * (o.big ? 1.25 : 0.78) * (calm ? 1 : Math.min(1, back(clamp(p * 6, 0, 1))));
      if (size < 1) continue;
      g.font = `700 ${size}px ${FONT}`;
      let wide = g.measureText(text).width;
      if (wide > width - 16) {
        size *= (width - 16) / wide;
        wide = width - 16;
        g.font = `700 ${size}px ${FONT}`;
      }
      const x = clamp(o.x, wide / 2 + 8, width - wide / 2 - 8);
      const y = o.y - p * cell * 1.2;
      g.globalAlpha = 1 - p ** 4;
      g.lineWidth = size * 0.26;
      g.strokeStyle = '#080a0c';
      g.strokeText(text, x, y);
      g.fillStyle = '#fff';
      g.fillText(text, x, y);
    }
    g.globalAlpha = 1;
  }

  return board;
}
