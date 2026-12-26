// Die eigene Figur aus drei Vorlagen: Kleidung und Körper von der einen, Gesicht von der anderen, Frisur und Kopfform von der dritten.
// Alle Köpfe haben dieselbe Bildaufteilung. Darum findet man zu jedem Punkt eines Kopfes denselben Punkt auf jedem anderen und kann ihn dorthin schieben.
import { gesichtAn, halsAn } from './leutebild.js';
import { rucksack } from './rucksack.js';
const KOPF = 20, FELDER = ['pos', 'no', 'uv', 'teil', 'ix', 'gw', 'zu'], BREIT = { pos: 3, no: 3, uv: 2, teil: 1, ix: 4, gw: 4, zu: 1 };
const hinten = (Q, i) => Q.pos[i * 3] - Q.kopf[KOPF * 3] < .02; // Haargummi und Spangen liegen hinten am Kopf und gehören zur Frisur, nicht zum Gesicht
const imKopf = v => v > 2 / 3, zuKopf = (u, v) => [u / .625, (v * 1.5 - 1) / .5]; // Bildlage im Ganzen (Höhe 1.5) auf Kopfbild 0..1

/** roh(i): { pos, no, uv, teil, ix, gw, zu, idx, kopf } der feinsten Stufe einer Person */
export function mische(roh, k, g, h, { ding = null, sack = false, brille = null }) {
  const K = roh(k), G = roh(g), H = roh(h), aus = Object.fromEntries(FELDER.map(f => [f, []])), idx = [];
  const nimm = (Q, wahl, aendern) => { const neu = new Map(); for (let t = 0; t < Q.idx.length; t += 3) { const e = [Q.idx[t], Q.idx[t + 1], Q.idx[t + 2]]; if (!wahl(e)) continue; for (const i of e) { if (!neu.has(i)) { neu.set(i, aus.teil.length); const p = {}; for (const f of FELDER) { const b = BREIT[f]; p[f] = Array.from(Q[f].subarray(i * b, i * b + b)); } aendern(p, i); for (const f of FELDER) aus[f].push(...p[f]); } idx.push(neu.get(i)); } } };
  const kp = (Q, i) => zuKopf(Q.uv[i * 2], Q.uv[i * 2 + 1]), hautKopf = (Q, i) => Q.teil[i] === 3 && imKopf(Q.uv[i * 2 + 1]);
  // 1. Körper; Taschen der Vorlage bleiben weg, sie werden eigens gewählt. Bilder: Höhe 1.5 von 2
  nimm(K, e => !imKopf(K.uv[e[0] * 2 + 1]) || K.teil[e[0]] === 9 || K.teil[e[0]] === 10 ? K.teil[e[0]] !== 6 && K.teil[e[0]] !== 8 && K.teil[e[0]] !== 7 : false, p => { p.uv[1] *= .75; });
  // 2. Halsansatz der Kleidung: eigenes Bild darunter
  const HK = K.kopf.slice(KOPF * 3, KOPF * 3 + 3), vers = Q => [0, 1, 2].map(a => HK[a] - Q.kopf[KOPF * 3 + a]);
  nimm(K, e => e.every(i => hautKopf(K, i)) && e.some(i => kp(K, i)[1] > .605), p => { p.uv[1] = p.uv[1] * .75 + .25; });
  // 3. Kopf der Frisur, zum Gesicht und zum Hals hin verschoben
  const sg = suche(G), sk = suche(K), vG = vers(G), vH = vers(H), mit = [0, 0, 0]; let n = 0;
  for (let i = 0; i < H.teil.length; i++) if (hautKopf(H, i)) { const [x, y] = kp(H, i), w = gesichtAn(x, y); if (w > .05 && w < .9 && y < .45) { const q = sg(x, y); if (!q) continue; for (let a = 0; a < 3; a++) mit[a] += H.pos[i * 3 + a] + vH[a] - q.p[a] - vG[a]; n++; } } for (let a = 0; a < 3; a++) mit[a] = n ? mit[a] / n : 0;
  const unten = e => e.every(i => hautKopf(H, i) && kp(H, i)[1] > .655);
  const misch = (p, w, s, x, y, von, zu) => { const m = (q, v, t) => { if (!q) return; for (let a = 0; a < 3; a++) { p.pos[a] += (q.p[a] + v[a] - p.pos[a]) * t; p.no[a] += (q.n[a] - p.no[a]) * t; } }; m(von(x, y), zu, w); if (s > 0) m(sk(x, y), [0, 0, 0], s); };
  const vGm = vG.map((v, a) => v + mit[a]), sh = suche(H), voll = (Q, i) => { const [x, y] = kp(Q, i); return gesichtAn(x, y) >= 1; }, frei = (Q, i) => { const [x, y] = kp(Q, i); return gesichtAn(x, y) <= 0; };
  nimm(H, e => imKopf(H.uv[e[0] * 2 + 1]) && (H.teil[e[0]] === 4 || H.teil[e[0]] === 11 || H.teil[e[0]] === 0 && hinten(H, e[0]) || H.teil[e[0]] === 3 && !unten(e) && !e.every(i => voll(H, i))), p => {
    for (let a = 0; a < 3; a++) p.pos[a] += vH[a]; if (p.teil[0] === 3) { const [x, y] = zuKopf(p.uv[0], p.uv[1]); misch(p, gesichtAn(x, y), halsAn(x, y), x, y, sg, vGm); } p.uv[1] *= .75; });
  // Das Gesicht selbst mit Augen und Mund kommt unverändert von seiner Vorlage und läuft am Rand in die Kopfform aus
  nimm(G, e => imKopf(G.uv[e[0] * 2 + 1]) && (G.teil[e[0]] === 5 || G.teil[e[0]] === 0 && !hinten(G, e[0]) || G.teil[e[0]] === 3 && !e.some(i => frei(G, i))), p => {
    for (let a = 0; a < 3; a++) p.pos[a] += vGm[a]; if (p.teil[0] === 3) { const [x, y] = zuKopf(p.uv[0], p.uv[1]); misch(p, 1 - gesichtAn(x, y), halsAn(x, y), x, y, sh, vH); } p.uv[1] *= .75; });
  // 4. Dinge aus einer anderen Vorlage: von Knochen zu Knochen versetzt
  const leihe = (i, wahl, dazu = [0, 0, 0]) => { const Q = roh(i); nimm(Q, e => wahl(Q.teil[e[0]]), p => { let b = p.ix[0], m = 0; for (let j = 0; j < 4; j++) if (p.gw[j] > m) { m = p.gw[j]; b = p.ix[j]; } for (let a = 0; a < 3; a++) p.pos[a] += K.kopf[b * 3 + a] - Q.kopf[b * 3 + a] + dazu[a]; p.uv[1] *= .75; }); };
  if (ding !== null || sack) { const ab = aus.teil.length; if (!sack) leihe(ding, t => t === 6); const D = sack ? K : roh(ding), arm = new Set([15, 18, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 20, 17, 12]), rumpf = (Q, versetzt) => { const o = []; for (let i = 0; i < Q.teil.length; i++) if (Q.teil[i] < 4) { let b = Q.ix[i * 4], m = 0; for (let j = 0; j < 4; j++) if (Q.gw[i * 4 + j] > m) { m = Q.gw[i * 4 + j]; b = Q.ix[i * 4 + j]; } if (arm.has(b)) continue; o.push([0, 1, 2].map(a => Q.pos[i * 3 + a] + (versetzt ? K.kopf[b * 3 + a] - Q.kopf[b * 3 + a] : 0))); } return o; }; if (!sack) anpassen(aus.pos, ab, rumpf(D, true), rumpf(K, false)); else { const r = rucksack(rumpf(K, false), K.kopf[15 * 3 + 1], K.kopf[2 * 3 + 1]), n = r.pos.length / 3; for (let i = 0; i < n; i++) { idx.push(ab + i); aus.uv.push(0, 0); aus.teil.push(6); aus.zu.push(0); } for (const v of r.pos) aus.pos.push(v); for (const v of r.no) aus.no.push(v); for (const v of r.ix) aus.ix.push(v); for (const v of r.gw) aus.gw.push(Math.round(v * 255)); } } if (brille !== null) { const a = augen(roh(brille)), b = augen(G); leihe(brille, t => t === 7, [0, 1, 2].map(i => b[i] + vG[i] + mit[i] - a[i] - (HK[i] - roh(brille).kopf[KOPF * 3 + i]))); }
  return { ...aus, idx };
}
/** Tasche vom Körper alt auf den Körper neu: der Abstand zum Stoff bleibt vorn, hinten und an der Seite gleich (wie bau/leute.py) */
function anpassen(P, ab, alt, neu) {
  const n = P.length / 3; let weit = 0, mz = 0; const ys = []; for (let i = ab; i < n; i++) { weit = Math.max(weit, Math.abs(P[i * 3 + 2])); mz += P[i * 3 + 2] / (n - ab); ys.push(P[i * 3 + 1]); }
  if (weit > .19 && Math.abs(mz) > .08) { const s = Math.sign(mz), y = ys.sort((a, b) => a - b)[ys.length >> 1], h = B => { const l = B.filter(p => Math.abs(p[1] - y) < .12).map(p => p[2] * s).sort((a, b) => a - b); return l[Math.floor(l.length * .99)]; }, d = s * (h(neu) - h(alt)); if (isFinite(d)) for (let i = ab; i < n; i++) P[i * 3 + 2] += d; return; }
  const f = (B, y, z) => { let a = 9, b = -9, c = 0; for (const p of B) if (Math.abs(p[1] - y) < .05 && Math.abs(p[2] - z) < .045) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c++; } return c > 2 ? [a, b] : null; };
  for (let i = ab; i < n; i++) { const x = P[i * 3], a = f(alt, P[i * 3 + 1], P[i * 3 + 2]), b = f(neu, P[i * 3 + 1], P[i * 3 + 2]); if (!a || !b) continue; const t = (x - a[0]) / (a[1] - a[0]); P[i * 3] = t < 0 ? b[0] + x - a[0] : t > 1 ? b[1] + x - a[1] : b[0] + t * (b[1] - b[0]); }
}
const augen = Q => { const m = [0, 0, 0]; let n = 0; for (let i = 0; i < Q.teil.length; i++) if (Q.teil[i] === 5) { for (let a = 0; a < 3; a++) m[a] += Q.pos[i * 3 + a]; n++; } return m.map(v => v / (n || 1)); };
/** Sucht zu einer Bildlage im Kopfbild den Punkt auf der Oberfläche */
function suche(Q) {
  if (Q.suche) return Q.suche; const Z = 48, netz = Array.from({ length: Z * Z }, () => []), D = [];
  for (let t = 0; t < Q.idx.length; t += 3) { const e = [Q.idx[t], Q.idx[t + 1], Q.idx[t + 2]]; if (!(e.every(i => Q.uv[i * 2 + 1] > .66 && Q.teil[i] !== 4 && Q.teil[i] < 6))) continue; const u = e.map(i => zuKopf(Q.uv[i * 2], Q.uv[i * 2 + 1])), n = D.push([e, u]) - 1, x = u.map(p => p[0]), y = u.map(p => p[1]), z = v => Math.max(0, Math.min(Z - 1, Math.floor(v * Z))); for (let a = z(Math.min(...x) - .01); a <= z(Math.max(...x) + .01); a++) for (let b = z(Math.min(...y) - .01); b <= z(Math.max(...y) + .01); b++) netz[b * Z + a].push(n); }
  return Q.suche = (x, y) => { let best = null, bw = -9; const z = v => Math.max(0, Math.min(Z - 1, Math.floor(v * Z))); for (const n of netz[z(y) * Z + z(x)]) { const [e, [a, b, c]] = D[n], d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-12) continue; const v = ((x - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (y - a[1])) / d, w = ((b[0] - a[0]) * (y - a[1]) - (x - a[0]) * (b[1] - a[1])) / d, m = Math.min(v, w, 1 - v - w); if (m > bw) { bw = m; best = [e, [1 - v - w, v, w]]; if (m >= -1e-6) break; } }
    if (!best || bw < -1.2) return null; const [e, q] = best, s = q.map(v => Math.max(0, v)), l = s[0] + s[1] + s[2], r = f => [0, 1, 2].map(a => e.reduce((m, i, j) => m + Q[f][i * 3 + a] * s[j] / l, 0)); return { p: r('pos'), n: r('no'), z: e.reduce((m, i, j) => m + Q.zu[i] * s[j] / l, 0) }; };
}
