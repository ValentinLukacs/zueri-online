// Brücken über Strassen, die im Geländemodell als Damm standen. Kanten von Hand nach dem Höhenmodell (25 cm) und dem Luftbild, l und r vom selben Ende aus.
// bis: höchste Stelle der Strasse darunter. vor, nach: Meter, auf denen die Platte über dem Land ausläuft. pf: Pfeilerreihen. Gelesen von ueberfuehrung/felder.py (Höhen, Hindernisse) und ueberfuehrung.js (Bild). Keine Abhängigkeiten.
export const UEBER = [
  { name: 'Rämistrasse', art: 'beton', l: [[453.4, 321.2], [455.3, 325.4], [459.2, 334.6], [465.4, 344.8], [470.3, 353.5]], r: [[460.2, 320.6], [462.5, 325.2], [468.3, 335.2], [473.8, 344.4], [476.1, 347.4]], dick: .55, bis: 22.9, vor: 1.5, nach: 2.2, pf: [.36], weit: 1.1 },
  { name: 'Uraniastrasse', art: 'bogen', l: [[-128.5, -246.5], [-128.5, -231], [-128.6, -215.6]], r: [[-112.5, -246.5], [-112.6, -231], [-112.9, -215.6]], dick: .7, bis: 10.4, vor: 13, nach: 12, pf: [.2, .8], weit: 1.1 },
  { name: 'Seilergraben', art: 'bahn', l: [[183.4, -466.5], [196, -466.5], [208.2, -466.7]], r: [[183.4, -459.9], [196, -459.9], [208.2, -460.2]], dick: .5, bis: 12.6, vor: 0, nach: 0, pf: [.24, .80], weit: .9 },
];
const punkt = (P, s) => { const l = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const q = s * l[l.length - 1]; let i = 0; while (i < P.length - 2 && l[i + 1] < q) i++; const f = (q - l[i]) / (l[i + 1] - l[i]); return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
/** Ort auf der Platte: s längs, t quer (0 links, 1 rechts) */
export const ort = (u, s, t) => { const a = punkt(u.l, s), b = punkt(u.r, s); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
/** Liegt der Punkt auf der Platte oder bis r Meter daneben? */
export const imBand = (x, z, r = 1) => UEBER.some(u => { for (let i = 0; i <= 40; i++) { const a = ort(u, i / 40, 0), b = ort(u, i / 40, 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.max(0, Math.min(l, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l)); if (Math.hypot(a[0] + (b[0] - a[0]) * t / l - x, a[1] + (b[1] - a[1]) * t / l - z) < r) return true; } return false; });
/** Führt ein Weg mit Richtung (dx, dz) hier unter einer der Brücken durch? Gilt bis 26 m davor und danach, weil die Rohdaten dort schon ansteigen */
export function drunter(x, z, dx, dz) {
  for (const u of UEBER) { const a = [(u.l[0][0] + u.r[0][0]) / 2, (u.l[0][1] + u.r[0][1]) / 2], e = u.l.length - 1, f = u.r.length - 1, b = [(u.l[e][0] + u.r[f][0]) / 2, (u.l[e][1] + u.r[f][1]) / 2], tx = b[0] - a[0], tz = b[1] - a[1], L = Math.hypot(tx, tz), s = ((x - a[0]) * tx + (z - a[1]) * tz) / L, d = Math.abs((x - a[0]) * tz - (z - a[1]) * tx) / L;
    if (s > -3 && s < L + 3 && d < Math.hypot(u.l[0][0] - u.r[0][0], u.l[0][1] - u.r[0][1]) / 2 + 26 && Math.abs(dx * tx + dz * tz) < .8 * L * Math.hypot(dx, dz)) return true; }
  return false;
}
