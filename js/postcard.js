// The postcard: the visitor's own line on the sail, at dusk, as a picture to share or save. Painted here, sent nowhere.
const POSTCARD = { w: 1080, h: 1350, place: 6.6 }; // the place on the page whose light it has

async function paintPostcard() {
	const { w, h, place } = POSTCARD, card = newSheet(w, h), land = newSheet(w, h), g = card.getContext('2d'), whole = (document.documentElement.scrollHeight - innerHeight) / high;
	await document.fonts.load(`400 80px ${FACE}`);
	riverPaint(g, land.getContext('2d'), w, h, place, whole); g.drawImage(land, 0, 0);
	painted = ''; draw(); // the page behind it is painted anew
	const tall = riverTall(w, h) * riverNear(place), unit = tall / RIVER_HIGH, sail = 560;
	riverGlitter(g, w, h - tall, unit, riverHour(place, whole), 900);
	riverBoat(g, riverPaintSail('turning', WHOLE, 1, performance.now()), { x: w / 2, y: h - tall + RIVER_SAILS * unit, w: sail, h: sail * RIVER_SAIL.height / RIVER_SAIL.width, ms: 400, gust: 0, deep: 19 * unit, turn: 1, flag: (pen, at) => riverPennant(pen, at, 400), lamp: 0.8 });
	g.textAlign = 'center'; g.fillStyle = '#fff3dc';
	g.font = `400 84px ${FACE}`; g.fillText(kept.remembered ? 'I remembered this.' : kept.byVisitor ? 'I kept this line.' : 'A line to keep.', w / 2, 200);
	const dark = g.createLinearGradient(0, h - 150, 0, h); dark.addColorStop(0, 'rgba(10,14,34,0)'); dark.addColorStop(1, 'rgba(10,14,34,.8)');
	g.fillStyle = dark; g.fillRect(0, h - 150, w, 150);
	g.fillStyle = '#fff3dc'; g.font = `400 34px ${FACE}`; g.fillText('Built with Afterread', w / 2, h - 34);
	return card;
}

const postcard = { file: null }, note = $('postcard').querySelector('p');
$('card').onclick = async () => {
	const card = await paintPostcard();
	card.setAttribute('role', 'img'); card.setAttribute('aria-label', `A postcard: a boat at dusk, and on its sail: ${LINES[kept.line].rows.join(' ')}`);
	$('postcard').querySelector('div').replaceChildren(card);
	note.textContent = ''; postcard.file = null;
	$('postcard').showModal();
	try {
		const picture = await new Promise((done) => card.toBlob(done, 'image/jpeg', 0.9));
		postcard.file = new File([picture], 'afterread-my-line.jpg', { type: 'image/jpeg' });
	} catch { note.textContent = 'Saving works once this page is opened from the web.'; } // opened as a file, a browser keeps its pictures locked
	$('save').hidden = !postcard.file;
	$('send').hidden = !postcard.file || !navigator.canShare?.({ files: [postcard.file] });
};
$('save').onclick = () => {
	const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(postcard.file), download: postcard.file.name });
	link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 10000);
	note.textContent = 'Saved with your downloads.';
};
$('send').onclick = () => navigator.share({ files: [postcard.file], text: 'I kept one line.', url: location.origin + location.pathname })
	.catch((error) => { if (error.name !== 'AbortError') note.textContent = 'That did not work. Save the picture and share it yourself.'; }); // closing the menu is not a mistake
$('postcard').onclick = (event) => { if (event.target === $('postcard') || event.target.closest('.close')) $('postcard').close(); };
