// Hochstrassen im Süden, nur Rechnen (läuft auch im Rechenfaden): Wo liegt eine Fahrbahn über dem Boden, und was ist darunter?
import { HALB, ACHSEN, PFEILER } from './hochstrassendaten.js';
const Z = 32, netz = new Map(), BAND = HALB + 2, L = ACHSEN.map(a => { const n = a.length / 3; return { a, n }; });
L.forEach(({ a, n }, i) => { for (let k = 0; k < n - 1; k++) { const x0 = Math.min(a[k * 3], a[k * 3 + 3]) - BAND, x1 = Math.max(a[k * 3], a[k * 3 + 3]) + BAND, z0 = Math.min(a[k * 3 + 2], a[k * 3 + 5]) - BAND, z1 = Math.max(a[k * 3 + 2], a[k * 3 + 5]) + BAND; for (let u = Math.floor(x0 / Z); u <= Math.floor(x1 / Z); u++) for (let v = Math.floor(z0 / Z); v <= Math.floor(z1 / Z); v++) { const q = u * 4096 + v; netz.has(q) ? netz.get(q).push([i, k]) : netz.set(q, [[i, k]]); } } });
/** Fahrbahnen bei x, z im Abstand bis weit: [[Höhe, Abstand zur Achse, Fahrbahn], …], je Fahrbahn das nächste Stück */
export function bahnen(x, z, weit = HALB) {
  const l = netz.get(Math.floor(x / Z) * 4096 + Math.floor(z / Z)); if (!l) return LEER; let o = null, li = -1;
  for (const [i, k] of l) { const { a, n } = L[i], p = k * 3, dx = a[p + 3] - a[p], dz = a[p + 5] - a[p + 2], ll = dx * dx + dz * dz, t = ((x - a[p]) * dx + (z - a[p + 2]) * dz) / ll; if (t < 0 && k === 0 || t > 1 && k === n - 2) continue; const u = t < 0 ? 0 : t > 1 ? 1 : t, d = Math.hypot(x - a[p] - dx * u, z - a[p + 2] - dz * u); if (d > weit) continue; const y = a[p + 1] + (a[p + 4] - a[p + 1]) * u; o ??= []; if (li === i && o.length) { const q = o[o.length - 1]; if (d < q[1]) { q[0] = y; q[1] = d; } } else o.push([y, d, i]); li = i; }
  return o || LEER;
}
const LEER = [];
/** Höhe der Fahrbahn, die y am nächsten liegt; ohne y die oberste. null = keine */
export function deckBei(x, z, y) { let r = null, w = 1e9; for (const q of bahnen(x, z)) { const d = y === undefined ? -q[0] : Math.abs(q[0] - y); if (d < w) { w = d; r = q[0]; } } return r; }
/** Höhe für ein Auto auf der Autobahn: Fahrbahn oder Boden g, je nachdem, was der bisherigen Höhe y näher liegt; ohne y die Fahrbahn, wenn das Auto auf ihrer Spur fährt */
export function bahnHoehe(x, z, y, g) { let r = g, w = g === null ? 1e9 : y === undefined ? 1e6 : Math.abs(g - y); for (const [h, d] of bahnen(x, z)) { const a = y === undefined ? d < 3.4 ? d : 1e7 : Math.abs(h - y) - (d < 4.4 ? 2.6 : 0); if (a < w) { w = a; r = h; } } return r; }
const LUFT = 2.2;
// Skatepark unter der Hochstrasse beim Giesshübel, von Hand gesetzt: Mitte x, z, Richtung der langen Achse u, Rand der Betonplatte [u, v]
export const PLATZ = [-1250.5, 2235, Math.atan2(-.914, .406), [[-11.5, .6], [-11, -1], [-4, -3.6], [4.5, -6.2], [10.2, -7.6], [12.3, -2], [13, 5.6], [8, 5.2], [0, 4.7], [-6, 2.8]], 22.38]; // zuletzt: Höhe
export const amPlatz = (u, v) => { const c = Math.cos(PLATZ[2]), s = Math.sin(PLATZ[2]); return [PLATZ[0] + c * u + s * v, PLATZ[1] - s * u + c * v]; };
/** Befahrbare Rampen [u, v, halbe Länge oben, Anlauf, halbe Breite, Höhe, nur eine Seite] und Klötze, die sperren [u, v, Länge, Höhe, Breite, Art] */
export const RAMPEN = [[1, 0, .9, 2.1, 1.5, .55, 0], [10.4, 0, .7, 2.6, 2.2, 1.0, 1]];
export const KLOETZE = [[1, -3.9, 4, .36, .1, 'rail'], [0, 3.4, 3.2, .42, .5, 'kante'], [-6.5, 0, .85, .5, 1.9, 'sofa'], [-5.1, .1, .8, .45, 1.2, 'palette'], [-4.6, -2.4, .6, .9, .6, 'fass']];
/** Licht der Röhren unter der Fahrbahn: für die Nachtkarte zählt jeder zweite Pfeiler wie eine Laterne */
export function pfeilerlicht(R) { const l = [...R.leuchte], x0 = R.c * 256, z0 = 1024 + R.r * 256; PFEILER.forEach(([x, y, z, a], i) => { if ((i % 2 === 0 || Math.hypot(x - PLATZ[0], z - PLATZ[1]) < 20) && x > x0 - 20 && x < x0 + 276 && z > z0 - 20 && z < z0 + 276) l.push(x, y, z, a); }); return Float32Array.from(l); }
/** Kachel R (h Höhen in cm + 10 m, s Sperren): legt die Fahrbahn als oberste Ebene hinein.
    R.deck = { u: Höhen des Bodens darunter, b: Felder von 25 cm mit Boden darunter, o: gesperrt auf der Fahrbahn, mitte: tiefere Fahrbahn unter einer höheren } */
