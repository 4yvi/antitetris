/* Scenes for the themes of js/themes/nature.js. */
import { HEIGHT, WIDTH, dot, flat, gradient, line, many, pin, place, polygon, range, swell } from './kit.js';

const FULL = [WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT]; // a sprite as large as the scene

export const cats = {
  tint: '#3a2627',
  seed: 1919737302,
  ground: true,
  draw({ still, sprite, spread, any }) {
    still(gradient('#c98a7c', '#8f5a55'));
    const paw =
      '<ellipse cy="9" rx="17" ry="14"/><ellipse cx="-20" cy="-9" rx="6.5" ry="9"/>' +
      '<ellipse cx="-7" cy="-18" rx="6.5" ry="9.5"/><ellipse cx="7" cy="-18" rx="6.5" ry="9.5"/>' +
      '<ellipse cx="20" cy="-9" rx="6.5" ry="9"/>';
    spread(9, 7, 0.16, (x, y) =>
      still(place(x, y, any(-35, 35), any(0.7, 1.05), paw, 'fill="#ffd9c7" opacity=".3"')),
    );
    const eyes =
      '<ellipse cx="-27" cy="-72" rx="9" ry="12" fill="#f6e27a"/>' +
      '<ellipse cx="27" cy="-72" rx="9" ry="12" fill="#f6e27a"/>' +
      '<ellipse cx="-27" cy="-72" rx="3" ry="10" fill="#1c1518"/>' +
      '<ellipse cx="27" cy="-72" rx="3" ry="10" fill="#1c1518"/>';
    const looking = [
      [90, 1.5, '#3b2a33'],
      [1090, 1.75, '#e8a765'],
      [330, 1, '#e9ddd0'],
      [860, 1.05, '#59637a'],
    ];
    for (const [x, scale, fur] of looking) {
      const cat =
        `<path d="M-70 0V-95L-62-150L-28-118H28L62-150L70-95V0Z" fill="${fur}"/>` +
        `<g class="blink" style="animation-delay:-${any(0, 6).toFixed(0)}s">${eyes}</g>`;
      const y = 905 - 80 * scale;
      sprite('peek', x, y, 150 * scale, 170 * scale, place(0, 80 * scale, 0, scale, cat), any(9, 15));
    }
  },
};

export const planets = {
  tint: '#14182e',
  seed: 121807486,
  draw({ still, figure, sprite, any }) {
    still(gradient('#050816', '#131a3a'));
    still(many(110, () => dot(any(0, WIDTH), any(0, HEIGHT), any(0.6, 1.8), '#fff', any(0.2, 0.7))));
    for (const i of range(3)) {
      const stars = many(26, () => dot(any(-600, 600), any(-450, 450), any(1.2, 2.6), '#fff'));
      sprite('glow', ...FULL, stars, 4 + i * 1.7);
    }
    const comet =
      '<path d="M-100-8L90 0L-100 8Z" fill="#cfe6ff" opacity=".45"/><circle cx="90" r="6" fill="#fff"/>';
    sprite('comet', 300, 60, 220, 60, comet, 16);
    sprite('bob pin-right', 985, 800, 70, 70, dot(0, 0, 30, '#5fae8b') + dot(-9, -8, 8, '#7fcaa6'), 13);
    const moon = dot(0, 0, 44, '#b9bccb') + dot(-14, -12, 9, '#8f93a6') + dot(16, 14, 12, '#8f93a6');
    sprite('spin pin-left', 150, 170, 96, 96, moon, 60);
    figure(
      'pin-right',
      1110,
      150,
      400,
      400,
      '<circle r="190" fill="#d98b52"/>' +
        '<path d="M-180-55q180 55 368 0M-188 20q190 60 376 6M-165 95q165 45 330 4" ' +
        'stroke="#b56a3c" stroke-width="24" fill="none"/>' +
        '<path d="M0-190a190 190 0 0 1 0 380a240 240 0 0 0 0-380" fill="#0006"/>',
    );
    figure(
      'pin-left',
      70,
      800,
      540,
      320,
      '<circle r="150" fill="#4b77b8"/><ellipse rx="260" ry="48" fill="none" stroke="#cfd9ee" ' +
        'stroke-width="13" opacity=".7" transform="rotate(-18)"/>',
    );
  },
};

