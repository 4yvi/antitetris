/* Stamps sw.js: a hash next to every offline file, and a version made of the whole list,
   so it changes exactly when the visitors need a new copy.
     node scripts/stamp.mjs           update sw.js
     node scripts/stamp.mjs --check   only check, exit code 1 if it is out of date */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url);
const WORKER = new URL('sw.js', ROOT);
const VERSION_LINE = /const VERSION = '[^']*';/;
const SHELL_BLOCK = /const SHELL = \{[^}]*\}/;
const SHELL_ENTRY = /'([^']+)': '[^']*'/g;

const sha256 = (data, encoding) => createHash('sha256').update(data).digest(encoding);
const toFile = (path) => (path === './' ? 'index.html' : path);

export const readWorker = () => readFileSync(WORKER, 'utf8');

/** Paths of the offline files, relative to the project folder. */
export const shellFiles = (worker = readWorker()) =>
  [...worker.match(SHELL_BLOCK)[0].matchAll(SHELL_ENTRY)].map(([, path]) => toFile(path));

/** The text sw.js should have for the current files. */
export function stamp(worker = readWorker()) {
  const entry = (_, path) =>
    `'${path}': 'sha256-${sha256(readFileSync(new URL(toFile(path), ROOT)), 'base64')}'`;
  const listed = worker.replace(SHELL_BLOCK, (block) => block.replace(SHELL_ENTRY, entry));
  const version = sha256(listed.replace(VERSION_LINE, ''), 'hex').slice(0, 12);
  return listed.replace(VERSION_LINE, `const VERSION = '${version}';`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const worker = readWorker();
  const stamped = stamp(worker);
  if (stamped === worker) {
    console.log('sw.js is up to date');
  } else if (process.argv.includes('--check')) {
    console.error('sw.js is out of date. Run: node scripts/stamp.mjs');
    process.exitCode = 1;
  } else {
    writeFileSync(WORKER, stamped);
    console.log(`sw.js stamped: ${stamped.match(VERSION_LINE)[0]}`);
  }
}
