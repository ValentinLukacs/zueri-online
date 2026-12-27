// Brücken von Hand: Kanten der Fahrbahn (aus bruecken/kanten.py), Öffnungen und Werkstoffe nach Fotos (Wikimedia Commons, nur zum Anschauen).
// l, r: linke und rechte Kante, beide vom selben Ufer aus. pf: Lage der Pfeiler als Anteil der Länge. Diese Datei hängt nur von ueberfuehrung_daten.js ab, damit auch bruecken/sperre.mjs sie lesen kann.
import { drunter } from './ueberfuehrung_daten.js';
export const BRUECKEN = [
  { name: 'Walchebrücke', w: 5.68, art: 'platte', l: [[-26.5, -704.7], [13.1, -716.6], [21.5, -719.1]], r: [[-13.5, -672.2], [-6.9, -675.2], [1, -678.9], [27.8, -685.6]], pf: [.33, .66], breit: 1.5, nase: 'rund', dick: .42, voute: .12, gel: 'stab', masten: [.17, .5, .83], raute: 1 },
  { name: 'Bahnhofbrücke', w: 5.7, art: 'platte', l: [[18.6, -522.8], [65, -516.7], [83.5, -517.3]], r: [[24.8, -488.9], [30.1, -487.9], [47, -489.6], [72, -487.1], [79.5, -484.2]], pf: [.2, .4, .6, .8], breit: 1.7, nase: 'rund', dick: .7, voute: .4, gel: 'stab', masten: [.1, .3, .5, .7, .9], raute: 1 },
  { name: 'Mühlesteg', w: 5.72, art: 'steg', l: [[21.5, -366.7], [94.9, -352]], r: [[20.5, -361.4], [93.6, -347.6]], pf: [.22, .4, .6, .8], breit: .7, nase: 'rund', dick: .45, voute: 0, gel: 'steg' },
  { name: 'Rudolf-Brun-Brücke', w: 5.88, art: 'bogen', l: [[-6.5, -237.3], [1, -236.8], [55, -233.7], [69.5, -234.7]], r: [[-8.5, -213.7], [0, -213.2], [47, -210.9], [66, -208.1]], pf: [.09, .21, .36, .54, .74], breit: 1.25, nase: 'spitz', scheitel: .30, kaempfer: .62, form: 4.6, stein: 'beton', gel: 'rosette', aufsatz: 1.0, masten: [.21, .54], raute: 1 },
  { name: 'Münsterbrücke', w: 5.7, art: 'bogen', l: [[14.9, 269.9], [79.5, 259.4]], r: [[17.5, 281.9], [81.3, 270.8]], pf: [.245, .50, .755], breit: 2.7, nase: 'kuppel', scheitel: .85, kaempfer: .55, form: 2.1, stein: 'quader', gel: 'guss', aufsatz: 2.6, kandelaber: 1, loewen: 1 },
  { name: 'Quaibrücke', w: 5.72, art: 'stahl', l: [[39, 609.7], [151.5, 578.8]], r: [[47.2, 642.5], [157.6, 612.3]], pf: [.2, .4, .6, .8], breit: 3.0, nase: 'rund', scheitel: 1.0, kaempfer: .85, segment: 1, stein: 'quader', gel: 'stab', dunkel: 1, masten: [.1, .3, .5, .7, .9], raute: 1 },
  { name: 'Sihlbrücke', w: 5.09, art: 'bogen', l: [[-747.5, -104.9], [-715.5, -94]], r: [[-756, -82], [-724.2, -71.1]], pf: [], breit: 1, scheitel: .95, kaempfer: 2.6, segment: 1, stein: 'beton', gel: 'stab' },
  { name: 'Gessnerbrücke', w: 4.3, art: 'platte', l: [[-518.8, -449], [-485, -425.8]], r: [[-535.5, -431.8], [-500.5, -408.3]], pf: [.58], breit: .9, saeulen: 1, dick: .62, voute: .55, gel: 'stab', masten: [.2, .8], hell: 1 },
  // Die Sihl verschwindet unter dem Hauptbahnhof: nur die sichtbare Seite ist gestaltet, dahinter wird es dunkel
  { name: 'Postbrücke', w: 3.88, art: 'platte', portal: 1, l: [[-343, -593.5], [-352.2, -596.5], [-403.7, -615.7]], r: [[-337.6, -608.5], [-346.8, -611.5], [-398.3, -630.7]], pf: [.2, .4, .6, .8], breit: 1.7, nase: 'rund', dick: .62, voute: .3, gel: 'stab', masten: [.2, .4, .6, .8] },
  { name: 'Zollbrücke', w: 3.24, art: 'platte', portal: 1, l: [[-320.5, -792.2], [-271.5, -765.2]], r: [[-327.7, -779], [-278.7, -752]], pf: [.2, .4, .6, .8], breit: 1.9, nase: 'rund', stein: 'quader', dick: .62, voute: .3, gel: 'stab', masten: [.3, .7] },
];
/** Fehlende Übergänge vom Ufer auf die Brücke: a Uferseite, b Brückenseite. Boden dazu: bruecken/boden.py, Bild: bruecken.js */
export const UEBERGANG = [
  { name: 'Walche West', a: [[-30.4, -706.6], [-28.8, -702], [-24.2, -690], [-20.6, -683], [-16.8, -675.5], [-13.2, -671]], b: [[-24.3, -706.4], [-23.4, -701], [-19.2, -689], [-14.4, -681.5], [-11.2, -676], [-8.2, -672.6]] },
  { name: 'Walche Ost', a: [[22.6, -721.5], [23.8, -714], [25.8, -706], [28.2, -696], [30.4, -686]], b: [[17.4, -720.3], [18.6, -713], [20.8, -704], [23.2, -695], [25.4, -685.2]] },
];

