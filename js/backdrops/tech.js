/* Scenes for the themes of js/themes/tech.js. */
import { HEIGHT, WIDTH, flat, line, many, pin, place, polygon, range } from './kit.js';

export const matrix = {
  tint: '#0a1a12',
  seed: 916076253,
  draw({ still, sprite, any, pick, random }) {
    const LINE = 29;
    still(flat('#020a05'));
    for (const column of range(34)) {
      const count = 9 + Math.floor(random() * 13);
      const height = count * LINE;
      const steps = Math.round((HEIGHT + height) / LINE);
      const symbols = many(count, (i) => {
        const last = i === count - 1;
        const opacity = last ? 0.75 : 0.06 + (i / count) * 0.5;
        return (
          `<text y="${i * LINE - height / 2 + 23}" fill="${last ? '#7fe0a0' : '#1a9a48'}" ` +
          `opacity="${opacity.toFixed(2)}">${pick([...'ウカエイキアЖЯФ0123457#+'])}</text>`
        );
      });
      const text = `<g text-anchor="middle" font-family="monospace" font-size="24">${symbols}</g>`;
      // One line at a time and slowly, so that the rain does not draw the eye away from the board.
      const seconds = steps * any(0.3, 0.6);
      const timing = `animation-timing-function:steps(${steps})`;
      sprite('fall', column * 36 + 8, height / 2, 30, height, text, seconds, timing);
    }
  },
};

export const circuit = {
  tint: '#0f2b22',
  seed: -421856702,
  draw({ still, figure, sprite, any, pick }) {
    still(flat('#0c3a2c'));
    const traces = { left: '', right: '' };
    for (const i of range(46)) {
      const left = i % 2 === 1;
      const y = i * 20 + 10;
      const [first, second, turn] = [any(60, 230), any(40, 150), pick([-1, 1]) * 40];
      const inward = left ? 1 : -1;
      const path = [
        [0, y],
        [inward * first, y],
        [inward * (first + 40), y + turn],
        [inward * (first + 40 + second), y + turn],
      ];
      if (i % 4 < 2) {
        const pulse = '<circle r="11" fill="#7dffc4" opacity=".25"/><circle r="5" fill="#d6fff0"/>';
        const way = `--to:${((first / 26) * 100).toFixed(0)}%`;
        const motion = left ? 'run pin-left' : 'run mirrored pin-right';
        sprite(motion, left ? 0 : WIDTH, y, 26, 26, pulse, any(3, 7), way);
      }
      const [x, end] = path[3];
      traces[left ? 'left' : 'right'] +=
        line(path, '#2f8f68', 4, 'stroke-linejoin="round"') +
        `<circle cx="${x.toFixed(0)}" cy="${end}" r="8" fill="#0c3a2c" stroke="#d9b45a" stroke-width="5"/>`;
    }
    const middle = `<g transform="translate(0 ${-HEIGHT / 2})">`;
    figure('pin-left', 0, HEIGHT / 2, 900, HEIGHT, `${middle}${traces.left}</g>`);
    figure('pin-right', WIDTH, HEIGHT / 2, 900, HEIGHT, `${middle}${traces.right}</g>`);
    const legs = many(6, (i) => `<rect x="-84" y="${i * 20 - 55}" width="168" height="9" fill="#c9ced2"/>`);
    const chip =
      `${legs}<rect x="-70" y="-65" width="140" height="130" rx="7" fill="#14181b"/>` +
      '<circle cx="-50" cy="-45" r="7" fill="#3a4146"/>';
    const chips = [
      [140, 175],
      [1070, 705],
      [1050, 135],
      [130, 755],
    ];
    for (const [x, y] of chips) figure(pin(x), x, y, 168, 130, chip);
    const lamps = [
      [260, 60, '#ff5a4d'],
      [900, 850, '#7dff8a'],
      [255, 640, '#ffd23f'],
      [950, 330, '#58c7ff'],
    ];
    lamps.forEach(([x, y, colour], i) => {
      const lamp = `<circle r="26" fill="${colour}" opacity=".25"/><circle r="10" fill="${colour}"/>`;
      sprite(`glow ${pin(x)}`, x, y, 60, 60, lamp, 1.6 + i * 0.7);
    });
  },
};

