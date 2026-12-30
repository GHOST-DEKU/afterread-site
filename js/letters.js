// The letters that let go: they drift, then stream into the highlighted name.
const STILL = 0.22, LEAVING = 0.95; // in screens of scrolling: how long a line stands still, and how long it takes to leave
const FACE = '"Inknut Antiqua"', AMBER = '#f7c65b';


/* ---------- The loose letters ---------- */
const canvas = $('loose'), pen = canvas.getContext('2d');
let wide = 0, high = 0, sharp = 1;
const pictures = new Map(); // one small picture per letter, size and colour, and the dots it is made of

function pictureOf(char, size, colour) {
	const key = char + size + colour;
	if (pictures.has(key)) return pictures.get(key);
	const pad = Math.ceil(size * 0.35), box = Math.ceil(size * 1.5) + pad * 2;
	const image = document.createElement('canvas');
	image.width = image.height = Math.ceil(box * sharp);
	const ink = image.getContext('2d', { willReadFrequently: true });
	ink.scale(sharp, sharp);
	ink.font = `400 ${size}px ${FACE}`;
	ink.fillStyle = colour;
	const middle = ink.measureText(char).width / 2;
	ink.fillText(char, box / 2 - middle, box / 2 + size * 0.25); // the picture's centre is the letter's centre
	const step = clamp(size / 21, 2.2, 3.4), dots = [];
	const { data } = ink.getImageData(0, 0, image.width, image.height);
	for (let y = step / 2; y < box; y += step) for (let x = step / 2; x < box; x += step)
		if (data[(Math.floor(y * sharp) * image.width + Math.floor(x * sharp)) * 4 + 3] > 110) dots.push(x - box / 2, y - box / 2);
	const picture = { image, box, dots, step };
	pictures.set(key, picture);
	return picture;
}

function measure() {
	wide = innerWidth; high = passages[0].stage.offsetHeight;
	sharp = Math.min(devicePixelRatio || 1, 2);
	canvas.width = wide * sharp; canvas.height = high * sharp; canvas.style.height = high + 'px';
	pictures.clear();
	document.documentElement.style.setProperty('--ridge', riverHorizon(wide, innerHeight) + 'px');
	let seed = 0;
	for (const passage of passages) {
		passage.section.style.height = high * (1 + STILL + LEAVING + 0.07) + 'px';
		const stage = passage.stage.getBoundingClientRect();
		passage.letters = passage.words.filter((word) => word !== heroName).flatMap((word) => [...word.textContent].map((char, i, all) => {
			const size = Math.round(parseFloat(getComputedStyle(word).fontSize) * 100) / 100;
			const range = document.createRange();
			range.setStart(word.firstChild, i); range.setEnd(word.firstChild, i + 1);
			const box = range.getBoundingClientRect();
			pen.font = `400 ${size}px ${FACE}`;
			const font = pen.measureText(char);
			const spacing = box.width - font.width; // letter-spacing sits after the letter
			const baseline = box.top + (box.height - font.fontBoundingBoxAscent - font.fontBoundingBoxDescent) / 2 + font.fontBoundingBoxAscent;
			seed += 1;
			return { char, word, size, ink: getComputedStyle(word.parentElement).color, i, of: all.length, x: box.left - stage.left + (box.width - spacing) / 2, y: baseline - stage.top - size * 0.25,
				line: Math.round((box.top - stage.top) / size), a: chance(seed), b: chance(seed + 0.37), c: chance(seed + 0.71) };
		}));
	}
	// The name: where it stands in the first sentence, and its place beside the icon.
	const from = heroName.getBoundingClientRect(), to = $('slot').getBoundingClientRect(), stage = passages[0].stage.getBoundingClientRect();
	const big = parseFloat(getComputedStyle(heroName).fontSize), small = parseFloat(getComputedStyle($('slot')).fontSize);
	$('name').style.fontSize = big + 'px';
	const lift = (from.height - big) / 2; // the word's box is taller than its line
	name = { x: from.left, y: from.top - stage.top + lift, toX: to.left, toY: to.top + (to.height - small) / 2, scale: small / big, width: $('name').offsetWidth, height: big };
}

// Every letter's dots are worked out while the page is idle, so nothing stutters when the first words let go.
function prepare() {
	const left = passages.flatMap(({ letters }) => letters.map(({ char, size, ink }) => [char, size, ink]));
	const some = (deadline) => {
		while (left.length && deadline.timeRemaining() > 4) pictureOf(...left.shift());
		if (left.length) idle(some);
	};
	idle(some);
}

