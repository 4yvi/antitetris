/* The time of the current frame, shared by the board and the themes. */

export let now = 0;
export const setNow = (ms) => {
  now = ms;
};

// The visitor asked the system for less motion.
export const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
