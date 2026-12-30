// The boat, its sail and its flag, the paper boats and the whale.
/* ---------- What each sail shows ---------- */
const RIVER_SAIL = Object.assign(document.createElement('canvas'), { width: 585, height: 740 }); // as wide as a photograph of the app
const RIVER_CLOTH = { reading: '#fffaf0', book: '#fffaf0', marking: '#fffaf0', turning: '#fff0d8', evening: '#ffe2ae' }; // evening light, then a lantern's, on the sail

/** Where a line stands on the sail while three are there to choose from. */
const LINE_SIZE = 38, LINE_ROW = 56, lineTop = (i) => 158 + i * 188;
const lineFace = (size) => `400 ${size}px ${FACE}`;

const RIVER_FILMS = {
	reading(g, ms) { // the article, read slowly downwards and up again
		const way = 0.5 - 0.5 * Math.cos(Math.max(0, ms - 900) / 9000), cover = 132; // above it the photograph is still pale
		g.drawImage(stills.page, 0, -mix(cover, stills.page.height - RIVER_SAIL.height, way));
	},
	book(g, ms, now) { // the leaves turn towards the mast; a corner lifts where a tap turns the next one
		leafAlone(ms);
		const book = bookNow(now), { w, h } = BOOK;
		g.drawImage(book.open, 0, 0, w, h); bookLeaf(g, book);
		if (book.leaf) return;
		const curl = 78 + 16 * Math.sin(now / 420);
		g.fillStyle = 'rgba(20,24,50,.3)'; g.beginPath(); g.moveTo(w - curl * 1.25, h); g.lineTo(w, h - curl * 1.25); g.lineTo(w, h); g.fill();
		g.fillStyle = '#efe3c8'; g.beginPath(); g.moveTo(w - curl, h); g.lineTo(w, h - curl); g.lineTo(w - curl * 0.86, h - curl * 0.86); g.fill();
	},
	marking(g, ms, now) { // three lines; the marker runs over the one that is tapped
		const { ink } = lineFlight(now);
		g.font = lineFace(LINE_SIZE);
		LINES.forEach(({ rows }, i) => rows.forEach((words, row) => {
			const y = lineTop(i) + row * LINE_ROW, isKept = i === kept.line && ink, part = isKept ? clamp(ink * 2 - row) : kept.over === i || kept.at === null ? 1 : 0;
			const asks = kept.over === i ? 0.5 : 0.42 * Math.max(0, Math.sin(now / 520 - i * 1.25)); // a pale marker passes over them, one after another: tap me
			g.fillStyle = isKept ? AMBER : `rgba(247,198,91,${asks})`; g.fillRect(36, y - LINE_SIZE * 0.84, (g.measureText(words).width + 20) * part, LINE_SIZE * 1.24);
			g.fillStyle = ink > 0.9 && !isKept ? '#2b1c0888' : '#2b1c08'; g.fillText(words, 46, y);
		}));
	},
	turning(g, ms, now) { // the kept line comes back unfinished, with three endings; after the right one the sail swings round and it is whole
		const size = 70, row = 108, up = 208, { large } = LINES[kept.line];
		if (riverTurn(ms) >= 0.5) {
			g.font = lineFace(size);
			large.forEach((words, i) => {
				g.fillStyle = AMBER; g.fillRect(34, up + i * row - size * 0.82, (Math.min(g.measureText(words).width, 520) + 24) * clamp(riverMarkedAgain(ms) * large.length - i), size * 1.16);
				g.fillStyle = '#2b1c08'; g.fillText(words, 46, up + i * row, 520);
			});
			return;
		}
		g.font = lineFace(size);
		large.slice(0, 2).forEach((words, i) => { g.fillStyle = '#2b1c08'; g.fillText(words, 46, 150 + i * row, 520); });
		g.font = lineFace(42);
		LINES.forEach((_, place) => {
			const line = choiceAt(place), y = 420 + place * 98, words = endingOf(line), isWrong = recall.wrong.has(line), isRight = ms > 0 && line === kept.line;
			g.globalAlpha = isWrong ? 0.4 : 1;
			g.fillStyle = isRight ? AMBER : isWrong ? '#d9d3c4' : `rgba(247,198,91,${0.34 + 0.2 * Math.max(0, Math.sin(now / 520 - place * 1.25))})`;
			g.beginPath(); g.roundRect(34, y - 52, 517, 78, 14); g.fill();
			g.fillStyle = '#2b1c08'; g.fillText(words, 58, y, 470);
			if (isWrong) g.fillRect(56, y - 15, Math.min(g.measureText(words).width, 470) + 4, 4);
			g.globalAlpha = 1;
		});
	},
};
const riverTurn = (ms) => between(ms, 350, 1000);
const riverMarkedAgain = (ms) => clamp((ms - 1450) / 1300);

