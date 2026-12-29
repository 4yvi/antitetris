/* Scenes for the themes of js/themes/craft.js. */
import { HEIGHT, WIDTH, flat, many, pin, place, polygon, range } from './kit.js';

export const sushi = {
  tint: '#1b2b35',
  seed: 710601447,
  draw({ still, figure, drop, any }) {
    still(flat('#1f3440'));
    for (const i of range(17 * 23)) {
      const row = Math.floor(i / 17);
      const x = (i % 17) * 80 + (row % 2 ? 40 : 0) - 30;
      const rings = [38, 26, 14].map((r) => `<circle cx="${x}" cy="${row * 40 + 30}" r="${r}"/>`);
      still(`<g fill="#1f3440" stroke="#4d7384" stroke-width="3">${rings.join('')}</g>`);
    }
    figure('pin-right', 1090, 150, 260, 260, '<circle r="130" fill="#d8452f"/>');
    const petal =
      '<path d="M0-14C12-10 12 8 0 14C-12 8-12-10 0-14Z" fill="#f7c6cf"/>' +
      '<path d="M0-9V9" stroke="#e99aab" stroke-width="1.5"/>';
    for (let i = 0; i < 18; i++)
      drop('fall-drift', any(0, WIDTH), 34, place(0, 0, any(0, 360), any(0.7, 1.15), petal), any(12, 26));
  },
};

export const knit = {
  tint: '#3a1a22',
  seed: -1952199927,
  draw({ still, sprite }) {
    still(flat('#6d2836'));
    for (const i of range(30 * 24)) {
      const column = i % 30;
      const row = Math.floor(i / 30);
      const band = row % 12;
      const pattern =
        band === 5 ||
        ((band === 4 || band === 6) && column % 2 === 0) ||
        ((band === 3 || band === 7) && column % 4 === 0);
      const colour = pattern ? '#e8d6c0' : band > 9 ? '#7fa39a' : '#8c3848';
      const [x, y] = [column * 40, row * 38];
      still(`<path d="M${x + 4} ${y}l16 28v18l-16-24zM${x + 36} ${y}l-16 28v18l16-24z" fill="${colour}"/>`);
    }
    const balls = [
      [850, 46, '#e8d6c0', '#c9b092', 34, 'roll'],
      [70, 34, '#7fa39a', '#5f847b', 47, 'roll back'],
    ];
    for (const [y, r, colour, thread, seconds, motion] of balls) {
      const at = (value) => (r * value).toFixed(0);
      const threads = [-0.6, -0.25, 0.1, 0.45].map(
        (q) =>
          `<path d="M${at(-0.8)} ${at(q)}Q0 ${at(q - 0.55)} ${at(0.8)} ${at(q)}"/>` +
          `<path d="M${at(q)} ${at(-0.8)}Q${at(q + 0.5)} 0 ${at(q)} ${at(0.8)}"/>`,
      );
      const ball =
        `<circle r="${r}" fill="${colour}"/>` +
        `<g fill="none" stroke="${thread}" stroke-width="3.5">${threads.join('')}</g>`;
      sprite(motion, -70, y, r * 2 + 8, r * 2 + 8, ball, seconds);
    }
  },
};

export const stained = {
  tint: '#1d1a2b',
  seed: 1710931699,
  draw({ still, sprite, net, pick }) {
    const glass = ['#1f5f8f', '#8f2f3f', '#b8802a', '#2f7a55', '#5b3f8c', '#1d7c86', '#a8502c'];
    const lead = 'stroke="#0b0a12" stroke-width="8" stroke-linejoin="round" opacity=".85"';
    still(flat('#0b0a12'));
    net(9, 7, 42, (corners) => still(polygon(corners, pick(glass), lead)));
    const beam =
      '<path d="M-60-750H120L60 750H-200Z" fill="#fff6d8" opacity=".2"/>' +
      '<path d="M170-750H230L150 750H60Z" fill="#fff6d8" opacity=".14"/>';
    sprite('beam', 600, 450, 700, 1500, beam, 22);
  },
};

