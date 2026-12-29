/* The scene behind the window for every theme, by the id of the theme. No DOM here.
     tint    the colour of the window, dark enough for white text
     seed    all random choices of the scene
     ground  true if a wide screen should cut only the top off, never the bottom
     draw    draws with the kit from kit.js */
import { createKit } from './kit.js';
import { city, glass, ink, jelly, neon } from './classic.js';
import { bricks, candy, knit, origami, stained, sushi, wood } from './craft.js';
import { cats, garden, ice, lava, ocean, planets } from './nature.js';
import { blueprint, circuit, gems, matrix, memphis, pixel, vinyl } from './tech.js';

export const BACKDROPS = {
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

/** Draws a scene: { still, parts }, both SVG markup. */
export function drawScene(id) {
  const { seed, draw } = BACKDROPS[id];
  const kit = createKit(seed);
  draw(kit);
  return kit.finish();
}