function riverPaintSail(kind, ms, lamp, now) {
	const g = RIVER_SAIL.getContext('2d');
	g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, RIVER_SAIL.width, RIVER_SAIL.height);
	RIVER_FILMS[kind](g, ms, now);
	if (kind === 'reading') riverHem(g);
	g.globalCompositeOperation = 'multiply'; g.fillStyle = lamp > 0.6 ? RIVER_CLOTH.evening : RIVER_CLOTH[kind]; g.fillRect(0, 0, RIVER_SAIL.width, RIVER_SAIL.height);
	return RIVER_SAIL;
}

/** The text pales before the cloth ends, so no line is cut through. */
function riverHem(g) {
	const { width, height } = RIVER_SAIL, pale = g.createLinearGradient(0, height - 110, 0, height - 20);
	pale.addColorStop(0, 'rgba(255,255,255,0)'); pale.addColorStop(1, '#fff');
	g.fillStyle = pale; g.fillRect(0, height - 110, width, 110);
}

/** The kept line as a long strip of amber cloth, in one row, or in two where the window is narrow. */
const lineCloths = {};
const lineCloth = (shape) => lineCloths[shape + kept.line] ||= (() => {
	const { rows } = LINES[kept.line], shown = shape === 'wide' ? [rows.join(' ')] : rows;
	const size = 80, row = 116, face = lineFace(size), ruler = newSheet(1, 1).getContext('2d'); ruler.font = face;
	const cloth = newSheet(Math.ceil(Math.max(...shown.map((words) => ruler.measureText(words).width))) + 130, row * shown.length + 24), g = cloth.getContext('2d');
	g.fillStyle = AMBER; g.beginPath(); g.moveTo(0, 0); g.lineTo(cloth.width, 0); g.lineTo(cloth.width - 46, cloth.height / 2); g.lineTo(cloth.width, cloth.height); g.lineTo(0, cloth.height); g.fill(); // a swallow's tail
	g.fillStyle = '#2b1c08'; g.font = face; shown.forEach((words, i) => g.fillText(words, 40, 90 + i * row));
	return cloth;
})();

/* ---------- Boats ---------- */
const riverWind = { y: 0, gust: 0 }; // scrolling fast is wind in the sail
function riverFeelWind() {
	const moved = Math.abs(flow.y - riverWind.y) / innerHeight;
	riverWind.y = flow.y; riverWind.gust = Math.max(riverWind.gust * 0.95, Math.min(1, moved * 6));
	return riverWind.gust;
}

/** Cloth in the wind. `top` and `foot` say where its edges are at t, 0 at the mast and 1 at the free end.
 * It is cut into upright strips that lean with the wave, inside one smooth outline, so neither letters nor edges show steps. */
