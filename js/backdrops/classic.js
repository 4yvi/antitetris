/* Scenes for the themes of js/themes/classic.js. */
import { HEIGHT, WIDTH, dot, flat, gradient, many, pin, range } from './kit.js';

export const neon = {
  tint: '#1b1629',
  seed: -1785849354,
  draw({ still, sprite, pick }) {
    still(flat('#14101f'));
    for (const i of range(12 * 23)) {
      const row = Math.floor(i / 12);
      const x = (i % 12) * 110 + (row % 2 ? -55 : 0) + 3;
      const colour = pick(['#1d182c', '#211b33', '#191426']);
      still(`<rect x="${x}" y="${row * 40 + 3}" width="104" height="34" rx="3" fill="${colour}"/>`);
    }
    // [path, colour, middle x, middle y, width, height]
    const tubes = [
      ['M-20 130H150L230 210V420', '#28e0ff', 105, 275, 300, 340],
      ['M1220 90H1080L1010 160V330', '#ff3fa4', 1115, 210, 260, 290],
      ['M-20 790H120L190 720', '#ffd23f', 85, 755, 260, 120],
      ['M1220 780H1060V640', '#58ff9b', 1140, 710, 210, 190],
    ];
    const round = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
    tubes.forEach(([path, colour, x, y, width, height], i) => {
      const glow = [
        [34, 0.1],
        [20, 0.2],
        [9, 1],
      ].map(([w, o]) => `<path d="${path}" stroke="${colour}" stroke-width="${w}" opacity="${o}" ${round}/>`);
      const core = `<path d="${path}" stroke="#fff" stroke-width="3" opacity=".9" ${round}/>`;
      const tube = `<g transform="translate(${-x} ${-y})">${glow.join('')}${core}</g>`;
      sprite(`flicker ${pin(x)}`, x, y, width, height, tube, 5 + i * 2.3);
    });
  },
};

export const glass = {
  tint: '#1f2e3e',
  seed: -48529938,
  draw({ still, sprite, drop, any, side }) {
    still(flat('#35506b'));
    const lights = [
      [140, 180, 420, '#ffb36b'],
      [1100, 110, 540, '#58c7e8'],
      [1140, 810, 540, '#ff7f9f'],
      [60, 830, 500, '#7fd6a8'],
    ];
    lights.forEach(([x, y, r, colour], i) => {
      const id = `glass-light-${i}`;
      const light =
        `<defs><radialGradient id="${id}"><stop stop-color="${colour}"/>` +
        `<stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient></defs>` +
        `<circle r="${r}" fill="url(#${id})"/>`;
      sprite(`wander ${pin(x)}`, x, y, r * 2, r * 2, light, 19 + i * 5);
    });
    for (const i of range(7)) {
      const x = side(i, 0, 250);
      const bubble =
        `<circle r="${any(24, 60).toFixed(0)}" fill="#fff" fill-opacity=".13" ` +
        'stroke="#fff" stroke-opacity=".5" stroke-width="2.5"/>';
      drop(`rise ${pin(x)}`, x, 130, bubble, any(18, 34));
    }
  },
};

export const jelly = {
  tint: '#3a2c1c',
  seed: -1567966066,
  draw({ still, sprite, any }) {
    still(gradient('#f7e3b0', '#f0c987'));
    // The two inner ones are not pinned to the sides: on a narrow screen there is no room for them.
    const jellies = [
      [-20, 900, 210, '#8d6be0', 'pin-bottom pin-left'],
      [215, 930, 150, '#35b8a8', 'pin-bottom'],
      [980, 940, 170, '#ff8a4d', 'pin-bottom'],
      [1190, 880, 230, '#5fbf4a', 'pin-bottom pin-right'],
      [1180, 60, 120, '#ff7fb0', 'pin-top pin-right'],
      [30, 70, 130, '#3f8ef0', 'pin-top pin-left'],
    ];
    for (const [x, y, r, colour, pins] of jellies) {
      const inward = x < WIDTH / 2 ? 1 : -1;
      const eyeY = (y > HEIGHT / 2 ? -0.35 : 0.35) * r;
      const eyes = [0.16, 0.62].map((shift) => {
        const eyeX = inward * r * shift;
        return dot(eyeX, eyeY, r * 0.17, '#fff') + dot(eyeX + inward * r * 0.05, eyeY, r * 0.08, '#1c1822');
      });
      const body =
        `<circle r="${r}" fill="${colour}"/>` +
        `<ellipse rx="${r * 0.28}" ry="${r * 0.13}" fill="#fff" opacity=".4" ` +
        `transform="translate(${-r * 0.3} ${-r * 0.55}) rotate(-25)"/>` +
        `<g class="blink" style="animation-delay:-${any(0, 6).toFixed(0)}s">${eyes.join('')}</g>`;
      sprite(`squish ${pins}`, x, y, r * 2, r * 2, body, any(3, 5));
    }
  },
};

