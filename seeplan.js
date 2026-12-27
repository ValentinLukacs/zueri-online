// Fahrplan der Seelinie Hauptbahnhof – Enge – Wollishofen, ohne Grafik: läuft später unverändert auf dem Server.
// Jede Fahrt gehört zu einem Zug aus bahnplan.js, der im Hauptbahnhof nach Süden abfährt oder von Süden ankommt. Alles ist eine reine Funktion der Bahnzeit.
import { LANG, EIN, stunde, TIEFPLAN } from './bahnplan.js';
const { max, min, sqrt } = Math;
/** Gleise: 61 nach Süden, 62 nach Norden. Wege in Metern ab Beginn des Gleises in Fahrtrichtung */
export const SUED = 61, NORD = 62;
const SEEZIEL = /Zug$|Locarno|Chur|Sargans|Luzern|Como|Linthal|Ziegelbrücke|Pfäffikon SZ/, HALTE = { 'S 2': [1, 0], 'S 8': [1, 1], 'S 24': [1, 1] };
const V0 = 12.5, A = .62, B = .72, RUHE = 42, ABSTAND = 330; // Meter zwischen Schluss und Spitze zweier Züge
/** Strecke in Abschnitte gleicher Beschleunigung zerlegen: [t, s, v, a, art, halt] */
function lauf(s0, s1, halte, vMax) {
  const P = []; let t = 0, s = s0, v = V0; const dazu = (d, a, art, k) => { P.push([t, s, v, a, art, k]); s += v * d + a * d * d / 2; v = max(0, v + a * d); t += d; };
  const bis = (ziel, vEnd, k) => { // beschleunigen, rollen, bremsen
    const weg = ziel - s, vs = min(vMax, sqrt(max(v * v, (2 * A * B * weg + B * v * v + A * vEnd * vEnd) / (A + B)))), da = (vs * vs - v * v) / 2 / A, db = (vs * vs - vEnd * vEnd) / 2 / B; if (vs > v) dazu((vs - v) / A, A, 'fahrt', k); const r = weg - da - db; if (r > .01) dazu(r / v, 0, 'fahrt', k); if (vEnd < v) dazu((v - vEnd) / B, -B, vEnd ? 'fahrt' : 'an', k); s = ziel; v = vEnd; };
  halte.forEach((h, k) => { if (h === null) return; bis(h, 0, k); dazu(RUHE, 0, 'halt', k); }); bis(s1, vMax, halte.length); return { P, T: t, s1 };
}
/** ab: Abfahrten oben im Hauptbahnhof (bahnhof.txt), masse: { L: [Länge Süd, Nord], mitte: { 61: [Enge, Wollishofen], 62: [Wollishofen, Enge] }, tunnel } */
export function seeplan(ab, masse, TIEF = TIEFPLAN) {
  const oben = stunde(ab), alle = [...oben, ...TIEF.filter(f => f.gleis === 31 || f.gleis === 32), ...[]].filter(f => SEEZIEL.test(f.ziel)), F = [];
  for (const f of alle) for (const g of [SUED, NORD]) {
    const L = LANG[f.typ], h = HALTE[f.linie] || [0, 0], LG = masse.L[g - 61], M = masse.mitte[g], hh = g === SUED ? h : [h[1], h[0]], halte = hh.map((q, i) => q ? M[i] - L / 2 : null);
    const s0 = g === SUED ? masse.tunnel - 40 - L : -L - 60, s1 = g === SUED ? LG + 60 : LG - masse.tunnel + 30, Q = lauf(s0, s1, halte, f.typ === 0 ? 20 : 22.5);
    // Süden: beginnt, wenn der Zug im Hauptbahnhof das Bild verlässt. Norden: endet, bevor er dort erscheint. Untergrund: der Zug nach Norden fährt auf Gleis 33/34 ein
    const von = g === NORD && f.tief ? TIEF.find(q => q.gleis > 32 && q.gleis < 35 && q.linie === f.linie && (q.nr - f.nr) % 20 === 0) : f; if (!von) continue;
    F.push({ nr: f.nr + (g === SUED ? 600 : 900), gleis: g, linie: f.linie, ziel: g === SUED ? f.ziel : f.tief ? von.ziel : 'Zürich HB', via: g === SUED ? f.via.replace(/^Enge, /, '') : f.tief ? 'Zürich HB, ' + von.via.split(', ')[0] : 'Endstation', typ: f.typ, see: true, hb: von, Q, L, halte: hh, plan: g === SUED ? f.ab + (f.tief ? 37 : 50) : von.an - EIN - Q.T - 5 });
  }
  // Abstand auf jedem Gleis: spätere Züge warten vor dem Tunnel, bis der vordere weit genug ist. Zwei Runden, weil der Plan jede Stunde neu beginnt
  for (const g of [SUED, NORD]) { const l = F.filter(f => f.gleis === g).sort((a, b) => a.plan - b.plan); l.forEach(f => f.t0 = f.plan); for (let r = 0; r < 3; r++) for (let i = 0; i < l.length; i++) { const v = l[(i + l.length - 1) % l.length], q = l[i], st = i ? 0 : -3600; while (!frei(v, q, st)) q.t0 += 5; } }
  for (const f of F) { f.zeit = f.Q.P.filter(p => p[4] === 'halt').map(p => ({ k: p[5], an: f.t0 + p[0], ab: f.t0 + p[0] + RUHE })); f.min = Math.floor(((f.zeit[0]?.ab ?? f.t0) % 3600 + 3600) % 3600 / 60); }
  return F;
}
const ort = (f, t) => { const P = f.Q.P; if (t < 0 || t > f.Q.T) return null; let i = P.length - 1; while (i && P[i][0] > t) i--; const p = P[i], d = t - p[0]; return { s: p[1] + p[2] * d + p[3] * d * d / 2, v: max(0, p[2] + p[3] * d), art: p[4], k: p[5], d, rest: p[4] === 'halt' ? RUHE - d : 0 }; };
function frei(v, q, st) { for (let t = 0; t < q.Q.T; t += 4) { const a = ort(v, q.t0 + t - v.t0 - st); if (!a) { if (q.t0 + t < v.t0 + st) return false; return true; } if (a.s - ort(q, t).s - q.L < ABSTAND) return false; } return true; }
/** Alle Züge am See zur Bahnzeit t */
export function seezuege(F, t) { const sh = (t % 3600 + 3600) % 3600, o = []; for (const f of F) for (const h of [-3600, 0, 3600]) { const q = ort(f, sh + h - f.t0); if (q) o.push({ f, ...q, tuer: q.art === 'halt' ? max(0, min(1, (q.d - 1.5) / 2.2, (q.rest - 5) / 2.2)) : 0, h: h / 3600 }); } return o; }
/** Nächste Halte an Bahnhof b (0 Enge, 1 Wollishofen) auf Gleis g: [{ f, an, ab }] mit Sekunden bis dahin, auch der Zug, der gerade steht */
export function halte(F, t, g, b, n = 3) { const sh = (t % 3600 + 3600) % 3600, k = g === SUED ? b : 1 - b, o = []; for (const f of F) if (f.gleis === g) for (const z of f.zeit) if (z.k === k) for (const h of [-3600, 0, 3600]) if (z.ab + h > sh) o.push({ f, an: z.an + h - sh, ab: z.ab + h - sh }); return o.sort((a, b_) => a.ab - b_.ab).slice(0, n); }
