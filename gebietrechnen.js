// Aussenquartiere entpacken: reines Rechnen ohne three.js, damit es in einem eigenen Faden läuft. Ablage: gebiet/kachel.py und gebiet/buendel.py
import { seebad } from './seebaddaten.js';
import { mittagsplatz } from './platzdaten.js';
import { suedrand } from './suedranddaten.js';
import { inhalt, netz } from './boden.js';
import { decke, pfeilerlicht } from './hochstrassenfeld.js';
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
  umlegen(R, /^(gehweg|hof|asphalt|kies)$/, 'rasen', .8, 154); umlegen(R, /^(rand|bord)$/, 'mauer', .5, 70, true);
  schuerze(R); seebad(R); mittagsplatz(R); suedrand(R);
  const nur = R.leuchte; R.leuchte = pfeilerlicht(R); R.licht = licht(R); R.leuchte = nur; auftritt(R); decke(R); return R;
}
/** Die Höhen, auf denen man geht (1 m), an den sichtbaren Boden angleichen: Beide stammen aus verschiedenen Rastern und lagen bis 30 cm auseinander, Schuhe steckten im Asphalt */
function auftritt({ boden, h }) {
  const S = new Float32Array(65536).fill(-1e9); for (const g of boden) { if (/^(mauer|stab|bogen|weiss|gelb|reihen)$/.test(g.name)) continue; const { P, I } = g;
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 4, b = I[i + 1] * 4, c = I[i + 2] * 4, ax = P[a] / 128 + 127.5, az = 127.5 - P[a + 2] / 128, bx = P[b] / 128 + 127.5, bz = 127.5 - P[b + 2] / 128, cx = P[c] / 128 + 127.5, cz = 127.5 - P[c + 2] / 128, d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-6) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), x1 = Math.min(255, Math.floor(Math.max(ax, bx, cx))), z0 = Math.max(0, Math.ceil(Math.min(az, bz, cz))), z1 = Math.min(255, Math.floor(Math.max(az, bz, cz)));
      for (let q = z0; q <= z1; q++) for (let p = x0; p <= x1; p++) { const k = q * 256 + p; if (!h[k]) continue; const u = ((bz - cz) * (p - cx) + (cx - bx) * (q - cz)) / d, v = ((cz - az) * (p - cx) + (ax - cx) * (q - cz)) / d; if (u < 0 || v < 0 || u + v > 1) continue; const y = (u * P[a + 1] + v * P[b + 1] + (1 - u - v) * P[c + 1]) / 128, e = y + 40 - h[k] / 100; if (e < .5 && e > -.5 && y > S[k]) S[k] = y; } } }
  for (let k = 0; k < 65536; k++) if (S[k] > -1e8) h[k] = Math.round((S[k] + 40) * 100);
}
/** Steile, zusammenhängende Flächen einem anderen Belag geben: Hänge aus Asphalt werden Wiese (über 37 Grad und höher als 1,2 m), hohe Ränder und Borde werden Mauer.
    steil = grösster Anteil der Normalen nach oben, hoch in 1/128 m, einzeln: die Höhe zählt je Dreieck statt je Fläche */
