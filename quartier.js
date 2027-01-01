// Kreise und Quartiere: welcher Ort gehört wohin, wie belebt ist er zu welcher Stunde, wer ist unterwegs. Dazu der Quartierpass.
// Nur Regeln, ohne Bild und ohne Zeitgeber. Dieselbe Datei kann später auf dem Server laufen. Daten: kreise/bau.py
let R = null, D = null, A = null, TI = null, TA = null; // A: Raster der Aussenquartiere, 8 m. TI, TA: gebräuchliche Ortsnamen (orte/bauen.py)
const entpackt = (r, n) => { const o = new Uint8Array(n); let k = 0; for (let i = 0; i < r.length; i += 2) { o.fill(r[i], k, k + r[i + 1]); k += r[i + 1]; } return o; };
export function ladeQuartiere(d) { D = d; R = new Uint8Array(d.b * d.h); let k = 0; for (let i = 0; i < d.raster.length; i += 2) { R.fill(d.raster[i], k, k + d.raster[i + 1]); k += d.raster[i + 1]; } if (d.teil) TI = { r: entpackt(d.teil.raster, d.b * d.h), n: d.teil.name, m: d.teil.mitte }; return d; }
/** Amtliche Nummer des Quartiers, 0 auf dem See. Die Zehnerstelle ist der Kreis */
/** Quartiere südlich der Innenstadt (gebiet/quartier.py): eigenes Raster, Grenzen und Namen kommen zu den bisherigen */
export function ladeAussen(d) { A = new Uint8Array(d.b * d.h); let k = 0; for (let i = 0; i < d.raster.length; i += 2) { A.fill(d.raster[i], k, k + d.raster[i + 1]); k += d.raster[i + 1]; } if (d.teil) TA = { r: entpackt(d.teil.raster, d.b * d.h), n: d.teil.name, m: d.teil.mitte }; D.linien.push(...d.linien); for (const q in d.name) D.name[q] ??= d.name[q]; for (const q in d.mitte) D.mitte[q] ??= d.mitte[q]; }
export const quartierBei = (x, z) => !R ? 0 : A && z >= 1024 ? A[Math.min(479, Math.floor((z - 1024) / 8)) * 256 + Math.max(0, Math.min(255, Math.floor((x + 1792) / 8)))] : R[Math.max(0, Math.min(D.h - 1, Math.floor((z + 1024) / 4))) * D.b + Math.max(0, Math.min(D.b - 1, Math.floor((x + 768) / 4)))];
/** So nennt man den Ort: Niederdorf statt Quartier Rathaus, Bellevue statt Hochschulen. Leer auf dem See */
export const teilBei = (x, z) => A && z >= 1024 ? TA ? TA.n[TA.r[Math.min(479, Math.floor((z - 1024) / 8)) * 256 + Math.max(0, Math.min(255, Math.floor((x + 1792) / 8)))]] : '' : TI ? TI.n[TI.r[Math.max(0, Math.min(D.h - 1, Math.floor((z + 1024) / 4))) * D.b + Math.max(0, Math.min(D.b - 1, Math.floor((x + 768) / 4)))]] : '';
export const teile = () => ({ ...TI?.m, ...TA?.m });
/** Für Ruf, Plätzli und Pass zählen angeschnittene Quartiere zum Nachbarn */
export const spielQuartier = q => ({ 41: 42, 44: 42, 33: 31, 34: 31, 23: 21 })[q] || q;
export const kreisVon = q => Math.floor(q / 10), nameVon = q => D?.name[q] || 'Zürichsee';

