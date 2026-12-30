// What happens on the water in each part of the page, and how the boat gets from one to the next.
/** Where the shared articles lie waiting: across the window, and how far out (0 at this bank, 1 at the other). */
const RIVER_MOORED = { wide: [[0.17, 0.3], [0.42, 0.02], [0.6, 0.55]], narrow: [[0.27, 0.02], [0.64, 0.3], [0.2, 0.62]] };
const RIVER_SHARE = 2700; // one is under way at a time
/** A link you share or paste opens into its article up in the sky, folds into a paper boat, lands, and waits. `away` (0 to 1): they sail on. */
function riverShares(g, s, unit, base, away) {
	const boatW = s.narrow ? Math.min(s.w * 0.44, s.h * 0.26) : s.w * 0.2, ratio = stills.card0.height / stills.card0.width, room = riverRoomTop({ ...s, part: 1 });
	const free = base + RIVER_SAILS * unit - boatW * 0.55 - room; // the sky between the words and the nearest boat
	const cardW = s.narrow ? Math.min(s.w * 0.5, free * 0.9 / ratio) : Math.min(s.w * 0.21, s.h * 0.33), cardH = cardW * ratio;
	const sky = { x: s.w * (s.narrow ? 0.5 : 0.76), y: s.narrow ? room + cardH * 0.56 : Math.max(96, s.h * 0.12) + cardH / 2 };
	const all = RIVER_MOORED[s.narrow ? 'narrow' : 'wide'].map((spot, i) => ({ spot, i, u: s.ms - i * RIVER_SHARE })).filter(({ u }) => u > 0);
	all.sort((a, b) => (a.u > 3000) === (b.u > 3000) ? b.spot[1] - a.spot[1] : a.u > 3000 ? -1 : 1); // the far ones first, the one in the air last
	for (const { spot: [across, far], i, u } of all) {
		const card = stills[CARDS[i]], size = boatW * mix(1, 0.4, far), link = linkAt(u / 1.5), come = smooth(link.open), fall = smooth(clamp((u - 1650) / 1350)), fold = smooth(clamp((u - 1650) / 900));
		const water = base + mix(RIVER_SAILS + 3, RIVER_SHORE + 6, far) * unit, ride = u - 3000, bob = Math.sin(s.now / 1100 + i * 2) * size * 0.01 * fall;
		const x = mix(sky.x, s.w * across, fall ** 1.6) - away * s.w * (0.5 + across), y = mix(sky.y, water - size * 0.13, fall) + bob;
		if (ride > 0) { // its picture in the water
			g.save(); g.globalAlpha = 0.24 * clamp(ride / 500); g.translate(x, water + size * 0.06); g.scale(1, -0.4); riverPaper(g, card, cardW, size, 1); g.restore();
			riverSplash(g, x, water, size * 0.7, ride / 1800);
		}
		g.save(); g.globalAlpha = clamp(come * 2); g.translate(x, y); g.rotate(-0.03 * (1 - fall) + Math.sin(fall * Math.PI) * 0.16 * (i % 2 ? 1 : -1) + Math.sin(s.now / 1300 + i * 2) * 0.02 * fall); g.scale(mix(0.7, 1, come), mix(0.7, 1, come));
		if (come) riverPaper(g, card, cardW, size, fold); g.restore();
		linkField(g, sky.x, sky.y, cardW * 1.45, i, link, '"Alegreya Sans"', AMBER, '#1b2444');
	}
}