export function decke(R) {
  const x0 = R.c * 256, z1 = 1280 + R.r * 256; let da = false; for (let u = Math.floor((x0 - 3) / Z); u <= Math.floor((x0 + 259) / Z) && !da; u++) for (let v = Math.floor((z1 - 259) / Z); v <= Math.floor((z1 + 3) / Z); v++) if (netz.has(u * 4096 + v)) { da = true; break; } if (!da) return;
  // Pfeiler sperren
  for (const [x, , z, a] of PFEILER) { if (x < x0 - 3 || x > x0 + 259 || z > z1 + 3 || z < z1 - 259) continue; const c = Math.cos(a), s = Math.sin(a); for (let u = -.7; u <= .71; u += .2) for (let v = -1.5; v <= 1.51; v += .2) { const i = Math.floor((x + c * u + s * v - x0) * 4), j = Math.floor((z1 - (z - s * u + c * v)) * 4); if (i >= 0 && j >= 0 && i < 1024 && j < 1024) R.s[j * 128 + (i >> 3)] |= 1 << (i & 7); } }
  // Skatepark: Rampen heben den Boden, Klötze sperren
  if (Math.abs(PLATZ[0] - x0 - 128) < 150 && Math.abs(z1 - 128 - PLATZ[1]) < 150) { const c = Math.cos(PLATZ[2]), s = Math.sin(PLATZ[2]), uv = (x, z) => { const a = x - PLATZ[0], b = z - PLATZ[1]; return [c * a - s * b, s * a + c * b]; };
    for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const [p, q] = uv(x0 + i + .5, z1 - j - .5); if (Math.abs(p) > 14 || Math.abs(q) > 9) continue; let h = 0, drin = false; const E = PLATZ[3]; for (let e = 0, f = E.length - 1; e < E.length; f = e++) if (E[e][1] > q !== E[f][1] > q && p < (E[f][0] - E[e][0]) * (q - E[e][1]) / (E[f][1] - E[e][1]) + E[e][0]) drin = !drin; if (drin) R.h[j * 256 + i] = Math.round((PLATZ[4] + 10.035) * 100); for (const [ru, rv, l, r, b, hh, zu] of RAMPEN) if (Math.abs(q - rv) < b + .2) { const d = p - ru; h = Math.max(h, hh * (zu && d > 0 ? d <= l + .5 ? 1 : 0 : Math.max(0, Math.min(1, (l + r - Math.abs(d)) / r)))); } if (h > .02) R.h[j * 256 + i] += Math.round(h * 100); }
    for (const [p, q, l, , b] of KLOETZE) for (let u = -l / 2; u <= l / 2 + .01; u += .12) for (let v = -b / 2; v <= b / 2 + .01; v += .12) { const [x, z] = amPlatz(p + u, q + v), i = Math.floor((x - x0) * 4), j = Math.floor((z1 - z) * 4); if (i >= 0 && j >= 0 && i < 1024 && j < 1024) R.s[j * 128 + (i >> 3)] |= 1 << (i & 7); } }
  // Bäume und Leuchten, die durch die Fahrbahn wüchsen, fallen weg
  const sieb = (A, n, trifft) => { const l = []; for (let i = 0; i < A.length; i += n) if (!trifft(i)) for (let k = 0; k < n; k++) l.push(A[i + k]); return Float32Array.from(l); }, zuHoch = (x, z, y, weit) => bahnen(x, z, weit).some(q => y > q[0] - 2.2);
  R.baum = sieb(R.baum, 6, i => zuHoch(R.baum[i], R.baum[i + 2], R.baum[i + 1] + R.baum[i + 3], HALB + Math.min(4, R.baum[i + 4] * .75))); R.leuchte = sieb(R.leuchte, 4, i => zuHoch(R.leuchte[i], R.leuchte[i + 2], R.leuchte[i + 1] + 6, HALB + .5));
  const N = 260, hoch = new Float32Array(N * N), oben = new Uint8Array(N * N), u = R.h.slice(), b = new Uint8Array(131072), o = new Uint8Array(131072), MN = [], MH = [], MA = [], wl = R.wl ?? 6, cm = y => Math.round((y + 10) * 100);
  // 1-m-Felder samt 2 m Rand zu den Nachbarn: höchste Fahrbahn, und ob Platz darunter ist
  const g = (i, j) => R.h[Math.max(0, Math.min(255, j)) * 256 + Math.max(0, Math.min(255, i))];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = x0 + i - 1.5, z = z1 - (j - 1.5), l = bahnen(x, z, BAND); if (!l.length) continue; let y = -1e9, d = 99; for (const q of l) if (q[0] > y + .01) y = q[0]; for (const q of l) if (y - q[0] < 1.3) d = Math.min(d, q[1]); const h = g(i - 2, j - 2), n = j * N + i, frei = !h || y - (h / 100 - 10) > LUFT;
    if (frei) { hoch[n] = y; oben[n] = 1; } else if (d <= HALB) { hoch[n] = y; oben[n] = 2; }
    if (oben[n] && i > 1 && j > 1 && i < 258 && j < 258) { const m = (j - 2) * 256 + i - 2; R.h[m] = cm(y); if (oben[n] === 2) u[m] = cm(y); } }
  for (let j = 0; j < 1024; j++) for (let i = 0; i < 1024; i++) {
    const p = (i + .5) / 4 + 1.5, q = (j + .5) / 4 + 1.5, a = Math.floor(p), c = Math.floor(q), n = c * N + a; if (!(oben[n] | oben[n + 1] | oben[n + N] | oben[n + N + 1])) continue; const unten = oben[n] === 1 || oben[n + 1] === 1 || oben[n + N] === 1 || oben[n + N + 1] === 1, x = x0 + (i + .5) / 4, z = z1 - (j + .5) / 4, l = bahnen(x, z, BAND), k = j * 128 + (i >> 3), bit = 1 << (i & 7);
    let y = -1e9; for (const e of l) if (e[0] > y) y = e[0]; let innen = false, rand = false; for (const e of l) if (y - e[0] < 1.3) { if (e[1] < HALB - .35) innen = true; else if (e[1] < HALB + .05) rand = true; }
    if (unten) { b[k] |= bit; if (!innen) o[k] |= bit; let y2 = -1e9; for (const e of l) if (y - e[0] >= 1.3 && e[1] <= HALB && e[0] > y2) y2 = e[0]; if (y2 > -1e8) { let frei = false; for (const e of l) if (Math.abs(e[0] - y2) < 1.3 && e[1] < HALB - .35) frei = true; MN.push(j * 1024 + i); MH.push(cm(y2)); MA.push(frei ? 0 : 1); } } else if (innen) R.s[k] &= ~bit; else if (rand) R.s[k] |= bit;
  }
  R.deck = { u, b, o, wl: cm(wl), mn: Uint32Array.from(MN), mh: Uint16Array.from(MH), ma: Uint8Array.from(MA) };
}
/** Untere Ebenen im Fenster des Spielkerns: Kacheln t mit deck, x0 und n0 = Ecke des Fensters, F = Breite in Metern. Gibt [Boden, mittlere Fahrbahn] mit nr, h, art */
export function lagen(K, x0, n0, F) {
  const T = [...K].filter(t => t.deck && t.h).map(t => ({ t, a: (t.c * 256 - x0) * 4, n: (-(1280 + t.r * 256) - n0) * 4 })).filter(q => q.a > -1024 && q.a < F * 4 && q.n > -1024 && q.n < F * 4).sort((p, q) => p.n - q.n || p.a - q.a); if (!T.length) return [];
  let m = 0; const ZAHL = [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4]; for (const { t } of T) for (const v of t.deck.b) m += ZAHL[v & 15] + ZAHL[v >> 4]; const nr = new Uint32Array(m), h = new Uint16Array(m), art = new Uint8Array(m); let k = 0; const B = F * 4, mn = [];
  for (let s = 0; s < T.length;) { let e = s; while (e < T.length && T[e].n === T[s].n) e++; const R = T.slice(s, e); s = e;
    for (let j = Math.max(0, -R[0].n); j < 1024 && R[0].n + j < B; j++) for (const { t, a, n } of R) { const D = t.deck, z = j * 128, v = (j + .5) / 4 - .5, jj = Math.max(0, Math.floor(v)), jk = Math.min(255, jj + 1), fv = Math.max(0, v - jj);
      for (let y = 0; y < 128; y++) { const w = D.b[z + y]; if (!w) continue; for (let e = 0; e < 8; e++) { if (!(w >> e & 1)) continue; const i = y * 8 + e, X = a + i; if (X < 0 || X >= B) continue; const g = (i + .5) / 4 - .5, ii = Math.max(0, Math.floor(g)), ik = Math.min(255, ii + 1), fu = Math.max(0, g - ii), p = D.u[jj * 256 + ii], q = D.u[jj * 256 + ik], r = D.u[jk * 256 + ii], c = D.u[jk * 256 + ik]; nr[k] = (n + j) * B + X; if (p && q && r && c) { h[k] = (p * (1 - fu) + q * fu) * (1 - fv) + (r * (1 - fu) + c * fu) * fv; art[k] = t.s[z + y] >> e & 1; } else { h[k] = p || q || r || c || D.wl; art[k] = 1; } k++; } } } }
  for (const { t, a, n } of T) for (let q = 0; q < t.deck.mn.length; q++) { const v = t.deck.mn[q], X = a + (v & 1023), Y = n + (v >> 10); if (X >= 0 && Y >= 0 && X < B && Y < B) mn.push([Y * B + X, t.deck.mh[q], t.deck.ma[q]]); } mn.sort((p, q) => p[0] - q[0]);
  return [{ nr: nr.subarray(0, k), h: h.subarray(0, k), art: art.subarray(0, k) }, { nr: Uint32Array.from(mn, q => q[0]), h: Uint16Array.from(mn, q => q[1]), art: Uint8Array.from(mn, q => q[2]) }].filter(l => l.nr.length);
}
