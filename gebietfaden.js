// Eigener Faden für gebietrechnen.js
import { kachel, speicher } from './gebietrechnen.js';
self.onmessage = e => { const { nr, b } = e.data; try { const R = kachel(b); postMessage({ nr, R }, speicher(R)); } catch (f) { postMessage({ nr, fehler: String(f) }); } };
postMessage({ da: true });
