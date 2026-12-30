// What happens on the water in each part of the page, and how the boat gets from one to the next.
/** Where the shared articles lie waiting: across the window, and how far out (0 at this bank, 1 at the other). */
const RIVER_MOORED = { wide: [[0.2, 0.22], [0.47, 0], [0.69, 0.5]], narrow: [[0.27, 0.02], [0.64, 0.3], [0.2, 0.62]] };
const RIVER_SHARE = 1700; // one is under way at a time
/** A link opens into its article under the field, folds into a paper boat, lands, and waits. `away` (0 to 1): they sail on. */
function riverShares(g, s, unit, base, away) {
	const boatW = s.narrow ? Math.min(s.w * 0.46, s.h * 0.26) : Math.min(s.w * 0.25, s.h * 0.4), ratio = stills.card0.height / stills.card0.width, room = riverRoomTop({ ...s, part: 1 }) + 78;
	const free = base + RIVER_SAILS * unit - boatW * 0.55 - room; // the sky between the field and the nearest boat
	const cardW = Math.min(s.w * (s.narrow ? 0.46 : 0.2), free * 0.95 / ratio), cardH = cardW * ratio, sky = { x: s.w * 0.5, y: room + cardH * 0.52 };
	const spots = RIVER_MOORED[s.narrow ? 'narrow' : 'wide'], ours = CARDS.map((name, i) => ({ card: stills[name], spot: spots[i], i, u: guests.length && s.ms - i * RIVER_SHARE < 650 ? -1 : s.ms - i * RIVER_SHARE }));
	const theirs = guests.slice(-3).map(({ card, at }, i) => { const n = Math.max(0, guests.length - 3) + i; return { card, spot: spots[(n + 1) % 3], i: n, u: (calm.matches ? 1e5 : s.now - at) + 550 }; });
	for (const { spot, u } of theirs) for (const boat of ours) if (boat.spot === spot) boat.gone = clamp((u - 1300) / 1200); // ours makes way for theirs
	const all = [...ours, ...theirs].filter(({ u, gone }) => u > 0 && !(gone >= 1));
	all.sort((a, b) => (a.u > 2750) === (b.u > 2750) ? b.spot[1] - a.spot[1] : a.u > 2750 ? -1 : 1); // the far ones first, the one in the air last
	for (const { card, spot: [across, far], i, u, gone = 0 } of all) {
		const size = boatW * mix(1, 0.4, far), come = smooth(clamp((u - 550) / 380)), fold = glide(clamp((u - 1200) / 850)), way = glide(clamp((u - 1400) / 1350)), ride = u - 2750;
		const water = base + mix(RIVER_SAILS + 3, RIVER_SHORE + 6, far) * unit, side = Math.sign(across - 0.5) || 1;
		// One curve from the sky to the water: outwards first, then down; it dips when it lands, and settles.
		const dip = ride > 0 ? Math.exp(-ride / 520) * Math.sin(ride / 150) * size * 0.05 : 0, bob = Math.sin(s.now / 1100 + i * 2) * size * 0.01 * way;
		const x = mix(sky.x, s.w * across, way) + side * Math.sin(way * Math.PI) * size * 0.16 - (away + gone * 0.7) * s.w * (0.5 + across), y = mix(sky.y, water - size * 0.13, way ** 1.35) + bob + dip;
		if (ride > 0) { // its picture in the water
			g.save(); g.globalAlpha = 0.24 * clamp(ride / 500); g.translate(x, water + size * 0.06); g.scale(1, -0.4); riverPaper(g, card, cardW, size, 1); g.restore();
			riverSplash(g, x, water, size * 0.7, ride / 1800);
		}
		g.save(); g.globalAlpha = clamp(come * 2); g.translate(x, y - (1 - come) * cardH * 0.3); g.rotate(-0.03 * (1 - way) + Math.sin(way * TAU) * 0.13 * side + Math.sin(s.now / 1300 + i * 2) * 0.02 * way); g.scale(mix(0.5, 1, come), mix(0.5, 1, come));
		if (come) riverPaper(g, card, cardW, size, fold); g.restore();
	}
}
/** The address that stands in the field while our own three play. */
const linkShown = (ms) => { const i = Math.floor(ms / RIVER_SHARE); return !guests.length && i < LINKS.length && ms % RIVER_SHARE < 650 ? `https://…/${LINKS[i]}` : ''; };