export const origami = {
  tint: '#34312b',
  seed: 1296979317,
  draw({ still, sprite, net, pick }) {
    const light = ['#ece6da', '#e3dccd', '#7fb0b5'];
    const shade = ['#cfc7b7', '#c3baa8', '#d98e6f'];
    still(flat('#d9d2c4'));
    net(6, 4, 60, (corners, half) => still(polygon(corners, pick(half ? shade : light))));
    const plane = '<path d="M0 0L150-50L70 60Z" fill="#fff"/><path d="M150-50L70 60L58 26Z" fill="#c9d3d6"/>';
    const planes = [
      [110, 1.2, 21],
      [800, 1.4, 29],
      [450, 0.8, 37],
    ];
    for (const [y, scale, seconds] of planes)
      sprite('fly', -140, y, 260, 190, place(-100, 10, 8, scale, plane), seconds);
  },
};

export const wood = {
  tint: '#332114',
  seed: -316703208,
  draw({ still, drop, any, pick }) {
    const seams = [260, 900, 520, 1040, 160, 700];
    seams.forEach((seam, row) => {
      const top = row * 150;
      const colour = ['#7a4c2b', '#6b4125', '#845532'][row % 3];
      still(`<rect y="${top}" width="${WIDTH}" height="150" fill="${colour}"/>`);
      for (const i of range(7)) {
        const wave = `q${any(200, 400).toFixed(0)} ${any(-16, 16).toFixed(0)} 600 0t600 0`;
        still(
          `<path d="M0 ${top + 18 + i * 19}${wave}" stroke="#4a2a16" stroke-opacity=".5" ` +
            `stroke-width="${any(1.5, 4).toFixed(1)}" fill="none"/>`,
        );
      }
      still(`<rect y="${top + 146}" width="${WIDTH}" height="5" fill="#2c180c"/>`);
      still(`<rect x="${seam}" y="${top}" width="5" height="150" fill="#2c180c"/>`);
    });
    const knots = [
      [90, 75],
      [1110, 380],
      [130, 680],
    ];
    for (const [x, y] of knots) {
      const middle = `cx="${x}" cy="${y}"`;
      still(
        `<ellipse ${middle} rx="34" ry="18" fill="#3d2212"/>` +
          `<ellipse ${middle} rx="52" ry="29" fill="none" stroke="#4a2a16" stroke-width="4"/>`,
      );
    }
    const veins = 'M0-20V32M0-6L9-13M0-6L-9-13M0 7L10-1M0 7L-10-1';
    for (let i = 0; i < 13; i++) {
      const x = any(0, WIDTH);
      const [angle, scale] = [any(0, 360), any(0.7, 1.2)];
      const leaf =
        `<path d="M0-28C20-18 20 10 0 26C-20 10-20-18 0-28Z" fill="${pick(['#d9862f', '#c4552a', '#e3b23c', '#8f9a3a'])}"/>` +
        `<path d="${veins}" stroke="#5a2f17" stroke-width="2" fill="none"/>`;
      drop('fall-drift', x, 70, place(0, 0, angle, scale, leaf), any(13, 27));
    }
  },
};

