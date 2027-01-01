// Velofahrende auf den Strassen, ohne Grafik: rechts am Rand fahren, an der Kolonne vorbei nach vorne, bei Rot und am Streifen halten, Vortritt geben, Handzeichen vor dem Abbiegen.
// Sie fahren auf den Wegen der Autos. Wie weit rechts Platz ist, steht in data/velospur.txt (pipeline/velospur.py). Rechnet nach verkehr.js im selben Bild.
import { FERN, rolle, sanft } from './verkehr.js';
export const MASS = {
  /** Ein Velo je so viele Meter Fahrweg */ JE: 330, HALB: .9,
  /** Anfahren, ruhig bremsen, Notbremse (m/s²) */ AN: 1.1, BREMS: 2.2, NOT: 5,
  /** Weiter rechts als das fährt niemand, auch wenn Platz ist (m) */ RECHTS: 1.75, QUER: .75,
  /** So lange vor der Figur stehen, bis es klingelt und bis man ausweicht (s) */ KLINGEL: .8, WEICHT: 2.2,
  /** Vor dem Abbiegen: Zeichen von so weit bis so weit vor der Kreuzung (m) */ ZEIGT: [22, 7], GEDULD: 6,
  /** Hinter einem Hindernis: so oft eine Lücke suchen, und nach so langer Zeit knapp vorbeischlüpfen (s) */ LUECKE: 1.2, SCHLUPF: 15 };
export const NUMMER = -10; // ab hier abwärts sind im Raster von verkehr.js Velos gemeint
const kl = (a, b, x) => x < a ? a : x > b ? b : x, winkel = a => Math.atan2(Math.sin(a), Math.cos(a));