/** Three gulls, by day only. */
function riverGulls(g, s) {
	const highest = riverRoomTop(s);
	g.strokeStyle = '#fffaf0'; g.lineCap = 'round'; g.lineJoin = 'round';
	for (let i = 0; i < 3; i++) {
		const go = (s.ms / 52000 + 0.08 + i * 0.06 + chance(i) * 0.03) % 1, size = s.h * (0.013 + 0.007 * chance(i + 4)), flap = Math.sin(s.ms / 300 + i * 2) * size * 0.55;
		const x = s.w * mix(-0.1, 1.1, go), y = highest + s.h * 0.04 * chance(i + 8) + Math.sin(s.ms / 1300 + i) * size;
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
		const x = s.w * mix(0.03, 0.98, chance(i * 5 + 2)) + Math.sin(s.ms / 2300 + i) * size * 2, y = mix(ridge + s.h * 0.12, highest, go);
		g.save(); g.globalAlpha = s.shown * Math.min(1, go * 6, (1 - go) * 6);
		riverLantern(g, x, y, size, s.ms + i * 300);
		g.translate(x, s.water); g.scale(1, 0.34); riverGlow(g, 0, 0, size * 9, '255,190,95', 0.34); g.restore(); // its light on the water
	}
}

/** Where the free room for the boat starts: at the hills under the title, later under the words. */
function riverRoomTop(s) {
	if (s.part === 0) return riverHorizon(s.w, s.h) + s.h * 0.012;
	const last = passages[s.part]?.letters.at(-1);
	if (last) return last.y + last.size * 1.05;
	const end = $('end'), lowest = s.narrow ? end.lastElementChild : end.lastElementChild.previousElementSibling; // on a wide screen the note stands beside the boat
	return lowest.getBoundingClientRect().bottom - end.getBoundingClientRect().bottom + s.h + 14; // as it stands when the page is at its end
}

/* One boat for the whole journey. Where it is in each part: across the window, how large, and how far out. */
const RIVER_WAY = {
	wide: [[0.5, 1.22, 0], [0.88, 0.34, 0.75], [0.6, 1, 0], [0.24, 0.86, 0], [0.5, 1, 0], [0.66, 1, 0]],
	narrow: [[0.5, 1.12, 0], [0.84, 0.32, 0.8], [0.64, 0.8, 0], [0.36, 0.7, 0], [0.5, 1, 0], [0.68, 1, 0]]
};
const RIVER_SAILS_OF = ['reading', 'reading', 'book', 'marking', 'turning', 'turning'], riverClock = { part: 0, from: null };
const RIVER_STILL = [0, 9000, 4200, 6000, 9000, 9000]; // the moment shown when less movement is asked for

/** Which part we are in, how far we are on the way to the next (0 to 1), and since when. */
function riverWhere(s) {
	const last = document.documentElement.scrollHeight - innerHeight, stops = [...passages.map(({ section }) => section.offsetTop), Math.min($('end').offsetTop, last)];
	const from = Math.max(0, stops.findLastIndex((stop, i) => flow.y >= stop - high * (i ? 0.32 : 0))), leaves = stops[from] + high * 0.5, next = stops[from + 1];
	let go = next === undefined ? 0 : smooth(clamp((flow.y - leaves) / (next - high * 0.32 - leaves)));
	if (calm.matches) go = Math.round(go);
	const part = go > 0.5 ? from + 1 : from;
	for (const line of $('end').children) line.style.opacity = clamp((line.getBoundingClientRect().top - 58) / 20); // on a short screen the first lines leave before they reach the bar
	if (part !== riverClock.part) Object.assign(riverClock, { part, from: null });
	if (flow.y > stops[part] - high * 0.34) riverClock.from ??= s.now;
	passages.forEach(({ stage }, i) => stage.style.setProperty('--here', i ? smooth(clamp((flow.y - stops[i]) / high * 4.4 + 1.35)) : 1)); // words settle into the sky
	return { from, go, part, ms: calm.matches ? RIVER_STILL[part] : riverClock.from === null ? 0 : s.now - riverClock.from };
}