export const lava = {
  tint: '#2b1410',
  seed: -713673578,
  draw({ still, sprite, drop, net, any, pick, side }) {
    still(gradient('#160807', '#2b0c08'));
    net(9, 7, 38, (corners) => {
      const stone = pick(['#1d0d0b', '#24100d', '#180a09']);
      const crack = pick(['#ff7a2a', '#e2471b', '#8a2412', '#5a1a10']);
      const width = any(2, 6).toFixed(1);
      still(
        polygon(corners, stone, `stroke="${crack}" stroke-width="${width}" stroke-linejoin="round"`),
      );
    });
    still(
      '<defs><linearGradient id="heat" x2="0" y2="1">' +
        '<stop offset=".55" stop-color="#ff5a1a" stop-opacity="0"/>' +
        '<stop offset="1" stop-color="#ff7a22" stop-opacity=".6"/></linearGradient></defs>',
      flat('url(#heat)'),
    );
    for (const i of range(2)) {
      const cracks = many(9, (j) => {
        const start = [side(j, 0, 260) - 600, any(-450, 400)];
        const end = [start[0] + any(-120, 120), start[1] + any(50, 130)];
        return line([start, end], '#ffb347', 5, 'stroke-linecap="round"');
      });
      sprite('glow', ...FULL, cracks, 5 + i * 2.4);
    }
    for (const i of range(22)) {
      const x = side(i, 0, 260);
      const spark = dot(0, 0, any(2, 5.5), pick(['#ffb347', '#ff7a2a', '#ffe08a']));
      drop(`rise ${pin(x)}`, x, 14, spark, any(7, 17));
    }
  },
};

export const ice = {
  tint: '#1a3347',
  seed: -1748554533,
  ground: true,
  draw({ still, figure, drop, any }) {
    still(gradient('#2a5f8c', '#8fc3de'));
    // Drawn around the middle of the bottom edge of each iceberg.
    const left = [
      ['-170 0,-170 -340,-60 -430,20 -300,110 -240,180 0', '#d5ecf6'],
      ['-60 -430,20 -300,0 0,-90 0', '#a9d3e8'],
    ];
    const right = [
      ['-180 0,-110 -260,0 -400,90 -310,180 -360,180 0', '#c6e4f2'],
      ['0 -400,90 -310,70 0,-40 0', '#93c4de'],
    ];
    const iceberg = (faces) => {
      const sides = faces.map(([corners, colour]) => `<polygon points="${corners}" fill="${colour}"/>`);
      return `<g transform="translate(0 220)">${sides.join('')}</g>`;
    };
    figure('pin-left', 150, 680, 360, 440, iceberg(left));
    figure('pin-right', 1040, 680, 360, 440, iceberg(right));
    const ray = '<path d="M0-22V22M-7-17L0-10L7-17M-7 17L0 10L7 17"/>';
    const flake = [0, 60, 120].map((angle) => `<g transform="rotate(${angle})">${ray}</g>`).join('');
    const look = 'stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"';
    for (let i = 0; i < 30; i++) {
      const x = any(0, WIDTH);
      drop('fall-turn', x, 50, place(0, 0, any(0, 60), any(0.35, 1), flake, look), any(14, 32));
    }
  },
};