function riverCloth(g, picture, x, w, top, foot, strips, hollow = 0) {
	// Each strip reaches under the next, so no seam shows.
	const slice = picture.width / strips, each = w / strips;
	g.save(); riverOutline(g, x, w, top, foot, hollow); g.clip();
	for (let i = 0; i < strips; i++) {
		const t = i / strips, next = (i + 1) / strips, y = top(t), tall = foot(t) - y, lean = (top(next) + foot(next) - y - foot(t)) / 2 / each;
		g.save(); g.transform(1, lean, 0, 1, x + i * each, y);
		g.drawImage(picture, i * slice, 0, Math.min(slice * 1.5, picture.width - i * slice), picture.height, 0, -1.5, each * Math.min(1.5, (picture.width - i * slice) / slice), tall + 3); g.restore();
	}
	g.restore();
}
/** `hollow`: how far the free edge curves inwards, as a part of the width. */
function riverOutline(g, x, w, top, foot, hollow = 0) {
	const steps = Math.max(8, Math.min(40, Math.round(w / 8)));
	g.beginPath(); g.moveTo(x, top(0));
	for (let i = 1; i <= steps; i++) g.lineTo(x + w * i / steps, top(i / steps));
	g.quadraticCurveTo(x + w * (1 - hollow * 2), (top(1) + foot(1)) / 2, x + w, foot(1));
	for (let i = steps - 1; i >= 0; i--) g.lineTo(x + w * i / steps, foot(i / steps));
	g.closePath();
}

/** The hull: a slender wooden boat, plank over plank, with a pale edge that catches the light. `lift` is its height above the water, more or less. */
function riverHull(g, w, lift) {
	const edge = (low) => { g.moveTo(-w * 0.7, -lift * (2.05 - low)); g.quadraticCurveTo(-w * 0.04, lift * (0.42 + low), w * 0.77, -lift * (2.6 - low)); };
	const wood = g.createLinearGradient(0, -lift * 2, 0, lift * 0.65);
	wood.addColorStop(0, '#c9743f'); wood.addColorStop(0.45, '#93452f'); wood.addColorStop(0.8, '#5a2830'); wood.addColorStop(1, '#2a1a2e');
	g.save(); g.fillStyle = wood; g.beginPath(); edge(0);
	g.bezierCurveTo(w * 0.7, -lift * 0.7, w * 0.56, lift * 0.55, w * 0.34, lift * 0.62); g.lineTo(-w * 0.42, lift * 0.62);
	g.bezierCurveTo(-w * 0.58, lift * 0.56, -w * 0.67, -lift * 0.6, -w * 0.7, -lift * 2.05); g.fill(); g.clip();
	for (const low of [0.62, 1.08, 1.5]) {
		g.strokeStyle = 'rgba(40,16,30,.5)'; g.lineWidth = lift * 0.07; g.beginPath(); edge(low); g.stroke();
		g.strokeStyle = 'rgba(255,205,150,.32)'; g.lineWidth = lift * 0.05; g.beginPath(); edge(low + 0.07); g.stroke();
	}
	const shine = g.createLinearGradient(-w * 0.7, 0, w * 0.77, 0); // the bow is turned to the light
	shine.addColorStop(0, 'rgba(20,14,44,.42)'); shine.addColorStop(0.55, 'rgba(20,14,44,0)'); shine.addColorStop(1, 'rgba(255,196,120,.34)');
	g.fillStyle = shine; g.fillRect(-w, -lift * 3, w * 2, lift * 4); g.restore();
	g.strokeStyle = '#fff1d6'; g.lineWidth = lift * 0.2; g.lineCap = 'round'; g.beginPath(); edge(0.04); g.stroke();
	g.strokeStyle = AMBER; g.lineWidth = lift * 0.09; g.beginPath(); edge(0.27); g.stroke();
}
/** The small sail at the back, over the reader. */
function riverSmallSail(g, w, h, boom, lift, wind) {
	const mast = -w * 0.515, up = -h * 0.94 - boom, low = -boom - lift * 2.1, out = -w * 0.7;
	const cloth = g.createLinearGradient(out, 0, mast, 0); cloth.addColorStop(0, '#f08c66'); cloth.addColorStop(1, '#b8473f');
	g.fillStyle = cloth; g.beginPath(); g.moveTo(mast, up); g.quadraticCurveTo(mix(out, mast, 0.42) - w * 0.012 * wind, mix(up, low, 0.55), out, low); g.quadraticCurveTo(mix(out, mast, 0.5), low - lift * 0.35, mast, low + lift * 0.1); g.fill();
}