/** The painted water moves: rows of it slide a little sideways, slower and less at the far bank. */
function riverMoves(g, w, base, unit, now) {
	const density = groundCanvas.width / w, rows = 22, from = RIVER_SHORE + 2, each = (344 - from) / rows * unit;
	for (let i = 0; i < rows; i++) {
		const near = i / rows, y = base + from * unit + i * each, slip = (Math.sin(now / 1100 + i * 0.65) + 0.5 * Math.sin(now / 1700 - i * 1.08)) * mix(0.4, 1.3, near) * unit * Math.min(1, near * 5) * Math.min(1, (1 - near) * 5);
		g.drawImage(groundCanvas, 0, y * density, groundCanvas.width, each * density, slip - 5, y, w + 10, each + 0.6);
	}
}

function riverJourney(g, s) {
	const at = flow.y / high, tall = riverTall(s.w, s.h) * riverNear(at), unit = tall / RIVER_HIGH, base = s.h - tall, gust = calm.matches ? 0 : riverFeelWind(), now = calm.matches ? 0 : s.now;
	const { from, go, part, ms } = riverWhere(s), to = Math.min(5, from + 1), whole = (document.documentElement.scrollHeight - innerHeight) / high, hour = riverHour(flow.y / high, whole);
	const day = clamp(4.4 - hour), night = clamp((hour - 5.3) / 0.7), lamp = clamp((hour - 4.6) / 1.2);
	if (!calm.matches) riverMoves(g, s.w, base, unit, now);
	riverGlitter(g, s.w, base, unit, hour, now);
	riverRings(g, base, unit, s.now);
	if (night) riverTwinkle(g, { ...s, now }, night);
	g.save(); g.translate(-sway.x * 20, 0); // what is on the water is nearer than the hills
	if (day) riverGulls(g, { ...s, ms: now, part, shown: day });
	if (night) riverSkyLanterns(g, { ...s, ms: now, part, shown: night, water: base + 312 * unit }, base + 165 * unit);
	if (part === 2) { // the whale comes up once while the book opens, and again much later
		const at = ms % 16000, up = (between(at, 1500, 1700) - between(at, 6400, 1900)) * (from === 2 ? 1 - clamp(go * 2.4) : 1), far = s.narrow ? 0.3 : 0.5;
		riverWhale(g, s.w * (s.narrow ? 0.2 : 0.25), base + mix(RIVER_SAILS, RIVER_SHORE, far) * unit, s.narrow ? s.w * 0.24 : s.h * 0.29, up, now);
	}
	// our boat
	const way = RIVER_WAY[s.narrow ? 'narrow' : 'wide'], water = base + RIVER_SAILS * unit, roomOf = (i) => Math.min(s.w * (s.narrow ? 0.7 : 0.31), Math.max(s.h < 520 ? 56 : 100, (water - riverRoomTop({ ...s, part: i })) / 1.61));
	const out = from === 3 ? Math.sin(go * Math.PI) : 0; // before the line comes back, the boat has been far away
	const [x, size, far] = way[from].map((value, i) => mix(value, way[to][i], go)), scale = size * (1 - 0.8 * out), depth = mix(far, 0.95, out), w = mix(roomOf(from), roomOf(to), go) * scale;
	if (part === 3 && kept.at === null && (ms > LINE_WAITS || calm.matches)) keepLine(0, false);
	const now0 = s.now, kind = RIVER_SAILS_OF[part], changes = RIVER_SAILS_OF[from] !== RIVER_SAILS_OF[to], swing = changes ? go : kind === 'turning' ? riverTurn(part === 5 ? 1e5 : ms) : 0;
	const filmMs = part === 5 ? 1e5 : kind === 'reading' ? now : ms, marked = part === 3 && lineFlight(now0).fly;
	const boatX = s.w * x, middle = s.narrow ? clamp(boatX, w * 0.72, s.w - w * 0.72) : boatX, long = (s.w * 0.95 - middle + w / 2) * (1 - 0.8 * out);
	const flag = (pen, place) => (marked ? riverStreamer(pen, place, now, marked, long, s.narrow ? 'narrow' : 'wide') : riverPennant(pen, place, now));
	const boat = () => riverBoat(g, riverPaintSail(kind, filmMs, lamp, now0), { x: middle, y: base + mix(RIVER_SAILS, RIVER_SHORE + 6, depth) * unit, w, h: w * RIVER_SAIL.height / RIVER_SAIL.width, ms: now, gust, deep: 19 * unit * scale, turn: swing, flag, lamp });
	boat();
	if (part === 1 || (from === 1 && go < 1)) riverShares(g, { ...s, now, ms: part === 1 ? ms : 1e5 }, unit, base, from === 1 ? go : 0);
	g.restore();
	riverNearBank(g, s, at, hour);
	if (lamp) riverFireflies(g, { ...s, now }, lamp);
	placeForm(part === 1 && go < (from === 1 ? 0.3 : 1), riverRoomTop({ ...s, part: 1 }) + 8, calm.matches ? '' : linkShown(ms));
	const sailH = w * RIVER_SAIL.height / RIVER_SAIL.width;
	placeLines(part === 3 && (from === 3 ? go < 0.2 : go > 0.9), middle - w / 2 - sway.x * 20, base + mix(RIVER_SAILS, RIVER_SHORE + 6, depth) * unit - sailH - w * 0.1425, w, sailH);
	return true;
}