/** Three gulls, by day only. */
function riverGulls(g, s) {
	const highest = s.narrow ? riverRoomTop(s) : s.h * 0.11;
	g.strokeStyle = '#fffaf0'; g.lineCap = 'round'; g.lineJoin = 'round';
	for (let i = 0; i < 3; i++) {
		const go = (s.ms / 52000 + 0.08 + i * 0.06 + chance(i) * 0.03) % 1, size = s.h * (0.013 + 0.007 * chance(i + 4)), flap = Math.sin(s.ms / 300 + i * 2) * size * 0.55;
		const x = s.w * mix(s.narrow ? -0.1 : 0.5, 1.1, go), y = highest + s.h * 0.04 * chance(i + 8) + Math.sin(s.ms / 1300 + i) * size;
		g.lineWidth = size * 0.17; g.globalAlpha = Math.min(1, go * 10, (1 - go) * 10) * s.shown;
		g.beginPath(); g.moveTo(x - size, y - flap); g.quadraticCurveTo(x - size * 0.4, y - size * 0.3, x, y + size * 0.12);
		g.quadraticCurveTo(x + size * 0.4, y - size * 0.3, x + size, y - flap); g.stroke();
	}
	g.globalAlpha = 1;
}

/** Paper lanterns rise over the night river: a few always, more for every line that was kept. */
function riverSkyLanterns(g, s, ridge) {
	const count = 4 + Math.min(10, document.querySelectorAll('#kept span').length * 2), highest = riverRoomTop(s) + s.h * 0.03;
	for (let i = 0; i < count; i++) {
		const go = (s.ms / (44000 + 9000 * chance(i)) + chance(i * 3 + 1)) % 1, size = s.h * mix(0.007, 0.017, chance(i + 20) ** 2);
		const x = s.w * mix(s.narrow ? 0.03 : 0.51, 0.98, chance(i * 5 + 2)) + Math.sin(s.ms / 2300 + i) * size * 2, y = mix(ridge + s.h * 0.12, highest, go);
		g.save(); g.globalAlpha = s.shown * Math.min(1, go * 6, (1 - go) * 6);
		riverLantern(g, x, y, size, s.ms + i * 300); g.restore();
	}
}

/** Where the free room for the boat starts: on a tall screen, under the words. */
function riverRoomTop(s) {
	if (!s.narrow) return Math.max(84, s.h * 0.095);
	const last = passages[s.part]?.letters.at(-1);
	if (last) return Math.max(s.top, last.y + last.size * 1.1);
	const end = document.getElementById('end');
	return Math.max(s.top, end.lastElementChild.getBoundingClientRect().bottom - end.getBoundingClientRect().bottom + s.h + 14); // as it stands when the page is at its end
}

/* One boat for the whole journey. Where it is in each part: across the window, how large, and how far out. */
const RIVER_WAY = {
	wide: [[0.75, 1, 0], [0.88, 0.4, 0.75], [0.75, 1, 0], [0.75, 1, 0], [0.75, 1, 0], [0.75, 1, 0]],
	narrow: [[0.5, 1, 0], [0.82, 0.4, 0.75], [0.66, 0.7, 0], [0.5, 1, 0], [0.5, 1, 0], [0.68, 1, 0]] // at the end, beside the share button
};
const RIVER_SAILS_OF = ['reading', 'reading', 'book', 'marking', 'turning', 'turning'], riverClock = { part: 0, from: null };
const RIVER_STILL = [0, 9000, 4200, 6000, 9000, 9000]; // the moment shown when less movement is asked for

/** Which part we are in, how far we are on the way to the next (0 to 1), and since when. */
function riverWhere(s) {
	const last = document.documentElement.scrollHeight - innerHeight, stops = [...passages.map(({ section }) => section.offsetTop), Math.min($('end').offsetTop, last)];
	const from = Math.max(0, stops.findLastIndex((stop, i) => scrollY >= stop - high * (i ? 0.32 : 0))), leaves = stops[from] + high * 0.5, next = stops[from + 1];
	let go = next === undefined ? 0 : smooth(clamp((scrollY - leaves) / (next - high * 0.32 - leaves)));
	if (calm.matches) go = Math.round(go);
	const part = go > 0.5 ? from + 1 : from;
	for (const line of $('end').children) line.style.opacity = clamp((line.getBoundingClientRect().top - 58) / 20); // on a short screen the first lines leave before they reach the bar
	if (part !== riverClock.part) Object.assign(riverClock, { part, from: null });
	if (scrollY > stops[part] - high * 0.34) riverClock.from ??= s.now;
	passages.forEach(({ stage }, i) => stage.style.setProperty('--here', i ? smooth(clamp((scrollY - stops[i]) / high * 4.4 + 1.35)) : 1)); // words settle into the sky
	return { from, go, part, ms: calm.matches ? RIVER_STILL[part] : riverClock.from === null ? 0 : s.now - riverClock.from };
}