/** Someone reading at the back of the boat; `s` is as tall as their body. */
function riverReader(g, x, y, s) {
	const page = (side) => { g.beginPath(); g.moveTo(x + s * 0.44, y - s * 0.4); g.lineTo(x + s * (0.44 + side * 0.3), y - s * 0.73); g.lineTo(x + s * (0.44 + side * 0.25), y - s * 0.33); g.fill(); };
	g.fillStyle = '#e7795c'; g.beginPath(); g.moveTo(x - s * 0.34, y); g.quadraticCurveTo(x - s * 0.34, y - s, x, y - s);
	g.quadraticCurveTo(x + s * 0.3, y - s * 0.8, x + s * 0.3, y); g.fill();
	g.fillStyle = '#f3c9a5'; g.beginPath(); g.arc(x + s * 0.06, y - s * 1.2, s * 0.26, 0, TAU); g.fill();
	g.fillStyle = '#2b2338'; g.beginPath(); g.arc(x + s * 0.01, y - s * 1.27, s * 0.28, Math.PI * 0.75, Math.PI * 1.95); g.fill();
	g.fillStyle = '#fffaf0'; page(-1); page(1);
}

function riverLantern(g, x, y, s, ms) {
	riverGlow(g, x, y, s * (8 + 0.4 * Math.sin(ms / 230)), '255,190,95', 0.8);
	g.fillStyle = '#ffe3a1'; g.beginPath(); g.roundRect(x - s * 0.4, y - s * 0.55, s * 0.8, s * 1.1, s * 0.25); g.fill();
	g.fillStyle = '#2b2338'; g.fillRect(x - s * 0.45, y - s * 0.72, s * 0.9, s * 0.2); g.fillRect(x - s * 0.45, y + s * 0.5, s * 0.9, s * 0.16);
}

/** The boat upside down in the water, in rows that slide apart: the hull, then the bright sail. */
function riverReflection(g, picture, w, lift, deep, ms) {
	const rows = 16, row = deep / rows;
	for (let i = 0; i < rows; i++) {
		const t = i / rows, slip = Math.sin(ms / 520 + i * 1.1) * (1 + i * 0.7) * w * 0.004, y = lift * 0.55 + i * row;
		if (i < 6) { g.globalAlpha = 0.5 * (1 - t); g.fillStyle = '#5a2830'; g.fillRect(-w * (0.5 + i * 0.03) + slip, y, w * (1.02 + i * 0.065), row * 0.86); }
		else { g.globalAlpha = 0.42 * (1 - t); g.drawImage(picture, 0, picture.height * (1 - (i - 5) * 0.06), picture.width, picture.height * 0.06, -w / 2 + slip, y, w, row * 0.86); }
	}
	g.globalAlpha = 1;
}

function riverWake(g, w, lift, ms, gust) {
	g.fillStyle = '#fff';
	for (let i = 0; i < 9; i++) {
		const run = (ms / 2600 * (1 + gust) + i / 9) % 1, side = i % 2 ? 1 : -1;
		g.globalAlpha = 0.6 * Math.sin(run * Math.PI);
		g.beginPath(); g.ellipse(side * w * (0.3 + run * 0.55), lift * (0.6 + (i % 4) * 0.24), w * (0.05 + 0.08 * run), Math.max(0.8, lift * 0.045), 0, 0, TAU); g.fill();
	}
	g.globalAlpha = 1;
}