// Belebung über den Tag, Stützpunkte [Stunde, Anteil]. Von Hand gesetzt. Der Nachtanteil folgt der Zahl der bewilligten Nachtcafés je Quartier (Stadt Zürich, 2025)
const TAG = {
  altstadt: [[0, .62], [2, .34], [4, .10], [6, .16], [9, .72], [12, 1], [17, 1], [21, 1], [24, .62]],
  city: [[0, .30], [2, .14], [5, .10], [7, .82], [9, .85], [12, 1], [18, 1], [20, .62], [24, .30]],
  hoch: [[0, .12], [5, .05], [7, .55], [8, 1], [17, 1], [19, .5], [22, .22], [24, .12]],
  ausgang: [[0, 1], [2, .92], [4, .5], [6, .22], [9, .55], [12, .8], [17, .85], [20, 1], [24, 1]],
  wohnen: [[0, .10], [5, .05], [7, .75], [9, .6], [12, .8], [17, 1], [19, .8], [22, .25], [24, .10]],
  see: [[0, .16], [4, .06], [7, .6], [11, 1], [19, 1], [21, .7], [24, .16]] };
// wer: Neigung zu eiligen Leuten im Anzug, Laufenden, Handy, Kinderwagen und Familien, zu zweit. mehr: zusätzliche Wege, wo die Karte wenige kennt
export const ART = {
  11: { tag: 'altstadt', wer: { eil: .03, lauf: .01, handy: .14, wagen: .03, kind: .06, paar: .34 }, stimme: 1.15, nacht: 1, mehr: 1 },
  12: { tag: 'hoch', wer: { eil: .06, lauf: .04, handy: .20, wagen: .01, kind: .01, paar: .26 }, stimme: .9, nacht: .3, mehr: 1, jung: 1 },
  13: { tag: 'altstadt', wer: { eil: .07, lauf: .01, handy: .10, wagen: .04, kind: .06, paar: .26 }, stimme: 1, nacht: .5, mehr: 1 },
  14: { tag: 'city', wer: { eil: .27, lauf: .01, handy: .14, wagen: .02, kind: .03, paar: .16 }, stimme: 1, nacht: .6, mehr: 1 },
  21: { tag: 'wohnen', wer: { eil: .05, lauf: .09, handy: .09, wagen: .10, kind: .12, paar: .22 }, stimme: .9, nacht: .2, mehr: 2 },
  23: { tag: 'wohnen', wer: { eil: .08, lauf: .08, handy: .08, wagen: .10, kind: .12, paar: .18 }, stimme: .8, nacht: 0, mehr: 2 },
  31: { tag: 'wohnen', wer: { eil: .10, lauf: .05, handy: .12, wagen: .06, kind: .08, paar: .20 }, stimme: .9, nacht: .3, mehr: 1 },
  24: { tag: 'see', wer: { eil: .16, lauf: .11, handy: .08, wagen: .06, kind: .08, paar: .20 }, stimme: .8, nacht: .3, mehr: 1 },
  41: { tag: 'wohnen', wer: { eil: .08, lauf: .04, handy: .12, wagen: .06, kind: .08, paar: .22 }, stimme: 1, nacht: .5, mehr: 2 },
  34: { tag: 'wohnen', wer: { eil: .06, lauf: .04, handy: .10, wagen: .08, kind: .10, paar: .22 }, stimme: .9, nacht: .4, mehr: 1 },
  42: { tag: 'ausgang', wer: { eil: .03, lauf: .01, handy: .16, wagen: .03, kind: .03, paar: .40 }, stimme: 1.4, nacht: 1, mehr: 3, jung: .6 },
  51: { tag: 'ausgang', wer: { eil: .05, lauf: .02, handy: .18, wagen: .04, kind: .04, paar: .30 }, stimme: 1.2, nacht: .8, mehr: 3, jung: .8 },
  61: { tag: 'wohnen', wer: { eil: .06, lauf: .04, handy: .08, wagen: .08, kind: .10, paar: .16 }, stimme: .8, nacht: .1, mehr: 2 },
  63: { tag: 'wohnen', wer: { eil: .03, lauf: .05, handy: .12, wagen: .08, kind: .10, paar: .20 }, stimme: .8, nacht: .1, mehr: 2, jung: .5 },
  71: { tag: 'hoch', wer: { eil: .06, lauf: .08, handy: .08, wagen: .08, kind: .08, paar: .16 }, stimme: .7, nacht: 0, mehr: 4 },
  72: { tag: 'wohnen', wer: { eil: .06, lauf: .05, handy: .07, wagen: .10, kind: .12, paar: .20 }, stimme: .8, nacht: .1, mehr: 4 },
  81: { tag: 'see', wer: { eil: .04, lauf: .16, handy: .06, wagen: .09, kind: .10, paar: .24 }, stimme: 1, nacht: .2, mehr: 3 },
  82: { tag: 'wohnen', wer: { eil: .08, lauf: .06, handy: .08, wagen: .08, kind: .10, paar: .22 }, stimme: .9, nacht: .1, mehr: 2 } };