export const candy = {
  tint: '#3d2230',
  seed: 246031056,
  draw({ still, sprite, drop, any, pick }) {
    const sugar = ['#fff', '#ffe17a', '#8fe0d0', '#b06be0', '#ff6f61'];
    const glazeSugar = ['#fff', '#ffe17a', '#6fd3f0', '#ff6f61'];
    still(flat('#e58fae'));
    for (let i = 0; i < 230; i++) {
      const [x, y, angle] = [any(0, WIDTH), any(0, HEIGHT), any(0, 180)];
      still(
        place(x, y, angle, 1, `<rect x="-13" y="-4" width="26" height="8" rx="4" fill="${pick(sugar)}"/>`),
      );
    }
    const donuts = [
      [80, 160, 1.5, '#8a4a2c', 'spin'],
      [1120, 740, 1.8, '#fbeef3', 'spin back'],
      [1100, 130, 1.1, '#ff7fa8', 'spin'],
      [90, 790, 1.2, '#7fd8c6', 'spin back'],
    ];
    for (const [x, y, scale, glaze, motion] of donuts) {
      const sprinkles = many(16, (i) => {
        const colour = pick(glazeSugar);
        const [distance, angle] = [any(64, 92).toFixed(0), any(0, 180).toFixed(0)];
        return (
          `<rect x="-9" y="-3" width="18" height="6" rx="3" fill="${colour}" ` +
          `transform="rotate(${i * 22.5}) translate(${distance} 0) rotate(${angle})"/>`
        );
      });
      const donut =
        '<circle r="78" fill="none" stroke="#d9a05f" stroke-width="58"/>' +
        `<circle r="78" fill="none" stroke="${glaze}" stroke-width="44"/>${sprinkles}`;
      const size = 220 * scale;
      sprite(`${motion} ${pin(x)}`, x, y, size, size, place(0, 0, 0, scale, donut), any(30, 60));
    }
    for (let i = 0; i < 22; i++) {
      const [x, angle] = [any(0, WIDTH), any(0, 180)];
      const sprinkle = `<rect x="-15" y="-5" width="30" height="10" rx="5" fill="${pick(sugar)}"/>`;
      drop('fall-turn', x, 36, place(0, 0, angle, 1, sprinkle), any(9, 20));
    }
  },
};

export const bricks = {
  tint: '#16301f',
  seed: 46044486,
  draw({ still, figure, drop, any }) {
    const CELL = 60;
    const stud = (x, y, colour, shadow) =>
      `<circle cx="${x + 2}" cy="${y + 4}" r="18" fill="${shadow}"/>` +
      `<circle cx="${x}" cy="${y}" r="18" fill="${colour}"/>`;
    /** A brick of columns by rows studs, drawn around zero. */
    const brick = (columns, rows, colour) => {
      const [left, top] = [(-columns * CELL) / 2, (-rows * CELL) / 2];
      const size = `width="${columns * CELL - 4}" height="${rows * CELL - 4}"`;
      const studs = many(columns * rows, (i) => {
        const x = left + (i % columns) * CELL + CELL / 2;
        const y = top + Math.floor(i / columns) * CELL + CELL / 2;
        return stud(x, y, colour, '#0004') + `<circle cx="${x}" cy="${y}" r="18" fill="#fff" opacity=".13"/>`;
      });
      return `<rect x="${left + 2}" y="${top + 2}" ${size} rx="6" fill="${colour}"/>${studs}`;
    };

    still(flat('#1f5f3b'));
    for (const i of range(20 * 15)) {
      const [x, y] = [(i % 20) * CELL + CELL / 2, Math.floor(i / 20) * CELL + CELL / 2];
      still(stud(x, y, '#2a7a4d', '#123d26'));
    }
    // [column, row, columns, rows, colour]
    const lying = [
      [0, 0, 3, 2, '#c8402f'],
      [16, 0, 4, 1, '#e0b13a'],
      [18, 1, 2, 3, '#2f62b0'],
      [0, 11, 2, 4, '#e0b13a'],
      [2, 13, 4, 2, '#2f62b0'],
      [16, 13, 4, 2, '#c8402f'],
    ];
    for (const [column, row, columns, rows, colour] of lying) {
      const [x, y] = [(column + columns / 2) * CELL, (row + rows / 2) * CELL];
      figure(pin(x), x, y, columns * CELL, rows * CELL, brick(columns, rows, colour));
    }
    [90, 1110, 210, 990, 30, 1170, 150, 1050].forEach((x, i) => {
      const colour = ['#c8402f', '#e0b13a', '#2f62b0', '#e9e6df'][i % 4];
      drop(`fall ${pin(x)}`, x, 180, brick(1 + (i % 3), 1 + (i % 2), colour), any(13, 24));
    });
  },
};