/** Our boat. `b` = { x, y: the waterline, w, h: the sail, ms, gust, deep: water below it, turn: of the sail, flag: draws it, lamp: 0 to 1 }. */
function riverBoat(g, picture, b) {
	const { w, h, ms, gust } = b, lift = w * 0.075, boom = lift * 1.9, wind = 0.5 + 0.5 * Math.sin(ms / 1700) + gust * 1.6;
	const ripple = (t) => Math.sin(ms / 300 - t * 6) * h * (0.003 + 0.008 * gust) * t;
	const top = (t) => -h - boom - h * 0.02 * t + Math.sin(t * Math.PI) * h * 0.012 + ripple(t);
	const foot = (t) => -boom - Math.sin(t * Math.PI) * h * (0.035 + 0.025 * wind) + ripple(t) * 0.6;
	const mast = -w / 2, sail = w * Math.max(0.03, Math.abs(Math.cos(b.turn * Math.PI))), seen = g.globalAlpha;
	g.save(); g.translate(b.x, b.y + Math.sin(ms / 700) * w * 0.006);
	if (seen === 1) riverReflection(g, picture, w, lift, b.deep, ms);
	g.rotate(Math.sin(ms / 1100) * 0.012 + gust * 0.045);
	if (b.lamp) riverGlow(g, 0, -boom - h * 0.45, h * 1.05, '255,190,95', 0.8 * b.lamp);
	riverSmallSail(g, w, h, boom, lift, wind);
	const pole = g.createLinearGradient(mast - w * 0.024, 0, mast, 0); pole.addColorStop(0, '#4a2a2c'); pole.addColorStop(0.6, '#a8623c'); pole.addColorStop(1, '#5e3430');
	g.fillStyle = pole; g.beginPath(); g.moveTo(mast - w * 0.024, w * 0.02); g.lineTo(mast - w * 0.017, -h - boom - w * 0.2); g.lineTo(mast - w * 0.005, -h - boom - w * 0.2); g.lineTo(mast, w * 0.02); g.fill();
	g.fillStyle = AMBER; g.beginPath(); g.arc(mast - w * 0.011, -h - boom - w * 0.2, w * 0.014, 0, TAU); g.fill();
	riverCloth(g, picture, mast, sail, top, foot, Math.max(10, Math.round(sail / 13)), SAIL_HOLLOW);
	riverShade(g, mast, sail, top, foot);
	const spar = (y, end, thick) => { g.strokeStyle = '#7a4430'; g.lineCap = 'round'; g.lineWidth = w * thick; g.beginPath(); g.moveTo(mast - w * 0.012, y); g.lineTo(mast + sail * 1.02, end); g.stroke(); };
	spar(top(0) + w * 0.004, top(1) + w * 0.002, 0.017); spar(-boom + w * 0.012, -boom + w * 0.004, 0.017);
	riverReader(g, -w * 0.59, -lift * 1.32, lift * 1.15);
	riverHull(g, w, lift);
	if (b.lamp) riverLantern(g, w * 0.63, -lift * 2.75, lift * 0.62, ms);
	b.flag(g, { mast, top: -h - boom - w * 0.18, w, h, boom });
	g.restore();
	if (seen < 1) return;
	g.save(); g.translate(b.x, b.y); riverWake(g, w, lift, ms, gust); g.restore();
}

