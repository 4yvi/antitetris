/* The scenes behind the window. They are drawn as text, so no browser is needed. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { THEME_IDS } from '../js/themes/index.js';
import { BACKDROPS, drawScene } from '../js/backdrops/index.js';
import { COVERED } from '../js/backdrops/layer.js';

test('every theme has a window colour and a scene that is the same every time', () => {
  assert.deepEqual(Object.keys(BACKDROPS).sort(), [...THEME_IDS].sort());
  for (const id of THEME_IDS) {
    assert.match(BACKDROPS[id].tint, /^#[0-9a-f]{6}$/, id);
    const scene = drawScene(id);
    assert.ok(scene.still && scene.parts, id);
    assert.doesNotMatch(scene.still + scene.parts, /NaN|undefined|null/, id);
    assert.deepEqual(drawScene(id), scene, id);
  }
  // No scene is made exactly where style.css lets the window cover the screen.
  const style = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  assert.ok(style.includes(`@media ${COVERED} {`));
});
