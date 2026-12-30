// Behind the words: the river, one sky, one sun and one moon, from dawn to night.
/* ---------- The painting ---------- */
/** Where land meets sky in each stretch: its height at every 8 steps across, in the painting's own 960 by 400. */
const RIVER_RIDGES = [
	'160 161 162.5 164 163.5 164.5 165.5 166.5 167.5 169 171.5 173.5 173 170 168 167.5 167 165 161.5 156 152 152.5 151.5 148 145 143.5 141.5 139.5 138.5 137.5 137.5 135.5 133 131 130 128.5 126.5 125 124.5 125 124.5 123.5 123.5 126 127.5 131 135.5 140.5 144.5 147 149 150.5 153 157 160.5 160.5 160 159.5 160 161 162 163.5 165 166 165 164 163 162 162 160.5 158.5 155 154 153 151 151 151 150.5 149 148 147 146.5 145.5 145 144 144.5 145.5 146.5 148 148 148 148 148 149.5 151.5 151 151 152.5 153 152 150.5 150.5 153 156 159 161 163 164.5 165 163 162 162.5 161.5 160 158.5 157 156 155 153.5 152 152',
	'152 152 152.5 154 155.5 157.5 156.5 150 142 135 131.5 130 129.5 129.5 132 134 134 135.5 135.5 135 135 135 135.5 137 139 141 139 136.5 137 141.5 144 145 145 145 145 145 145.5 146.5 147.5 147 147.5 150 151 152 152.5 155 156.5 155.5 155 155 154.5 154 155 154 151.5 148.5 143.5 140 137.5 136 136 136 135.5 134 132.5 132 130.5 129.5 129.5 131.5 134.5 138 141.5 144 145.5 146.5 147.5 148 147 148 150 152.5 154 155.5 159 163 166.5 168 168 168 167.5 167 165.5 164 163.5 163 163.5 162.5 162 159 156 155 155.5 154.5 153.5 153 154 154 156 158.5 160 160.5 162 163.5 165 166 165 160.5 156.5 153.5 152',
	'151.5 151 151 150 149 148.5 147 149 151 151.5 152 151 150 149.5 152 153 152.5 150 148 148.5 149 149 150.5 153.5 156 158 159.5 159 156.5 153 151 150 150.5 151 151 150.5 151.5 153 153 153.5 154 154 153.5 153 151 150.5 151 152 152 150.5 148 146.5 145.5 143.5 141 140.5 142 145 148 151 152 151.5 150.5 150 150 151 152.5 154 153 153.5 156 159 161 161 161 161 162.5 167 170.5 172 169.5 167 165 163.5 161.5 161 161.5 161 161.5 163 163 165 167.5 170 169.5 169 169 169 170 171 169.5 167.5 167 164.5 163 162 159.5 153 146 139.5 134 131 128.5 128 128.5 130.5 132.5 136 138 138 139',
	'138 138 138.5 140 145 149 153 155.5 157.5 159 160 160 160 159 159 158 159 158.5 157 156 156 153.5 151 150 149.5 149 149 149 149 148 145 142.5 141.5 141 141 139.5 140 143 145 146 146.5 148.5 150 151.5 152 152 151.5 151.5 152.5 153.5 156.5 161 163.5 165 166.5 165.5 164.5 164.5 165 164.5 160.5 156 154 152.5 152 152.5 152 149.5 147 145.5 145 144.5 145 145 146 146 147.5 148 149 150 150 150.5 151.5 150.5 149.5 148 148.5 148.5 148 148 149 149.5 151.5 154.5 156.5 157 153.5 146.5 139.5 133.5 132.5 133.5 136 138.5 142.5 146 148 151 151 151 150.5 149 147.5 146 146.5 149.5 152.5 157 162 164.5 165',
	'164.5 163 159 155 152 149.5 149 150.5 151.5 153 151.5 147 144.5 144 144.5 143 141 143 145 146 147 146 146 145.5 145.5 146 147 149.5 150 150 150 150.5 151 151 150 148.5 147.5 148 147.5 146 145 145 146 148 151 152 152 153 153 153.5 154 154 156.5 160 162.5 163 163.5 165.5 167 168 168.5 169 171 172 173.5 174.5 176 178 178 177.5 175.5 171.5 167.5 165.5 164.5 163 161.5 159.5 159 160 160 160.5 161 162.5 164.5 165.5 163 155.5 146 137 131.5 128.5 127.5 128 127 124.5 122.5 121.5 121 120 119 119 120 122.5 125 127 128.5 129.5 129.5 127 125.5 124 124 124.5 126.5 127 129 131 133 136 138',
	'137 137 138 141 142 142 140.5 140.5 141 141.5 144.5 146.5 145 142.5 140 137 136.5 139 140.5 140 140 138.5 137.5 137 136.5 136 137.5 139 139 138 138 138.5 139.5 142 143.5 144 144.5 145.5 148.5 152.5 154.5 155 156.5 158 158.5 157 156.5 157.5 159.5 161 162 162 162 161.5 161.5 162 162.5 164 164.5 166 168 170.5 173 175 177 178 177.5 176 177 179.5 180.5 180 180.5 181 180 180 178 171 161 153 150 150.5 148.5 147 147 149.5 152 152 151.5 155 159 161.5 162 162 160.5 158 156.5 155 153 152 154.5 156 160 162 162.5 163 162 162 161 161.5 163.5 166.5 166 164 161 157.5 154.5 153 151 150 150',
	'149 150 151 152.5 153 152.5 151.5 152 152 150.5 150 150.5 153 156 158.5 159 159 158.5 157 154.5 152 149.5 148.5 147.5 146.5 145 145.5 146 146 147 149 149 148.5 147 146 147.5 150 154 158 162.5 166.5 170 172 173.5 176.5 179.5 181 180 178.5 177.5 176.5 176 175 174 172 170.5 170 168.5 165.5 163 161 157.5 156 156 154.5 153.5 151 146 140 133 129.5 128.5 128 129 129 129.5 129 127.5 125 121.5 119.5 119.5 121 123.5 124 122.5 120 118.5 117 116 116.5 118 121.5 124.5 126 128 131 134.5 137 139.5 141.5 141.5 141 140 140.5 141 143 145 147 148 147.5 146 144.5 144 144.5 146 147.5 149 150 152 153'
];
const RIVER_HIGH = 400, RIVER_TOP = 110, RIVER_SHORE = 292, RIVER_SAILS = 334; // top of the land, far bank, and where our boat floats
/** The sky overhead and at the horizon, at each hour of the painter. */
const RIVER_HOURS = [
	['#8fa3c4', '#f6cdb5'], ['#86b4d2', '#f3ead3'], ['#62a6cb', '#dcecdf'], ['#8fb0bd', '#fbdf9f'],
	['#7a78a6', '#f8a874'], ['#39437a', '#db9db0'], ['#0c1736', '#44608f'], ['#22396a', '#a9b6cb']
].map((hour) => hour.map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))));