export const blueprint = {
  tint: '#12294a',
  seed: -249431214,
  draw({ still, figure, sprite }) {
    still(flat('#17477f'));
    const rule = (path, i) => `<path d="${path}" stroke="#fff" stroke-opacity="${i % 5 ? 0.07 : 0.2}"/>`;
    still(many(61, (i) => rule(`M${i * 20} 0V${HEIGHT}`, i)));
    still(many(46, (i) => rule(`M0 ${i * 20}H${WIDTH}`, i)));
    const drawing = (path) =>
      `<path d="${path}" fill="none" stroke="#e6f1ff" stroke-width="3" opacity=".75"/>`;
    const corner = 'M-80 80L80-80M-80-80V80H80M-80 40A40 40 0 0 1-52 52';
    const crate = 'M-85-70H85V70H-85ZM-85-70L85 70M85-70L-85 70';
    const part =
      'M-85-125H85V55H-5V125H-85ZM-85-155H85M-85-165V-145M85-165V-145M-110-125V125M-120-125H-100M-120 125H-100';
    figure('pin-left', 120, 780, 170, 170, drawing(corner));
    figure('pin-right', 1085, 130, 180, 150, drawing(crate));
    figure('pin-right', 1095, 745, 250, 340, drawing(part));
    // [x, y, radius, seconds, motion]
    const gears = [
      [110, 180, 90, 50, 'spin'],
      [1090, 420, 60, 28, 'spin back'],
      [170, 540, 44, 21, 'spin'],
    ];
    for (const [x, y, r, seconds, motion] of gears) {
      const at = (tooth, distance) => {
        const angle = tooth * (Math.PI / 6);
        return `${(Math.cos(angle) * r * distance).toFixed(0)} ${(Math.sin(angle) * r * distance).toFixed(0)}`;
      };
      const teeth = range(12).map(
        (q) => `${at(q + 0.1, 1)}L${at(q + 0.2, 1.18)}L${at(q + 0.5, 1.18)}L${at(q + 0.6, 1)}`,
      );
      const axis = (r * 1.3).toFixed(0);
      const gear =
        `<g fill="none" stroke="#e6f1ff" stroke-width="3" opacity=".8"><circle r="${(r * 0.42).toFixed(0)}"/>` +
        `<path d="M-${axis} 0H${axis}M0-${axis}V${axis}" stroke-dasharray="18 7 4 7"/>` +
        `<path d="M${teeth.join('L')}Z"/></g>`;
      sprite(`${motion} ${pin(x)}`, x, y, r * 2.7, r * 2.7, gear, seconds);
    }
  },
};

export const pixel = {
  tint: '#1c2e10',
  seed: 1800017887,
  draw({ still, sprite, any, random, side }) {
    const PIXEL = 20;
    const column = (x, pixels, colour) =>
      `<rect x="${x * PIXEL}" y="${HEIGHT - pixels * PIXEL}" width="${PIXEL}" height="${pixels * PIXEL}" fill="${colour}"/>`;
    still(flat('#9bbc0f'));
    for (const i of range(60 * 14)) {
      const [x, y] = [i % 60, Math.floor(i / 60)];
      if ((x + y) % 2 === 0 && random() < 1 - y / 14)
        still(`<rect x="${x * PIXEL}" y="${y * PIXEL}" width="${PIXEL}" height="${PIXEL}" fill="#8bac0f"/>`);
    }
    for (const x of range(60)) {
      const far = 6 + Math.round(4 * Math.sin(x / 6) + 3 * Math.sin(x / 2.7));
      const near = 4 + Math.round(3 * Math.sin(x / 4 + 2));
      still(column(x, far + 9, '#306230'), column(x, near + 5, '#0f380f'));
    }
    const cloud = '<path d="M-70 0h40v-20h60v20h40v40h-140z" fill="#306230" opacity=".7"/>';
    [140, 220, 80].forEach((y, i) =>
      sprite('fly', -90, y, 160, 80, cloud, 44 + i * 17, 'animation-timing-function:steps(90)'),
    );
    for (const i of range(6)) {
      const x = side(i, 20, 230);
      const spark = '<rect x="-10" y="-10" width="20" height="20" fill="#e0f8a0"/>';
      sprite(`glow ${pin(x)}`, x, any(330, 560), 20, 20, spark, 2 + i * 0.6);
    }
  },
};