/** Light and shadow over the cloth: full of wind, sewn from four widths, the sun shining through at the free end. */
const SAIL_HOLLOW = 0.02;
function riverShade(g, x, w, top, foot) {
	const shade = g.createLinearGradient(x, 0, x + w, 0);
	for (const [t, colour] of [[0, 'rgba(58,44,96,.34)'], [0.1, 'rgba(58,44,96,.13)'], [0.3, 'rgba(255,255,255,.1)'], [0.62, 'rgba(255,214,150,.06)'], [0.9, 'rgba(255,178,96,.2)'], [1, 'rgba(214,120,70,.34)']]) shade.addColorStop(t, colour);
	g.save(); riverOutline(g, x, w, top, foot, SAIL_HOLLOW); g.fillStyle = shade; g.fill(); g.clip();
	const low = g.createLinearGradient(0, foot(0.5) - w * 0.22, 0, foot(0)); low.addColorStop(0, 'rgba(70,46,96,0)'); low.addColorStop(1, 'rgba(70,46,96,.2)');
	g.fillStyle = low; g.fillRect(x, foot(0.5) - w * 0.22, w, w * 0.4);
	g.lineWidth = Math.max(0.6, w * 0.003); g.strokeStyle = 'rgba(122,84,56,.16)';
	for (const t of [0.25, 0.5, 0.75]) { g.beginPath(); g.moveTo(x + w * t, top(t)); g.quadraticCurveTo(x + w * (t + 0.012), (top(t) + foot(t)) / 2, x + w * t, foot(t)); g.stroke(); }
	g.lineWidth = w * 0.016; g.strokeStyle = 'rgba(150,98,60,.26)'; riverOutline(g, x, w, top, foot, SAIL_HOLLOW); g.stroke(); // the hem
	g.restore();
}

/** The plain pennant. */
function riverPennant(g, { mast, top, w }, ms) {
	const wave = Math.sin(ms / 190) * w * 0.018;
	g.fillStyle = AMBER; g.beginPath(); g.moveTo(mast, top);
	g.quadraticCurveTo(mast + w * 0.12, top + wave, mast + w * 0.24, top + w * 0.05 - wave);
	g.quadraticCurveTo(mast + w * 0.12, top + w * 0.075 + wave, mast, top + w * 0.1); g.fill();
}

/** The kept line on its way from the page (0) to the top of the mast (1), where it flies as a streamer `long` across the sky. */
function riverStreamer(g, { mast, top, w, h, boom }, ms, way, long, shape) {
	const cloth = lineCloth(shape), x = 36, y = lineTop(kept.line) - LINE_SIZE * 0.84, line = 500, scale = w / RIVER_SAIL.width, arc = Math.sin(way * Math.PI), wide = mix(line * scale, long, way), high = wide * cloth.height / cloth.width;
	const left = mix(mast + x * scale, mast, way) + arc * w * 0.1, up = mix(-h - boom + y * h / RIVER_SAIL.height, top, way);
	const edge = (t) => up + (Math.sin(ms / 520 - t * 7) * 0.24 + Math.sin(ms / 830 - t * 3.1) * 0.16) * high * Math.min(1, t * 2.4) * (0.4 + 0.6 * way);
	const strips = Math.round(clamp(wide / 13, 20, 90));
	riverCloth(g, cloth, left, wide, edge, (t) => edge(t) + high, strips);
}