const riverBlend = (a, b, t) => a.map((part, i) => mix(part, b[i], t));
const riverInk = (colour, alpha = 1) => `rgba(${colour.map(Math.round)},${alpha})`;
const riverTall = (w, h) => h * (w > h ? 0.74 : 0.64);
/** The camera comes closer and draws back: how much larger the land is at each part of the page. */
const RIVER_NEAR = [[0, 1], [1.74, 1.08], [3.36, 1.24], [4.98, 1.06], [6.6, 1], [7.6, 1.1]];
function riverNear(at) {
	const next = RIVER_NEAR.findIndex(([place]) => place >= at);
	if (next < 1) return next ? RIVER_NEAR.at(-1)[1] : 1;
	const [from, before] = RIVER_NEAR[next - 1], [to, after] = RIVER_NEAR[next];
	return mix(before, after, smooth((at - from) / (to - from)));
}
/** Where the title stands: just behind the tops of the first hills. */
const riverHorizon = (w, h) => h - riverTall(w, h) * (1 - (w > h ? 158 : 148) / RIVER_HIGH);
const riverNight = (hour) => clamp(1 - Math.abs(hour - 6));
const riverSheets = { tall: 0, ready: [], clouds: null, tinted: null, stars: null, glows: {} };

// The stretches are made ready at the size they are shown; decoding one while scrolling took up to a second.
// The two the page opens on come first, the others one after another behind them, so a slow connection still opens quickly.
let sheetsReady = 0; // goes up when a stretch has arrived, so the background is painted again
async function readyRiver() {
	const tall = Math.round(riverTall(wide, innerHeight) * Math.min(devicePixelRatio || 1, 1.5));
	if (riverSheets.tall === tall) return;
	riverSheets.tall = tall; riverSheets.ready = []; riverSheets.clouds ||= riverClouds();
	const stretch = async (outline, i) => {
		const sheet = await createImageBitmap(await loadPicture(`river-${i + 1}`), { resizeWidth: Math.round(tall * 2.4), resizeHeight: tall, resizeQuality: 'high' });
		if (riverSheets.tall === tall) { riverSheets.ready[i] = riverWithoutSky(sheet, outline); sheetsReady++; draw(); } // else the window changed meanwhile: a newer call is at work
		sheet.close();
	};
	const skipLost = (error) => console.warn('A stretch of the river did not arrive', error); // the sky and the boat still tell the story
	await Promise.all(RIVER_RIDGES.slice(0, 2).map((outline, i) => stretch(outline, i).catch(skipLost)));
	for (let i = 2; i < RIVER_RIDGES.length && riverSheets.tall === tall; i++) await stretch(RIVER_RIDGES[i], i).catch(skipLost);
}

