// The pictures on the sails and cards: photographs of the app, and the book.
// They tease, they are not a tour: one article, one kept line, one book. Nothing else of the app is shown.
const PHOTOS = { page: 'article', card0: 'card-1', card1: 'card-2', card2: 'card-3' };
const CARDS = ['card0', 'card1', 'card2'];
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

/* ---------- A link opens into its article ---------- */
const LINKS = ['why-forgetting', 'reading-on-paper', 'notes-you-reopen']; // these three play until the visitor pastes one