/* ---------- Paper boats: an article you share folds itself into one ---------- */
const RIVER_FLAT = [[-0.5, 0], [-0.5, 0.5], [0.5, 0.5], [0.5, 0], [0.5, -0.5], [0, -0.5], [-0.5, -0.5]]; // the card's outline, corner for corner ...
const RIVER_FOLDED = [[-0.5, -0.13], [-0.29, 0.16], [0.29, 0.16], [0.5, -0.13], [0.17, -0.05], [0, -0.44], [-0.17, -0.05]]; // ... with the paper boat's
const foldedBoats = new WeakMap(); // a folded boat does not change any more: painted once, then only moved
function riverPaper(g, card, w, boatW, fold) {
	if (fold < 1) return paintPaper(g, card, w, boatW, fold);
	const size = Math.round(boatW);
	let boat = foldedBoats.get(card);
	if (boat?.size !== size) {
		const sheet = newSheet(size * 2.2, size * 1.6), pen = sheet.getContext('2d');
		pen.scale(2, 2); pen.translate(size * 0.55, size * 0.5); paintPaper(pen, card, w, size, 1);
		foldedBoats.set(card, boat = { size, sheet });
	}
	g.drawImage(boat.sheet, -size * 0.55, -size * 0.5, size * 1.1, size * 0.8);
}
function paintPaper(g, card, w, boatW, fold) {
	const h = w * card.height / card.width, points = RIVER_FLAT.map(([x, y], i) => [mix(x * w, RIVER_FOLDED[i][0] * boatW, fold), mix(y * h, RIVER_FOLDED[i][1] * boatW, fold)]);
	const outline = () => { g.beginPath(); points.forEach((point) => g.lineTo(...point)); g.closePath(); };
	const wide = mix(w, boatW, fold), tall = mix(h, boatW * 0.62, fold), up = mix(h / 2, boatW * 0.45, fold);
	g.save(); outline(); g.clip();
	g.drawImage(card, 0, 0, card.width, mix(card.height, card.width * 0.46, fold), -wide / 2, -up, wide, tall);
	if (fold > 0.35) { // folded, the inside of the sheet shows: a cream peak, one side in shade, behind a brim with the cover on it
		g.globalAlpha = (fold - 0.35) / 0.65;
		const face = (colour, ...corners) => { g.fillStyle = colour; g.beginPath(); corners.forEach(([x, y]) => g.lineTo(x * boatW, y * boatW)); g.fill(); };
		const brim = [[-0.5, -0.13], [-0.29, 0.16], [0.29, 0.16], [0.5, -0.13], [0, 0.035]];
		face('#d8c8ac', [-0.5, -0.13], [-0.17, -0.05], [0, 0.04], [0.17, -0.05], [0.5, -0.13], [0, 0.05]);
		face('#fffaf0', [0, -0.44], [-0.19, -0.03], [0, 0.04]); face('#e2d3b8', [0, -0.44], [0.19, -0.03], [0, 0.04]);
		const shade = g.createLinearGradient(-boatW * 0.5, 0, boatW * 0.5, 0); shade.addColorStop(0, 'rgba(255,255,255,.2)'); shade.addColorStop(0.5, 'rgba(255,255,255,0)'); shade.addColorStop(0.5, 'rgba(14,16,50,.2)'); shade.addColorStop(1, 'rgba(14,16,50,.06)');
		face(shade, ...brim);
		g.strokeStyle = '#fff6e4'; g.lineWidth = Math.max(1, boatW * 0.009); g.beginPath(); [[-0.5, -0.13], [0, 0.035], [0.5, -0.13]].forEach(([x, y]) => g.lineTo(x * boatW, y * boatW)); g.stroke();
	}
	g.restore();
	if (fold < 1) { g.save(); g.globalAlpha *= 1 - fold; outline(); g.strokeStyle = '#fffaf0'; g.lineWidth = Math.max(1.5, wide * 0.012); g.lineJoin = 'round'; g.stroke(); g.restore(); } // a card has a white edge, a boat has not
}
const nightBoats = new WeakMap();
/** A folded boat after sunset: the same paper, with the night on it. */
function riverNightPaper(g, card, size) {
	let boat = nightBoats.get(card);
	if (boat?.size !== size) {
		const sheet = newSheet(size * 2.2, size * 1.6), pen = sheet.getContext('2d');
		pen.scale(2, 2); pen.translate(size * 0.55, size * 0.5); paintPaper(pen, card, size, size, 1);
		pen.setTransform(1, 0, 0, 1, 0, 0); pen.globalCompositeOperation = 'source-atop'; pen.fillStyle = 'rgba(20,28,72,.42)'; pen.fillRect(0, 0, sheet.width, sheet.height);
		nightBoats.set(card, boat = { size, sheet });
	}
	g.drawImage(boat.sheet, -size * 0.55, -size * 0.5, size * 1.1, size * 0.8);
}
/** Rings on the water where something has come down. `t` runs from 0 to 1. */
function riverSplash(g, x, y, size, t) {
	if (t <= 0 || t >= 1) return;
	g.save(); g.translate(x, y); g.strokeStyle = g.fillStyle = '#fffaf0'; g.globalAlpha = (1 - t) * 0.8; g.lineWidth = Math.max(1.5, size * 0.014);
	for (const late of [0, 0.22]) { const wide = Math.max(0, t - late) * size; g.beginPath(); g.ellipse(0, 0, wide, wide * 0.17, 0, 0, 7); g.stroke(); }
	g.restore();
}