/** One stretch from the hills down, with nothing where its sky was. */
function riverWithoutSky(sheet, outline) {
	const unit = sheet.height / RIVER_HIGH, top = Math.round(RIVER_TOP * unit), land = newSheet(sheet.width, sheet.height - top);
	const g = land.getContext('2d'), ridge = outline.split(' ').map(Number);
	g.moveTo(0, land.height);
	ridge.forEach((height, i) => g.lineTo(i * 8 * unit, (height + 1) * unit - top));
	g.lineTo(land.width, land.height); g.fill();
	g.globalCompositeOperation = 'source-in'; g.drawImage(sheet, 0, -top);
	return land;
}

/** Long flat clouds that repeat sideways without a seam. */
function riverClouds() {
	const w = 256, h = 64, sheet = newSheet(w, h), g = sheet.getContext('2d'), image = g.createImageData(w, h);
	const corner = (x, y, across) => chance((x % across) + y * 57 + across * 7);
	const noise = (x, y, across, down) => {
		const u = x / w * across, v = y / h * down, i = Math.floor(u), j = Math.floor(v), a = smooth(u - i), b = smooth(v - j);
		return mix(mix(corner(i, j, across), corner(i + 1, j, across), a), mix(corner(i, j + 1, across), corner(i + 1, j + 1, across), a), b);
	};
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		const thick = noise(x, y, 5, 6) * 0.5 + noise(x, y, 11, 14) * 0.32 + noise(x, y, 27, 30) * 0.18;
		image.data.set([255, 255, 255, clamp((thick - 0.52) * 5) * Math.sin(y / h * Math.PI) * 255], (y * w + x) * 4);
	}
	g.putImageData(image, 0, 0);
	return sheet;
}