/* ---------- Small lives: rings where you touch the water, stars that twinkle, fireflies after sunset ---------- */
const rings = [];
function touchWater(x, y, isTap) {
	const last = rings.at(-1);
	if (calm.matches || (!isTap && last && Math.hypot(x - last.x, y - last.y) < 70)) return;
	rings.push({ x, y, at: performance.now(), size: isTap ? 1.6 : 1 });
	if (rings.length > 14) rings.shift();
}
addEventListener('pointermove', (event) => { if (event.pointerType === 'mouse') touchWater(event.clientX, event.clientY, false); }, { passive: true });
addEventListener('pointerdown', (event) => touchWater(event.clientX, event.clientY, true), { passive: true });
function riverRings(g, base, unit, now) {
	const shore = base + (RIVER_SHORE + 4) * unit, bank = base + 346 * unit;
	g.strokeStyle = '#fff'; g.lineWidth = 1.3;
	for (const { x, y, at, size } of rings) {
		const age = (now - at) / 1900;
		if (age < 0 || age > 1 || y < shore || y > bank) continue;
		const near = mix(0.35, 1, (y - shore) / (bank - shore)); // further out they look smaller and flatter
		for (const late of [0, 0.22]) {
			const go = clamp((age - late) / (1 - late)); if (!go) continue;
			g.globalAlpha = 0.5 * (1 - go) ** 1.5; g.beginPath(); g.ellipse(x, y, 58 * size * near * Math.sqrt(go), 11 * size * near * Math.sqrt(go), 0, 0, TAU); g.stroke();
		}
	}
	g.globalAlpha = 1;
}
function riverTwinkle(g, s, shown) {
	g.fillStyle = '#fffaeb';
	for (let i = 0; i < 26; i++) {
		const light = Math.max(0, Math.sin(s.now / (700 + 900 * chance(i + 5)) + i * 2.3)) ** 3, size = 1 + 1.1 * chance(i + 60);
		g.globalAlpha = 0.9 * light * shown; g.beginPath(); g.arc(chance(i * 3 + 200) * s.w, chance(i * 7 + 210) * s.h * 0.36, size, 0, TAU); g.fill();
	}
	g.globalAlpha = 1;
}
function riverFireflies(g, s, shown) {
	for (let i = 0; i < 12; i++) {
		const x = (chance(i + 300) + s.now / 90000 * (0.5 + chance(i))) % 1 * s.w + Math.sin(s.now / 1700 + i * 2) * 26, y = s.h * (0.8 + 0.15 * chance(i + 320)) + Math.sin(s.now / 1300 + i * 3) * 14;
		const light = Math.max(0, Math.sin(s.now / 1100 + i * 1.9)) * shown;
		if (light > 0.02) { riverGlow(g, x, y, 13, '255,232,140', 0.85 * light); g.globalAlpha = light; g.fillStyle = '#fff3b8'; g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill(); g.globalAlpha = 1; }
	}
}

