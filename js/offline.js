/* Registers the service worker. A new version found during play waits; it is switched on at the next start,
   before the visitor touches anything. */

// The browser may switch workers much later than asked. A reload is welcome only right after the start.
const START_MS = 2000;

/** Resolves when the worker has finished installing: true if it is ready, false if it failed. */
const installed = (worker) =>
  new Promise((resolve) => {
    const check = () => {
      if (worker.state !== 'installing') resolve(worker.state !== 'redundant');
    };
    worker.addEventListener('statechange', check);
    check();
  });

export async function startOffline() {
  if (!('serviceWorker' in navigator)) return;
  const { serviceWorker } = navigator;
  const started = performance.now();
  let touched = false;
  for (const type of ['pointerdown', 'keydown'])
    addEventListener(type, () => (touched = true), { once: true, capture: true });
  const justStarted = () => !touched && performance.now() - started < START_MS;
  try {
    const { waiting, installing } = await serviceWorker.register('./sw.js', { updateViaCache: 'none' });
    const next = waiting ?? installing;
    if (!next || !serviceWorker.controller) return; // nothing new, or the very first visit
    if (!(await installed(next)) || !justStarted()) return;
    // Switched too late: play on. This page has loaded all its modules and needs nothing from the old cache.
    serviceWorker.addEventListener('controllerchange', () => justStarted() && location.reload(), {
      once: true,
    });
    next.postMessage('activate');
  } catch {
    // Private mode or plain http: the game works, just not offline.
  }
}
