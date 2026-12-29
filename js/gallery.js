/* The "All themes" tab: one live picture per theme. */
import { TAU } from './shared.js';
import { now } from './clock.js';
import { figure } from './draw.js';
import { parseCells } from './rules.js';
import { THEMES, THEME_IDS } from './themes/index.js';

const WIDTH = 528;
const HEIGHT = 396;
const CELL = 88;
const PER_FRAME = 2; // pictures redrawn in one frame

// [shape, colour, column, row]
const SCENE = [
  ['100/111', 0, 0, 1],
  ['110/011', 1, 2, 0],
  ['1/1/1', 2, 5, 0],
  ['11/11', 3, 3, 2],
  ['111', 4, 0, 3],
  ['1', 5, 0, 0],
  ['1', 6, 5, 3],
].flatMap(([rows, k, x, y], i) => figure(parseCells(rows), k, CELL, x * CELL, y * CELL, i + 1, 9e9));

export function createGallery(list, onPick) {
  const cards = THEME_IDS.map((id) => {
    const card = document.createElement('button');
    const canvas = document.createElement('canvas');
    const name = document.createElement('b');
    const line = document.createElement('span');
    card.className = 'card';
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    card.append(canvas, name, line);
    card.addEventListener('click', () => onPick(id));
    list.append(card);
    return { id, card, canvas, name, line };
  });
  let turn = 0;

  function paint({ id, canvas }) {
    const theme = THEMES[id];
    const g = canvas.getContext('2d');
    const angle = (now / 5600) * TAU;
    const look = { x: WIDTH / 2 + 200 * Math.cos(angle), y: HEIGHT / 2 + 200 * Math.sin(angle) };
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    theme.back(g, WIDTH, HEIGHT, now);
    theme.field(g, CELL, now);
    g.globalAlpha = 1;
    theme.draw(g, SCENE, CELL, { W: WIDTH, H: HEIGHT, cx: WIDTH / 2, cy: HEIGHT * 1.25, look, kick: -9e9 });
    g.globalAlpha = 1;
  }

  return {
    paintAll: () => cards.forEach(paint),

    /** Keeps the visible pictures moving, a couple per frame. */
    animate() {
      const view = list.getBoundingClientRect();
      for (let i = 0, painted = 0; i < cards.length && painted < PER_FRAME; i++) {
        const item = cards[turn++ % cards.length];
        const bounds = item.canvas.getBoundingClientRect();
        if (bounds.bottom < view.top || bounds.top > view.bottom) continue;
        paint(item);
        painted++;
      }
    },

    select(id) {
      for (const item of cards) item.card.setAttribute('aria-pressed', item.id === id);
    },

    translate({ themeName, themeLine }) {
      for (const { id, name, line } of cards) {
        name.textContent = themeName(id);
        line.textContent = themeLine(id);
      }
    },
  };
}