/* ---------- Our own bank: reeds and flowers close by, soft because the eye rests on the boat ---------- */
const BANK = { sheet: null, size: '', soft: 3 };
function bankSheet(w, h) {
	const size = [w, h].join();
	if (BANK.size === size) return BANK.sheet;
	const wide = Math.round(w * 1.5 / BANK.soft), high = Math.round(h * 0.2 / BANK.soft), sharp = newSheet(wide, high), g = sharp.getContext('2d');
	g.fillStyle = g.strokeStyle = '#12241f'; g.lineCap = 'round';
	g.fillRect(0, high * 0.86, wide, high);
	const thick = clamp(w / 1200, 0.55, 1.2);
	for (let i = 0; i < Math.round(wide / 4); i++) {
		const x = chance(i + 3) * wide, tuft = 0.5 + 0.5 * Math.sin(x / wide * TAU * 3 + 1), tall = high * (0.12 + 0.56 * tuft * chance(i + 40)), lean = (chance(i + 80) - 0.4) * tall * 0.5;
		for (const round of [-wide, 0, wide]) { // it repeats sideways without a seam
			g.lineWidth = (1 + 1.8 * chance(i + 11)) * thick;
			g.beginPath(); g.moveTo(x + round, high); g.quadraticCurveTo(x + round, high - tall * 0.6, x + round + lean, high * 0.9 - tall); g.stroke();
			if (i % 13) continue;
			g.fillStyle = ['#f7c65b', '#f3efe2', '#e7795c'][i / 13 % 3]; g.beginPath(); g.arc(x + round + lean, high * 0.9 - tall, (2 + 1.6 * chance(i + 7)) * thick, 0, TAU); g.fill();
		}
	}
	// Out of focus: many faint copies, each a little to one side.
	const sheet = newSheet(wide, high), soft = sheet.getContext('2d'), copies = 24;
	for (let i = 0; i < copies; i++) { soft.globalAlpha = 1 / (i + 1); const far = 2.4 * Math.sqrt((i + 0.5) / copies), turn = i * 2.4; soft.drawImage(sharp, Math.cos(turn) * far, Math.sin(turn) * far); }
	return Object.assign(BANK, { sheet, size }).sheet;
}
/** It passes faster than the far bank, as things close by do, and it goes dark with the evening. */
function riverNearBank(g, s, at, hour) {
	const sheet = bankSheet(s.w, s.h), wide = sheet.width * BANK.soft, high = sheet.height * BANK.soft, x = -((at * s.w * 0.55 + sway.x * 46 + 60) % wide);
	for (const left of [x, x + wide]) if (left < s.w) g.drawImage(sheet, left, s.h - high * (0.8 - 0.1 * clamp(hour / 2)), wide, high);
	const dark = Math.max(0.72 * clamp(1 - at * 2), clamp((hour - 3.6) / 2) * 0.6); // also under the first line, which stands on this bank
	if (!dark) return;
	const shade = g.createLinearGradient(0, s.h - high * 0.7, 0, s.h);
	shade.addColorStop(0, 'rgba(10,14,34,0)'); shade.addColorStop(1, `rgba(10,14,34,${dark})`);
	g.fillStyle = shade; g.fillRect(0, s.h - high * 0.7, s.w, high * 0.7);
}
