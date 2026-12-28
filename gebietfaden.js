// Eigener Faden: Kacheln der Aussenquartiere (gebietrechnen.js) und Bewegungen der Figuren (knochen.js)
import { kachel, speicher } from './gebietrechnen.js';
import { figuren } from './knochen.js';
self.onmessage = e => { const { nr, b, l, weich } = e.data; try { if (e.data.figuren) { figuren(e.data.figuren, l, weich, (r, s) => postMessage(r, s)); return; } const R = kachel(b); postMessage({ nr, R }, speicher(R)); } catch (f) { postMessage({ nr, fehler: String(f) }); } };
postMessage({ da: true });
