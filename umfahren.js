// Schilder, Kegel, Parkuhren, Hydranten: Ein Auto reisst sie um, statt am Rohr stehen zu bleiben. Sie fliegen, fallen, bleiben liegen und stehen wieder, wenn niemand hinsieht.
// Für viele Spielende: «umgefahren» ist ein Ereignis (Nummer in STEHT, Richtung, Tempo), das der Server weitergibt; der Flug ist nur Bild.
import * as THREE from 'three';
import { STEHT } from './strasse.js';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x));

/** setze(x, z, fest): Zelle im Hindernisraster. boden(x, z, y): Höhe */
export function umfahren({ volk, wolke, setze, boden, mobil }) {
  const R = new Map(), F = {}, l = [], M = new THREE.Matrix4(), T = new THREE.Matrix4(), A = new THREE.Vector3(), MAX = mobil ? 14 : 30; let n = 0, uhr = 0;
  const key = (x, z) => Math.floor(x / 12) + '_' + Math.floor(z / 12), einordnen = () => { for (; n < STEHT.length; n++) { const q = STEHT[n], k = key(q.p[0], q.p[2]); (R.get(k) || R.set(k, []).get(k)).push(q); } };
  const form = k => F[k] ||= volk.S[k] ? volk.neuerSchwarm(volk.S[k].geo, k === 's_poller' || k === 's_kegel' ? 8 : 5) : null;
  /** Fahrzeug q auf dem Weg v: Was steht im nächsten Augenblick im Umriss? Gibt den Anteil des Tempos zurück, der bleibt, und die Wucht */
  function pruefe(q, vx, vz) {
    einordnen(); const v = Math.hypot(vx, vz); if (v < 2.6) return null; let rest = 1, wucht = 0; const L = q.T.lang + .34 + v * .036, B = q.T.breit + .24, vorn = q.v >= 0 ? 1 : -1;
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const s of R.get((Math.floor(q.x / 12) + i) + '_' + (Math.floor(q.z / 12) + j)) || []) { if (s.p.weg || Math.abs(s.p[1] - q.y) > 1.6 || s.m > .22 && v < 5.5) continue;
      if (!s.z.some(([X, Z]) => { const u = (X - q.x) * q.dx + (Z - q.z) * q.dz, w = -(X - q.x) * q.dz + (Z - q.z) * q.dx; return Math.abs(u) < L && Math.abs(w) < B; })) continue; reisse(s, vx, vz, v); rest *= 1 - s.m * klemm(.5, 1, 9 / v); wucht = Math.max(wucht, v * (.10 + s.m)); }
    return wucht ? { rest, wucht } : null; }
  function reisse(s, vx, vz, v) { s.p.weg = true; for (const [x, z] of s.z) setze(x, z, 0); volk.neuZeichnen(); if (l.length >= MAX) stelle(l.shift());
    const h = 1 - s.m, w = Math.atan2(vz, vx) + (Math.random() - .5) * .7, t = v * (.55 + .5 * h) * (.8 + Math.random() * .3); l.push({ s, x: s.p[0], y: s.p[1], z: s.p[2], ax: Math.sin(w), az: -Math.cos(w), vx: Math.cos(w) * t, vz: Math.sin(w) * t, vy: klemm(.6, 4.2, v * .21 * h) , k: 0, o: v * .34 + 1, a: s.p[3], va: (Math.random() - .5) * v * .35, t: 0, ruht: false, wasser: s.n === 's_hydrant' ? 26 : 0 }); }
  /** Steht wieder, als wäre nichts gewesen */
  function stelle(q) { q.s.p.weg = false; for (const [x, z] of q.s.z) setze(x, z, 1); volk.neuZeichnen(); }
  function step(dt, p, frei) {
    if ((uhr += dt) > 1) { uhr = 0; for (let i = l.length - 1; i >= 0; i--) { const q = l[i]; if (q.t > 25 && Math.hypot(q.s.p[0] - p.x, q.s.p[2] - p.z) > 95 && frei(q.s.p[0], q.s.p[2])) { stelle(q); l.splice(i, 1); } } }
    for (const q of l) { q.t += dt; if (q.wasser > 0) { q.wasser -= dt; q.w = (q.w || 0) + dt * (mobil ? 12 : 24); const o = q.s.p; for (; q.w > 1; q.w--) wolke.dazu('strahl', o[0], o[1] + .2, o[2], 0, 0, klemm(.3, 1, q.wasser / 6)); }
      if (q.ruht) continue; q.vy -= 9.8 * dt; q.x += q.vx * dt; q.z += q.vz * dt; q.y += q.vy * dt; q.k += q.o * dt; q.a += q.va * dt; const g = boden(q.x, q.z, q.y + .3) ?? q.s.p[1];
      if (q.y <= g) { q.y = g; if (q.vy < -1.4) q.vy *= -.28; else q.vy = 0; const b = Math.exp(-dt * 4.2); q.vx *= b; q.vz *= b; q.va *= b; q.o += (q.k < 1.5 ? 5.5 * Math.sin(Math.max(.15, q.k)) : 0) * dt; }
      if (q.k > 1.52) { q.k = 1.52; if (q.o > 1.2) q.o *= -.22; else q.o = 0; } if (q.y <= g && Math.hypot(q.vx, q.vz) < .12 && q.o === 0 && q.k >= 1.5) q.ruht = true; } }
  /** zu den Schwärmen, die in diesem Bild gezeichnet werden */
  function zeichne() { for (const q of l) { const f = form(q.s.n); if (!f) continue; M.makeRotationAxis(A.set(q.ax, 0, q.az), -q.k).multiply(T.makeRotationY(q.a)); M.setPosition(q.x, q.y + Math.sin(q.k) * .06, q.z); f.setze(M); } for (const k in F) F[k]?.fertig(); }
  return { pruefe, step, zeichne, liegt: l, steht: STEHT, reisse };
}
