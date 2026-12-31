<p align="center"><a href="https://ghost-deku.github.io/afterread-site/"><img src="pictures/preview.jpg" alt="Built with Afterread: a boat on a painted river at dawn, with an article for a sail"></a></p>

<h1 align="center">You will forget this page.</h1>

<p align="center">That is the idea. Tap a word to keep it, and scroll.<br><br><a href="https://ghost-deku.github.io/afterread-site/"><b>Set sail</b></a></p>

This is the website of **Afterread**, an e-reader and a read-later app. Save an article or a book, keep one line, and it comes back before you forget.

One boat carries you down a river, from dawn to a starry night. Behind you the page lets go of its own words, letter by letter. Only the ones you tapped are still there at the end.

<p align="center"><img src="pictures/day.jpg" alt="The same river at dawn, by day, at dusk and at night"></p>

## Things to try

- Paste a link and see what becomes of it.
- Turn on the sound of the river.
- Send yourself a postcard from the end.
- **Find the easter egg.** Something on the page is also hidden in the app. If you find it, tell the world, but don't say where.

## How it is made

Plain HTML, CSS and JavaScript. No framework, no build step, no tracking. The river, the boat and the weather are drawn on canvas while you scroll, and the sound is made in your browser, not played from a file. What you type stays on the page.

If your device asks for less movement, the page holds still and only the scene changes.

To run it, download the files and open `index.html`.

| File | What it does |
|---|---|
| `js/river.js` | The land and the sky, from dawn to night |
| `js/boat.js`, `js/journey.js` | The boat, and what happens on the way |
| `js/letters.js`, `js/words.js` | The letters that let go, and the words you keep |
| `js/visitor.js` | Your link, the book, the line you choose |
| `js/weather.js`, `js/sound.js` | The rain, and the sound of the river |
| `js/postcard.js` | The postcard |

## The app

Afterread is by invitation, for family and friends. If you have one, [open it here](https://afterread.vercel.app).

<sub>Typefaces: Inknut Antiqua, Alegreya Sans and [Literata](fonts/LITERATA-LICENSE.txt). The book on the sail is <i>Moby-Dick</i> (1851).</sub>
