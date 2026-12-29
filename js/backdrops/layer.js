/* Shows the scene of the chosen theme behind the window and colours the window to match. */
import { BACKDROPS, drawScene } from './index.js';
import { HEIGHT, WIDTH } from './kit.js';

// Here the window covers the whole screen, so no scene is made. The same condition as in style.css.
export const COVERED = '(max-width: 700px), (max-height: 520px)';

export function createBackdrop(layer) {
  const covered = matchMedia(COVERED);
  const themeColour = document.querySelector('meta[name="theme-color"]');
  const drawn = new Map(); // scenes seen before
  let theme;
  let turn = 0;

  function makeScene(id) {
    if (!drawn.has(id)) drawn.set(id, drawScene(id));
    const { still, parts } = drawn.get(id);
    const size = `viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}"`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" ${size}>${still}</svg>`;
    const scene = document.createElement('div');
    scene.className = BACKDROPS[id].ground ? 'scene ground' : 'scene';
    scene.innerHTML = `<img alt="" />${parts}`;
    scene.firstChild.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    return scene;
  }

  async function update() {
    const mine = ++turn;
    if (covered.matches) {
      layer.replaceChildren();
      return;
    }
    const scene = makeScene(theme);
    await scene.firstChild.decode().catch(() => {}); // the picture is ready before it fades in
    if (mine !== turn) return; // another theme was chosen meanwhile

    // If the last scene is still fading in, it is shown in full at once: never more than two at a time.
    const last = layer.lastElementChild;
    last?.getAnimations().forEach((fade) => fade.finish());
    while (layer.firstChild !== last) layer.firstChild.remove();
    layer.append(scene);
    await Promise.allSettled(scene.getAnimations().map((fade) => fade.finished));
    last?.remove();
  }

  covered.addEventListener('change', update);

  return {
    show(id) {
      if (id === theme) return;
      theme = id;
      const { tint } = BACKDROPS[id];
      document.documentElement.style.setProperty('--tint', tint);
      themeColour.content = tint;
      update();
    },
  };
}
