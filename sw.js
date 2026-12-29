/* Offline copy of the game. All files of one version live in one cache and are always served together,
   so an old page never meets a new script. Run `node scripts/stamp.mjs` after changing any of them. */

const VERSION = 'd698ed7b5c56';
const PREFIX = 'antitetris-';
const CACHE = PREFIX + VERSION;

// Everything the game needs, relative to this file, with the hash of each file. './' is index.html.
// Add a file as 'path': '' and stamp.
const SHELL = {
  './': 'sha256-r+BpyfHiUN5GjgLyShJBe8QkECNUIflEXX5SWBx/pq4=',
  'style.css': 'sha256-/q26CP1NzPnWWhty5AHR1jXclW/AaP3bQh0lT9g2Q7w=',
  'backdrops.css': 'sha256-vcFxxr1G6c2ouanN4mm2jRb5mthIFDRpQdfPMC2oCdQ=',
  'manifest.webmanifest': 'sha256-FD8aMUOrqTmnjPpT2XYhutJ0Bo29tUBZDzVZtvn6G1g=',
  'icons/apple-touch-icon.png': 'sha256-ZEb6p+6LN+aofeIRWu7BPvDQBGtYk2hmoIeK7V26jVY=',
  'icons/favicon-32.png': 'sha256-Sdt/pdmM5zMaFl2mxoln6vTtuQhbxXH6HaEP+w1zOac=',
  'icons/icon-192.png': 'sha256-PnxiB5h9ypJawge4ceA0QwqPCFgMDy3dZGUHuGYqVBk=',
  'icons/icon-512.png': 'sha256-u2883Yo87zoNVtj4JVSt+Wxlq8F62bLWXglpyraCX/U=',
  'icons/maskable-512.png': 'sha256-mRZZHFwNMgK4rPO9QvMdXdIx+3c2DkFW9SJk8eTMCQA=',
  'js/app.js': 'sha256-bLpCFjEGe8V2P+1caLtKgVybbJBamlesQ0AUJmcky5I=',
  'js/backdrops/classic.js': 'sha256-wRJTL/tVleXvDKzjy1WrC7gHSX7N00RqIkpokBo5ZOU=',
  'js/backdrops/craft.js': 'sha256-yq74X0jT9/Rc7yqIvTTu+j+smXyHJE/gVoME14Q0LC8=',
  'js/backdrops/index.js': 'sha256-RjZY8HVDRDlg8ntI1+wGBkpwmWKUpCmJPflfhIgvIR0=',
  'js/backdrops/kit.js': 'sha256-PYYsFbAABqCa/14i/UFhFKMxCbfBRIaYLySdu0DpgXA=',
  'js/backdrops/layer.js': 'sha256-gakTOPvD7nq4cApmBPIa7vzjYOD9U5JRW00B1nx8wCc=',
  'js/backdrops/nature.js': 'sha256-VIjM2N2kE1+TX25Q9pv9L6LmYB+oP9yz0tNhqhkbblw=',
  'js/backdrops/tech.js': 'sha256-hR809ksPLdAyTmKMWXZUHJPVNn8WGrH+k17POeFKd1k=',
  'js/board.js': 'sha256-3GmsdoBU7ecuInqnDavNqvKpXvvYUpP+yD34oRdrAhE=',
  'js/clock.js': 'sha256-vGKvJWFF4fm6+aA+Cje5V9j+lfQWqvNZAXbgj60Lkd0=',
  'js/draw.js': 'sha256-560I4qGTCGhFNGcCugf8I1/v8vQZrnIkOOctyjkmnao=',
  'js/gallery.js': 'sha256-at0pKce0eN5IClcYI0lmytYSO3EUwX1Ujmra5wYDxaA=',
  'js/i18n.js': 'sha256-DB2/2Dl9u+TKXDvLdD2EEAYa2TK/bhyHh5gDCi5Tqn4=',
  'js/input.js': 'sha256-kcOo5hOMCnhf0tcmUuMHtNhImvqIlFDBNaQh7IsYoaQ=',
  'js/install.js': 'sha256-tIqPWHV6A5ZB01xIZfzwgsTM5DBYOQ9pYZaV0I9clHs=',
  'js/match.js': 'sha256-P/Xpiy9pAwj+Eyln9zNvWgXjlEHLhPVVWfcPK97h3hk=',
  'js/offline.js': 'sha256-iKY69K1fD5boyH7EBrQSG+ZGSkhgea5zgjK67cTnDWc=',
  'js/play.js': 'sha256-P8JTFMbJF1W0HWotpRTGyC9aS4P92/zYtl+9qZJfbw4=',
  'js/rules.js': 'sha256-10gv2rqZ+4rb/jDznxg7w8A1aPgc8fdck3jSoJHhjyY=',
  'js/shared.js': 'sha256-9wFcttXUIlItdSEUL2gbkwCMDwU8bf+POzY4jBe1gt0=',
  'js/sound.js': 'sha256-zghTkl+GmnkfuAooRTz2C602dxXc1aHuiauNH/dq904=',
  'js/storage.js': 'sha256-Bd7wR4sztTOtc8ECgPd1XwegzwrTCaf4pugVHgHoi2o=',
  'js/themes/classic.js': 'sha256-V7WqwnX6C7Ls6xXQTy5aEKgSzTNWjgwPAIs2FIK4wjU=',
  'js/themes/craft.js': 'sha256-zvhIs6yaJX54Y/w6kPIKl7G6FZh0lJE/glsBpwwIaSk=',
  'js/themes/index.js': 'sha256-ayWMMfL4NaxAk0GDcmtWNLARnpT848zNJC/h2HTaewM=',
  'js/themes/nature.js': 'sha256-tdrn6lB+Ryp2AkUi5kXehifZu55VS1M4JIOG/gYP3SE=',
  'js/themes/sprite-theme.js': 'sha256-A8zPKjnkdwi6diGwPZzZpSJ4ImrzA2Q6Fy4CCCCpHpI=',
  'js/themes/tech.js': 'sha256-z7MAVX2i/DdTXxoPZ2hluWrowHNhDm++Sbci/iFTqhE=',
};

const HOME = new URL('./', self.location).href;
const FILES = new Map(
  Object.entries(SHELL).map(([path, integrity]) => [new URL(path, HOME).href, integrity]),
);

self.addEventListener('install', (event) => {
  // 'reload' skips the HTTP cache, which could still hold files of the previous version. The hashes catch
  // a server that is halfway through an update: then the installation fails and the browser retries later.
  const requests = [...FILES].map(([url, integrity]) => new Request(url, { cache: 'reload', integrity }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => names.filter((name) => name.startsWith(PREFIX) && name !== CACHE))
      .then((old) => Promise.all(old.map((name) => caches.delete(name)))),
  );
});

// The page sends this at its start, never in the middle of a game.
self.addEventListener('message', (event) => {
  if (event.data === 'activate') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  let file = url.origin + url.pathname;
  if (file === `${HOME}index.html`) file = HOME;
  if (!FILES.has(file)) return;
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(file))
      .then((cached) => cached ?? fetch(request)),
  );
});
