/* What the scenes are drawn with. Everything here returns SVG markup as text and never touches the page.

   A scene is WIDTH by HEIGHT units and always covers the whole screen, so on a wide screen its top and
   bottom are cut off, and on an upright tablet its sides. The window hides the middle. */

export const WIDTH = 1200;
export const HEIGHT = 900;

const whole = (value) => value.toFixed(0);
const points = (list) => list.map((point) => point.map(whole).join(' '));

export const range = (count) => [...Array(count).keys()];
export const many = (count, draw) => range(count).map(draw).join('');

export const flat = (colour) => `<rect width="${WIDTH}" height="${HEIGHT}" fill="${colour}"/>`;

/** Colours from the top to the bottom. */
export function gradient(...colours) {
  const stops = colours.map((c, i) => `<stop offset="${i / (colours.length - 1)}" stop-color="${c}"/>`);
  return (
    `<defs><linearGradient id="sky" x2="0" y2="1">${stops.join('')}</linearGradient></defs>` + flat('url(#sky)')
  );
}

export const dot = (x, y, radius, colour, opacity = 1) =>
  `<circle cx="${whole(x)}" cy="${whole(y)}" r="${radius.toFixed(1)}" fill="${colour}" opacity="${opacity.toFixed(2)}"/>`;

export const line = (path, colour, width, more = '') =>
  `<path d="M${points(path).join('L')}" fill="none" stroke="${colour}" stroke-width="${width}" ${more}/>`;

export const polygon = (corners, colour, more = '') =>
  `<polygon points="${points(corners).join(' ')}" fill="${colour}" ${more}/>`;

/** Puts a drawing made around zero in its place. */
export const place = (x, y, angle, scale, body, more = '') =>
  `<g transform="translate(${whole(x)} ${whole(y)}) rotate(${whole(angle)}) scale(${scale.toFixed(2)})" ${more}>${body}</g>`;

/** A wavy hill or sea from the height y down to the bottom. */
export function swell(y, height, length, colour) {
  const waves = many(
    Math.ceil(WIDTH / length),
    () => `q${length / 4} ${-height} ${length / 2} 0t${length / 2} 0`,
  );
  return `<path d="M0 ${HEIGHT}V${y}${waves}V${HEIGHT}Z" fill="${colour}"/>`;
}

/** Keeps a figure at its side of the screen when an upright screen cuts the sides off. */
export const pin = (x) => (x < WIDTH / 2 ? 'pin-left' : 'pin-right');

const percent = (value, total) => `${((value / total) * 100).toFixed(2)}%`;

/** The tools of one scene. The seed makes all its random choices, so a scene always looks the same. */
export function createKit(seed) {
  const stills = [];
  const figures = [];
  const sprites = [];

  function random() {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const any = (min, max) => min + random() * (max - min);
  const pick = (list) => list[Math.floor(random() * list.length)];

  const box = (classes, x, y, width, height, body, style = '') =>
    `<svg class="sprite ${classes}" viewBox="${[-width / 2, -height / 2, width, height].map(whole).join(' ')}" ` +
    `style="left:${percent(x - width / 2, WIDTH)};top:${percent(y - height / 2, HEIGHT)};` +
    `width:${percent(width, WIDTH)};height:${percent(height, HEIGHT)};${style}">${body}</svg>`;

  /** Adds to the picture that never moves. */
  const still = (...markup) => stills.push(...markup);

  /** Adds a part that does not move but has its own place, for example pinned to a side. */
  const figure = (...args) => figures.push(box(...args));

  /** Adds a moving part, drawn around zero. `motion` is a class from backdrops.css, x and y are the middle,
      `seconds` is one round of the movement. */
  function sprite(motion, x, y, width, height, body, seconds, style = '') {
    const delay = any(0, seconds).toFixed(1);
    const timing = `animation-duration:${seconds.toFixed(1)}s;animation-delay:-${delay}s;`;
    sprites.push(box(motion, x, y, width, height, body, timing + style));
  }

  return {
    random,
    any,
    pick,
    still,
    figure,
    sprite,

    /** Adds a part that falls or rises through the whole height. */
    drop: (motion, x, size, body, seconds) => sprite(motion, x, size / 2, size, size, body, seconds),

    /** A place near the left or the right side, where the window does not cover it. */
    side: (i, min, max) => (i % 2 ? WIDTH - any(min, max) : any(min, max)),

    /** Calls draw(x, y, i) for places spread evenly but not in line. */
    spread(columns, rows, shift, draw) {
      for (const i of range(columns * rows)) {
        const row = Math.floor(i / columns);
        const x = ((i % columns) + 0.5 + (row % 2 ? 0.25 : -0.25) + any(-shift, shift)) * (WIDTH / columns);
        const y = (row + 0.5 + any(-shift, shift)) * (HEIGHT / rows);
        draw(x, y, i);
      }
    },

    /** Covers the scene with uneven triangles: draw(corners, 0 or 1 for the two halves of a cell). */
    net(columns, rows, shift, draw) {
      const grid = range(rows + 1).map((r) =>
        range(columns + 1).map((c) => [
          (c * WIDTH) / columns + (c % columns ? any(-shift, shift) : 0),
          (r * HEIGHT) / rows + (r % rows ? any(-shift, shift) : 0),
        ]),
      );
      for (const r of range(rows)) {
        for (const c of range(columns)) {
          const [a, b, d, e] = [grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]];
          const halves =
            random() < 0.5
              ? [
                  [a, b, d],
                  [a, d, e],
                ]
              : [
                  [a, b, e],
                  [b, d, e],
                ];
          halves.forEach(draw);
        }
      }
    },

    /** The finished scene: the still picture and the parts over it. */
    finish: () => ({ still: stills.join(''), parts: figures.join('') + sprites.join('') }),
  };
}
