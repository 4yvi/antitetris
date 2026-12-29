/* Offline copy of the game. All files of one version live in one cache and are always served together,
   so an old page never meets a new script. Run `node scripts/stamp.mjs` after changing any of them. */

const VERSION = 'fc5c2cffc8ea';
const PREFIX = 'antitetris-';
const CACHE = PREFIX + VERSION;

// Everything the game needs, relative to this file, with the hash of each file. './' is index.html.
// Add a file as 'path': '' and stamp.
const SHELL = {
  './': 'sha256-yXMPYslY11WbYrG8+FMG9hYwiDmqYlSZMp9eGsJgarc=',
  'style.css': 'sha256-SGLbGvVY1ycw8nZ+iHZzENNF04xX1GaBPluPv6+m7fI=',
  'manifest.webmanifest': 'sha256-FD8aMUOrqTmnjPpT2XYhutJ0Bo29tUBZDzVZtvn6G1g=',
  'icons/apple-touch-icon.png': 'sha256-ZEb6p+6LN+aofeIRWu7BPvDQBGtYk2hmoIeK7V26jVY=',
  'icons/favicon-32.png': 'sha256-Sdt/pdmM5zMaFl2mxoln6vTtuQhbxXH6HaEP+w1zOac=',
  'icons/icon-192.png': 'sha256-PnxiB5h9ypJawge4ceA0QwqPCFgMDy3dZGUHuGYqVBk=',
  'icons/icon-512.png': 'sha256-u2883Yo87zoNVtj4JVSt+Wxlq8F62bLWXglpyraCX/U=',
  'icons/maskable-512.png': 'sha256-mRZZHFwNMgK4rPO9QvMdXdIx+3c2DkFW9SJk8eTMCQA=',
  'js/app.js': 'sha256-uYSwCzDXDQCYayGWgmjweLyxtA8J9Jvn3sDu7AbCDns=',
  'js/board.js': 'sha256-0BJIS/oNkSmK+9reulWl3zfNnB4npAU4r2fRKHih1Q4=',
  'js/clock.js': 'sha256-vGKvJWFF4fm6+aA+Cje5V9j+lfQWqvNZAXbgj60Lkd0=',
  'js/draw.js': 'sha256-560I4qGTCGhFNGcCugf8I1/v8vQZrnIkOOctyjkmnao=',
  'js/gallery.js': 'sha256-at0pKce0eN5IClcYI0lmytYSO3EUwX1Ujmra5wYDxaA=',
  'js/i18n.js': 'sha256-sVUjzMqx7i3iBLdA+aJb4U2iCVBHusVFhuOv+Vz7QGg=',
  'js/input.js': 'sha256-Sh7HNddj0kzDCA0Q5Gl4Zz43PCdppgKclXS22uP+JwY=',
  'js/install.js': 'sha256-tIqPWHV6A5ZB01xIZfzwgsTM5DBYOQ9pYZaV0I9clHs=',
  'js/offline.js': 'sha256-iKY69K1fD5boyH7EBrQSG+ZGSkhgea5zgjK67cTnDWc=',
  'js/play.js': 'sha256-wM/e2pYHaUuSWdDGliqN5IVR3oYZ1cKhBtIMmlLBOJo=',
  'js/rules.js': 'sha256-TP1aMBBYj6XOOkGOPbUPhyA01izYqpZTE32ZlvA9iQ4=',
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
