// What the visitor does on the way: pastes a link, which becomes a boat of its own, turns the pages of the book, taps a line, and says at dusk how it ended.
// Nothing typed here leaves the page.

/* ---------- The line ---------- */
/** Three lines to choose from: in two rows on the sail, and in the large rows it comes back in. */
const LINES = [
	{ rows: ['Retrieval is the work', 'that builds the memory.'], large: ['Retrieval is', 'the work that', 'builds the', 'memory.'] },
	{ rows: ['What you mark today,', 'you will meet again.'], large: ['What you', 'mark today,', 'you will', 'meet again.'] },
	{ rows: ['A good book waits', 'for you to come back.'], large: ['A good book', 'waits for you', 'to come', 'back.'] }
];
const kept = { line: 0, at: null, byVisitor: false, remembered: false, over: -1 }; // `over`: the line under the pointer
const LINE_WAITS = 4600; // the boat has to leave some time: then the first line is kept
function keepLine(line, byVisitor) {
	Object.assign(kept, { line, byVisitor, remembered: false, at: performance.now() });
	recall.at = null; recall.wrong.clear();
	[...$('lines').children].forEach((button, i) => button.setAttribute('aria-pressed', i === line));
	writeEnd(); draw();
}
LINES.forEach(({ rows }, i) => {
	const button = document.createElement('button');
	button.setAttribute('aria-label', rows.join(' ')); button.setAttribute('aria-pressed', false);
	button.onclick = () => keepLine(i, true);
	button.onpointerenter = button.onfocus = () => { kept.over = i; };
	button.onpointerleave = button.onblur = () => { kept.over = -1; };
	$('lines').append(button);
});
/** First the ink, then the marked line flies up the mast. */
function lineFlight(now) {
	if (kept.at === null) return { ink: 0, fly: 0 };
	const ms = calm.matches ? 1e5 : now - kept.at;
	return { ink: between(ms, 0, 650), fly: glide(clamp((ms - 750) / 1500)) };
}

/* ---------- The book: its pages turn by themselves until the visitor takes over ---------- */
const leafing = { page: 0, to: null, at: 0, byVisitor: false }, LEAF_TURNS = 620;
function turnPage(step, byVisitor) {
	const count = BOOK.pages.length;
	if (!count) return;
	if (leafing.to !== null) leafing.page = leafing.to; // a quick second tap: the leaf on its way lands at once
	const next = leafing.page + step;
	Object.assign(leafing, { to: next < 0 ? null : next % count, at: performance.now(), byVisitor: leafing.byVisitor || byVisitor }); // after the last page the cover falls shut
	if (byVisitor) rustle();
	draw();
}
/** Which page lies open now, which leaf is in the air, and how far it is raised (0 flat, 1 upright at the mast). */
function bookNow(now) {
	const { pages } = BOOK, { page, to, at } = leafing, go = calm.matches ? 1 : between(now - at, 0, LEAF_TURNS);
	if (to === null) return { open: pages[page] };
	if (go === 1) { Object.assign(leafing, { page: to, to: null }); return { open: pages[to] }; }
	return to > page ? { open: pages[to], leaf: pages[page], raised: go } : { open: pages[page], leaf: pages[to], raised: 1 - go };
}
/** Until the first tap: from the cover on, a page every few seconds. `ms`: since the book came into view. */
function leafAlone(ms) {
	if (leafing.byVisitor) return;
	if (ms < 60) Object.assign(leafing, { page: 0, to: null });
	else if (leafing.to === null && leafing.page < BOOK.pages.length - 1 && ms > 1300 + leafing.page * 3000) turnPage(1, false);
}
[...$('leaves').children].forEach((button, i) => { button.onclick = () => turnPage(i ? 1 : -1, true); });

/* ---------- The line comes back unfinished: how did it end? ---------- */
const recall = { at: null, wrong: new Set() }, RECALL_WAITS = 9000; // then the boat answers itself
const endingOf = (line) => LINES[line].large.slice(2).join(' ');
const choiceAt = (place) => (place + 1) % LINES.length; // not in the order they had on the sail
function answer(line, byVisitor) {
	if (recall.at !== null) return;
	if (line !== kept.line) recall.wrong.add(line);
	else { recall.at = performance.now(); kept.remembered = byVisitor && !recall.wrong.size; if (byVisitor) rustle(); writeEnd(); }
	draw();
}
LINES.forEach((_, place) => {
	const button = document.createElement('button');
	button.setAttribute('aria-label', endingOf(choiceAt(place)));
	button.onclick = () => answer(choiceAt(place), true);
	$('answers').append(button);
});
/** Since the right answer; WHOLE once the line is simply there again. */
const WHOLE = 1e5;
const recalledFor = (now) => (recall.at === null ? 0 : calm.matches ? WHOLE : now - recall.at);