// The name waits until the others have left, then glides to its place.
let name = null;
const opening = { from: null, long: 1700 };
function placeName(top, now) {
	if (opening.from === null && (sheetsReady || now > 3500)) opening.from = now; // the hills have to be there first, but nobody waits long for them
	const up = calm.matches ? 1 : opening.from === null ? 0 : 1 - (1 - clamp((now - opening.from - 250) / opening.long)) ** 3; // it comes up from behind the hills
	// `rise`: the hills grow as the camera comes closer, and the name stays on top of them.
	const travel = clamp((scrollY / high - STILL - LEAVING * 0.88) / 0.46), way = calm.matches ? Number(travel > 0) : smooth(travel);
	document.body.classList.toggle('travelling', way > 0);
	const x = mix(name.x - sway.x * 7, name.toX, way), rise = riverTall(wide, innerHeight) * (riverNear(flow.y / high) - 1) * 0.62, y = mix(name.y + top - rise + (1 - up) * name.height * 1.25, name.toY, way), scale = mix(1, name.scale, way);
	$('name').style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
	name.now = { x, y, width: name.width * scale, height: name.height * scale };
}

/* Each movement says when a letter starts (0 first, 1 last) and draws it at t, from 0 (in its place) to 1 (gone). */
const stamp = (picture, x, y, turn = 0, scale = 1, alpha = 1) => {
	pen.setTransform(sharp, 0, 0, sharp, x * sharp, y * sharp);
	if (turn) pen.rotate(turn);
	const side = picture.box * scale;
	pen.globalAlpha = alpha;
	pen.drawImage(picture.image, -side / 2, -side / 2, side, side);
};
const eachDot = (picture, letter, place) => {
	pen.setTransform(sharp, 0, 0, sharp, 0, 0);
	const { dots, step } = picture;
	for (let i = 0; i < dots.length; i += 2) place(dots[i], dots[i + 1], chance(letter.a * 97 + i), chance(letter.b * 89 + i), step);
};

// Adrift: where a letter floats once it has lost its line. Neighbours ripple together, so letters do not bump.
function adrift(letter, x, y, float, time, size) {
	const wave = Math.sin(time * 1.3 + letter.x * 0.012 + letter.line * 1.7);
	return {
		x: x + (x - wide * 0.03) * 0.02 * float + Math.sin(time * 0.6 + letter.x * 0.01) * size * 0.14 * float,
		y: y + wave * size * 0.26 * float, turn: wave * 0.12 * float, scale: 1 + (letter.c - 0.5) * 0.36 * float
	};
}
const rippleOrder = (letter) => 0.5 + 0.5 * Math.sin(letter.x / wide * 8 + letter.line * 2);
const farFromName = (letter, top) => Math.hypot(letter.x - name.now.x - name.now.width / 2, letter.y + top - name.now.y) / Math.hypot(wide, high);

// Drawn in: a letter's dots stream along curves into the highlighted name and turn amber on the way.
function streamIn(letter, from, t, size, ink) {
	const goal = name.now, cos = Math.cos(from.turn) * from.scale, sin = Math.sin(from.turn) * from.scale;
	eachDot(pictureOf(letter.char, size, ink), letter, (dx, dy, r, s, step) => {
		const go = clamp(t * 1.55 - r * 0.55);
		if (go >= 1) return;
		const pull = go * go * (1.6 - 0.6 * go), fromX = from.x + dx * cos - dy * sin, fromY = from.y + dx * sin + dy * cos;
		const toX = goal.x + goal.width * mix(0.04, 0.96, s), toY = goal.y + goal.height * mix(0.3, 0.8, r);
		const swing = Math.sin(pull * Math.PI) * Math.min(150, Math.hypot(toX - fromX, toY - fromY) * 0.3) * mix(0.25, 1, s); // a curve, not a straight line
		const angle = Math.atan2(toY - fromY, toX - fromX) + Math.PI / 2, dot = step * mix(0.95, 0.42, smooth(clamp(go * 2)));
		pen.fillStyle = pull > 0.72 ? AMBER : ink;
		pen.globalAlpha = Math.min(1, (1 - go) * 7);
		const x = mix(fromX, toX, pull) + Math.cos(angle) * swing, y = mix(fromY, toY, pull) + Math.sin(angle) * swing;
		pen.fillRect(x - dot / 2, y - dot / 2, dot, dot);
	});
}

// The words ripple loose first, then stream into the name.
const order = (letter, top) => clamp(rippleOrder(letter) * 0.25 + farFromName(letter, top) * 0.65 + letter.a * 0.1);
function drawLetter(letter, top, t, time) {
	const { size, ink } = letter, loose = smooth(clamp(t / 0.42)), at = adrift(letter, letter.x, letter.y + top, loose, time, size), stream = clamp((t - 0.36) / 0.64);
	if (stream) streamIn(letter, at, stream, size, ink);
	else stamp(pictureOf(letter.char, size, ink), at.x, at.y, at.turn, at.scale);
}