function umlegen({ boden }, aus, ziel, steil, hoch, einzeln = false) {
  const wiese = boden.find(g => g.name === ziel); if (!wiese) return; const neu = [];
  for (const g of boden) { if (!aus.test(g.name)) continue; const { P, I } = g, S = [], nr = new Map(), E = [], von = i => { while (E[i] !== i) i = E[i] = E[E[i]]; return i; }, id = n => { const k = ((P[n * 4] + 32768) * 65536 + P[n * 4 + 2] + 32768) * 1024 + (P[n * 4 + 1] >> 7 & 1023); let v = nr.get(k); if (v === undefined) { nr.set(k, v = E.length); E.push(v); } return v; };
    for (let i = 0; i < I.length; i += 3) { const a = I[i] * 4, b = I[i + 1] * 4, c = I[i + 2] * 4, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], ny = uz * vx - ux * vz; if (Math.abs(ny) > steil * Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx)) continue; const p = von(id(a / 4)), q = von(id(b / 4)), r = von(id(c / 4)); E[q] = p; E[von(r)] = p; S.push(i); }
    if (!S.length) continue; const lo = new Map(), hi = new Map(), zahl = new Map(), wo = i => von(id(I[i])); for (const i of S) { const k = wo(i); zahl.set(k, (zahl.get(k) || 0) + 1); for (let e = 0; e < 3; e++) { const y = P[I[i + e] * 4 + 1]; if (!(lo.get(k) <= y)) lo.set(k, y); if (!(hi.get(k) >= y)) hi.set(k, y); } }
    const weg = new Set(S.filter(i => { if (einzeln) { const y = [0, 1, 2].map(e => P[I[i + e] * 4 + 1]); return Math.max(...y) - Math.min(...y) > hoch; } const k = wo(i); return zahl.get(k) > 14 && hi.get(k) - lo.get(k) > hoch; })); if (!weg.size) continue; const J = []; for (let i = 0; i < I.length; i += 3) if (weg.has(i)) neu.push([g, I[i], I[i + 1], I[i + 2]]); else J.push(I[i], I[i + 1], I[i + 2]); g.I = I.constructor.from(J); }
  if (!neu.length) return; const v0 = wiese.P.length / 4, V = new Map(), P = [], N = [], T = []; for (const [g, ...q] of neu) { if (einzeln) { const e = q.map(n => [0, 1, 2].map(c => g.P[n * 4 + c])), u = [0, 1, 2].map(c => e[1][c] - e[0][c]), w = [0, 1, 2].map(c => e[2][c] - e[0][c]), f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...f) || 1; /* Seitenlicht statt Licht von oben */ e.forEach(k => { T.push(v0 + P.length / 4); P.push(...k, 0); N.push(...f.map(c => Math.round(c / l * 127)), 0); }); continue; }
    let m = V.get(g); if (!m) V.set(g, m = new Map()); for (const n of q) { let v = m.get(n); if (v === undefined) { m.set(n, v = v0 + P.length / 4); for (let c = 0; c < 4; c++) { P.push(g.P[n * 4 + c]); N.push(g.N[n * 4 + c]); } } T.push(v); } }
  const fuge = (A, B) => { const o = new A.constructor(A.length + B.length); o.set(A); o.set(B, A.length); return o; }, I = v0 + P.length / 4 > 65535 ? Uint32Array.from(wiese.I) : wiese.I;
  Object.assign(wiese, { P: fuge(wiese.P, P), N: fuge(wiese.N, N), I: fuge(I, T) }); for (let i = 1; i < P.length; i += 4) { wiese.lo = Math.min(wiese.lo, P[i]); wiese.hi = Math.max(wiese.hi, P[i]); }
}
/** Wo der Boden an einer Geländestufe abbricht und keine Mauer steht, sähe man unter die Stadt. Dort kommt eine Stützmauer hin:
    offene Kanten suchen (Kanten mit nur einem Dreieck), unter denen der Boden daneben tiefer liegt */
