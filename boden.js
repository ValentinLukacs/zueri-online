// Entpackt den Boden: je vier Kacheln und Belag Punkte, Normalen und Dreiecke. Reines Rechnen ohne three.js,
// damit es in einem eigenen Faden (Worker) läuft und das Bild beim Nachladen nicht stockt.
import { schnittKern } from './schnitt.js';
const W = 1536, H = 2048;

/** Inhalt der Datei: { B, liste }, je Eintrag ein späteres Netz */
export function inhalt(b) {
  const l = new DataView(b.buffer, b.byteOffset).getUint32(0, true), M = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + l))), B = b.subarray(4 + l + 3 & ~3), G = new Map();
  for (const t of M) for (const [name, q] of Object.entries(t.m)) { const x = t.x >> 1, y = t.y >> 1, k = name + x + '_' + y; let g = G.get(k); if (!g) G.set(k, g = { name, x, y, v: 0, t: 0, l: [] }); g.l.push([t, q]); g.v += q.v; g.t += q.t; }
  return { B, liste: [...G.values()] };
}
/** Ecken und Dreiecke liegen als Differenzen in getrennten Bytes vor */
export function netz(B, { name, x, y, v: vn, t: tn, l: L }) {
  const P = new Int16Array(vn * 4), N = new Int8Array(vn * 4); let I = new (vn > 65535 ? Uint32Array : Uint16Array)(tn), lo = 1e9, hi = -1e9, vo = 0, to = 0;
  for (const [t, q] of L) {
    const n = q.v, m = q.t, off = [(t.x & 1 ? 1 : -1) * 8192, 0, (t.y & 1 ? -1 : 1) * 8192, 0];
    for (let k = 0; k < 4; k++) { let v = 0; for (let i = 0, a = q.p + k * n, c = a + 4 * n; i < n; i++) { const z = B[a + i] | B[c + i] << 8; v += z & 1 ? -(z + 1 >> 1) : z >> 1; v = v << 16 >> 16; const w = P[(vo + i) * 4 + k] = k === 3 ? v : Math.min(32767, (v >> 1) + off[k]); if (k === 1) { if (w < lo) lo = w; if (w > hi) hi = w; } } }
    for (let k = 0; k < 3; k++) for (let i = 0, a = q.n + k * n; i < n; i++) N[(vo + i) * 4 + k] = B[a + i] << 24 >> 24;
    for (let i = 0, a = q.i, hw = 0; i < m; i++) { const v = hw - (B[a + i] | B[a + m + i] << 8 | B[a + 2 * m + i] << 16); I[to + i] = v + vo; if (v === hw) hw++; }
    vo += n; to += m;
  }
  if (y >= 0 && (x === 0 || x === 5 || y === 0 || y === 7)) I = randweg(P, I, x * 256 + 128 - W / 2, H / 2 - y * 256 - 128);
  return { name, x, y, P, N, I, lo, hi };
}
function randweg(P, I, ox, oz) { // senkrechte Flächen genau am Kartenrand weglassen, sonst steht eine Mauer quer im See
  const o = new I.constructor(I.length), am = (x, z) => Math.abs(x) > W / 2 - 2.6 || Math.abs(z) > H / 2 - 2.6; let m = 0;
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 4, b = I[i + 1] * 4, c = I[i + 2] * 4, ax = P[a] / 128 + ox, az = P[a + 2] / 128 + oz, bx = P[b] / 128 + ox, bz = P[b + 2] / 128 + oz, cx = P[c] / 128 + ox, cz = P[c + 2] / 128 + oz;
    if (am(ax, az) && am(bx, bz) && am(cx, cz) && Math.abs((bx - ax) * (cz - az) - (bz - az) * (cx - ax)) < .02) continue; o[m++] = I[i]; o[m++] = I[i + 1]; o[m++] = I[i + 2];
  }
  return m < I.length ? o.slice(0, m) : I;
}
/** Kleine Schächte und Messfehler, die als Loch mit Mauerkranz im Platz klafften: aufgefüllt zu Beeten, der Kranz bleibt als Einfassung. [x, z, halbe Breite, halbe Tiefe, Höhe des Platzes], gefunden mit pruefung/p43-gruben.mjs */
export const BEETE = [[-149, -145, 2.5, 2.8, 20.78], [111, 150, .9, .8, 8.54], [423, 242.5, 1.4, 3, 27.17], [-708, 666, 1.4, 1, 10.68], [-757, -759, 1, 1.6, 8.28], [-482, 609, 2, 1.5, 8.88], [-73, -532, 1.5, 1.1, 8]];
export function auffuellen(P, ox, oz) { for (const [x, z, b, t, h] of BEETE) { if (Math.abs(x - ox) > 134 || Math.abs(z - oz) > 134) continue; for (let i = 0; i < P.length; i += 4) { const dx = Math.abs(P[i] / 128 + ox - x), dz = Math.abs(P[i + 2] / 128 + oz - z); const r = Math.hypot(Math.max(0, dx - b), Math.max(0, dz - t)); if (r < 3) P[i + 1] = Math.max(P[i + 1], Math.round((h - .05 - r * .1 - 30) * 128)); /* Rand läuft sanft aus */ } } }
/** Schneidet schon hier, was der Durchgang braucht. Mauern nicht: Die werden im Hauptfaden zuerst angehoben */
function schneiden(r, schere) {
  const ox = r.x * 256 + 128 - W / 2, oz = H / 2 - r.y * 256 - 128; auffuellen(r.P, ox, oz); r.gefuellt = true; if (!schere || r.name === 'mauer') return r;
  const n = r.P.length / 4, g = schere.bodenRoh({ A: r.P, s: 4, o: 0, n }, [{ A: r.P, s: 4, o: 3, z: 1, f: 1 }, { A: r.N, s: 4, o: 0, z: 3, f: 1 / 127 }], r.I, ox, oz, 128, false); r.geschnitten = true;
  return g ? { ...r, P: g.P, winkel: g.M[0], N: g.M[1], I: g.I, frei: true } : r;
}
if (typeof document === 'undefined' && typeof self !== 'undefined') self.onmessage = e => { const { B, liste } = inhalt(new Uint8Array(e.data.b)), schere = e.data.schnitt && schnittKern(...e.data.schnitt); postMessage(liste.length); for (const g of liste) { const r = schneiden(netz(B, g), schere); postMessage(r, [r.P.buffer, r.N.buffer, r.I.buffer, ...(r.winkel ? [r.winkel.buffer] : [])]); } };