/** The whale of the book, or as much of it as anyone sees: its tail, `up` from 0 to 1 out of the water. */
const RIVER_TAIL = new Path2D('M-19 12 C-14 -18 -9 -44 -6 -60 C-26 -55 -60 -62 -80 -97 C-54 -93 -19 -97 0 -77 C19 -97 54 -93 80 -97 C60 -62 26 -55 6 -60 C9 -44 14 -18 19 12Z');
const RIVER_TAIL_LIGHT = new Path2D('M0 -77 C19 -97 54 -93 80 -97 C62 -76 34 -70 9 -72 C4 -62 6 -30 8 12 L0 12Z');
function riverWhale(g, x, y, size, up, ms) {
	if (up <= 0) return;
	const k = size / 100, sway = Math.sin(ms / 1100) * 0.04, tail = (alpha) => {
		g.globalAlpha = alpha; g.translate(0, (1 - up) * 112); g.rotate(sway + (1 - up) * 0.25);
		const skin = g.createLinearGradient(-60, -95, 50, 12); skin.addColorStop(0, '#3b7ea6'); skin.addColorStop(0.45, '#1f4a72'); skin.addColorStop(1, '#122745'); g.fillStyle = skin; g.fill(RIVER_TAIL);
		g.globalAlpha = alpha * 0.4; g.fillStyle = '#9fd0de'; g.fill(RIVER_TAIL_LIGHT);
		g.globalAlpha = alpha * 0.7; g.strokeStyle = '#d5eef0'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-80, -97); g.quadraticCurveTo(-34, -92, 0, -77); g.quadraticCurveTo(34, -92, 80, -97); g.stroke(); // light along the wet edge
	};
	g.save(); g.beginPath(); g.rect(x - size * 1.2, y, size * 2.4, size * 0.4); g.clip(); g.translate(x, y); g.scale(k, -k * 0.34); tail(0.3); g.restore();
	g.save(); g.beginPath(); g.rect(x - size * 1.2, y - size * 1.3, size * 2.4, size * 1.3); g.clip(); g.translate(x, y); g.scale(k, k); tail(1); g.restore();
	g.save(); g.translate(x, y); g.strokeStyle = '#eaf6f5'; g.lineCap = 'round'; // water running off it, and foam round it
	for (let i = 1; i < 12; i += 2) {
		const fall = (ms / 1300 + chance(i + 5)) % 1, off = (i - 5.5) / 5.5, from = -size * up * (0.92 - Math.abs(off) * 0.05);
		g.globalAlpha = (1 - fall) * 0.75 * clamp(up * 1.5 - 0.4); g.lineWidth = Math.max(1.2, size * 0.012);
		g.beginPath(); g.moveTo(off * size * 0.7, Math.min(0, from + fall * size * 0.8)); g.lineTo(off * size * 0.7, Math.min(0, from + fall * size * 0.8 + size * 0.07)); g.stroke();
	}
	g.lineWidth = Math.max(1.5, size * 0.016);
	for (const ring of [0.3, 0.52, 0.78]) { g.globalAlpha = (0.85 - ring) * up; g.beginPath(); g.ellipse(0, 0, size * (ring + 0.03 * Math.sin(ms / 300 + ring * 9)), size * ring * 0.13, 0, 0, 7); g.stroke(); }
	g.restore();
}

/* ---------- The stage ---------- */