export const memphis = {
  tint: '#3a2430',
  seed: -339432108,
  draw({ still, sprite, spread, any }) {
    still(flat('#f3b8c4'));
    const shapes = [
      '<path d="M-40 0l14-16l14 16l14-16l14 16l14-16" fill="none" stroke="#1d1d28" stroke-width="7"/>',
      '<circle r="22" fill="#f7d045"/>',
      '<path d="M0-26L24 18H-24Z" fill="#2fa8a0"/>',
      '<rect x="-20" y="-20" width="40" height="40" fill="none" stroke="#e4572e" stroke-width="8"/>',
      '<path d="M-26 0A26 26 0 0 1 26 0Z" fill="#3c5fd0"/>',
      '<g fill="#1d1d28"><circle r="4"/><circle cx="16" r="4"/><circle cx="-16" r="4"/>' +
        '<circle cy="16" r="4"/><circle cx="16" cy="16" r="4"/><circle cx="-16" cy="16" r="4"/></g>',
    ];
    spread(8, 6, 0.14, (x, y, i) => {
      const shape = place(0, 0, any(0, 180), any(0.9, 1.4), shapes[i % 6]);
      sprite(i % 3 ? 'spin' : 'bob', x, y, 130, 130, shape, any(12, 34));
    });
  },
};

export const vinyl = {
  tint: '#3b2212',
  seed: -1129455372,
  draw({ still, sprite, drop, any, side }) {
    still(flat('#d9772e'));
    const records = [
      [60, 170, 300],
      [1150, 720, 340],
    ];
    for (const [x, y, r] of records) {
      const at = (value) => (r * value).toFixed(0);
      const grooves = many(
        14,
        (i) => `<circle r="${at(0.38 + i * 0.043)}" fill="none" stroke="#34323a" stroke-width="2"/>`,
      );
      const shine =
        `M0 0L${at(0.97)} ${at(-0.2)}A${r} ${r} 0 0 1 ${at(0.97)} ${at(0.2)}Z` +
        `M0 0L${at(-0.97)} ${at(0.2)}A${r} ${r} 0 0 1 ${at(-0.97)} ${at(-0.2)}Z`;
      const label = `M${at(-0.2)} ${at(-0.13)}H${at(0.2)}M${at(-0.13)} ${at(0.15)}H${at(0.13)}`;
      const record =
        `<circle r="${r}" fill="#141316"/>${grooves}<path d="${shine}" fill="#fff" opacity=".07"/>` +
        `<circle r="${at(0.32)}" fill="#e9c46a"/><path d="${label}" stroke="#a8612a" stroke-width="7"/>` +
        `<circle r="${at(0.04)}" fill="#d9772e"/>`;
      sprite(`spin ${pin(x)}`, x, y, r * 2, r * 2, record, 7);
    }
    const note =
      '<ellipse cx="-14" cy="34" rx="15" ry="11"/><ellipse cx="42" cy="26" rx="15" ry="11"/>' +
      '<path d="M-4 34V-34L56-44V26H48V-26L4-18V34Z"/>';
    for (const i of range(9)) {
      const x = side(i, 0, 280);
      const body = place(-10, 0, 8, any(0.7, 1.3), note, 'fill="#5a2a12"');
      drop(`rise-drift ${pin(x)}`, x, 150, body, any(14, 28));
    }
  },
};

export const gems = {
  tint: '#102a33',
  seed: 950298929,
  draw({ still, sprite, net, any, pick, side }) {
    const light = ['#165463', '#12495a', '#1b6675'];
    const shade = ['#0f3b46', '#0d333d', '#114450'];
    still(flat('#0b2a33'));
    net(8, 6, 30, (corners, half) => still(polygon(corners, pick(half ? shade : light))));
    const stones = [
      [90, 150, 1.7, '#e0476b'],
      [1110, 230, 1.5, '#3fb97a'],
      [120, 740, 1.5, '#4c8df0'],
      [1090, 760, 1.9, '#f0b03f'],
    ];
    for (const [x, y, scale, colour] of stones) {
      const stone =
        `<path d="M-50-20L-28-46H28L50-20L0 48Z" fill="${colour}"/>` +
        '<path d="M-28-46L-18-20L0-46L18-20L28-46" fill="#fff" opacity=".35"/>' +
        '<path d="M-50-20H-18L0 48Z" fill="#000" opacity=".22"/>' +
        '<path d="M-18-20H18L0 48Z" fill="#fff" opacity=".2"/>';
      const size = 110 * scale;
      sprite(`bob ${pin(x)}`, x, y, size, size, place(0, 0, 0, scale, stone), any(6, 10));
    }
    const spark = '<path d="M0-22L4-4L22 0L4 4L0 22L-4 4L-22 0L-4-4Z" fill="#fff"/>';
    for (const i of range(16)) {
      const x = side(i, 0, 260);
      sprite(`glow ${pin(x)}`, x, any(0, HEIGHT), 50, 50, spark, any(2.5, 6));
    }
  },
};