/** The hour of the day at each part of the page; between them the river carries you on. */
function riverHour(at, whole) {
	const stops = [[0, 0.3], [1.74, 1.3], [3.36, 2.2], [4.98, 3], [6.6, 5.15], [Math.max(whole, 7.1), 6.15]];
	const next = Math.max(1, stops.findIndex(([place]) => place >= at)), [from, fromHour] = stops[next - 1], [to, toHour] = stops[next];
	return mix(fromHour, toHour, clamp((at - from) / (to - from)));
}
const riverSky = (hour) => RIVER_HOURS[Math.floor(hour)].map((colour, i) => riverBlend(colour, RIVER_HOURS[Math.floor(hour) + 1][i], smooth(hour % 1)));

/* ---------- Behind the words ---------- */
function riverPaint(sky, land, w, h, at, whole) {
	const tall = riverTall(w, h) * riverNear(at), unit = tall / RIVER_HIGH, each = tall * 2.4, hour = riverHour(at, whole);
	const left = clamp((hour + 0.5) * each - w / 2, 0, RIVER_RIDGES.length * each - w), [high, low] = riverSky(hour), ridge = h - tall + 165 * unit;
	document.body.classList.toggle('dusk', hour > 3.9);
	const air = sky.createLinearGradient(0, (h - tall) * 0.6, 0, h - tall + 215 * unit);
	for (let i = 0; i <= 8; i++) air.addColorStop(i / 8, riverInk(riverBlend(high, low, smooth(i / 8))));
	sky.fillStyle = air; sky.fillRect(0, 0, w, h);
	riverStars(sky, w, h * 0.6, riverNight(hour));
	riverSunAndMoon(sky, w, h, ridge, hour);
	riverDrawClouds(sky, w, h, left, riverBlend(low, [255, 255, 255], 0.55), 0.5 - 0.36 * clamp(hour - 3.6));
	land.clearRect(0, 0, w, h);
	riverSheets.ready.forEach((stretch, i) => {
		const x = Math.round(i * each - left), end = Math.round((i + 1) * each - left);
		if (x < w && end > 0) land.drawImage(stretch, x, h - tall + RIVER_TOP * unit, end - x + 1, tall - RIVER_TOP * unit);
	});
}

function riverStars(g, w, ridge, night) {
	if (!night) return;
	const long = Math.round(w), high = Math.round(ridge);
	if (riverSheets.stars?.width !== long || riverSheets.stars.height !== high) {
		const pen = (riverSheets.stars = newSheet(long, high)).getContext('2d');
		pen.fillStyle = '#fffaeb';
		for (let i = 0; i < 150; i++) {
			pen.globalAlpha = 0.25 + 0.65 * chance(i * 3);
			pen.beginPath(); pen.arc(chance(i + 91) * w, chance(i * 7 + 5) * ridge, 0.5 + 1.1 * chance(i * 5) ** 2, 0, TAU); pen.fill();
		}
	}
	g.globalAlpha = night; g.drawImage(riverSheets.stars, 0, 0); g.globalAlpha = 1;
}

/** Soft light around a middle, painted once for each colour (red, green, blue) and then only stretched. */
function riverGlow(g, x, y, far, colour, alpha) {
	const light = riverSheets.glows[colour] ||= (() => {
		const sheet = newSheet(256, 256), pen = sheet.getContext('2d'), fade = pen.createRadialGradient(128, 128, 0, 128, 128, 128);
		for (let i = 0; i <= 10; i++) fade.addColorStop(i / 10, `rgba(${colour},${(1 - i / 10) ** 3})`);
		pen.fillStyle = fade; pen.fillRect(0, 0, 256, 256);
		return sheet;
	})();
	const before = g.globalAlpha;
	g.globalAlpha = before * alpha; g.drawImage(light, x - far, y - far, far * 2, far * 2); g.globalAlpha = before;
}