function riverJourney(g, s) {
	const tall = riverTall(s.w, s.h), unit = tall / RIVER_HIGH, base = s.h - tall, gust = calm.matches ? 0 : riverFeelWind(), now = calm.matches ? 0 : s.now;
	const { from, go, part, ms } = riverWhere(s), to = Math.min(5, from + 1), whole = (document.documentElement.scrollHeight - innerHeight) / high, hour = riverHour(scrollY / high, whole);
	const day = clamp(4.4 - hour), night = clamp((hour - 5.3) / 0.7), lamp = clamp((hour - 4.6) / 1.2);
	riverGlitter(g, s.w, base, unit, hour, now);
	if (day) riverGulls(g, { ...s, ms: now, part, shown: day });
	if (night) riverSkyLanterns(g, { ...s, ms: now, part, shown: night }, base + 165 * unit);
	if (part === 2) { // the whale comes up once while the book opens, and again much later
		const at = ms % 16000, up = (between(at, 1500, 1700) - between(at, 6400, 1900)) * (from === 2 ? 1 - clamp(go * 2.4) : 1), far = s.narrow ? 0.3 : 0.5;
		riverWhale(g, s.w * (s.narrow ? 0.2 : 0.3), base + mix(RIVER_SAILS, RIVER_SHORE, far) * unit, s.narrow ? s.w * 0.24 : s.h * 0.29, up, now);
	}
	// our boat
	const way = RIVER_WAY[s.narrow ? 'narrow' : 'wide'], water = base + RIVER_SAILS * unit, roomOf = (i) => Math.min(s.w * (s.narrow ? 0.7 : 0.31), Math.max(100, (water - riverRoomTop({ ...s, part: i })) / 1.61));
	const out = from === 3 ? Math.sin(go * Math.PI) : 0; // before the line comes back, the boat has been far away
	const [x, size, far] = way[from].map((value, i) => mix(value, way[to][i], go)), scale = size * (1 - 0.8 * out), depth = mix(far, 0.95, out), w = mix(roomOf(from), roomOf(to), go) * scale;
	const kind = RIVER_SAILS_OF[part], changes = RIVER_SAILS_OF[from] !== RIVER_SAILS_OF[to], swing = changes ? go : kind === 'turning' ? riverTurn(part === 5 ? 1e5 : ms) : 0;
	const filmMs = part === 5 ? 1e5 : kind === 'reading' ? now : ms, marked = part === 3 && riverMarking(ms).fly;
	const flag = (pen, place) => (marked ? riverLineFlag(pen, place, now, marked) : riverPennant(pen, place, now));
	const boat = () => riverBoat(g, riverPaintSail(kind, filmMs, lamp), { x: s.narrow ? Math.min(s.w * x, s.w - w * 0.72) : s.w * x, y: base + mix(RIVER_SAILS, RIVER_SHORE + 6, depth) * unit, w, h: w * RIVER_SAIL.height / RIVER_SAIL.width, ms: now, gust, deep: 19 * unit * scale, turn: swing, flag, lamp });
	boat();
	if (part === 1 || (from === 1 && go < 1)) riverShares(g, { ...s, now, ms: part === 1 ? ms : 1e5 }, unit, base, from === 1 ? go : 0);
	return true;
}