const LEER = { tag: 'see', wer: { eil: .05, lauf: .05, handy: .08, wagen: .05, kind: .08, paar: .20 }, stimme: 1, nacht: 0, mehr: 1 };
export const artVon = q => ART[q] || LEER;
/** Anteil der Leute, die zu dieser Stunde unterwegs sind, 0 bis 1 */
export function belebt(q, stunde) { const t = TAG[artVon(q).tag]; stunde = (stunde % 24 + 24) % 24; let i = 0; while (i < t.length - 2 && t[i + 1][0] < stunde) i++; const [a, u] = t[i], [b, v] = t[i + 1]; return u + (v - u) * Math.max(0, Math.min(1, (stunde - a) / (b - a))); }
/** Wie laut die Nachtlokale sind: von 22 bis 5 Uhr */
export const nachtklang = stunde => { stunde %= 24; return Math.max(0, Math.min(1, stunde > 12 ? stunde - 21.5 : 5 - stunde)); };

// ---------- Quartierpass: in jedem Quartier steht ein Stempelkasten
export const SATZ = {
  11: 'Am rechten Ufer der Limmat. Das Niederdorf heisst hier einfach Dörfli.',
  12: 'Das Hauptgebäude der ETH entwarf Gottfried Semper. Hinauf fährt seit 1889 die Polybahn.',
  13: 'Auf dem Lindenhof stand vor bald zweitausend Jahren ein römischer Zollposten, später ein Kastell.',
  14: 'Unter der Bahnhofstrasse liegt der alte Fröschengraben. Er gehörte zur Stadtbefestigung.',
  21: 'Im Quartier sagt man auch Wollihood. Bis 1893 war Wollishofen ein eigenes Dorf, heute macht die Rote Fabrik am See Musik.',
  24: 'Seit 1893 bei der Stadt. Das Arboretum am See gehört zu den Quaianlagen von 1887.',
  42: 'Hier war Aussersihl, das Dorf jenseits der Sihl. Nachts geht im Kreis 4 das Licht nicht aus.',
  51: 'Der Kreis 5 heisst auch Industriequartier. Zwischen Gleisen und Limmat standen die Fabriken.',
  61: 'Unterstrass heisst nach der unteren Strasse, die hier aus der Stadt führte.',
  63: 'Oberstrass liegt an der oberen Strasse. Bis 1893 war es ein eigenes Dorf.',
  71: 'Am Hang des Zürichbergs. Auf dem Friedhof Fluntern liegt James Joyce.',
  72: 'Hottingen war bis 1893 eine eigene Gemeinde. Hier beginnt der Hang des Zürichbergs.',
  81: 'Baden mit Blick auf die Berge: Das Seebad am Utoquai gibt es seit 1890.',
  82: 'Mühlebach gehörte mit dem Seefeld zur Gemeinde Riesbach. Seit 1893 ist es ein Teil der Stadt.' };
export const leererPass = () => ({ da: [] });
export function ladePass(o) { const z = leererPass(); if (Array.isArray(o?.da)) for (const q of o.da) if (SATZ[q] && !z.da.includes(q)) z.da.push(q); return z; }
export const stempeln = (z, q) => !SATZ[q] || z.da.includes(q) ? z : { da: [...z.da, q] };
export const ZIEL = Object.keys(SATZ).length, voll = z => z.da.length >= ZIEL;
