/* Every theme by id, in gallery order. The first one is the default. Names live in i18n.js. */
import { city, glass, ink, jelly, neon } from './classic.js';
import { bricks, candy, knit, origami, stained, sushi, wood } from './craft.js';
import { cats, garden, ice, lava, ocean, planets } from './nature.js';
import { blueprint, circuit, gems, matrix, memphis, pixel, vinyl } from './tech.js';

export const THEMES = {
  matrix,
  cats,
  planets,
  bricks,
  lava,
  ice,
  garden,
  ocean,
  sushi,
  knit,
  stained,
  origami,
  circuit,
  wood,
  memphis,
  vinyl,
  blueprint,
  gems,
  pixel,
  candy,
  neon,
  glass,
  jelly,
  ink,
  city,
};

export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = THEME_IDS[0];
export const isTheme = (id) => typeof id === 'string' && Object.hasOwn(THEMES, id);