const riverLit = (hour) => hour < 4.85; // by the sun, later by the moon
function riverLightAt(w, h, ridge, hour) {
	const narrow = w < h, rise = riverLit(hour) ? Math.sin(Math.PI * clamp((hour + 0.5) / 5.35)) ** 2 : 0.62 * smooth(clamp((hour - 4.7) / 0.9));
	return { x: w * (narrow ? 0.88 : 0.93), y: mix(ridge + h * 0.045, h * (narrow ? (riverLit(hour) ? 0.38 : 0.56) : 0.27), rise) };
}
/** The path of light under the sun or the moon: short strokes that come and go, wider towards this bank. */
function riverGlitter(g, w, base, unit, hour, ms) {
	const { x } = riverLightAt(w, innerHeight, base + 165 * unit, hour), dim = Math.abs(hour - 4.85); // nothing while the one sets and the other rises
	g.fillStyle = '#fff6e2';
	for (let i = 0; i < 30; i++) {
		const near = (i + 0.5) / 30, wide = mix(9, 40, near) * unit * (0.5 + chance(i + 2)), shine = 0.5 + 0.5 * Math.sin(ms / (900 + 700 * chance(i + 7)) + i * 2.1);
		g.globalAlpha = 0.5 * shine * clamp(dim * 1.6);
		g.fillRect(x + (chance(i + 31) - 0.5) * mix(14, 90, near) * unit - wide / 2, base + mix(RIVER_SHORE + 3, RIVER_SAILS + 12, near) * unit, wide, Math.max(1, mix(0.5, 1.3, near) * unit));
	}
	g.globalAlpha = 1;
}
/** One sun for the whole day, set before the words turn light; then the moon comes up in its place. */
function riverSunAndMoon(g, w, h, ridge, hour) {
	const size = h * 0.03, isDay = riverLit(hour), { x, y } = riverLightAt(w, h, ridge, hour);
	const gold = isDay ? Math.max(clamp(1 - Math.abs(hour - 0.3)), clamp(1 - Math.abs(hour - 3.6) / 1.3)) : 0; // at dawn and before sunset
	if (gold) {
		riverGlow(g, x, ridge, h * 0.95, '255,206,150', 0.5 * gold); // the air along the hills lights up
		g.save(); g.translate(x, y);
		for (let i = 0; i < 9; i++) { // soft beams
			const beam = g.createLinearGradient(0, 0, 0, h * 0.9), broad = h * (0.03 + 0.05 * chance(i + 21));
			beam.addColorStop(0, `rgba(255,240,205,${0.13 * gold})`); beam.addColorStop(1, 'rgba(255,240,205,0)');
			g.save(); g.rotate(0.35 + i * 0.3 + 0.1 * chance(i)); g.fillStyle = beam; g.beginPath(); g.moveTo(-size * 0.4, 0); g.lineTo(size * 0.4, 0); g.lineTo(broad, h * 0.9); g.lineTo(-broad, h * 0.9); g.fill(); g.restore();
		}
		g.restore();
	}
	riverGlow(g, x, y, h * 0.4, '255,246,226', isDay ? 0.75 : 0.4);
	g.fillStyle = '#fff6e2'; g.beginPath(); g.arc(x, y, size, 0, TAU); g.fill();
}

function riverDrawClouds(g, w, h, left, colour, alpha) {
	const clouds = riverSheets.clouds, long = Math.max(w, h) * 1.15;
	if (!clouds) return;
	// Two rounds of clouds side by side on one sheet, so the window never shows a join.
	const sheet = riverSheets.tinted ||= newSheet(clouds.width * 2, clouds.height), pen = sheet.getContext('2d'), start = left * 0.25 / long % 1 * clouds.width;
	pen.globalCompositeOperation = 'source-over'; pen.clearRect(0, 0, sheet.width, sheet.height);
	pen.drawImage(clouds, 0, 0); pen.drawImage(clouds, clouds.width, 0);
	pen.globalCompositeOperation = 'source-in'; pen.fillStyle = riverInk(colour); pen.fillRect(0, 0, sheet.width, sheet.height);
	g.globalAlpha = alpha; g.drawImage(sheet, start, 0, clouds.width * w / long, clouds.height, 0, h * 0.06, w, h * 0.46); g.globalAlpha = 1;
}