/* ---------- The link ---------- */
const guests = []; // the visitor's own articles: { at, card }
const said = $('paste').querySelector('span');
/** "example.com" and a readable title out of an address; null when it is not one. */
function readLink(text) {
	const address = text.trim();
	if (/\s/.test(address) || !address) return null;
	let url;
	try { url = new URL(/^[a-z]+:\/\//i.test(address) ? address : 'https://' + address); } catch { return null; }
	if (!/^https?:$/.test(url.protocol) || url.username || !/\.[a-z]{2,}$/i.test(url.hostname)) return null;
	const host = url.hostname.replace(/^www\./, '');
	let last = url.pathname.split('/').filter(Boolean).at(-1) ?? '';
	try { last = decodeURIComponent(last); } catch { /* a broken escape: shown as it is */ }
	const words = last.replace(/\.\w{2,5}$/, '').replace(/[-_+]+/g, ' ').trim();
	const isTitle = /[a-z]{3}/i.test(words) && words.includes(' '); // not a number or a code
	return { host, title: isTitle ? words[0].toUpperCase() + words.slice(1, 70) : host };
}
/** A card like the others, painted from the address alone. */
function guestCard({ host, title }) {
	const like = stills.card0, card = newSheet(like.width, like.height), g = card.getContext('2d'), cover = like.height * 0.47;
	const seed = [...host].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 9973, 7), hue = seed % 360;
	g.fillStyle = '#fff'; g.fillRect(0, 0, card.width, card.height);
	g.fillStyle = `hsl(${hue} 48% 38%)`; g.fillRect(0, 0, card.width, cover);
	g.fillStyle = `hsl(${hue} 55% 56% / .75)`; g.beginPath(); g.arc(card.width * (0.2 + 0.6 * chance(seed)), cover * 0.9, cover * 0.62, Math.PI, TAU); g.fill();
	g.fillStyle = `hsl(${(hue + 30) % 360} 60% 78% / .7)`; g.beginPath(); g.arc(card.width * (0.2 + 0.6 * chance(seed + 2)), cover * 0.36, cover * 0.24, 0, TAU); g.fill();
	g.fillStyle = '#1d1c20'; g.font = '600 23px Literata, serif';
	let row = '', y = cover + 38;
	for (const word of title.split(' ')) {
		if (g.measureText(row + word).width > card.width - 40 && row) { g.fillText(row, 20, y); row = ''; y += 30; }
		if (y > cover + 100) break;
		row += word + ' ';
	}
	if (y <= cover + 100) g.fillText(row, 20, y, card.width - 40);
	g.fillStyle = '#77747c'; g.font = '500 16px "Alegreya Sans", sans-serif'; g.fillText(host, 20, card.height - 24, card.width - 40);
	return card;
}
$('paste').onsubmit = (event) => {
	event.preventDefault();
	const link = readLink($('link').value);
	if (!link || !stills.card0) { said.textContent = 'That does not look like a link yet.'; return; }
	guests.push({ at: performance.now(), card: guestCard(link) });
	$('link').value = ''; $('link').blur(); // the keyboard makes room for the boat
	said.textContent = ''; draw();
};
$('link').oninput = () => { said.textContent = ''; };

/* ---------- Where both stand ---------- */
function placeForm(isOn, top, demo) {
	const form = $('paste');
	form.classList.toggle('on', isOn);
	if (!isOn) { if (document.activeElement === $('link')) $('link').blur(); return; }
	form.style.top = Math.round(top) + 'px';
	const shown = demo || 'Paste any link';
	if ($('link').placeholder !== shown) $('link').placeholder = shown;
}
/** Lays the invisible buttons of a group over the sail, from `top` down (both as parts of its height). */
function placeOver(id, isOn, sail, top, tall) {
	$(id).classList.toggle('on', isOn);
	if (isOn) $(id).style.cssText = `width:${sail.w}px;height:${sail.h * tall}px;transform:translate(${sail.x}px,${sail.y + sail.h * top}px)`;
}
/** One short sentence at the bottom, while there is something to do that cannot be guessed. */
function showHint(words) {
	const hint = $('hint');
	hint.classList.toggle('on', Boolean(words));
	if (words && hint.textContent !== words) hint.textContent = words;
}

/* ---------- Depth: with a mouse, what is close moves more than what is far ---------- */
const sway = { x: 0, to: 0 };
if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', ({ clientX }) => { sway.to = calm.matches ? 0 : clientX / innerWidth * 2 - 1; draw(); }, { passive: true });
function easeSway() { sway.x += (sway.to - sway.x) * 0.06; if (Math.abs(sway.to - sway.x) < 0.002) sway.x = sway.to; }