function schuerze({ c, r, boden, h }) {
  const mauer = boden.find(g => g.name === 'mauer'); if (!mauer) return; const ox = 128, oz = 128, tief = (x, z) => { const i = Math.floor(x + ox), j = Math.floor(oz - z); if (i < 0 || j < 0 || i > 255 || j > 255) return null; const v = h[j * 256 + i]; return v ? v / 100 - 40 : null; }; // Höhen wie im Netz: ab 30 m
  const F = 2, feld = (x, z) => Math.floor((x + 200) * F) * 1024 + Math.floor((z + 200) * F), steht = new Map(), merke = (x, z, u, o) => { const k = feld(x, z), q = steht.get(k); if (q) { q[0] = Math.min(q[0], u); q[1] = Math.max(q[1], o); } else steht.set(k, [u, o]); };
  for (const g of boden) if (/^(mauer|stab|bogen)$/.test(g.name)) { const P = g.P, I = g.I; for (let i = 0; i < I.length; i += 3) { const p = [0, 1, 2].map(k => { const n = I[i + k] * 4; return [P[n] / 128, P[n + 1] / 128, P[n + 2] / 128]; }), u = Math.min(p[0][1], p[1][1], p[2][1]), o = Math.max(p[0][1], p[1][1], p[2][1]); if (o - u < .2) continue; for (let k = 0; k < 3; k++) { const a = p[k], b = p[(k + 1) % 3], n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) * F) + 1; for (let t = 0; t <= n; t++) merke(a[0] + (b[0] - a[0]) * t / n, a[2] + (b[2] - a[2]) * t / n, u, o); } } }
  const zu = (x, z, u, o) => { for (const a of [0, -.4, .4]) for (const b of [0, -.4, .4]) { const q = steht.get(feld(x + a, z + b)); if (q && q[0] < u + .35 && q[1] > o - .5) return true; } return false; };
  const E = new Map(), nr = new Map(), id = (P, n) => { const k = (P[n * 4] + 32768) * 65536 + P[n * 4 + 2] + 32768, y = P[n * 4 + 1]; let q = nr.get(k); q ??= nr.set(k, []).get(k); let e = q.find(e => Math.abs(e[0] - y) < 3); if (!e) q.push(e = [y, id.n = (id.n | 0) + 1]); return e[1]; };
  for (const g of boden) { if (/^(mauer|stab|rand|bord|weiss|gelb|reihen)$/.test(g.name)) continue; const P = g.P, I = g.I, N = new Map(), num = n => { let v = N.get(n); if (v === undefined) N.set(n, v = id(P, n)); return v; }; for (let i = 0; i < I.length; i += 3) for (let e = 0; e < 3; e++) { const a = I[i + e], b = I[i + (e + 1) % 3], A = num(a), B = num(b); if (A === B) continue; const k = B * 4194304 + A; if (E.has(k)) E.delete(k); else E.set(A * 4194304 + B, [P, a, b, g]); } }
  const p = [], n = [], saum = new Map(), senke = (x, z, nx, nz) => { let v = null; for (const d of [.4, .8, 1.3]) { const q = tief(x + nx * d, z + nz * d); if (q !== null && (v === null || q < v)) v = q; } return v; };
  for (const [P, a, b, g] of E.values()) {
    const ax = P[a * 4] / 128, ay = P[a * 4 + 1] / 128, az = P[a * 4 + 2] / 128, bx = P[b * 4] / 128, by = P[b * 4 + 1] / 128, bz = P[b * 4 + 2] / 128, l = Math.hypot(bx - ax, bz - az); if (l < .004) continue;
    const mx = (ax + bx) / 2, mz = (az + bz) / 2, my = (ay + by) / 2; let nx = (bz - az) / l, nz = -(bx - ax) / l, t1 = senke(mx, mz, nx, nz), t2 = senke(mx, mz, -nx, -nz); /* unterer Rand: ein Saum schliesst die Lücke bis zur Mauer */ { const h1 = tief(mx + nx * .9, mz + nz * .9), h2 = tief(mx - nx * .9, mz - nz * .9), hoch = h1 !== null && h1 > my + .5, v = hoch && !(h2 > h1) ? 1 : h2 !== null && h2 > my + .5 ? -1 : 0; if (v) { saum.get(g)?.push([a, b, nx * v, nz * v]) ?? saum.set(g, [[a, b, nx * v, nz * v]]); } } if (t1 === null || (t2 !== null && t2 < t1)) { t1 = t2; nx = -nx; nz = -nz; } if (t1 === null || my - t1 < .3 || my - t1 > 16 || zu(mx, mz, t1, my)) continue;
    const ua = Math.min(t1, tief(ax + nx * .8, az + nz * .8) ?? t1) - .15, ub = Math.min(t1, tief(bx + nx * .8, bz + nz * .8) ?? t1) - .15, re = (bx - ax) * nz - (bz - az) * nx > 0, ex = (bx - ax) / l * .14, ez = (bz - az) / l * .14 /* etwas länger, damit an Ecken keine Ritze bleibt */, A = [ax - ex, ay, az - ez], B = [bx + ex, by, bz + ez], q = re ? [A, B, [B[0], ub, B[2]], [A[0], ua, A[2]]] : [B, A, [A[0], ua, A[2]], [B[0], ub, B[2]]];
    for (const v of q) { p.push(Math.round(v[0] * 128), Math.round(v[1] * 128), Math.round(v[2] * 128), 0); n.push(Math.round(nx * 127), 0, Math.round(nz * 127), 0); }
  }
  for (const [g, L] of saum) { const v0 = g.P.length / 4, i0 = g.I.length, P = new Int16Array(g.P.length + L.length * 16), N = new Int8Array(P.length), I = new Uint32Array(i0 + L.length * 6); P.set(g.P); N.set(g.N); I.set(g.I);
    L.forEach(([a, b, nx, nz], k) => { const v = v0 + k * 4; [[a, 0], [b, 0], [b, 1], [a, 1]].forEach(([q, w], j) => { const o = (v + j) * 4, m = q * 4; const e = w ? (j === 2 ? 1 : -1) * 45 : 0, dx = g.P[b * 4] - g.P[a * 4], dz = g.P[b * 4 + 2] - g.P[a * 4 + 2], l = Math.hypot(dx, dz) || 1; P[o] = g.P[m] + (w ? Math.round(nx * 190 + dx / l * e) : 0); P[o + 1] = g.P[m + 1] - (w ? 3 : 0); P[o + 2] = g.P[m + 2] + (w ? Math.round(nz * 190 + dz / l * e) : 0); P[o + 3] = g.P[m + 3]; for (let c = 0; c < 4; c++) N[o + c] = g.N[m + c]; });
      const u = (g.P[b * 4] - g.P[a * 4]) * nz - (g.P[b * 4 + 2] - g.P[a * 4 + 2]) * nx > 0; I.set(u ? [v, v + 2, v + 1, v, v + 3, v + 2] : [v, v + 1, v + 2, v, v + 2, v + 3], i0 + k * 6); }); Object.assign(g, { P, N, I: v0 + L.length * 4 > 65535 ? I : Uint16Array.from(I), saum: L.length }); }
  if (!p.length) return; const v0 = mauer.P.length / 4, m = p.length / 16, P = new Int16Array(mauer.P.length + p.length), N = new Int8Array(P.length), I = new Uint32Array(mauer.I.length + m * 6); P.set(mauer.P); P.set(p, mauer.P.length); N.set(mauer.N); N.set(n, mauer.N.length); I.set(mauer.I);
  for (let i = 0; i < m; i++) { const v = v0 + i * 4; I.set([v, v + 2, v + 1, v, v + 3, v + 2], mauer.I.length + i * 6); } Object.assign(mauer, { P, N, I: v0 + m * 4 > 65535 ? I : Uint16Array.from(I) }); for (let i = 1; i < p.length; i += 4) { mauer.lo = Math.min(mauer.lo, p[i]); mauer.hi = Math.max(mauer.hi, p[i]); } mauer.schuerze = m;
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
