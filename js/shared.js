/* Numbers and easing used everywhere. */

export const N = 10; // the board is N by N cells
export const TAU = Math.PI * 2;

export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const ease = (p) => 1 - (1 - p) ** 3;
export const back = (p) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2;

// A stable pseudo-random number in [0, 1) for a given n: decorations stay put between frames.
export const hash = (n) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