export const garden = {
  tint: '#22381f',
  seed: -1891589527,
  ground: true,
  draw({ still, sprite, any, pick }) {
    still(gradient('#8cc6d8', '#cfe3b4', '#5f9a4c'));
    still(swell(690, 40, 600, '#4f8f45'), swell(790, 34, 400, '#37733a'));
    for (const i of range(24)) {
      const x = i * 52 + any(-14, 14);
      const height = any(60, 170) + (i < 5 || i > 18 ? 90 : 0);
      const colour = pick(['#f2789a', '#ffd34f', '#fff', '#b07be0', '#ff8f4d']);
      const top = 20 - height / 2;
      const petals = many(
        6,
        (q) => `<ellipse cy="-15" rx="8.5" ry="13" fill="${colour}" transform="rotate(${q * 60})"/>`,
      );
      const stem = [
        [0, height / 2 + 20],
        [0, top],
      ];
      const bloom = `${petals}<circle r="8" fill="#f4b52e"/>`;
      const flower = line(stem, '#255a2c', 5) + place(0, top, any(0, 70), any(0.8, 1.35), bloom);
      sprite('sway', x, 880 - height / 2, 90, height + 40, flower, any(4, 7));
    }
    const butterflies = [
      ['#ff8f4d', 220],
      ['#fff', 420],
      ['#b07be0', 120],
    ];
    butterflies.forEach(([colour, y], i) => {
      const butterfly =
        `<g class="flap"><path d="M0 0C-8-34-34-24-26-4C-34 12-14 24 0 4Z" fill="${colour}"/>` +
        `<path d="M0 0C8-34 34-24 26-4C34 12 14 24 0 4Z" fill="${colour}"/></g>` +
        '<rect x="-2.5" y="-12" width="5" height="24" rx="2.5" fill="#3a2a22"/>';
      sprite('fly', -40, y, 70, 60, butterfly, 26 + i * 9);
    });
  },
};

export const ocean = {
  tint: '#0e2c3d',
  seed: 2068519184,
  ground: true,
  draw({ still, sprite, drop, any, pick, random }) {
    still(gradient('#1c86a8', '#0b4568', '#062338'));
    const rays = [
      [180, 120],
      [420, 90],
      [760, 130],
      [1010, 100],
    ];
    for (const [x, width] of rays) {
      const corners = [
        [x, 0],
        [x + width, 0],
        [x + width * 2.4 - 160, HEIGHT],
        [x - width - 160, HEIGHT],
      ];
      still(polygon(corners, '#bff1ff', 'opacity=".07"'));
    }
    for (let i = 0; i < 34; i++) {
      const r = any(4, 20);
      const x = random() < 0.5 ? any(0, 200) : any(1000, WIDTH);
      const shine = (-r * 0.35).toFixed(0);
      const bubble =
        `<circle r="${r.toFixed(0)}" fill="#fff" fill-opacity=".08" ` +
        'stroke="#c9f3ff" stroke-opacity=".6" stroke-width="2"/>' +
        `<circle cx="${shine}" cy="${shine}" r="${(r * 0.2).toFixed(0)}" fill="#fff" fill-opacity=".6"/>`;
      drop(`rise ${pin(x)}`, x, 46, bubble, any(9, 24));
    }
    for (const i of range(15)) {
      const x = i < 8 ? i * 30 + 5 : WIDTH - (i - 8) * 32 - 5;
      const height = any(150, 380);
      const half = (height / 2).toFixed(0);
      const curve = `q${any(20, 40).toFixed(0)} ${(-height / 4).toFixed(0)} 0 ${-half}`;
      const weed =
        `<path d="M0 ${half}${curve}t0 ${(8 - height / 2).toFixed(0)}" fill="none" ` +
        `stroke="${pick(['#0f7a6b', '#15605f', '#2b9a72'])}" stroke-width="15" stroke-linecap="round"/>`;
      sprite(`sway ${pin(x)}`, x, HEIGHT - height / 2, 110, height, weed, any(6, 11));
    }
    const fish = [
      [70, '#ffb347', 1, 34],
      [190, '#ff7f8f', 0.7, 46],
      [470, '#ffe066', 0.8, 40],
      [820, '#8fe0ff', 1.1, 52],
    ];
    fish.forEach(([y, colour, scale, seconds], i) => {
      const back = i % 2 === 1;
      const body =
        `<g transform="scale(${back ? -scale : scale} ${scale})">` +
        `<path d="M-46-20L-22 0L-46 20Z" fill="${colour}"/><ellipse rx="32" ry="20" fill="${colour}"/>` +
        '<circle cx="17" cy="-5" r="4.5" fill="#123"/></g>';
      sprite(back ? 'fly back' : 'fly', -70, y, 110, 70, body, seconds);
    });
  },
};
