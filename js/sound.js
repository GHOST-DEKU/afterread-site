// The sound of the river, made here and not loaded: water always, rain in the shower, birds by day, crickets at night.
// It stays silent until the visitor turns it on.
const sound = { on: false, tools: null, nextCall: 0 };

/** Two seconds of noise; `dark` noise rumbles, the other hisses. */
function noiseOf(audio, dark) {
	const sheet = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate), wave = sheet.getChannelData(0);
	let last = 0;
	for (let i = 0; i < wave.length; i++) { const hiss = Math.random() * 2 - 1; last = (last + 0.03 * hiss) / 1.03; wave[i] = dark ? last * 5 : hiss; }
	return sheet;
}
function soundTools() {
	const audio = new (window.AudioContext ?? window.webkitAudioContext)(), all = audio.createGain(), dark = noiseOf(audio, true), hiss = noiseOf(audio, false);
	all.gain.value = 0; all.connect(audio.destination);
	const stream = (sheet, type, tone, loud) => {
		const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), volume = audio.createGain();
		source.buffer = sheet; source.loop = true; filter.type = type; filter.frequency.value = tone; volume.gain.value = loud;
		source.connect(filter).connect(volume).connect(all); source.start();
		return volume.gain;
	};
	const water = stream(dark, 'lowpass', 620, 0.5), slow = audio.createOscillator(), swell = audio.createGain();
	slow.frequency.value = 0.13; swell.gain.value = 0.17; slow.connect(swell).connect(water); slow.start(); // small waves
	return { audio, all, hiss, rain: stream(hiss, 'highpass', 2600, 0) };
}
/** One soft tone that slides from one height to another. */
function chirp(from, to, after, long, loud) {
	const { audio, all } = sound.tools, tone = audio.createOscillator(), volume = audio.createGain(), at = audio.currentTime + after;
	tone.frequency.setValueAtTime(from, at); tone.frequency.exponentialRampToValueAtTime(to, at + long);
	volume.gain.setValueAtTime(0.0001, at); volume.gain.exponentialRampToValueAtTime(loud, at + long * 0.3); volume.gain.exponentialRampToValueAtTime(0.0001, at + long);
	tone.connect(volume).connect(all); tone.start(at); tone.stop(at + long + 0.05);
}
/** Paper, when a page turns. */
function rustle() {
	if (!sound.on) return;
	const { audio, all, hiss } = sound.tools, source = audio.createBufferSource(), filter = audio.createBiquadFilter(), volume = audio.createGain(), at = audio.currentTime;
	source.buffer = hiss; filter.type = 'bandpass'; filter.Q.value = 0.8;
	filter.frequency.setValueAtTime(1400, at); filter.frequency.linearRampToValueAtTime(4200, at + 0.4);
	volume.gain.setValueAtTime(0.0001, at); volume.gain.linearRampToValueAtTime(0.13, at + 0.16); volume.gain.linearRampToValueAtTime(0.0001, at + 0.5);
	source.connect(filter).connect(volume).connect(all); source.start(at, Math.random()); source.stop(at + 0.55);
}
/** What is heard at this hour. */
function hearRiver(now, hour, rain) {
	if (!sound.on) return;
	sound.tools.rain.setTargetAtTime(0.05 * rain, sound.tools.audio.currentTime, 0.3);
	if (now < sound.nextCall || rain > 0.3) return;
	if (hour < 3.8) { // a bird: two to four notes
		const high = 2300 + Math.random() * 1500, notes = 2 + Math.floor(Math.random() * 3);
		for (let i = 0; i < notes; i++) chirp(high * (1 + 0.1 * i), high * (1.35 - 0.15 * i), i * 0.15, 0.11, 0.035);
		sound.nextCall = now + 1800 + Math.random() * 4200;
	} else {
		for (let i = 0; i < 4; i++) chirp(4300, 4250, i * 0.06, 0.05, 0.012);
		sound.nextCall = now + 700 + Math.random() * 500;
	}
}
$('sound').onclick = () => {
	try { sound.tools ??= soundTools(); } catch { $('sound').hidden = true; return; } // this browser makes no sound of its own
	sound.on = !sound.on;
	const { audio, all } = sound.tools;
	audio.resume();
	all.gain.setTargetAtTime(sound.on ? 0.8 : 0, audio.currentTime, 0.35);
	$('sound').setAttribute('aria-pressed', sound.on);
};
document.addEventListener('visibilitychange', () => { if (sound.on) sound.tools.audio[document.hidden ? 'suspend' : 'resume'](); });
