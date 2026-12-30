// The words of the page: each can be kept with a tap, and the end shows what was kept.
const passages = [...document.querySelectorAll('.passage')].map((section) => {
	const words = [...section.querySelectorAll('h1, p')].flatMap((text) => {
		const spans = text.textContent.split(' ').map((word) => Object.assign(document.createElement('span'), { className: 'w', textContent: word }));
		spans.forEach((span) => { span.dataset.word = span.textContent; });
		text.replaceChildren(...spans.flatMap((word, i) => (i ? [' ', word] : [word])));
		return spans;
	});
	return { section, stage: section.querySelector('.stage'), words, letters: [], gone: 0 };
});
const heroName = passages[0].words.find((word) => word.textContent === 'Afterread');
heroName.classList.add('name');
const allWords = passages.flatMap((passage) => passage.words).filter((word) => word !== heroName);
allWords.forEach((word, i) => { word.tabIndex = i ? -1 : 0; word.setAttribute('role', 'button'); word.setAttribute('aria-pressed', 'false'); });

function keep(word, on = !word.classList.contains('kept')) {
	if (word === heroName) return; // the name always stays
	if (word.classList.contains('gone') && on) return; // what has already come loose cannot be caught again
	word.classList.toggle('kept', on);
	word.setAttribute('aria-pressed', on);
	const total = document.querySelectorAll('.w.kept').length;
	$('count').textContent = total ? `${total} kept` : '';
	writeEnd();
	draw();
}

// A tap keeps one word; with a mouse, drawing across several keeps the phrase.
let brush = null;
document.addEventListener('pointerdown', (event) => {
	const word = event.target.closest('.w');
	if (!word || event.pointerType !== 'mouse' || event.button) return;
	brush = !word.classList.contains('kept');
	keep(word, brush);
});
document.addEventListener('pointerover', (event) => { const word = event.target.closest?.('.w'); if (brush !== null && word) keep(word, brush); });
addEventListener('pointerup', () => { brush = null; });
document.addEventListener('click', (event) => { const word = event.target.closest('.w'); if (word && event.pointerType !== 'mouse') keep(word); });
// By keyboard: one Tab stop for all words, arrows move between them.
document.addEventListener('keydown', (event) => {
	const at = allWords.indexOf(document.activeElement);
	if (at < 0) return;
	if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); keep(allWords[at]); }
	const next = allWords[at + ({ ArrowRight: 1, ArrowLeft: -1 }[event.key] ?? 0)];
	if (next && next !== allWords[at]) { event.preventDefault(); allWords[at].tabIndex = -1; next.tabIndex = 0; next.focus(); }
});

/* ---------- The end: only what you kept ---------- */
function writeEnd() {
	const phrases = [];
	let before = null;
	for (const passage of passages) for (const word of passage.words) {
		const kept = word.classList.contains('kept');
		if (kept && before) phrases[phrases.length - 1] += ' ' + word.textContent;
		else if (kept) phrases.push(word.textContent);
		before = kept && word !== passage.words.at(-1);
	}
	const hasLine = typeof kept !== 'undefined' && kept.byVisitor; // visitor.js comes later
	$('endTitle').textContent = phrases.length ? 'This is what you kept.' : hasLine ? 'You kept one line.' : 'You kept nothing.';
	$('endText').textContent = phrases.length || hasLine
		? hasLine && kept.remembered ? 'And you remembered it. Afterread will ask you again.' : 'Afterread keeps your lines, and brings them back.'
		: 'Most reading ends like this. Go back up and tap a line.';
	$('kept').hidden = !phrases.length;
	$('kept').replaceChildren(...phrases.map((phrase, i) => {
		const span = document.createElement('span');
		span.textContent = phrase.replace(/[.,:]+$/, '');
		span.style.cssText = `--i:${i};--dx:${(i * 137) % 260 - 130}px;--turn:${(i * 53) % 40 - 20}deg`;
		return span;
	}));
}
const scrollTowards = (top) => scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' });
const atEnd = () => document.body.classList.contains('settled');
document.querySelector('.home').onclick = (event) => { event.preventDefault(); scrollTowards(0); };
/** The arrow goes on to the next part, and from the end back to the start. */
$('on').onclick = () => {
	if (atEnd()) { scrollTowards(0); return; }
	const places = [...passages.slice(1).map(({ section }) => section.offsetTop + high * 0.08), document.documentElement.scrollHeight];
	scrollTowards(places.find((place) => place > scrollY + high * 0.2));
};

writeEnd();

/* ---------- Sharing the easter egg ---------- */
// The post gives the page away, not the secret. Phones open their own share menu; elsewhere it is copied, ready to paste.
$('tell').onclick = async () => {
	const text = 'I found the easter egg in Afterread. Can you?', url = location.origin + location.pathname, note = document.querySelector('#egg span');
	try {
		if (navigator.share) await navigator.share({ text, url });
		else { await navigator.clipboard.writeText(`${text} ${url}`); note.textContent = 'Copied. Paste it into your post.'; }
	} catch (error) { if (error.name !== 'AbortError') note.textContent = `${text} ${url}`; } // closing the menu is not a mistake
};