/** Für das Freischneiden (promenade.js, schnitt): die alten Mauerstreifen am Rand der Fahrbahn und die Ufermauern vor den Portalen fallen weg */
export const mauerfrei = () => BRUECKEN.map(b => { const L = [b.l, b.r].map(P => { const a = P[0], c = P[P.length - 1], l = Math.hypot(c[0] - a[0], c[1] - a[1]), k = .7 / l; return [[a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k], [c[0] + (a[0] - c[0]) * k, c[1] + (a[1] - c[1]) * k]]; }); return { name: b.name, w: b.w, nu: 2, nv: 2, p: [...L[0], ...L[1]], h: [90, 90, 90, 90] }; });
const punkt = (P, s) => { const l = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const q = s * l[l.length - 1]; let i = 0; while (i < P.length - 2 && l[i + 1] < q) i++; const f = (q - l[i]) / (l[i + 1] - l[i]); return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
export const uebergang = (u, s, t) => { const a = punkt(u.a, s), b = punkt(u.b, s); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
/** Vierecke für schnitt(): Streifen in Stücken, damit auch gebogene Kanten stimmen */
export const uebergangsfelder = () => UEBERGANG.flatMap(u => Array.from({ length: 8 }, (_, i) => ({ y0: 6.9, y1: 10.5, p: [uebergang(u, i / 8, 0), uebergang(u, i / 8, 1), uebergang(u, (i + 1) / 8, 1), uebergang(u, (i + 1) / 8, 0)] })));

/** Wege [x, y, z, …] an die wirkliche Oberfläche legen: höchstens 3 m lange Stücke, Höhe vom Boden. Die Rohdaten haben nur an Knicken Punkte, auf gewölbten Brücken versanken darum Gleise und Autos in der Fahrbahn.
 *  Wo der Boden mehr als 1.2 m abweicht (Unterführung, Brücke darüber), gilt die gerade Linie. */
export function aufStrasse(l, groundAt) {
  const P = []; for (let i = 0; i + 5 < l.length; i += 3) { const n = Math.max(1, Math.ceil(Math.hypot(l[i + 3] - l[i], l[i + 5] - l[i + 2]) / 3)); for (let k = 0; k < n; k++) { const f = k / n; P.push([0, 1, 2].map(j => l[i + j] + (l[i + 3 + j] - l[i + j]) * f)); } } P.push([...l.slice(-3)]);
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; if (drunter(p[0], p[2], b[0] - a[0], b[2] - a[2])) p[1] = groundAt(p[0], p[2], -1e3) ?? p[1]; });
  const h = P.map(p => { const g = groundAt(p[0], p[2], p[1]); return g === null || Math.abs(g - p[1]) > 1.2 ? null : g; }), m = h.map((v, i) => { if (v === null) return null; const q = [h[i - 1] ?? v, v, h[i + 1] ?? v].sort((a, b) => a - b); return q[1]; });
  return P.flatMap((p, i) => [p[0], m[i] ?? p[1], p[2]]);
}
