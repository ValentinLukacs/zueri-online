// Der Tag in Zürich (Paket 70): wann Läden offen sind, wann in Wohnungen und Büros Licht brennt, wer um welche Zeit unterwegs ist.
// Nur Regeln, ohne Bild. Dieselbe Datei kann später auf dem Server laufen.
/** Öffnungszeiten je Auslage (bau/auslagen.py, 30 Kacheln): [auf, zu], über 24 heisst nach Mitternacht */
export const LADEN = [[9.5, 19], [9.5, 19], [9.5, 19], [9.5, 18.75], [10, 18.75], [11, 23.6], [11, 23.6], [16, 26], [6.75, 20], [7, 19.5], [6, 18.5], [8.5, 18.5], [8, 18.75], [10, 19], [9, 18.75], [9.25, 18.5], [8, 18.5], [9.5, 18.75], [10, 18.5], [10, 18.5], [9, 18.5], [11, 18], [11, 18], [8.5, 19], [8.75, 19], [8, 19], [9.5, 18.5], [9.5, 18.5], [8.75, 18.5], [-9, 40]];
const kurve = (P, h) => { h = (h % 24 + 24) % 24; let i = 0; while (i < P.length - 2 && P[i + 1][0] < h) i++; const [a, u] = P[i], [b, v] = P[i + 1]; return u + (v - u) * Math.max(0, Math.min(1, (h - a) / (b - a))); };
/** Anteil der Fenster mit Licht */
const WOHN = [[0, .17], [1.5, .07], [4.5, .03], [6, .22], [7, .42], [8.5, .24], [16, .28], [18, .48], [21, .58], [22.5, .42], [24, .17]], BUERO = [[0, .05], [5, .08], [7, .45], [9, .7], [17, .65], [19, .36], [21, .14], [24, .05]];
export const wohnlicht = h => kurve(WOHN, h), buerolicht = h => kurve(BUERO, h);
/** Anteil der Autos auf den Strassen */
const AUTO = [[0, .40], [2, .22], [4.5, .20], [6, .60], [7, 1], [9, .92], [11, .80], [16, .90], [17, 1], [18.5, 1], [20, .72], [22, .55], [24, .40]];
export const autos = h => kurve(AUTO, h);
/** Draussen sitzen: von acht bis halb elf, jedes Lokal etwas anders. s: Zufallszahl des Lokals */
export const kafiOffen = (h, s) => { h = (h % 24 + 24) % 24; return h > 7.4 + s * 1.4 && h < 21.6 + s * 1.7; };
/** Zufallszahl des Lokals: Tische im selben Feld von 14 m gehören zusammen */
export const kafiZahl = (x, z) => { const v = Math.sin(Math.floor(x / 14) * 127.1 + Math.floor(z / 14) * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Sitzzeit der Gäste, etwas kürzer als das Lokal */
export const sitzzeit = (x, z) => { const s = kafiZahl(x, z); return [7.4 + s * 1.4 + .15, 21.6 + s * 1.7 - .1]; };
/** Wie voll die Tische draussen sind: Zmittag und Feierabend */
const GAESTE = [[0, .3], [7, .3], [9, .55], [11, .5], [12, 1], [13.2, 1], [14.5, .5], [16.5, .6], [17.6, 1], [20.5, .9], [22.5, .5], [24, .3]];
export const gaeste = h => kurve(GAESTE, h);
/** Welt-Stunde für Bauteile ohne eigene Uhr */
export const uhr = { h: 12 };
/** Markisen: ausgefahren, solange die Sonne auf den Laden scheint und er offen ist */
export const markiseOffen = (h, s) => { h = (h % 24 + 24) % 24; return h > 8.6 + s * 1.2 && h < 18.6 + (s > .7 ? 3 : s * 1.2); };
/** Wie stark eine Art Leute zu dieser Stunde vertreten ist, 1 = wie im Mittel */
const WER = {
  eil: [[0, .12], [6, .4], [6.8, 2], [8.8, 2], [9.6, .55], [11.6, .7], [12.2, 1.3], [13.3, .7], [16.4, .8], [17, 2.1], [18.6, 1.8], [19.6, .5], [24, .12]],
  lauf: [[0, .05], [5.4, .5], [6, 1.8], [8.5, 1.4], [10, .5], [16.5, .7], [17.8, 1.8], [20.5, 1.5], [22, .25], [24, .05]],
  kind: [[0, .01], [7, .5], [7.5, 1.7], [8.2, 1.5], [8.8, .5], [11.7, .8], [12, 1.7], [13.6, 1.2], [15.5, 1.6], [18.4, 1.3], [20, .4], [21.5, .03], [24, .01]],
  alt: [[0, .02], [7, .4], [9, 1.5], [11.5, 1.5], [14, 1.3], [17.5, 1], [20, .4], [22, .1], [24, .02]],
  hund: [[0, .15], [5.5, .4], [6.5, 1.7], [8.5, 1.4], [11, .8], [16.5, 1], [18, 1.7], [21.5, 1.6], [23, .6], [24, .15]],
  paar: [[0, 1.5], [3, 1], [7, .3], [11, .8], [17, 1], [19, 1.6], [24, 1.5]] };
export const anteil = (art, h) => art ? kurve(WER[art], h) : 1;
/** Für die Fassaden: x Stunde, y Wohnungen, z Büros */
export function setzeTag(v, h) { uhr.h = h; v.set((h % 24 + 24) % 24, wohnlicht(h), buerolicht(h)); }
/** GLSL: wie weit ein Laden offen ist, 0 zu bis 1 offen. k Auslage, s Zufall des Hauses. Das Gitter braucht rund zwanzig Sekunden */
export const GLSL_TAG = `uniform vec3 uTag;
const vec2 LADENZEIT[30]=vec2[30](${LADEN.map(q => `vec2(${q[0].toFixed(2)},${q[1].toFixed(2)})`).join()});
float ladenAuf(float k,float s){ vec2 z=LADENZEIT[int(clamp(k,0.,29.)+.5)]+(s-.5)*.55; float h=uTag.x,n=h+24.; return max(smoothstep(z.x,z.x+.12,h)*(1.-smoothstep(z.y-.12,z.y,h)),1.-smoothstep(z.y-.12,z.y,n)); }
`;
