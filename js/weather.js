// A shower passes over the book: you can go on reading without a signal. Then it clears, and a rainbow stands over the hills.
/** How hard it rains and how clear the rainbow is (both 0 to 1), `ms` after the book has come into view. */
function weatherAt(ms, shown) {
	if (calm.matches) return { rain: 0, bow: shown };
	return { rain: (between(ms, 500, 1100) - between(ms, 6000, 1800)) * shown, bow: between(ms, 6800, 2400) * shown };
}

const BOW = ['#e7795c', '#f2a65e', '#f7d774', '#8fc79a', '#6fa8d6', '#9a86c4'];
/** Behind the boat: the air turns grey, and later the rainbow comes. */
function riverWeatherFar(g, s, { rain, bow }, shore) {
	if (rain) { g.fillStyle = `rgba(92,108,134,${0.34 * rain})`; g.fillRect(-40, 0, s.w + 80, s.h); }
	if (!bow) return;
	const band = s.h * 0.011, wide = Math.min(s.w * 0.46, s.h * 0.44);
	g.save(); g.lineWidth = band + 0.6; g.globalAlpha = 0.42 * bow;
	BOW.forEach((colour, i) => { g.strokeStyle = colour; g.beginPath(); g.arc(s.w * 0.42, shore, wide - i * band, Math.PI, TAU); g.stroke(); });
	g.restore();
}
/** In front of the boat: the drops, and where they hit the water. */
function riverRain(g, s, rain, shore) {
	if (!rain) return;
	const drops = Math.round((s.narrow ? 70 : 130) * rain);
	g.save(); g.strokeStyle = '#f2f7fb'; g.lineWidth = s.narrow ? 1.1 : 1.4; g.globalAlpha = 0.55 * rain;
	g.beginPath();
	for (let i = 0; i < drops; i++) {
		const fast = 0.75 + 0.5 * chance(i + 9), long = s.h * 0.035 * fast, y = (s.now / 620 * fast + chance(i + 400)) % 1 * (s.h + long) - long, x = chance(i * 3 + 500) * s.w * 1.15 - y * 0.12;
		g.moveTo(x, y); g.lineTo(x - long * 0.12, y + long);
	}
	g.stroke(); g.beginPath();
	for (let i = 0; i < 22; i++) {
		const beat = s.now / 520 + chance(i + 700), age = beat % 1, at = Math.floor(beat) * 31 + i, near = chance(at + 3), wide = mix(3, 13, near) * age;
		const x = chance(at) * s.w, y = mix(shore, s.h * 0.92, near);
		g.moveTo(x + wide, y); g.ellipse(x, y, wide, wide * 0.25, 0, 0, TAU);
	}
	g.stroke(); g.restore();
}
