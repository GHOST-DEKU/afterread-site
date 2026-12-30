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
const between = (ms, from, long) => smooth(clamp((ms - from) / long));

const idle = window.requestIdleCallback ?? ((work) => setTimeout(() => work({ timeRemaining: () => 8 }), 30));
/** Slow at both ends, for things that travel. */
const glide = (t) => t * t * t * (t * (6 * t - 15) + 10);
/** The river follows the scrolling softly, so a mouse wheel's steps are not felt. `y` is where it is by now. */
const flow = { y: scrollY, at: 0 };
function follow(now) {
	const passed = Math.min(64, now - flow.at); flow.at = now;
	flow.y = calm.matches || Math.abs(scrollY - flow.y) < 0.4 ? scrollY : flow.y + (scrollY - flow.y) * (1 - Math.exp(-passed / 95));
	return flow.y !== scrollY;
}
