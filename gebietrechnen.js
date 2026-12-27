// Aussenquartiere entpacken: reines Rechnen ohne three.js, damit es in einem eigenen Faden läuft. Ablage: gebiet/kachel.py und gebiet/buendel.py
import { inhalt, netz } from './boden.js';
export const RAND = 20, LB = 256 + 2 * RAND;
const TYP = { i1: Int8Array, u1: Uint8Array, i2: Int16Array, u2: Uint16Array, u4: Uint32Array, f4: Float32Array };
/** Bündel in Kacheln teilen: [[c, r, Bytes], …] */
export function teile(b) {
  const dv = new DataView(b.buffer, b.byteOffset), n = dv.getUint32(0, true), L = []; let o = 4;
  for (let i = 0; i < n; i++) { const l = dv.getUint32(o, true); L.push(b.slice(o + 4, o + 4 + l)); o += 4 + l; }
  return L.map(q => { const J = kopf(q)[0]; return [J.c, J.r, q]; });
}
const kopf = b => { const l = new DataView(b.buffer, b.byteOffset).getUint32(0, true); return [JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + l))), 4 + l + 3 & ~3]; };
/** Dreiecke in den Feldern q = [c, t, n, u0, u1, v0, v1] weglassen: dort stehen eigene Bauteile */
function freihalten(g, J) { const mx = J.c * 256 + 128, mz = 1152 + J.r * 256, I = [], P = g.P; for (let i = 0; i < g.I.length; i += 3) { let x = 0, z = 0; for (let k = 0; k < 3; k++) { x += P[g.I[i + k] * 4]; z += P[g.I[i + k] * 4 + 2]; } x = x / 384 + mx; z = z / 384 + mz; if (!J.frei.some(q => { const a = x - q[0], b = z - q[1], u = a * q[2] + b * q[3], v = a * q[4] + b * q[5]; return u > q[6] && u < q[7] && v > q[8] && v < q[9]; })) I.push(g.I[i], g.I[i + 1], g.I[i + 2]); } g.I = g.I.constructor.from(I); }
/** Eine Kachel fertig für die Grafikkarte und die Kollision */
export function kachel(b) {
  const [J, a] = kopf(b), feld = k => { const q = J[k]; if (!q) return null; const T = TYP[q[0]], s = b.byteOffset + a + q[1]; return new T(b.buffer.slice(s, s + q[2] * T.BYTES_PER_ELEMENT)); };
  const R = { c: J.c, r: J.r, wl: J.wl, hoehe: J.hoehe, schild: J.schild, tram: J.tram, bahn: J.bahn, wasser: J.wasser, bench: J.bench, waste_basket: J.waste_basket, fountain: J.fountain, traffic_signals: J.traffic_signals, drinking_water: J.drinking_water };
  { const { B, liste } = inhalt(feld('boden')); R.boden = liste.map(g => netz(B, g)); if (J.frei?.length) R.boden.forEach(g => /^(mauer|stab|rand|bord)$/.test(g.name) && freihalten(g, J)); }
  const breiter = p => { const n = p.length / 3, o = new Int16Array(n * 4); for (let i = 0; i < n; i++) { o[i * 4] = p[i * 3]; o[i * 4 + 1] = p[i * 3 + 1]; o[i * 4 + 2] = p[i * 3 + 2]; } return o; };
  if (J.wp) { R.wp = breiter(feld('wp')); R.wu = feld('wu'); R.wr = Float32Array.from(feld('wr')); R.wi = feld('wi'); const l = feld('lauf'), n = Math.ceil(l.length / 8192); R.lauf = new Float32Array(n * 8192); R.lauf.set(l); }
  if (J.dp) { R.dp = feld('dp'); const n = feld('dn'), o = new Int8Array(n.length / 3 * 4); for (let i = 0; i < n.length / 3; i++) { o[i * 4] = n[i * 3]; o[i * 4 + 1] = n[i * 3 + 1]; o[i * 4 + 2] = n[i * 3 + 2]; } R.dn = o; R.di = feld('di'); }
  { const d = feld('h'), h = R.h = new Uint16Array(65536); for (let j = 0; j < 256; j++) for (let i = 0, v = 0; i < 256; i++) h[j * 256 + i] = v = v + d[j * 256 + i] & 65535; }
  for (const k of ['s', 'w', 'g', 'baum', 'hecke', 'leuchte']) R[k] = feld(k);
  R.licht = licht(R); return R;
}
/** Nachtlicht der Laternen wie in licht.js: je Quadratmeter, Häuser werfen Schatten. Drei Bytes je Punkt, 20 m über den Rand hinaus */
function licht({ c, r, leuchte: L, h, s }) {
  const x0 = c * 256 - RAND, z1 = 1280 + r * 256 + RAND, S = new Float32Array(LB * LB), G = new Float32Array(LB * LB), D = new Uint8Array(LB * LB * 3), R = 20;
  const fest = (x, z) => { const i = Math.floor((x - c * 256) * 4), j = Math.floor((1280 + r * 256 - z) * 4); return i >= 0 && j >= 0 && i < 1024 && j < 1024 && (s[j * 128 + (i >> 3)] >> (i & 7) & 1) === 1; }, haus = (x, z) => fest(x, z) && fest(x + .4, z) && fest(x - .4, z) && fest(x, z + .4) && fest(x, z - .4);
  for (let q = 0; q < L.length; q += 4) { const x = L[q] + Math.cos(L[q + 3]) * .65, z = L[q + 2] - Math.sin(L[q + 3]) * .65, g = L[q + 1], a = 5.9, i0 = Math.floor(x - x0), j0 = Math.floor(z1 - z);
    for (let j = Math.max(0, j0 - R); j <= Math.min(LB - 1, j0 + R); j++) for (let i = Math.max(0, i0 - R); i <= Math.min(LB - 1, i0 + R); i++) { const dx = i + x0 + .5 - x, dz = z1 - j - .5 - z, dd = dx * dx + dz * dz; if (dd > R * R) continue; const d = Math.sqrt(dd), v = a * a / (a * a + dd), e = v * Math.sqrt(v) * (1 - d / R); if (e < .004) continue;
      const n = Math.ceil(d / .9); let frei = true; for (let k = 1; k < n && frei; k++) if (d * k / n > 1.3 && haus(x + dx * k / n, z + dz * k / n)) frei = false; if (!frei) continue; const p = j * LB + i; S[p] += e; G[p] += g * e; } }
  for (let i = 0; i < S.length; i++) if (S[i]) { D[i * 3] = Math.min(255, Math.sqrt(S[i] / 2.2) * 255); D[i * 3 + 2] = Math.max(1, Math.min(255, G[i] / S[i] * 4)); }
  return D;
}
/** Alle Speicherblöcke eines Ergebnisses, um sie ohne Kopie weiterzugeben */
export const speicher = R => { const o = new Set(), geh = v => { if (ArrayBuffer.isView(v)) o.add(v.buffer); else if (Array.isArray(v)) { if (typeof v[0] === 'object') v.forEach(geh); } else if (v && typeof v === 'object') Object.values(v).forEach(geh); }; geh(R); return [...o]; };
