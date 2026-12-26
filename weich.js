// Was an Personen weich ist: Haar, Säume von Röcken und Jacken, Umhängetaschen. Sie hängen an eigenen, gefederten Knochen.
// Für die Leute werden diese Knochen beim Laden je Aufnahme durchgerechnet und liegen fertig im Knochenbild (keine Kosten je Bild),
// für die eigene Figur laufen sie mit, darum antworten sie auf Anlaufen, Bremsen, Drehen und Springen.
// Achsen der Figur: x voraus, y hoch, z rechts. Lagen gelten ab Kopfgelenk einer Person von 1.73 m und werden auf die Person umgerechnet.
export const HAARKN = 31, SAUM = 33, TASCHE = 37, ALLE = 38; // Plätze hinter den 31 Knochen des Körpers: 2 Haar, 4 Saum (links vorn, hinten, rechts vorn, hinten), 1 Tasche
const KOPF = 20, BRUST = 9, OBEN = [4, 5];
// Frisuren: a Ansatz, b Mitte, c Spitze (x, y), f Federung in rad/s, d Dämpfung, s wie steif das Haar dem Kopf folgt (0 hängt nur), w grösste Wirkung, art: wie die Wirkung verläuft
const LANG = { art: 'lang', a: [-.09, .07], b: [-.145, -.07], c: [-.17, -.24], f: [9.5, 7.5], d: .26, s: .25, w: 1, g: .8 };
const ZOPF = { art: 'zopf', a: [-.125, .065], b: [-.18, -.05], c: [-.18, -.21], f: [9, 7], d: .15, s: .15, w: 1, g: 1.25 };
const BOB = { art: 'lang', a: [-.05, .11], b: [-.08, .0], c: [-.09, -.08], f: [15, 13], d: .22, s: .6, w: .85, g: .45 };
const KRAUS = { art: 'rund', a: [-.06, .07], b: [-.07, .20], c: [-.07, .24], f: [21, 21], d: .16, s: 1, w: .75, g: .3 };
export const HAAR = { anna: LANG, jin: LANG, lea: ZOPF, olivia: { ...ZOPF, a: [-.12, .10], b: [-.17, .02], c: [-.17, -.11] }, hanna: BOB, esther: { ...BOB, c: [-.09, -.05] }, selin: { ...BOB, c: [-.08, -.06], w: .7 }, mira: KRAUS, gabriel: { ...KRAUS, w: .6 }, leo: { ...KRAUS, w: .35 } };
// Kleider: r wie stark eine Bahn die Nachbarbahn mitzieht (Rock 1, offene Jacke 0), l lose: Anteil, der sich vom Becken löst, u: unterste Höhe, teile: Stoffarten
export const KLEID = { carla: { r: .62, l: .15, u: .5 }, mira: { r: .6, l: .1, u: .55, teile: [1, 2] }, sofie: { r: .4, l: .3, u: .6 }, jin: { r: .25, l: .5, u: .7 }, hanna: { r: .15, l: .4, u: .7 }, aisha: { r: .15, l: .4, u: .7 }, ivo: { r: .1, l: .45, u: .7 }, fredy: { r: .1, l: .45, u: .7 }, gabriel: { r: .2, l: .3, u: .8 }, selin: { r: .2, l: .3, u: .8 }, tim: { r: .2, l: .3, u: .8 }, dario: { r: .2, l: .3, u: .8 }, olivia: { r: .2, l: .3, u: .6 } };
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), sanft = (a, b, x) => { x = klemm(0, 1, (x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const plaetze = (haar, kleid, tasche) => tasche ? ALLE : kleid ? TASCHE : haar ? SAUM : HAARKN;

/** Gewichte der Punkte auf die gefederten Knochen verteilen. ix und gw (0..255) je Punkt vier; kopf: Ruhelage der Knochen [[x, y, z]…]; art der Tasche: 'schulter', 'hand' oder null */
export function gewichte(pos, teil, ix, gw, kopf, haar, kleid, tasche) {
  const n = teil.length, K = kopf[KOPF], m = K[1] / 1.52, hy = kopf[4][1], xm = kopf[0][0], H = haar && { a: [haar.a[0] * m, K[1] + haar.a[1] * m], b: [haar.b[0] * m, K[1] + haar.b[1] * m], c: [haar.c[0] * m, K[1] + haar.c[1] * m] }, stoff = new Set(kleid?.teile || [1]);
  const setze = (i, neu) => { const l = [...neu].sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((a, e) => a + e[1], 0) || 1; let rest = 255; for (let j = 0; j < 4; j++) { const v = l[j] ? j === l.length - 1 ? rest : Math.min(rest, Math.round(l[j][1] / s * 255)) : 0; rest -= v; ix[i * 4 + j] = l[j] ? l[j][0] : 0; gw[i * 4 + j] = v; } };
  for (let i = 0; i < n; i++) { const t = teil[i] % 16, x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    if (H && (t === 4 || t === 11)) { let w = 0, u = 0;
      if (haar.art === 'rund') { const r = Math.hypot(x - H.a[0], y - H.a[1], z) / m; w = sanft(.085, .17, r) * haar.w; }
      else if (haar.art === 'zopf') { if (x > H.a[0] + .02 * m && y > H.b[1]) continue; w = sanft(H.a[1] + .01, H.b[1], y) * (x < H.a[0] + .03 ? 1 : 0); u = sanft(H.b[1] + .05 * m, H.c[1], y); }
      else { w = sanft(H.a[1], H.b[1], y) * haar.w * (1 - .55 * sanft(-.04, .03, x)); u = sanft(H.b[1] + .03 * m, H.c[1], y); }
      if (w > .004) setze(i, new Map([[KOPF, 1 - w], [HAARKN, w * (1 - u)], [HAARKN + 1, w * u]].filter(e => e[1] > 0))); }
    else if (kleid && stoff.has(t) && y < hy + .10 && y > kleid.u * m && Math.abs(z) < .30) { const N = new Map(), v = sanft(xm - .05, xm + .06, x), los = kleid.l * sanft(hy + .10, hy - .06, y); let da = 0; const dazu = (b, g) => g > 0 && N.set(b, (N.get(b) || 0) + g);
      for (let j = 0; j < 4; j++) { const b = ix[i * 4 + j], g = gw[i * 4 + j] / 255; if (!g) continue; if (b === 4 || b === 5) { da = 1; dazu(SAUM + (b - 4) * 2, g * v); dazu(SAUM + (b - 4) * 2 + 1, g * (1 - v)); } else if (b === 0 && los) { const re = sanft(-.09, .09, z); dazu(0, g * (1 - los)); for (const [k, q] of [[0, 1 - re], [2, re]]) { dazu(SAUM + k, g * los * q * v); dazu(SAUM + k + 1, g * los * q * (1 - v)); } da = 1; } else dazu(b, g); }
      if (da) setze(i, N); }
    else if (tasche && t === 6) { ix.fill(0, i * 4, i * 4 + 4); gw.fill(0, i * 4, i * 4 + 4); ix[i * 4] = TASCHE; gw[i * 4] = 255; } }
}

/** Wer eine Tasche an der rechten Schulter trägt, hält den Arm ein wenig vom Körper weg, damit er nicht in ihr steckt. R (9 je Knochen), P (3 je Knochen) */
const ARM = [18, 22, 24, 27, 28, 30];
export function armFrei(R, P, kopf) {
  const m = kopf[KOPF][1] / 1.52, s = 54, [sy, sz] = [P[s + 1], P[s + 2]]; let w = 0; const huefte = P[1] - kopf[0][1]; // Schulter: Knochen 18
  for (const [b, dick, da] of [[22, .045, .9], [24, .035, 1], [30, .02, 1]]) { const x = P[b * 3], y = P[b * 3 + 1] - huefte, z = P[b * 3 + 2], innen = sanft(-.27, -.17, x) * (1 - sanft(.16, .26, x)) * (1 - sanft(1.10 * m, 1.24 * m, y)), soll = .243 + dick; if (innen <= 0 || z >= soll) continue; const l = Math.hypot(sy - P[b * 3 + 1], z - sz), jetzt = Math.atan2(z - sz, sy - P[b * 3 + 1]), dann = Math.asin(Math.min(.8, (soll - sz) / Math.max(.1, l))); w = Math.max(w, innen * da * klemm(0, .42, dann - jetzt)); }
  if (w < .002) return false; const c = Math.cos(w), n = Math.sin(w); // um die Achse nach vorn: unten geht nach aussen (+z)
  for (const b of ARM) { const r = b * 9, p = b * 3, y = P[p + 1] - sy, z = P[p + 2] - sz; P[p + 1] = sy + c * y + n * z; P[p + 2] = sz - n * y + c * z; for (let j = 0; j < 3; j++) { const a = R[r + 3 + j], e = R[r + 6 + j]; R[r + 3 + j] = c * a + n * e; R[r + 6 + j] = c * e - n * a; } } return true;
}
/** Dasselbe für fertige Knochenlagen (12 Zahlen je Knochen, Ruhelage auf Pose) */
const R_ = new Float32Array(31 * 9), P_ = new Float32Array(31 * 3);
export function armFreiAus(M, kopf) { const holt = [0, ...ARM]; for (const b of holt) for (let k = 0; k < 3; k++) { const e = b * 12 + k * 4; let p = M[e + 3]; for (let j = 0; j < 3; j++) { R_[b * 9 + k * 3 + j] = M[e + j]; p += M[e + j] * kopf[b][j]; } P_[b * 3 + k] = p; } if (!armFrei(R_, P_, kopf)) return; for (const b of ARM) for (let k = 0; k < 3; k++) { const e = b * 12 + k * 4; let t = P_[b * 3 + k]; for (let j = 0; j < 3; j++) { M[e + j] = R_[b * 9 + k * 3 + j]; t -= M[e + j] * kopf[b][j]; } M[e + 3] = t; } }

/** Federung einer Person. schritt rechnet weiter, schreib legt die Knochen (12 Zahlen, zeilenweise, Ruhelage auf Pose) ab */
export function schwung(kopf, haar, kleid, tasche, seite = 1) {
  const K = kopf[KOPF], m = K[1] / 1.52, B = kopf[BRUST], la = haar && [[haar.a[0] * m, K[1] + haar.a[1] * m, 0], [haar.b[0] * m, K[1] + haar.b[1] * m, 0], [haar.c[0] * m, K[1] + haar.c[1] * m, 0]];
  const q = [[0, 0, 0], [0, 0, 0]], v = [[0, 0, 0], [0, 0, 0]], th = [0, 0, 0, 0], tv = [0, 0, 0, 0], ts = [0, 0], tw = [0, 0], Rb = new Float32Array(9), Rm = new Float32Array(9), D = new Float32Array(9), T = [0, 0, 0], A = [0, 0, 0], O = new Float32Array((ALLE - HAARKN) * 12); let neu = true;
  const laenge = la && [0, 1].map(i => Math.hypot(la[i + 1][0] - la[i][0], la[i + 1][1] - la[i][1])), tk = tasche === 'hand' ? 23 : BRUST, tp = tasche && (tasche === 'hand' ? kopf[23] : [kopf[11][0], kopf[15][1] + .07 * m, seite * Math.abs(kopf[15][2]) * .75]); let ha = null, va = null;
  const mal = (R, o, d, out) => { for (let k = 0; k < 3; k++) out[k] = R[o + k * 3] * d[0] + R[o + k * 3 + 1] * d[1] + R[o + k * 3 + 2] * d[2]; return out; };
  /** Drehung, die a auf b legt (beide normiert), mal M, nach aus */
  const legen = (a, b, M, aus) => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0], c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], k = 1 / Math.max(.05, 1 + c); D[0] = c + k * x * x; D[1] = k * x * y - z; D[2] = k * x * z + y; D[3] = k * x * y + z; D[4] = c + k * y * y; D[5] = k * y * z - x; D[6] = k * x * z - y; D[7] = k * y * z + x; D[8] = c + k * z * z; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) aus[i * 3 + j] = D[i * 3] * M[j] + D[i * 3 + 1] * M[3 + j] + D[i * 3 + 2] * M[6 + j]; return aus; };
  const eins = d => { const l = Math.hypot(d[0], d[1], d[2]) || 1; return [d[0] / l, d[1] / l, d[2] / l]; };
  const schreibe = (platz, R, ziel, ruhe) => { const o = (platz - HAARKN) * 12; for (let k = 0; k < 3; k++) { O[o + k * 4] = R[k * 3]; O[o + k * 4 + 1] = R[k * 3 + 1]; O[o + k * 4 + 2] = R[k * 3 + 2]; O[o + k * 4 + 3] = ziel[k] - (R[k * 3] * ruhe[0] + R[k * 3 + 1] * ruhe[1] + R[k * 3 + 2] * ruhe[2]); } };
  /** R, P: Drehung (9) und Ort (3) je Knochen; oy: Höhenversatz; W: { v Tempo voraus, ax, ay, az Beschleunigung der Figur in ihren Achsen, sitz } */
  function schritt(R, P, oy, dt, W = {}) {
    const vor = W.v || 0, ax = W.ax || 0, ay = W.ay || 0, az = W.az || 0;
    if (la) { const kr = KOPF * 9; for (let k = 0; k < 3; k++) T[k] = la[0][k] - K[k]; mal(R, kr, T, A); for (let k = 0; k < 3; k++) A[k] += P[KOPF * 3 + k]; A[1] += oy;
      // Bezug: Kopfdrehung ganz, Kopfneigung nur soweit das Haar steif ist
      const fx = R[kr] , fz = R[kr + 6], l = Math.hypot(fx, fz) || 1, c = fx / l, s = fz / l, Y = [c, 0, -s, 0, 1, 0, s, 0, c], st = haar.s; for (let i = 0; i < 9; i++) Rb[i] = Y[i] * (1 - st) + R[kr + i] * st;
      { const x = eins([Rb[0], Rb[3], Rb[6]]), y0 = [Rb[1], Rb[4], Rb[7]], d = x[0] * y0[0] + x[1] * y0[1] + x[2] * y0[2], y = eins([y0[0] - x[0] * d, y0[1] - x[1] * d, y0[2] - x[2] * d]), z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; for (let k = 0; k < 3; k++) { Rb[k * 3] = x[k]; Rb[k * 3 + 1] = y[k]; Rb[k * 3 + 2] = z[k]; } }
      let von = A; const br = BRUST * 9; for (let i = 0; i < 2; i++) { const Q = q[i], V = v[i], w = haar.f[i], d = 2 * haar.d * w; mal(Rb, 0, [la[i + 1][0] - la[i][0], la[i + 1][1] - la[i][1], 0], T); if (neu) { for (let k = 0; k < 3; k++) { Q[k] = von[k] + T[k]; V[k] = 0; } }
        const wind = haar.art === 'rund' ? .4 : 1.15, a = [-ax * .65 - vor * wind, -ay * .7, -az * .65]; for (let k = 0; k < 3; k++) { V[k] += ((von[k] + T[k] - Q[k]) * w * w - V[k] * d + a[k]) * dt; Q[k] += V[k] * dt; }
        // Länge halten, nicht in Rücken und Schultern
        const fest = () => { let r = eins([Q[0] - von[0], Q[1] - von[1], Q[2] - von[2]]);
          // höchster Ausschlag: Haar schwingt, aber es steht nicht zu Berge
          const zi = eins(T), c = zi[0] * r[0] + zi[1] * r[1] + zi[2] * r[2], g = Math.cos(haar.g ?? .9); if (c < g) { const q = eins([r[0] - zi[0] * c, r[1] - zi[1] * c, r[2] - zi[2] * c]), n = Math.sqrt(1 - g * g); r = [zi[0] * g + q[0] * n, zi[1] * g + q[1] * n, zi[2] * g + q[2] * n]; } for (let k = 0; k < 3; k++) { const n = von[k] + r[k] * laenge[i]; V[k] += (n - Q[k]) / dt * .85; Q[k] = n; } }; fest();
        if (haar.art !== 'rund') { const e = [Q[0] - P[BRUST * 3], Q[1] - oy - P[BRUST * 3 + 1], Q[2] - P[BRUST * 3 + 2]], xt = R[br] * e[0] + R[br + 3] * e[1] + R[br + 6] * e[2], grenze = la[i + 1][0] - B[0] + (haar.art === 'zopf' ? .02 : .006) * m, zu = xt - grenze; if (zu > 0 && haar.b[1] < 0) { const n = [R[br], R[br + 3], R[br + 6]], vn = V[0] * n[0] + V[1] * n[1] + V[2] * n[2]; for (let k = 0; k < 3; k++) { Q[k] -= n[k] * zu; if (vn > 0) V[k] -= n[k] * vn; } } }
        von = Q; }
      const r1 = eins(mal(Rb, 0, [la[1][0] - la[0][0], la[1][1] - la[0][1], 0], T)); legen(r1, eins([q[0][0] - A[0], q[0][1] - A[1], q[0][2] - A[2]]), Rb, Rm); schreibe(HAARKN, Rm, A, la[0]);
      const r2 = eins(mal(Rb, 0, [la[2][0] - la[1][0], la[2][1] - la[1][1], 0], T)); legen(r2, eins([q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]]), Rb, Rm); schreibe(HAARKN + 1, Rm, q[0], la[1]); }
    if (kleid) { const pit = b => Math.atan2(-R[b * 9 + 1], R[b * 9 + 4]), hu = pit(0) * .5, w = 11, d = 2 * .24 * w, bein = [pit(4), pit(5)];
      for (let s = 0; s < 2; s++) { const t = bein[s], an = bein[1 - s], sitz = sanft(.75, 1.15, t), o = OBEN[s];
        // vorn schiebt das Knie den Stoff vor sich her, hinten fällt er zurück und schwingt nach
        const zv = Math.max(t, hu + (Math.max(an, hu) - hu) * kleid.r) + .015, zh = Math.min(t, hu + (Math.min(an, hu) - hu) * kleid.r) - .015 - klemm(0, .16, vor * .028);
        const ziel = [zv * (1 - sitz) + t * sitz, zh * (1 - sitz) + t * sitz]; for (let h = 0; h < 2; h++) { const i = s * 2 + h; if (neu) { th[i] = ziel[h]; tv[i] = 0; } tv[i] += ((ziel[h] - th[i]) * w * w - tv[i] * d - ax * 1.3 + (h ? -1 : 1) * Math.max(0, -ay) * .8) * dt; th[i] += tv[i] * dt; if (h ? th[i] > t : th[i] < t) { th[i] = t; tv[i] = h ? Math.min(0, tv[i]) : Math.max(0, tv[i]); } th[i] = klemm(t - .75, t + .75, th[i]); if (sitz >= 1) { th[i] = t; tv[i] = 0; }
          const u = th[i] - t, c = Math.cos(u), n = Math.sin(u), r = o * 9; for (let j = 0; j < 3; j++) { Rm[j] = c * R[r + j] - n * R[r + 3 + j]; Rm[3 + j] = n * R[r + j] + c * R[r + 3 + j]; Rm[6 + j] = R[r + 6 + j]; } { const w = (s ? 1 : -1) * Math.min(.13, Math.abs(u) * .20), e = Math.cos(w), f = Math.sin(w); for (let j = 0; j < 3; j++) { const p = Rm[3 + j], q = Rm[6 + j]; Rm[3 + j] = e * p + f * q; Rm[6 + j] = e * q - f * p; } } /* wo sich vorn und hinten trennen, steht der Stoff seitlich ab */ schreibe(SAUM + i, Rm, [P[o * 3], P[o * 3 + 1] + oy, P[o * 3 + 2]], kopf[o]); } } }
    if (tasche) { const r = tk * 9; for (let k = 0; k < 3; k++) T[k] = tp[k] - kopf[tk][k]; const a = mal(R, r, T, [0, 0, 0]); for (let k = 0; k < 3; k++) a[k] += P[tk * 3 + k]; a[1] += oy; if (!ha || neu) { ha = a.slice(); va = [0, 0, 0]; }
      // Pendel am Griff: angetrieben von der Beschleunigung der Schulter oder der Hand
      const w = tasche === 'hand' ? 5.2 : 6.2, d = 2 * (tasche === 'hand' ? .30 : .20) * w, L = tasche === 'hand' ? 1.3 : .62; const b = [0, 0]; [0, 2].forEach((k, i) => { const nv = (a[k] - ha[k]) / dt; b[i] = klemm(-14, 14, (nv - va[k]) / dt + (k ? az : ax)); va[k] = nv; ha[k] = a[k]; });
      const kipp = tasche === 'hand' ? 0 : Math.atan2(R[r + 3], R[r]) * .5, yaw = Math.atan2(R[r + 6], R[r]); if (neu) { ts[0] = ts[1] = tw[0] = tw[1] = 0; } tw[0] += ((kipp - ts[0]) * w * w - tw[0] * d - b[0] / L - vor * .15) * dt; ts[0] = klemm(-.6, .6, ts[0] + tw[0] * dt); tw[1] += (-ts[1] * w * w - tw[1] * d - seite * b[1] / L) * dt; ts[1] = klemm(-.05, .22, ts[1] + tw[1] * dt); if (Math.abs(ts[1]) >= .22 || ts[1] <= -.05) tw[1] *= -.2;
      // Drehung: Pendel längs, quer und mit der Schulter um die Hochachse
      const c = Math.cos(ts[0]), s = Math.sin(ts[0]), e = Math.cos(ts[1]), f = -seite * Math.sin(ts[1]), g = Math.cos(yaw), h = Math.sin(yaw), X = [c, -s, 0, s, c, 0, 0, 0, 1], Z = [1, 0, 0, 0, e, -f, 0, f, e], Y = [g, 0, -h, 0, 1, 0, h, 0, g], ma = (p, q) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(p[i * 3] * q[j] + p[i * 3 + 1] * q[3 + j] + p[i * 3 + 2] * q[6 + j]); return o; }; schreibe(TASCHE, ma(X, ma(Z, Y)), a, tp); }
    neu = false; }
  return { schritt, O, q, th, ts, neu() { neu = true; } };
}