export const ink = {
  tint: '#2a2a30',
  seed: 1335447496,
  draw({ still, figure, sprite, any }) {
    still(flat('#ece5d6'));
    const blots = [
      [110, 150, 100, '#1f2a44'],
      [1100, 220, 80, '#b8323a'],
      [1080, 760, 125, '#1f2a44'],
      [120, 740, 85, '#1d7a80'],
    ];
    for (const [x, y, r, colour] of blots) {
      const count = 14;
      const corners = range(count).map((i) => {
        const angle = (i / count) * 6.283;
        const distance = r * (i % 2 ? any(0.95, 1.45) : any(0.65, 0.85));
        return [Math.cos(angle) * distance, Math.sin(angle) * distance];
      });
      const at = (point) => point.map((v) => v.toFixed(0)).join(' ');
      const middle = (a, b) => at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
      const curves = corners.map((p, i) => `Q${at(p)} ${middle(p, corners[(i + 1) % count])}`);
      const blot = `<path d="M${middle(corners[count - 1], corners[0])}${curves.join('')}Z" fill="${colour}"/>`;
      const splashes = many(16, () => {
        const angle = any(0, 6.283);
        const distance = r * any(1.3, 2.1);
        return dot(Math.cos(angle) * distance, Math.sin(angle) * distance, any(3, 13), colour);
      });
      const runs = many(3, (i) => {
        const length = (r * any(1.3, 2.1)).toFixed(0);
        return `<rect x="${(r * (i * 0.45 - 0.5)).toFixed(0)}" width="12" height="${length}" rx="6" fill="${colour}"/>`;
      });
      figure(pin(x), x, y, r * 4.5, r * 4.5, blot + splashes + runs);
      const drop = `<path d="M0-18C10-4 11 14 0 16C-11 14-10-4 0-18Z" fill="${colour}"/>`;
      for (const i of range(3))
        sprite(`drip ${pin(x)}`, x + r * (i * 0.45 - 0.5) + 6, y + r * 1.5, 24, 40, drop, any(5, 9));
    }
  },
};

export const city = {
  tint: '#141c38',
  seed: 1809095572,
  draw({ still, sprite, any, pick, random }) {
    still(gradient('#0a1230', '#394f86'));
    const shining = many(40, () => dot(any(-600, 600), any(-200, 200), any(1, 2.3), '#fff'));
    sprite('glow', 600, 200, WIDTH, 400, shining, 5);
    still(many(50, () => dot(any(0, WIDTH), any(0, 480), any(0.8, 1.8), '#fff', any(0.3, 0.8))));
    still('<circle cx="150" cy="150" r="56" fill="#f3ecd2"/><circle cx="174" cy="136" r="50" fill="#0e1736"/>');
    const plane =
      '<rect x="-24" y="-3" width="48" height="7" rx="3.5" fill="#9fb0d8"/>' +
      '<path d="M-6 0L-18-12H-10L8 0ZM-24-2L-28-11H-22L-16-2Z" fill="#9fb0d8"/>' +
      '<circle class="flash" cx="22" cy="7" r="4" fill="#ff5a4d"/>';
    sprite('fly', -40, 90, 70, 30, plane, 38);
    for (const i of range(24)) {
      const tall = i < 5 || i > 18;
      const floors = 3 + Math.floor(random() * 9) + (tall ? 5 : 0);
      const wall = pick(['#0d1734', '#111e42', '#15254f']);
      const height = floors * 50;
      still(`<rect x="${i * 50}" y="${HEIGHT - height}" width="50" height="${height}" fill="${wall}"/>`);
      for (const j of range(floors * 2)) {
        const x = i * 50 + (j % 2 ? 29 : 9);
        const y = 910 - (Math.floor(j / 2) + 1) * 50;
        const light = `width="12" height="18" rx="2" fill="${pick(['#ffd883', '#ffbf69', '#9fd6ff'])}"/>`;
        if (tall && random() < 0.13)
          sprite('window-light', x + 6, y + 9, 12, 18, `<rect x="-6" y="-9" ${light}`, any(7, 16));
        else if (random() < 0.42) still(`<rect x="${x}" y="${y}" ${light}`);
      }
    }
  },
};