/** V: verkehr(…), wege, punkt aus leben.js, spur: je Weg Dezimeter alle 3 m */
export function velofahrer({ V, wege, punkt, spur, zufall, anteil = 1 }) {
  const M = MASS, P = [0, 0, 0], Q = [0, 0, 0], R = [0, 0, 0], velos = [], klingeln = []; let bild = 0, cam_ = { x: 0, z: 0 };
  wege.forEach((w, wi) => { const n = Math.max(1, Math.round(w.L / M.JE * anteil)); for (let j = 0; j < n; j++) { const id = velos.length, z = zufall(id * 7 + 2); velos.push({ id, w, wi, s: (j + zufall(id * 3 + 1) * .8) * w.L / n, v: 4, soll: 4.3 + z * 2.3, q: 1, x: 0, y: 0, z: 0, dx: 1, dz: 0, nick: 0, rad: 0, k: z * 6, lenk: 0, roll: 0, tritt: 1, halt: 0, hand: 0, wart: 0, steht: 0, dt: 0, neu: true }); } });
  /** Platz rechts bei s, vorausschauend das Engste der nächsten Meter */
  const platz = (c, s) => { const l = spur[c.wi], a = Math.floor(s / 3); let m = 99; for (let i = Math.max(0, a - 1); i <= a + 3; i++) m = Math.min(m, l[Math.min(i, l.length - 1)]); return Math.min(M.RECHTS, m / 10); };
  /** Lage bei Strecke s mit Abstand q nach rechts */
  const ort = (w, s, q, o) => { punkt(w, s - .7, R); punkt(w, s + .7, o); const dx = o[0] - R[0], dz = o[2] - R[2], l = Math.sqrt(dx * dx + dz * dz) || 1; o[0] = (o[0] + R[0]) / 2 - dz / l * q; o[1] = (o[1] + R[1]) / 2; o[2] = (o[2] + R[2]) / 2 + dx / l * q; o[3] = dx / l; o[4] = dz / l; o[5] = (o[1] - R[1]) * 2 / l; return o; };
  function fahre(c, dt, leute) {
    const W = V.weg[c.wi], vorn = c.s + M.HALB, bw = c.v * c.v / (2 * M.BREMS); let D = 99, vVor = 0, grund = 0; c.geist = Math.max(0, (c.geist || 0) - dt); const halt = (d, g, v = 0) => { if (d < D) { D = d; grund = g; vVor = v; } };
    // 1. Abbiegen: zeigen, vor dem Linksabbiegen einspuren
    let ab = 0; c.zeigt = 0; for (const b of W.b) { const k = b[0] + 32; if (c.s > b[0] - 8 && c.s < b[1]) { ab = b[2]; const d = k - c.s; if (d < M.ZEIGT[0] && d > M.ZEIGT[1] && c.v > 1.6) c.zeigt = b[2]; break; } if (b[0] > c.s) break; }
    let ziel = platz(c, c.s); if (ab === 1) ziel = Math.min(ziel, .25); if (c.umBis > c.s) ziel = c.um;
    // 2. Was im Weg ist, auf der eigenen Linie
    const weit = Math.min(20, bw + 6), auf = V.drauf(c, .8); for (let u = 1.3; u < weit; u += .9) { const s = c.s + u, q = c.q + (ziel - c.q) * Math.min(1, u / 9); ort(c.w, s, c.umBis > c.s ? c.q : Math.min(q, Math.max(platz(c, s), 0) + .3), P); const o = V.naechstes(NUMMER - c.id, P[0], P[2], P[1], .34, auf); if (!o) continue; const [wer, vx, vz, ox, oz] = o; if (wer >= 0) { const A = V.wagen[wer]; if ((A.x - c.x) * c.dx + (A.z - c.z) * c.dz < 1.2 || c.geist > 0 && A.v < 1) continue; } else if (wer <= NUMMER && ((ox - c.x) * c.dx + (oz - c.z) * c.dz < .7 || c.geist > 0)) continue; /* schon daneben */ const laengs = vx * P[3] + vz * P[4], vg = Math.hypot(vx, vz);
      if (vg > .5 && laengs / vg < -.6) { if (wer === -1) c.eng = 1; continue; } // kommt entgegen: rechts bleiben, vorbeilassen
      if (vg > c.v + .5 && laengs / vg > .8 && u > 1.5 && !(wer === -1 && u < 5 && V.neben(c))) continue; // schneller als ich, zieht davon
      halt(u - M.HALB - (wer <= NUMMER ? .9 : wer >= 0 ? .7 : 1.1), wer === -3 ? 3 : wer === -2 ? 4 : 1, laengs > .5 && !(wer === -1 && V.neben(c)) ? laengs : 0); break; }
    // 3. Ampel, Fussgängerstreifen
    for (const h of W.h) { const d = h.s + (h.art === 0 ? 1.4 : .5) - vorn; if (d < -.8) continue; if (d > bw + 10) break; if (h.art === 0) { const F = V.farbe(h.n, h.ph); if (F === 2 || F === 1 && d > c.v * c.v / 6.5 - .2) halt(Math.max(0, d), 5); } else if (V.streifen[h.n].leute && d > c.v * c.v / 7 - .8) halt(Math.max(0, d), 6); }
    // 4. Kreuzung: Vortritt wie die Autos, im Zweifel warten
    const Z = W.z; let i = c.zi || 0; if (i >= Z.length || i && c.s < Z[i - 1].b) i = 0; while (i < Z.length && c.s > Z[i].b) i++; c.zi = i; const z = Z[i];
    if (z && c.s < z.a + 1) { const d = z.a - vorn - .3; if (d < bw + 9 && d > c.v * c.v / 8 - 1.2) { const zn = V.zonen[z.n], meine = (z.b - vorn + 2) / Math.max(c.v, 2.6); let w = false; for (const o of zn.da) { if (!o.z0 || !zn.K[z.e * zn.m + o.z0.e]) continue; if (o.grund >= 5 && !o.drin) continue; if (o.drin ? o.v > .4 : V.vorher(o.z0, z) !== false && (o.z0.a - o.s) / Math.max(o.v, 1.5) < meine + 1) { w = true; break; } } if (w && c.wart < M.GEDULD) { halt(Math.max(0, d), 8); if (c.v < .4) c.wart += dt; } } } else c.wart = 0;
    // 5. Steht jemand im Weg: klingeln, dann links vorbei, wenn dort frei ist
    if ((grund === 3 || grund === 4) && D < 2.5 && c.v < 1.2) { c.steht += dt; if (c.steht > M.KLINGEL && !c.gekl) { c.gekl = 1; if (grund === 3) klingeln.push(c); } if (c.steht > M.WEICHT) { for (const q of [c.q - 1.35, c.q + 1.1, c.q - 2]) { if (q > platz(c, c.s) + .1 || q < -1) continue; let ok = true; for (let u = .6; u < 9 && ok; u += .8) { ort(c.w, c.s + u, q, P); if (V.naechstes(NUMMER - c.id, P[0], P[2], P[1], .36)) ok = false; } if (ok) { c.um = q; c.umBis = c.s + 7; c.steht = 0; break; } } } }
    else if (grund === 1 && c.v < .3 && !(c.umBis > c.s)) { c.steht += dt; const vorher = c.steht - dt; if (Math.floor(c.steht / M.LUECKE) > Math.floor(vorher / M.LUECKE)) { /* Lücke daneben suchen */ for (const q of [platz(c, c.s), c.q + .5, c.q - .6, c.q - 1.1]) { if (q > platz(c, c.s) + .15 || q < -.3 || Math.abs(q - c.q) < .25) continue; let ok = true; for (let u = 1; u < 6 && ok; u += .8) { ort(c.w, c.s + u, q, P); if (V.naechstes(NUMMER - c.id, P[0], P[2], P[1], .3)) ok = false; } if (ok) { c.um = q; c.umBis = c.s + 6; break; } } if (c.steht > M.SCHLUPF) { c.geist = 2.5; c.steht = 0; } } } else if (c.v > 1.5) { c.steht = 0; c.gekl = 0; }
    // Lange festgefahren und niemand sieht hin: am Anfang des Weges neu beginnen
    if (Math.abs(c.s - (c.festS ?? -99)) > 5 || grund === 5 || grund === 3) { c.fest = 0; c.festS = c.s; } else c.fest += dt; if (c.fest > 50 && Math.hypot(c.x - cam_.x, c.z - cam_.z) > 90) { c.fest = 0; c.s = c.w.L; c.festS = 0; }
    // 6. Tempo: Kurven und Steigung bremsen
    ort(c.w, c.s, c.q, P); ort(c.w, c.s + 5, c.q, Q); const bieg = Math.abs(winkel(Math.atan2(-Q[4], Q[3]) - Math.atan2(-P[4], P[3]))); let soll = Math.min(kl(2.2, 8.5, c.soll - P[5] * 26), bieg > .15 ? Math.max(2.4, 4.6 - bieg * 1.7) : 9); if (c.umBis > c.s) soll = Math.min(soll, 1.9);
    const frei = D < 98 ? D > .1 ? Math.sqrt(2 * M.BREMS * (D - .1) + vVor * vVor) : vVor * .8 : 99, a = kl(-M.NOT, M.AN, (Math.min(soll, frei) - c.v) / Math.max(dt, .15)); const va = c.v; c.v = Math.max(0, c.v + a * dt); if (c.v < .05 && a <= 0) c.v = 0; c.grund = grund;
    c.s += (va + c.v) / 2 * dt; const quer = kl(-1, 1, (ziel - c.q) * 1.4) * Math.max(c.umBis > c.s ? .6 : 0, Math.min(1, c.v / 2.5)) * M.QUER; let dq = quer; if (Math.abs(quer) > .02) for (const u of c.umBis > c.s ? [-.5, .4] : [-1.6, -.5, .5, 1.4]) { ort(c.w, c.s + u, c.q + Math.sign(quer) * .22, P); const o = V.naechstes(NUMMER - c.id, P[0], P[2], P[1], .3); if (o) { dq = 0; if (o[0] >= 0 && c.v > 1.6) c.v = Math.max(0, c.v - 1.6 * dt); break; } } /* daneben fährt schon jemand: erst zurückfallen */ c.q += dq * dt;
    if (c.s > c.w.L - 2) { ort(c.w, 1.5, platz(c, 0), P); if (V.naechstes(NUMMER - c.id, P[0], P[2], P[1], 3)) { c.v = 0; c.s = c.w.L - 2; c.weg = true; c.x = c.z = 1e6; return; } c.weg = false; c.s = 1.5; c.q = platz(c, 0); c.neu = true; c.zi = 0; }
    // 7. Bild: Lage, Neigung, Tritt
    ort(c.w, c.s, c.q, P); const w0 = Math.atan2(-c.dz, c.dx), w1 = Math.atan2(-P[4], P[3]) - Math.atan2(dq, Math.max(1.5, c.v)), w2 = c.neu ? w1 : w0 + winkel(w1 - w0) * Math.min(1, dt * 9), dreh = c.neu || !(dt > 0) ? 0 : winkel(w2 - w0) / dt; c.neu = false; c.dx = Math.cos(w2); c.dz = -Math.sin(w2); c.x = P[0]; c.y = P[1]; c.z = P[2]; c.nick = Math.atan(P[5]);
    c.lenk += (kl(-.7, .7, -dreh * 1.05 / Math.max(1, c.v)) - c.lenk) * Math.min(1, dt * 6); c.roll += (kl(-.3, .3, -dreh * c.v / 9.8) - c.roll) * Math.min(1, dt * 5); c.halt = kl(0, 1, c.halt + dt * (c.v > .7 ? -4 : 3)); const tritt = c.halt > .3 || a < -.6 || P[5] < -.05 ? 0 : kl(.5, 1.4, c.v / 4.6); c.tritt += (tritt - c.tritt) * Math.min(1, dt * 6); c.k = (c.k + dt * 6.28319 * c.tritt) % 6.28319; if (c.halt > .3 && c.tritt < .1) c.k += Math.min(((5.783 - c.k) % 6.28319 + 6.28319) % 6.28319, 5 * dt); c.rad = (c.rad + c.v * dt / .345) % 6.28319; c.hand += kl(-dt * 3.2, dt * 3.2, c.zeigt - c.hand);
  }
  const stadt = velos.slice(); /* dazu kommen die Velos der Aussenquartiere aus suedleben.js, die rechnen selbst */
  return { velos, stadt, klingeln, /** Weit weg genügt jedes vierte Bild */ step(dt, cam) { klingeln.length = 0; bild++; cam_ = cam; if (dt > 0) for (const c of stadt) { c.dt += dt; if (V.dran && c.dt < .034 || c.dt < .06 && Math.abs(c.x - cam.x) + Math.abs(c.z - cam.z) > 80) { /* die Autos sind dran, oder es ist weiter weg: weiterrollen */ if (!c.weg) { rolle(c, dt); c.k = (c.k + dt * 6.28319 * c.tritt) % 6.28319; c.rad = (c.rad + c.v * dt / .345) % 6.28319; } continue; } if (Math.abs(c.x - cam.x) + Math.abs(c.z - cam.z) > FERN && (c.id + bild) % 4 && c.dt < .15) { if (!c.weg) rolle(c, dt); continue; } const d = c.dt; sanft(c, d, dt, () => fahre(c, d)); c.dt = 0; } } };
}
