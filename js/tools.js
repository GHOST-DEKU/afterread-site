// Small helpers every other file uses. The files are plain scripts that share their names, loaded in the order index.html lists them.
/** The visitor asked for less movement: every part then shows one settled still. */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = (id) => document.getElementById(id);
const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const mix = (from, to, amount) => from + (to - from) * amount;
const smooth = (amount) => amount * amount * (3 - 2 * amount);
const TAU = Math.PI * 2;
const chance = (seed) => { const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return value - Math.floor(value); };
const newSheet = (width, height) => Object.assign(document.createElement('canvas'), { width, height });
const backOut = (t) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2; // arrives a little too far, then settles
const between = (ms, from, long) => smooth(clamp((ms - from) / long));

const idle = window.requestIdleCallback ?? ((work) => setTimeout(() => work({ timeRemaining: () => 8 }), 30));
