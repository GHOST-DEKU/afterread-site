// Starts the page and paints it: the background only when it changes, the boat and the letters while something moves.
const skyCanvas = $('sky'), skyPen = skyCanvas.getContext('2d'), groundCanvas = $('ground'), groundPen = groundCanvas.getContext('2d'), sceneCanvas = $('scene'), scenePen = sceneCanvas.getContext('2d');
let asked = 0, painted = '';
const draw = () => { asked ||= requestAnimationFrame(paint); };

/** Makes a canvas as sharp as the screen needs, and hands back its pen, measured in the window's own points. */
function sized(surface, brush, most) {
	const full = Math.min(devicePixelRatio || 1, most), density = Math.max(Math.min(1, full), full * ease.sharp), w = Math.round(wide * density), h = Math.round(innerHeight * density);
	if (surface.width !== w || surface.height !== h) { surface.width = w; surface.height = h; }
	brush.setTransform(density, 0, 0, density, 0, 0);
	return brush;
}

function paintGround() {
	document.body.classList.toggle('has-land', sheetsReady > 0); document.body.classList.toggle('has-boat', Boolean(stills.page));
	const at = flow.y / high, whole = (document.documentElement.scrollHeight - innerHeight) / high, key = [at, wide, high, sheetsReady].join();
	if (key === painted) return;
	painted = key;
	riverPaint(sized(skyCanvas, skyPen, 1), sized(groundCanvas, groundPen, 1.25),
		 wide, innerHeight, at, whole);
}

/** Says whether something on the water keeps moving. */
function paintScene(now) {
	const w = wide, h = innerHeight, g = sized(sceneCanvas, scenePen, w < 760 ? 2 : 1.5);
	g.clearRect(0, 0, w, h);
	if (!stills.page) return false;
	riverJourney(g, { w, h, narrow: w < h, top: h * 0.36, now });
	return !calm.matches;
}

/** The letters of a line that is leaving. Says whether any are on their way. */
function paintLeaving(passage, time) {
	const top = passage.stage.getBoundingClientRect().top, gone = clamp((-passage.section.getBoundingClientRect().top - high * STILL) / (high * LEAVING));
	if (!gone && !passage.gone) return false;
	passage.gone = gone;
	if (calm.matches) { for (const word of passage.words) word.style.opacity = word.classList.contains('kept') ? 1 : 1 - gone; return false; }
	for (const word of passage.words) word.classList.toggle('gone', gone > 0);
	if (!gone || gone === 1) return false;
	for (const letter of passage.letters) {
		if (letter.word.classList.contains('kept')) continue;
		const t = clamp(gone * 1.9 - order(letter, top) * 0.9);
		if (t < 1) drawLetter(letter, top, t, time);
	}
	return true;
}

/** A device that cannot keep up gets a slightly softer picture instead of a stuttering one. */
const ease = { sharp: 1, last: 0, slow: 0 };
function watchPace(now) {
	const gap = now - ease.last; ease.last = now;
	if (gap > 200) return; // it was resting, or in another tab
	ease.slow = clamp(ease.slow + (gap > 30 ? 1 : -0.3), 0, 14);
	if (ease.slow < 14 || ease.sharp < 0.6) return;
	ease.sharp *= 0.8; ease.slow = 0; painted = '';
}

function paint(now) {
	asked = 0;
	watchPace(now);
	if (!name) return; // the typeface is still loading
	pen.setTransform(1, 0, 0, 1, 0, 0);
	pen.clearRect(0, 0, canvas.width, canvas.height);
	const isFollowing = follow(now);
	easeSway();
	paintGround();
	let moving = paintScene(now);
	placeName(passages[0].stage.getBoundingClientRect().top, now);
	for (const passage of passages) if (paintLeaving(passage, now / 1000)) moving = true;
	document.body.classList.toggle('settled', $('end').getBoundingClientRect().top < innerHeight * 0.45);
	$('on').setAttribute('aria-label', atEnd() ? 'Back to the start' : 'Go on');
	if (moving || isFollowing || sway.x !== sway.to || opening.from === null || now < opening.from + 2100) draw();
	document.body.classList.toggle('marked', calm.matches || (opening.from !== null && now > opening.from + 1500));
}

/** Everything that depends on the window's size. */
function fit() { measure(); readyRiver(); draw(); prepare(); }

document.fonts.load(`400 40px ${FACE}`).catch(() => {}).then(() => { fit(); });
readyPhotos().catch((error) => console.warn('The boat could not be loaded', error)); // the words and the river still work
addEventListener('scroll', draw, { passive: true });
// A phone's address bar changes only the height; measuring again then would make the page jump.
addEventListener('resize', () => { if (innerWidth !== wide || matchMedia('(hover: hover)').matches) fit(); });
