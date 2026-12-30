// The pictures on the sails and cards: photographs of the app, and the book.
// They tease, they are not a tour: one article, one kept line, one book. Nothing else of the app is shown.
const PHOTOS = { page: 'article', readerPlain: 'line-plain', readerLight: 'line-marked', card0: 'card-1', card1: 'card-2', card2: 'card-3' };
const CARDS = ['card0', 'card1', 'card2'];
const LINE = [33, 346.5, 426, 76.5]; // where the marked line stands in its photograph: x, y, width, height
let stills = {};

const loadPicture = async (name) => { const image = Object.assign(new Image(), { src: `pictures/${name}.webp` }); await image.decode(); return image; };

async function readyPhotos() {
	const all = {};
	await Promise.all([readyBook(), ...Object.entries(PHOTOS).map(async ([name, file]) => {
		const image = await loadPicture(file), sheet = all[name] = newSheet(image.naturalWidth, image.naturalHeight);
		sheet.getContext('2d').drawImage(image, 0, 0); // decoded once, here, and not while it is on the move
	})]);
	stills = all; draw();
}

/* ---------- The book: Moby-Dick (1851, long out of copyright). Its cover is drawn here, its pages are photographed in the app ---------- */
const BOOK = { w: 585, h: 740, pages: [], turn: 2300 };
async function readyBook() {
	const [cover, ...pages] = await Promise.all([document.fonts.load('600 78px Literata').then(() => { const sheet = newSheet(BOOK.w * 1.5, BOOK.h * 1.5), g = sheet.getContext('2d'); g.scale(1.5, 1.5); bookCover(g); return sheet; }), ...[1, 2, 3].map((n) => loadPicture('book-' + n))]);
	BOOK.pages = [cover, ...pages];
}
/** Flat shapes, like the covers the app draws: the moon, the sea and a whale's tail. */
function bookCover(g) {
	const { w, h } = BOOK, shape = (colour, path) => { g.fillStyle = colour; g.fill(new Path2D(path)); };
	g.fillStyle = '#1f3a5f'; g.fillRect(0, 0, w, h);
	g.fillStyle = '#f2d9a0'; g.beginPath(); g.arc(w / 2, 400, 150, 0, 7); g.fill();
	shape('#12243f', `M${w / 2 - 34} 640 C${w / 2 - 30} 520 ${w / 2 - 20} 470 ${w / 2 - 14} 430 C${w / 2 - 70} 430 ${w / 2 - 170} 400 ${w / 2 - 190} 310 C${w / 2 - 120} 320 ${w / 2 - 40} 330 ${w / 2} 372 C${w / 2 + 40} 330 ${w / 2 + 120} 320 ${w / 2 + 190} 310 C${w / 2 + 170} 400 ${w / 2 + 70} 430 ${w / 2 + 14} 430 C${w / 2 + 20} 470 ${w / 2 + 30} 520 ${w / 2 + 34} 640Z`);
	shape('#3f6d94', `M0 590 Q${w / 4} 550 ${w / 2} 590 T${w} 590 V${h} H0Z`); shape('#2b5178', `M0 650 Q${w / 4} 690 ${w / 2} 650 T${w} 650 V${h} H0Z`);
	g.fillStyle = '#fff'; g.textAlign = 'center';
	g.font = '600 78px Literata, serif'; g.fillText('Moby-Dick', w / 2, 136);
	g.font = '400 30px Literata, serif'; g.fillText('Herman Melville', w / 2, 190);
}
/** Which page lies open, which leaf is on its way and how far (0 flat, 1 upright at the spine). At the end the cover falls shut again. */
function bookAt(ms, pages = BOOK.pages) {
	const at = Math.max(0, ms) % (BOOK.turn * pages.length), now = Math.floor(at / BOOK.turn), go = between(at % BOOK.turn, BOOK.turn - 620, 620), shuts = now === pages.length - 1;
	return { now, at, open: pages[shuts || !go ? now : now + 1], leaf: go ? pages[shuts ? 0 : now] : null, raised: shuts ? 1 - go : go };
}
/** The turning leaf, held at its left edge; its free edge comes towards you. */
function bookLeaf(g, { leaf, raised }) {
	if (!leaf) return;
	const strips = 18, { w, h } = BOOK, flat = Math.cos(raised * Math.PI / 2), up = Math.sin(raised * Math.PI / 2);
	const across = (t) => w * flat * t * (1 - up * 0.35 * Math.sin(t * Math.PI)); // the leaf bows as it is lifted
	for (let i = 0; i < strips; i++) {
		const t = (i + 0.5) / strips, tall = h * (1 + up * t * 0.16), from = across(i / strips);
		g.drawImage(leaf, i * leaf.width / strips, 0, leaf.width / strips, leaf.height, from, (h - tall) / 2, across((i + 1) / strips) - from + 1, tall);
	}
	g.fillStyle = `rgba(20,24,50,${up * 0.22})`; g.fillRect(0, -h * 0.08 * up, w * flat, h * (1 + up * 0.16));
}

const rounded = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

/* ---------- A link is shared or pasted and opens into its article ---------- */
const LINKS = ['why-forgetting', 'reading-on-paper', 'notes-you-reopen', 'how-spacing-works', 'deep-reading'];
const linkAt = (u) => ({ come: clamp(u / 220), sign: clamp((u - 160) / 120) * (1 - clamp((u - 480) / 120)), press: Math.sin(clamp((u - 290) / 170) * Math.PI), open: clamp((u - 440) / 200) });
/** The bare link in its white field, and the sign that is pressed: sharing and pasting take turns. */
function linkField(g, x, y, w, i, { come, sign, press, open }, face, ground, ink) {
	if (open === 1) return;
	const h = w * 0.21;
	g.save(); g.translate(x, y); g.scale(backOut(come), backOut(come)); g.globalAlpha *= 1 - open;
	g.fillStyle = ink; rounded(g, -w / 2 + 5, -h / 2 + 7, w, h, h / 2); g.fill();
	g.fillStyle = '#fff'; rounded(g, -w / 2, -h / 2, w, h, h / 2); g.fill();
	g.fillStyle = ink; g.font = `600 ${h * 0.4}px ${face}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(`https://…/${LINKS[i % 5]}`, -w / 2 + h * 0.42, h * 0.03, w - h * 1.5);
	g.restore();
	if (sign) shareSign(g, x + w * 0.45, y, h * 1.25 * sign * (1 - 0.2 * press), ground, ink, i % 2);
}
/** The signs every phone knows: out of the box and upwards, or a clipboard. */
const SHARE_SIGN = new Path2D('M-10 -6 H-22 V26 H22 V-6 H10 M0 10 V-30 M-13 -18 L0 -31 L13 -18'), PASTE_SIGN = new Path2D('M-9 -22 H-21 V28 H21 V-22 H9 M-9 -29 H9 V-15 H-9 Z M-10 0 H10 M-10 13 H4');
function shareSign(g, x, y, size, ground, ink, isPaste) {
	g.save(); g.translate(x, y); g.scale(size / 100, size / 100);
	g.fillStyle = ink; g.beginPath(); g.arc(4, 6, 50, 0, 7); g.fill();
	g.fillStyle = ground; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill();
	g.strokeStyle = ink; g.lineWidth = 8; g.lineJoin = 'round'; g.lineCap = 'round';
	g.stroke(isPaste ? PASTE_SIGN : SHARE_SIGN); g.restore();
}
