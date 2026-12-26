// Figuren: 24 Personen in drei Genauigkeitsstufen, ein gemeinsamer Werkstoff, Bewegung aus einer Textur mit Knochenmatrizen,
// dazu die eigene Figur (Nummer EIGEN), frei gemischt aus Kleidung, Gesicht und Frisur dieser Personen (eigen.js).
// Daten: data/menschen.txt und data/leute/*.webp aus bau/leute.py und bau/bewegung.py
import * as THREE from 'three';
import { GLSL_LICHT } from './licht.js';
import { FLUR_LICHT } from './flur.js';
import { leutebild } from './leutebild.js';
import { mische } from './eigen.js';
import { haltung } from './haltung.js';
import { einsetzen } from './tasche.js';
import { HAAR, KLEID, HAARKN, TASCHE, ALLE, plaetze, gewichte, schwung, armFrei, armFreiAus } from './weich.js';
const TRAGEN = { anna: 'schulter', carla: 'schulter', esther: 'schulter', ivo: 'hand' }, NOETIG = [0, 4, 5, 9, 20, 23]; // Vorlagen der Taschen; Knochen, an denen Weiches hängt
const STUFE = [11, 38];                 // bis hier volle, dann mittlere, danach grobe Figur (Meter)
const FERN_NAMEN = ['anna', 'beat', 'carla', 'esther', 'gabriel', 'marc', 'sofie', 'olivia']; // grobe Stufe nur aus wenigen Grundfiguren, spart Zeichenaufrufe

// Haltungen am Steuer: für jede Figur eigens gelöst, damit Hände und Füsse auch bei Gross und Klein am Fahrzeug sitzen.
// Alle Masse ab Sitzfläche (Sattel, Sitz) in Metern: x voraus, y hoch, z rechts. Der Lenkeinschlag läuft von -1 (links) bis 1.
const rund = (o, r, w, neig) => [o[0] - r * Math.cos(w) * neig, o[1] + r * Math.cos(w) * Math.sqrt(1 - neig * neig), o[2] + r * Math.sin(w)];
const PEDAL = [.17, -.66], GRIFF = [.375, .055, .268], KOPF = [.605, -.255], amLenker = (s, l) => { const a = l * .42, x = GRIFF[0] - KOPF[0], z = s * GRIFF[2], c = Math.cos(a), n = Math.sin(a); return [KOPF[0] + x * c - z * n, GRIFF[1], x * n + z * c]; };
const tritt = (s, w) => [PEDAL[0] + s * .17 * Math.cos(w) - .10, PEDAL[1] + s * .17 * Math.sin(w) + .105 + .02 * s * Math.cos(w), s * .135];
const amRad = (s, l, o, r) => rund(o, r, s * 1.35 + l * 1.7 * (s * l > 0 ? .75 : 1), .42);
const RITT = {
  velo: { n: 16, fps: 16, ding: 0, neig: .20, hand: (s, u) => amLenker(s, 0), fuss: (s, u) => tritt(s, -u * 6.28319), elle: [-.45, -.6, .55], hd: [.86, -.42, -.06] },
  velo_links: { n: 16, fps: 16, neig: .20, hand: (s, u) => amLenker(s, -1), fuss: (s, u) => tritt(s, -u * 6.28319), elle: [-.45, -.6, .55], hd: [.86, -.42, -.06] },
  velo_rechts: { n: 16, fps: 16, neig: .20, hand: (s, u) => amLenker(s, 1), fuss: (s, u) => tritt(s, -u * 6.28319), elle: [-.45, -.6, .55], hd: [.86, -.42, -.06] },
  velo_halt: { n: 1, fps: 1, neig: .14, hand: s => amLenker(s, 0), fuss: s => s > 0 ? tritt(1, .5) : [.10, -.80, -.36], elle: [-.45, -.6, .55], hd: [.86, -.42, -.06], seite: -.10 },
  auto: { n: 8, fps: 8, neig: -.20, hand: (s, u) => amRad(s, u * 2 - 1, [.535, .34, 0], .17), fuss: s => [.82, -.24, s * .13], elle: [-.2, -.8, .5], hd: [.80, .30, -.28], fl: .35 },
  boot: { n: 8, fps: 8, neig: .16, hand: (s, u) => amRad(s, u * 2 - 1, [.70, .22, 0], .17), fuss: s => [.55, -.22, s * .16], elle: [-.2, -.8, .5], hd: [.90, .05, -.22], fl: .1 } };
// Arme neu geführt, alles andere aus der Aufnahme `auf`: Geige spielen, einen grossen Kopf oder einen Kasten vor sich tragen.
// Masse in Metern ab Schulterhöhe zwischen den Schultern: x voraus, y hoch, z rechts.
export const GEIGE = { kinn: [.085, .045, -.115], hals: [.80, .10, -.59], breit: [.585, -.09, .806] }; // Kinnhalter, Richtung des Halses, Strichrichtung
const strich = u => { const w = Math.sin(u * 6.28319), k = .34 + .23 * w; return GEIGE.kinn.map((v, i) => v + GEIGE.hals[i] * .175 + GEIGE.breit[i] * k + (i === 1 ? .055 : 0)); };
const FUEHRUNG = {
  geige: { auf: 'warten', n: 32, fps: 22, hand: (s, u) => s < 0 ? GEIGE.kinn.map((v, i) => v + GEIGE.hals[i] * .54 + (i === 1 ? -.03 : 0)) : strich(u), elle: s => s < 0 ? [.1, -1, -.05] : [-.15, -.75, .7], hd: s => s < 0 ? [.45, .75, .35] : [.55, -.25, -.75], neig: [.10, -.32] },
  tragen: { auf: 'warten', hand: s => [.40, -.30, s * .35], elle: s => [-.35, -.8, s * .45], hd: s => [.80, .1, -s * .25] },
  geh_tragen: { auf: 'geh1', hand: s => [.40, -.30, s * .35], elle: s => [-.35, -.8, s * .45], hd: s => [.80, .1, -s * .25] },
  renn_tragen: { auf: 'renn', hand: s => [.42, -.28, s * .35], elle: s => [-.35, -.8, s * .45], hd: s => [.80, .1, -s * .25] } };
/** Drehungen liegen als Unterschiede von Bild zu Bild vor, je Zahlenreihe hintereinander, tiefes und hohes Byte getrennt (bau/leute.py, sparsam) */
function entpacke(b, zeilen, spalten) { const o = new Int16Array(zeilen * spalten), n = o.length; for (let s = 0, i = 0; s < spalten; s++) for (let z = 0, v = 0; z < zeilen; z++, i++) { v = (v + (b[i] | b[n + i] << 8)) << 16 >> 16; o[z * spalten + s] = v; } return o; }
function knochenbild(J, B, erste) {
  for (const k in FUEHRUNG) { const c = FUEHRUNG[k], b = J.clips[c.auf]; c.n ??= b.n; c.fps ??= b.fps; c.ab = b.ab; c.bn = b.n; c.schritt = b.schritt; }
  // Vorwärtskinematik je Figur und Bild; Füsse werden auf den Boden gestellt
  const nb = J.knochen.length, n0 = J.bildzeilen ?? J.zeilen, nq = J.zeilen, nz = n0 + [...Object.values(RITT), ...Object.values(FUEHRUNG)].reduce((a, c) => a + c.n + 1, 0), NB = J.figuren.reduce((a, f) => { f.spalte = a; f.weich = plaetze(HAAR[f.name], KLEID[f.name], TRAGEN[f.name]); return a + f.weich; }, 0), W = NB * 3, D = new Uint16Array(W * nz * 4), half = THREE.DataUtils.toHalfFloat, QG = J.dreh.map(o => entpacke(new Uint8Array(B, o, nq * nb * 8), nq, nb * 4)), HG = J.huefte.map(o => new Float32Array(B, o, nq * 3)), I = Object.fromEntries(J.knochen.map((k, i) => [k, i]));
  const R = new Float32Array(nb * 9), P = new Float32Array(nb * 3), E = J.eltern, art = []; for (const k in J.clips) { const c = J.clips[k]; for (let i = 0; i <= c.n; i++) art[c.ab + i] = c; }
  { let z = n0; for (const k in RITT) { const c = RITT[k]; J.clips[k] = { ab: z, n: c.n, fps: c.fps, schritt: [0, 0], art: 'fahr', ding: 0 }; z += c.n + 1; } for (const k in FUEHRUNG) { const c = FUEHRUNG[k]; J.clips[k] = { ab: z, n: c.n, fps: c.fps, schritt: c.schritt, art: 'gefuehrt', ding: 0, auf: c.auf }; z += c.n + 1; } }
  // Drehung, die Richtung a auf b legt, dazu ein Drall um b; zeilenweise 3x3
  const ZW = new Float32Array(9), nn = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], pkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // Glied ausrichten: Richtung ra der Ruhehaltung nach d, Beugeachse der Ruhehaltung rb nach e
  const rahmen = (m, ra, rb, d, e) => { const a = nn(ra), n = nn(kreuz(a, rb)), b = kreuz(n, a), D = nn(d), N = nn(kreuz(D, e)), E = kreuz(N, D); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[m * 9 + i * 3 + j] = D[i] * a[j] + E[i] * b[j] + N[i] * n[j]; };
  const mass = f => (a, b) => Math.hypot(...[0, 1, 2].map(k => f.kopf[a][k] - f.kopf[b][k])); for (const f of J.figuren) { const d = mass(f); f.bein = d(I.LeftUpLeg, I.LeftLeg) + d(I.LeftLeg, I.LeftFoot); }
  const offen = [], ERSATZ = [20, 20, 4, 4, 5, 5]; /** Eine Person rechnen. Beim Start nur, wer sofort gebraucht wird; die übrigen folgen nach dem Menü */
  const rechne = n => { const f = J.figuren[n]; if (f.tief) return;
    const q = QG[f.g], hu = HG[f.g], H = f.kopf, d = mass(f);
    // Bodenpunkte: Ferse, Ballen, Spitze je Fuss
    const FP = ['Left', 'Right'].flatMap((s, k) => { const a = I[s + 'Foot'], b = I[s + 'ToeBase'], z = f.zehe[k]; return [[a, H[a][0] - .055, 0, H[a][2]], [b, H[b][0], 0, H[b][2]], [b, z[0], 0, z[2]]]; });
    const tief = f.tief = new Float32Array(Math.max(nz, nq)), lage = r => {
      for (let b = 0; b < nb; b++) { const o = (r * nb + b) * 4; let x = q[o] / 32767, y = q[o + 1] / 32767, z = q[o + 2] / 32767, w = q[o + 3] / 32767; const l = Math.hypot(x, y, z, w) || 1; x /= l; y /= l; z /= l; w /= l; const m = b * 9;
        R[m] = 1 - 2 * (y * y + z * z); R[m + 1] = 2 * (x * y - z * w); R[m + 2] = 2 * (x * z + y * w); R[m + 3] = 2 * (x * y + z * w); R[m + 4] = 1 - 2 * (x * x + z * z); R[m + 5] = 2 * (y * z - x * w); R[m + 6] = 2 * (x * z - y * w); R[m + 7] = 2 * (y * z + x * w); R[m + 8] = 1 - 2 * (x * x + y * y);
        const e = E[b], p = b * 3; if (e < 0) { P[0] = hu[r * 3] * f.bein; P[1] = H[0][1]; P[2] = hu[r * 3 + 2] * f.bein; } else { const g = e * 9, dx = H[b][0] - H[e][0], dy = H[b][1] - H[e][1], dz = H[b][2] - H[e][2]; for (let k = 0; k < 3; k++) P[p + k] = P[e * 3 + k] + R[g + k * 3] * dx + R[g + k * 3 + 1] * dy + R[g + k * 3 + 2] * dz; } } };
    for (let r = 0; r < nq; r++) { lage(r); let m = 9; for (const [b, x, y, z] of FP) { const dx = x - H[b][0], dy = y - H[b][1], dz = z - H[b][2]; m = Math.min(m, P[b * 3 + 1] + R[b * 9 + 3] * dx + R[b * 9 + 4] * dy + R[b * 9 + 5] * dz); }
      tief[r] = m; if (art[r].art === 'lauf') tief[r] = m; }
    for (const k in J.clips) { const c = J.clips[k]; if (c.art !== 'lauf') continue; let m = 9, y0 = 9; for (let i = 0; i <= c.n; i++) y0 = Math.min(y0, hu[(c.ab + i) * 3 + 1]); for (let i = 0; i <= c.n; i++) m = Math.min(m, tief[c.ab + i] + (hu[(c.ab + i) * 3 + 1] - y0) * f.bein); for (let i = 0; i <= c.n; i++) tief[c.ab + i] = m - (hu[(c.ab + i) * 3 + 1] - y0) * f.bein; }
    const ort = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], ab = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], ruhe = (a, b) => ab(H[b], H[a]);
    const folge = b => { const e = E[b], g = e * 9, d = ruhe(e, b); for (let k = 0; k < 3; k++) P[b * 3 + k] = P[e * 3 + k] + R[g + k * 3] * d[0] + R[g + k * 3 + 1] * d[1] + R[g + k * 3 + 2] * d[2]; };
    const glied = (o, u, h, ziel, pol, rb) => { const a = ort(o), l1 = d(o, u), l2 = d(u, h); let v = ab(ziel, a), L = Math.hypot(...v), w = nn(v); L = Math.max(Math.abs(l1 - l2) + .02, Math.min(l1 + l2 - .004, L)); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), q = pkt(pol, w), p = nn([pol[0] - w[0] * q, pol[1] - w[1] * q, pol[2] - w[2] * q]), K = [0, 1, 2].map(i => a[i] + w[i] * x + p[i] * y), Z = [0, 1, 2].map(i => a[i] + w[i] * L);
      rahmen(o, ruhe(o, u), rb, ab(K, a), p); rahmen(u, ruhe(u, h), rb, ab(Z, K), p); folge(u); folge(h); };
    /** Haltung am Steuer: Rumpf aus der sitzenden Aufnahme, Arme und Beine nach den Griffen und Pedalen gelöst */
    const reite = (c, i) => { lage(J.clips.sitz_ruhig.ab); const u = i / c.n, w = -c.neig - Math.max(0, 1.7 - f.hoehe) * (c.neig > 0 ? .8 : .3), C = Math.cos(w), S = Math.sin(w), se = c.seite || 0;
      for (let b = 0; b < nb; b++) { const kf = /Neck|Head/.test(J.knochen[b]) ? .25 : /Hip|Lower/.test(J.knochen[b]) ? .55 : 1, C = Math.cos(w * kf), S = Math.sin(w * kf), m = b * 9; for (let j = 0; j < 3; j++) { const x = R[m + j], y = R[m + 3 + j]; R[m + j] = C * x - S * y; R[m + 3 + j] = S * x + C * y; } }
      const gr = f.hoehe / 1.72; P[0] = 0; P[1] = .095 * gr; P[2] = 0; for (let b = 1; b < nb; b++) folge(b);
      for (const [sn, s] of [['Left', -1], ['Right', 1]]) { const A = I[sn + 'Arm'], F = I[sn + 'ForeArm'], G = I[sn + 'Hand'], O = I[sn + 'UpLeg'], K = I[sn + 'Leg'], X = I[sn + 'Foot'], Y = I[sn + 'ToeBase'], hd = nn([c.hd[0], c.hd[1], c.hd[2] * s]), g = c.hand(s, u), hl = .085 * gr;
        glied(A, F, G, [g[0] - hd[0] * hl, g[1] - hd[1] * hl + .015, g[2] - hd[2] * hl], [c.elle[0], c.elle[1], c.elle[2] * s], [-.6, -.1, .8 * s]);
        for (const k of [sn + 'Hand', sn + 'FingerBase', sn + 'HandFinger1', sn[0] + 'Thumb']) rahmen(I[k], ruhe(G, I[sn + 'HandFinger1']), [.75, .25, .1 * s], hd, [0, k.endsWith('Finger1') ? 1 : 1, 0]);
        if (c.neig > -.5) { const q = I[sn + 'HandFinger1'], w = nn([hd[0] * .35, -.9, hd[2]]); folge(I[sn + 'FingerBase']); rahmen(q, ruhe(I[sn + 'FingerBase'], q), [.75, .25, .1 * s], w, [1, 0, 0]); } folge(I[sn + 'FingerBase']); folge(I[sn + 'HandFinger1']); folge(I[sn[0] + 'Thumb']);
        const z = c.fuss(s, u); glied(O, K, X, z, [1, .5, .10 * s], [1, 0, 0]); const n = c.fl || (sn === 'Left' && se ? 0 : -.12), CC = Math.cos(n), SS = Math.sin(n); for (const k of [X, Y]) { R.set([CC, -SS, 0, SS, CC, 0, 0, 0, 1], k * 9); } folge(Y); } };
    /** Arme und Hände nach Zielpunkten, die mit dem Brustkorb mitgehen */
    const fuehre = (c, i) => { const r = c.ab + Math.round(i / c.n * c.bn) % (c.bn + 1); lage(c.auf === 'warten' && c.fps === 22 ? c.ab : r); const u = i / c.n, gr = f.hoehe / 1.72, a = ort(I.LeftArm), b = ort(I.RightArm), m = [0, 1, 2].map(k => (a[k] + b[k]) / 2);
      if (c.neig) { const [vor, seit] = c.neig, C = Math.cos(-vor), S = Math.sin(-vor), D2 = Math.cos(-seit), T = Math.sin(-seit); for (const k of ['Neck1', 'Head']) { const g = I[k] * 9; for (let j = 0; j < 3; j++) { let x = R[g + j], y = R[g + 3 + j], z = R[g + 6 + j]; const y1 = D2 * y - T * z, z1 = T * y + D2 * z; y = y1; z = z1; R[g + j] = C * x - S * y; R[g + 3 + j] = S * x + C * y; R[g + 6 + j] = z; } } folge(I.Head); }
      for (const [sn, s] of [['Left', -1], ['Right', 1]]) { const A = I[sn + 'Arm'], F = I[sn + 'ForeArm'], G = I[sn + 'Hand'], hd = nn(c.hd(s)), hl = .085 * gr, g = c.hand(s, u);
        glied(A, F, G, [0, 1, 2].map(k => m[k] + g[k] * gr - hd[k] * hl), c.elle(s), [-.6, -.1, .8 * s]);
        for (const k of [sn + 'Hand', sn + 'FingerBase', sn + 'HandFinger1', sn[0] + 'Thumb']) rahmen(I[k], ruhe(G, I[sn + 'HandFinger1']), [.75, .25, .1 * s], hd, [0, 1, 0]); folge(I[sn + 'FingerBase']); folge(I[sn + 'HandFinger1']); folge(I[sn[0] + 'Thumb']); }
      return tief[r]; };
    const zeileRitt = []; for (const k in RITT) for (let i = 0; i <= RITT[k].n; i++) zeileRitt.push([RITT[k], i]); for (const k in FUEHRUNG) for (let i = 0; i <= FUEHRUNG[k].n; i++) zeileRitt.push([FUEHRUNG[k], i]);
    const NN = NOETIG.length, MR = f.weich > nb && new Float32Array(nz * NN * 12);
    for (let r = 0; r < nz; r++) { let ab_ = 0; if (r < n0) { lage(r); ab_ = tief[r]; } else { const z = zeileRitt[r - n0]; if (z[0].auf) ab_ = fuehre(...z); else reite(...z); } if (TRAGEN[f.name] === 'schulter') armFrei(R, P, H); if (MR) NOETIG.forEach((b, i) => { const o = (r * NN + i) * 12; for (let k = 0; k < 9; k++) MR[o + k] = R[b * 9 + k]; MR[o + 9] = P[b * 3]; MR[o + 10] = P[b * 3 + 1] - ab_; MR[o + 11] = P[b * 3 + 2]; }); for (let b = 0; b < nb; b++) { const g = b * 9, h = H[b]; for (let k = 0; k < 3; k++) { const o = (r * W + (f.spalte + b) * 3 + k) * 4, a = R[g + k * 3], c = R[g + k * 3 + 1], e = R[g + k * 3 + 2]; D[o] = half(a); D[o + 1] = half(c); D[o + 2] = half(e); D[o + 3] = half(P[b * 3 + k] - (a * h[0] + c * h[1] + e * h[2]) - (k === 1 ? ab_ : 0)); } }
      if (MR) for (let b = nb; b < f.weich; b++) { const e = ERSATZ[b - nb] || (f.name === 'ivo' ? 23 : 9), v = (r * W + (f.spalte + e) * 3) * 4; D.copyWithin((r * W + (f.spalte + b) * 3) * 4, v, v + 12); } } // bis das Weiche gerechnet ist, folgt es starr
    if (MR) offen.push(() => {
    // Haar, Säume, Tasche: jede Aufnahme erst einschwingen lassen, dann Bild für Bild ablegen
    const s = schwung(H, HAAR[f.name], KLEID[f.name], TRAGEN[f.name], f.name === 'ivo' ? -1 : 1), stell = (r, u) => { const a = r * NN * 12, d = NN * 12; for (let i = 0; i < NN; i++) for (let k = 0, b = NOETIG[i]; k < 12; k++) { const o = a + i * 12 + k, v = MR[o] + (u ? (MR[o + d] - MR[o]) * u : 0); if (k < 9) R[b * 9 + k] = v; else P[b * 3 + k - 9] = v; } };
    for (const k in J.clips) { const c = J.clips[k]; if (c.ab + c.n >= nz) continue; const m = Math.max(1, Math.ceil(40 / c.fps)), dt = 1 / c.fps / m, W_ = { v: { velo: 4.5, velo_links: 4.5, velo_rechts: 4.5, boot: 4 }[k] ?? c.schritt[f.g] * f.bein * c.fps / c.n }; let fremd = 0; for (let i = 0; i < NN * 12; i++) fremd = Math.max(fremd, Math.abs(MR[c.ab * NN * 12 + i] - MR[(c.ab + c.n) * NN * 12 + i])); const vor = Math.min(c.n, Math.ceil(1.3 * c.fps));
      s.neu(); for (let i = -vor; i <= c.n; i++) { for (let j = i === -vor ? m : 1; j <= m; j++) { const t = i - 1 + j / m, q = t < 0 ? fremd > .25 ? 0 : t + c.n : t, r = Math.min(c.n, Math.floor(q)); stell(c.ab + r, r < c.n ? q - r : 0); s.schritt(R, P, 0, dt, W_); }
        if (c.art === 'sitz' && TRAGEN[f.name] === 'hand') { const o = (TASCHE - HAARKN) * 12; s.O.fill(0, o, o + 12); s.O[o] = s.O[o + 5] = s.O[o + 10] = 1; s.O[o + 3] = .06; s.O[o + 7] = -.752; s.O[o + 11] = .31; } // beim Sitzen steht die Mappe neben dem Fuss
        if (i >= 0) for (let b = nb; b < f.weich; b++) for (let k = 0; k < 12; k++) D[((c.ab + i) * W + (f.spalte + b) * 3) * 4 + k] = half(s.O[(b - nb) * 12 + k]); } }
    });
  }; for (const n of erste) rechne(n);
  const t = new THREE.DataTexture(D, W, nz, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; t.userData = { QG, HG, rechne, offen }; return t;
}

function werkstoff(U, bild, kn, zeit, kne, hals) {
  const dazu = k => ({ uKn: { value: k }, uKg: { value: new THREE.Vector2(1 / k.image.width, 1 / k.image.height) }, uUhr: zeit }), uA = dazu(kn), uE = dazu(kne);
  const kopf = `#include <common>
    attribute vec4 knIx,knGw,bew,normal4; attribute float teil; attribute vec4 tA; attribute vec3 tB,tC,tD; uniform highp sampler2D uKn; uniform vec2 uKg; uniform float uUhr; varying vec3 vTon; varying vec2 vBi; varying float vTl; flat varying float vEb;
    mat4 knM(float k,float z){ float x=(mod(bew.w,2048.)+k)*3.; vec2 s=uKg; float y=(z+.5)*s.y; vec4 a=texture2D(uKn,vec2((x+.5)*s.x,y)),b=texture2D(uKn,vec2((x+1.5)*s.x,y)),c=texture2D(uKn,vec2((x+2.5)*s.x,y)); return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.); }
    mat4 haltung(float z){ return knM(knIx.x,z)*knGw.x+knM(knIx.y,z)*knGw.y+knM(knIx.z,z)*knGw.z+knM(knIx.w,z)*knGw.w; }
    mat4 skM; float tl0; void stelle(){ tl0=mod(teil,16.); skM=haltung(bew.x); if(bew.z>.01)skM=skM*(1.-bew.z)+haltung(bew.y)*bew.z; float d=floor(bew.w/2048.); if((tl0>8.5&&tl0<9.5&&d!=1.)||(tl0>9.5&&tl0<10.5&&d!=2.))skM*=0.; }
    // Kopf zum Gegenüber drehen: um die Achse des Halses, unten im Hals weich auslaufend
    vec2 kdr; vec3 hals; void kopf_(){ float g=0.; for(int i=0;i<4;i++){ float k=knIx[i]; g+=knGw[i]*(k==20.||k==31.?1.:k==32.?.7:k==17.?.62:k==12.?.30:0.); } float w=tA.w*g; kdr=vec2(cos(w),sin(w)); mat4 m=knM(12.,bew.x); if(bew.z>.01)m=m*(1.-bew.z)+knM(12.,bew.y)*bew.z; hals=(m*vec4(${hals.map(v => v.toFixed(4)).join()},1.)).xyz; }
    vec3 kd(vec3 p){ return vec3(kdr.x*p.x+kdr.y*p.z,p.y,kdr.x*p.z-kdr.y*p.x); }
    // Lidschlag alle paar Sekunden, Mundbewegung beim Reden
    vec3 miene(vec3 p){ float h=fract(dot(tA.xyz+tB*1.7+tD,vec3(3.1,5.7,9.2))+bew.w*.37),t=fract(uUhr/(2.6+h*2.4)+h),lid=max(0.,1.-abs(t-.5)*26.); if(normal4.w>.02)p+=vec3(.0015,-.0098,0.)*normal4.w*min(1.,lid*1.6); else if(normal4.w<-.02&&floor(bew.w/2048.)==3.)p+=vec3(-.002,-.0075,0.)*-normal4.w*max(0.,sin(uUhr*9.+h*40.)*sin(uUhr*3.7+h*9.)); return p; }`;
  const patch = (s, tiefe, u) => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', kopf).replace('#include <begin_vertex>', `${tiefe ? 'stelle();' : ''} vec3 transformed=(skM*vec4(miene(position),1.)).xyz; if(tA.w!=0.){ kopf_(); transformed=hals+kd(transformed-hals); }
    { float lo=0.; for(int i=0;i<4;i++)lo+=knGw[i]*(knIx[i]==32.?1.:knIx[i]==31.?.35:0.); if(lo>0.){ vec3 o=instanceMatrix[3].xyz; float b=sin(uUhr*1.1+o.x*.31+o.z*.23)*.5+.5; b=b*b*(.6+.4*sin(uUhr*5.3+o.x+position.y*9.)); vec2 w=vec2(dot(instanceMatrix[0].xz,vec2(.8,.6)),dot(instanceMatrix[2].xz,vec2(.8,.6)))*b*.028; w.x=min(w.x,0.); transformed.xz+=w*lo; } } /* ein Luftzug in den Spitzen */ vTl=tl0; vEb=floor(teil/16.); vBi=uv; vTon=tl0==1.?tA.xyz:tl0==2.?tB:tl0==3.||tl0==4.||tl0==11.?tD:tl0==6.?tC:vec3(-1.);`);
    if (!tiefe) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'stelle(); vec3 objectNormal=mat3(skM)*normal4.xyz; if(tA.w!=0.){ kopf_(); objectNormal=kd(objectNormal); }'); };
  const bau = (B_, u) => { const m = new THREE.MeshStandardMaterial({ roughness: .85, alphaTest: .30, side: THREE.DoubleSide, alphaToCoverage: true });
  m.onBeforeCompile = s => { patch(s, false, u); s.uniforms.uFarb = { value: B_.farb }; s.uniforms.uNorm = { value: B_.norm }; s.uniforms.uNight = U.uNight; s.uniforms.tLicht = U.tLicht; s.uniforms.uTor = U.uTor; s.uniforms.uTorB = U.uTorB; s.uniforms.uTief = U.uTief ??= { value: 1 }; s.uniforms.uUnten = U.uUnten ??= { value: 0 };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWl;').replace('#include <project_vertex>', '#include <project_vertex>\nvWl=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform highp sampler2DArray uFarb,uNorm; varying vec3 vTon;varying vec2 vBi;varying float vTl;flat varying float vEb;uniform float uNight;varying vec3 vWl;uniform vec4 uTor,uTorB;uniform float uTief,uUnten;' + GLSL_LICHT + FLUR_LICHT)
      .replace('#include <map_fragment>', `float tl=floor(vTl+.5); vec4 fb=texture(uFarb,vec3(vBi,vEb)),nb_=texture(uNorm,vec3(vBi,vEb)); bool ding=tl>5.5&&tl<10.5;
        float mk=tl==11.?1.:ding?0.:clamp(fb.a*2.-1.,0.,1.),hautig=ding||tl==11.||tl==4.?0.:clamp(nb_.a*2.-1.,0.,1.),haarig=tl==11.||tl==4.?1.:tl==3.?mk:0.;
        vec3 fa=fb.rgb; if(vTon.x>=0.&&mk>0.){ float li=dot(fa,vec3(.2126,.7152,.0722)); fa=mix(fa,min(vTon*li,vec3(.92)),mk); } if(tl==11.)diffuseColor.a=min(1.,fb.a*1.25);
        if(tl==6.)fa=vBi.y>.5?vec3(.55,.47,.32):vTon*.8*vBi.x*(.35+.65*vBi.x); else if(tl==7.)fa=vec3(.012,.014,.018); else if(tl==8.||tl==9.)fa=vec3(.03); else if(tl==10.)fa=vec3(.86,.84,.80); diffuseColor.rgb=fa;`)
      .replace('#include <normal_fragment_maps>', `if(!ding&&tl!=5.){ vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition); vec2 s0=dFdx(vBi),s1=dFdy(vBi); vec3 N_=normal,a_=cross(q1,N_),b_=cross(N_,q0),T_=a_*s0.x+b_*s1.x,B2=a_*s0.y+b_*s1.y; float dt=max(dot(T_,T_),dot(B2,B2)); if(dt>0.){ float sk=inversesqrt(dt); vec2 r=(nb_.xy*2.-1.004)*(haarig>.5?.9:1.15); r.y=-r.y; normal=normalize(T_*r.x*sk+B2*r.y*sk+N_*sqrt(max(.05,1.-dot(r,r)))); } }`)
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n if(gl_FragColor.a>.9)gl_FragColor.a=2.;') // Merkmal für die Glättung, siehe bild.js
      .replace('#include <roughnessmap_fragment>', 'float glz=ding?0.:nb_.b; float roughnessFactor=tl==5.?.06:tl==7.?.10:tl==9.?.15:tl==10.?.6:tl==8.?.45:tl==6.?(vBi.y>.5?.24:.58):mix(mix(clamp(.88-glz*1.1,.28,.9),clamp(.60-glz*.75,.36,.62),hautig),.46,haarig);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // Haut: Licht dringt ein, die Schattengrenze wird weich und warm; Haar: breiter Glanzstreifen, sonst gedämpft
        { float hl=dot(reflectedLight.directDiffuse,vec3(.33))/(dot(diffuseColor.rgb,vec3(.33))+.02); float saum=smoothstep(0.,.35,hl)*(1.-smoothstep(.35,1.3,hl)); reflectedLight.directDiffuse*=1.+hautig*vec3(.30,.02,-.05)*saum; reflectedLight.indirectDiffuse*=1.+hautig*vec3(.10,.01,-.02); reflectedLight.directSpecular*=tl==11.?.16:mix(1.,.45,haarig); reflectedLight.indirectSpecular*=mix(1.,.35,haarig); }
        if(uUnten>.5&&vWl.y<7.4){ vec3 nw=normalize((vec4(normal,0.)*viewMatrix).xyz); reflectedLight.directDiffuse=vec3(0.); reflectedLight.directSpecular*=0.; reflectedLight.indirectSpecular*=.35; reflectedLight.indirectDiffuse=diffuseColor.rgb*vec3(1.,.96,.89)*uTief*(.50+.52*smoothstep(-.7,1.,nw.y)+.16*dot(nw,vec3(.5,0.,.6))); }`)
      .replace('#include <emissivemap_fragment>', `float rand_=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.); totalEmissiveRadiance+=hautig*diffuseColor.rgb*vec3(1.1,.55,.40)*(.02+.07*rand_)*(1.-.8*uNight); totalEmissiveRadiance+=diffuseColor.rgb*lichtBei(vWl,vec3(0.),1.)*uNight*.42+diffuseColor.rgb*flurLicht(vWl,normalize((vec4(normal,0.)*viewMatrix).xyz))*1.5; if(uUnten>.5&&vWl.y<7.4)totalEmissiveRadiance*=0.;`); };
  m.customProgramCacheKey = () => 'mensch'; return m; };
  const schatten = u => { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); d.onBeforeCompile = s => patch(s, true, u); d.customProgramCacheKey = () => 'menschT'; return d; }; return [bau(bild, uA), schatten(uA), bau(bild.eigen, uE), schatten(uE)];
}

export async function menschen({ scene, U, daten, renderer, mobil = false, max = 60, zuerst = [] }) {
  const B = daten.buffer.slice(daten.byteOffset, daten.byteOffset + daten.byteLength), n0 = new Uint32Array(B, 0, 1)[0], J = JSON.parse(new TextDecoder().decode(new Uint8Array(B, 4, n0))), A = B.slice(4 + n0), FERN = FERN_NAMEN.map(n => J.figuren.findIndex(f => f.name === n)), erste = [...new Set([...zuerst, ...FERN])], kn = knochenbild(J, A, erste), N = J.figuren.length, EIGEN = N, zeit = { value: 0 };
  for (const k of ['red1', 'red2', 'sitz_red']) J.clips[k].ding = 3; // beim Reden bewegt sich der Mund
  const bild = leutebild(renderer, J.figuren, { mobil }), bilder = bild.lade(erste), rest = async () => { await bilder; const l = [...J.figuren.keys()].filter(i => !erste.includes(i)); const pause = () => new Promise(r => setTimeout(r, 25)), o = kn.userData.offen, weich = async () => { while (o.length) { o.shift()(); await pause(); } }; for (const i of l) { kn.userData.rechne(i); await pause(); } await weich(); kn.needsUpdate = true; await bild.lade(l); }; // zuerst die Grundfiguren; der Rest kommt nach dem Menü und wird bis dahin von ihnen vertreten
  const ED = new Float32Array(ALLE * 3 * 4 * 4), kne = new THREE.DataTexture(ED, ALLE * 3, 4, THREE.RGBAFormat, THREE.FloatType); kne.needsUpdate = true; // eigene Figur: je gezeichnetes Bild eine Zeile Knochen
  const mat = werkstoff(U, bild, kn, zeit, kne, J.figuren[0].kopf[J.knochen.indexOf('Neck')]), HA = haltung(J, kn.userData.QG, kn.userData.HG), ROH = [], lies = (T, o, n) => new T(A, o, n);
  /** Feinste Stufe einer Person, für die eigene Figur */
  const liesNetz = (i, st) => { const s = J.figuren[i].stufen[st], p = lies(Int16Array, s.v[0], s.n * 3), no = lies(Int8Array, s.v[1], s.n * 4), uv = lies(Uint16Array, s.v[2], s.n * 2), o = { pos: Float32Array.from(p, v => v * J.pos), no: new Float32Array(s.n * 3), zu: new Float32Array(s.n), uv: Float32Array.from(uv, v => v / 65535), teil: lies(Uint8Array, s.v[3], s.n), ix: lies(Uint8Array, s.v[4], s.n * 4), gw: lies(Uint8Array, s.v[5], s.n * 4), idx: new Uint16Array(A, s.i, s.d), kopf: J.figuren[i].kopf.flat() }, wie = st < 2 && TRAGEN[J.figuren[i].name]; for (let j = 0; j < s.n; j++) { for (let a = 0; a < 3; a++) o.no[j * 3 + a] = no[j * 4 + a] / 127; o.zu[j] = no[j * 4 + 3] / 127; if (o.teil[j] === 6) { o.uv[j * 2] = 1; o.uv[j * 2 + 1] = 0; } } return wie ? { ...einsetzen(o, J.figuren[i].name, st ? 0 : 1), kopf: o.kopf } : o; }, roh = i => ROH[i] ||= liesNetz(i, 0);
  const netz = (g, m, w, schatten, tw = mat[1]) => { const I = Object.fromEntries([['tA', 4], ['tB', 3], ['tC', 3], ['tD', 3], ['bew', 4]].map(([k, c]) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(m * c), c); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return [k, b]; }));
    const o = new THREE.InstancedMesh(g, w, m); o.customDepthMaterial = tw; o.count = 0; o.visible = false; o.frustumCulled = false; o.castShadow = schatten; o.receiveShadow = true; o.userData.regt = true; o.layers.enable(1); scene.add(o); return { o, I, n: 0, m }; };
  const S = J.figuren.map((f, fi) => f.stufen.map((s, st) => { if (st === 2 && !FERN.includes(fi)) return null;
    const g = new THREE.InstancedBufferGeometry(), q = st ? liesNetz(fi, st) : roh(fi), n = q.teil.length, no = new Int8Array(n * 4), ix = q.ix.slice(), gw = q.gw.slice(); for (let i = 0; i < n; i++) { for (let a = 0; a < 3; a++) no[i * 4 + a] = Math.round(q.no[i * 3 + a] * 127); no[i * 4 + 3] = Math.round(q.zu[i] * 127); }
    if (st < 2 && f.weich > HAARKN) gewichte(q.pos, q.teil, ix, gw, f.kopf, HAAR[f.name], KLEID[f.name], TRAGEN[f.name]); if (st === 0) f.teile = new Set(q.teil);
    g.setAttribute('position', new THREE.BufferAttribute(q.pos, 3)); g.setAttribute('normal4', new THREE.BufferAttribute(no, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(Uint16Array.from(q.uv, v => Math.round(v * 65535)), 2, true)); g.setAttribute('teil', new THREE.BufferAttribute(Float32Array.from(q.teil, v => v + 16 * fi), 1)); g.setAttribute('knIx', new THREE.BufferAttribute(ix, 4)); g.setAttribute('knGw', new THREE.BufferAttribute(gw, 4, true)); g.setIndex(new THREE.BufferAttribute(q.idx, 1));
    return netz(g, st === 2 ? max * 6 : max, mat[0], st < 2); }));
  for (const f of J.figuren) f.bunt = Object.fromEntries(['ober', 'hose', 'haar'].filter(k => f.farbe[k + 'F']).map(k => [k, new THREE.Color(...f.farbe[k + 'F'])])); // mittlere Farbe, wenn in der Ferne eine ähnliche Figur einspringt
  // --- Eigene Figur: Netz und Bild entstehen neu, wenn man sie umgestaltet
  const EG = { ...J.figuren[0], name: 'eigen', nr: 0 }; S.push([netz(new THREE.InstancedBufferGeometry(), 4, mat[2], true, mat[3])]); let fertig_ = false, zuletzt = ''; const FE = { s: null, t: 0, dt: 0, erst: true, R: new Float32Array(HAARKN * 9), P: new Float32Array(HAARKN * 3), x: 0, y: 0, z: 0, v: [0, 0, 0], a: [0, 0, 0] };
  /** w: { k Kleidung, g Gesicht, h Frisur, ton Hautton oder null, ding Vorlage der Tasche, brille Vorlage der Brille } */
  async function gestalte(w) {
    const sl = [w.k, w.g, w.h, w.ding, w.sack, w.brille].join(); if (sl !== zuletzt) { zuletzt = sl; if (!J.figuren[w.k].tief) { kn.userData.rechne(w.k); kn.needsUpdate = true; } const q = mische(roh, w.k, w.g, w.h, w), g = new THREE.InstancedBufferGeometry(), n = q.teil.length, no = new Int8Array(n * 4); for (let i = 0; i < n; i++) { const l = Math.hypot(q.no[i * 3], q.no[i * 3 + 1], q.no[i * 3 + 2]) || 1; for (let a = 0; a < 3; a++) no[i * 4 + a] = q.no[i * 3 + a] / l * 127; no[i * 4 + 3] = q.zu[i] * 127; }
      const na = i => J.figuren[i]?.name, wh = HAAR[na(w.h)], wk = KLEID[na(w.k)], wt = !w.sack && w.ding !== null && w.ding !== undefined ? TRAGEN[na(w.ding)] : null; q.ix = Uint8Array.from(q.ix); q.gw = Uint8Array.from(q.gw); gewichte(q.pos, q.teil, q.ix, q.gw, J.figuren[w.k].kopf, wh, wk, wt); const feder = schwung(J.figuren[w.k].kopf, wh, wk, wt, wt === 'hand' ? -1 : 1);
      g.setAttribute('position', new THREE.Float32BufferAttribute(q.pos, 3)); g.setAttribute('normal4', new THREE.BufferAttribute(no, 4, true)); g.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2)); g.setAttribute('teil', new THREE.Float32BufferAttribute(q.teil, 1)); g.setAttribute('knIx', new THREE.BufferAttribute(q.ix, 4)); g.setAttribute('knGw', new THREE.BufferAttribute(q.gw, 4, true)); g.setIndex(q.idx);
      const s = S[EIGEN][0], alt = s.o.geometry; for (const k in s.I) g.setAttribute(k, s.I[k]); Object.assign(EG, J.figuren[w.k], { name: 'eigen', nr: w.k, teile: new Set(q.teil) }); FE.s = feder; FE.erst = true; FE.arm = wt === 'schulter'; s.neu = g; s.weg = alt; }
    const da = async fein => { if (!await bild.setzeZusammen(w.k, w.g, w.h, w.ton, fein)) return; const s = S[EIGEN][0]; if (s.neu) { s.o.geometry = s.neu; s.weg?.dispose(); s.neu = null; } fertig_ = true; };
    if (!fertig_) await da(false); await da(true).catch(e => console.warn('Feines Bild fehlt', e)); }
  const fernzu = J.figuren.map((f, i) => FERN.includes(i) ? i : FERN.reduce((b, k) => { const g = J.figuren[k], w = h => Math.abs(h.g - f.g) * 3 + Math.abs(h.hoehe - f.hoehe) * 4 + Math.abs(h.farbe.ober - f.farbe.ober) + Math.abs(h.farbe.ton[0] - f.farbe.ton[0]) * 2; return w(g) < w(J.figuren[b]) ? k : b; }, FERN[0]));
  // Farbwunsch auf die mittlere Helligkeit des Stoffs beziehen; ohne Wunsch bleibt das Bild, wie es ist
  const ton = (f, k, c, A_, o) => { if (!c) { A_[o] = -1; return; } const m = 1 / Math.max(.012, f.farbe[k] ?? .1); A_[o] = c.r * m; A_[o + 1] = c.g * m; A_[o + 2] = c.b * m; };
  const M = new THREE.Matrix4(), C = J.clips, zeile = (c, t) => { const n = c.n, f = ((t * c.fps) % n + n) % n; return c.ab + f; };
  const nb = J.knochen.length, KD = kn.image.data, KW = kn.image.width, vonHalb = THREE.DataUtils.fromHalfFloat, spalte = f => f === EIGEN ? EG.nr : f;
  /** Lage eines Knochens in der Figur (Ruhelage auf Pose), damit Hut, Geige oder Sack an Kopf und Händen sitzen */
  function knochen(f, name, clip, t, o) { if (f === EIGEN && eigen) return holM(eigen, J.knochen.indexOf(name), o); const q = zeile(C[clip], t), r = Math.floor(q), u = q - r, b = J.knochen.indexOf(name), at = (z, k, i) => vonHalb(KD[(z * KW + (J.figuren[spalte(f)].spalte + b) * 3 + k) * 4 + i]), v = []; for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) v.push(at(r, k, i) * (1 - u) + (u ? at(r + 1, k, i) * u : 0)); return o.set(...v, 0, 0, 0, 1); }
  // Eigene Figur: Haltung aus haltung.js oder, am Steuer, aus dem Knochenbild; m: 12 Zahlen je Knochen, zeilenweise
  const ausBild = (c, t, o) => { const q = zeile(C[c], t), r = Math.floor(q), u = q - r, a = (r * KW + J.figuren[EG.nr].spalte * 3) * 4, d = KW * 4; for (let i = 0; i < nb * 12; i++) o[i] = vonHalb(KD[a + i]) * (1 - u) + (u ? vonHalb(KD[a + d + i]) * u : 0); return o; }, mA = new Float32Array(nb * 12), mB = new Float32Array(nb * 12), mT = new THREE.Matrix4(), mU = new THREE.Matrix4(), holM = (a, b, o) => o.set(a[b * 12], a[b * 12 + 1], a[b * 12 + 2], a[b * 12 + 3], a[b * 12 + 4], a[b * 12 + 5], a[b * 12 + 6], a[b * 12 + 7], a[b * 12 + 8], a[b * 12 + 9], a[b * 12 + 10], a[b * 12 + 11], 0, 0, 0, 1); let eigen = null;
  const gemischt = (c1, t1, c2, t2, m) => { ausBild(c1, t1, mA); if (c2 && m > .001) { ausBild(c2, t2, mB); for (let i = 0; i < mA.length; i++) mA[i] += (mB[i] - mA[i]) * m; } return mA; };
  /** Haltung der eigenen Figur rechnen, danach setze mit haltung = true. L: Schichten { c, t, w, arm }; Clips mit geführten Armen (tragen) nehmen ihre Arme aus dem Knochenbild */
  function stelleEigen(L, W) { FE.dt += W.dt || 0; const gef = L.filter(q => C[q.c].auf), m = HA.rechne(J.figuren[EG.nr], L.map(q => C[q.c].auf ? { ...q, c: C[q.c].auf } : q), W); if (gef.length) { const [a, b] = gef; gemischt(a.c, a.t, b?.c, b?.t, b ? b.w : 0); holM(m, HA.spine, mT).multiply(holM(mA, HA.spine, mU).invert()); for (const i of HA.ARM) { const e = holM(mA, i, mU).premultiply(mT).elements; for (let z = 0; z < 3; z++) for (let s = 0; s < 4; s++) m[i * 12 + z * 4 + s] = e[s * 4 + z]; } } if (FE.arm) armFreiAus(m, J.figuren[EG.nr].kopf); eigen = m; return m; }
  /** Haar, Saum und Tasche der eigenen Figur: Beschleunigung aus dem Weg in der Welt, in Achsen der Figur */
  function federe(m, x, y, z, a, o) { const F = FE, s = F.s; if (!s) return; let dt = F.dt || zeit.value - F.t; F.dt = 0; if (dt > .0005 || dt < 0 || F.erst) { const weit = F.erst || Math.hypot(x - F.x, y - F.y, z - F.z) > 3 || dt > .5 || dt < 0; F.erst = false; if (weit) { s.neu(); F.v.fill(0); F.a.fill(0); dt = .016; F.x = x; F.y = y; F.z = z; }
      const kb = 1 - Math.exp(-dt * 14), h = Math.min(.05, dt); [[x, F.x], [y, F.y], [z, F.z]].forEach(([n, l], i) => { const v = (n - l) / dt, al = F.v[i]; F.v[i] += (v - al) * kb; F.a[i] = Math.max(-16, Math.min(16, (F.v[i] - al) / dt)); }); F.t = zeit.value; F.x = x; F.y = y; F.z = z;
      const H = J.figuren[EG.nr].kopf, c = Math.cos(a), q = Math.sin(a), W = { v: c * F.v[0] - q * F.v[2], ax: c * F.a[0] - q * F.a[2], ay: F.a[1] * .6, az: q * F.a[0] + c * F.a[2] }; for (const b of NOETIG) for (let k = 0; k < 3; k++) { const e = b * 12 + k * 4; let p = m[e + 3]; for (let j = 0; j < 3; j++) { F.R[b * 9 + k * 3 + j] = m[e + j]; p += m[e + j] * H[b][j]; } F.P[b * 3 + k] = p; }
      const n = Math.ceil(h / .017); for (let i = 0; i < n; i++) s.schritt(F.R, F.P, 0, h / n, W); }
    ED.set(s.O, o + HAARKN * 12); }
  let schauW = 0, nah_ = [], vorher = [], bewegt = [];
  return { /** Netz der eigenen Figur, um sie kurz auszublenden */ get eigenes() { return S[EIGEN][0].o; }, netze: f => S[f].filter(Boolean).map(s => s.o), J, roh, clips: C, knochen, stelleEigen, halt: HA, figuren: [...J.figuren, EG], N, EIGEN, gestalte, bilder, rest, bild, zeit, schritt: (f, c) => C[c].schritt[J.figuren[spalte(f)].g] * J.figuren[spalte(f)].bein, // N: Zahl der Personen ohne die eigene

    /** Kopfdrehung (links positiv) für den nächsten Aufruf von setze */
    schau(w) { schauW = Math.max(-1.25, Math.min(1.25, w)); },
    /** Natürliches Tempo einer Gangart (m/s) */
    tempo: (f, c) => { const k = J.figuren[spalte(f)], q = C[c]; return q.schritt[k.g] * k.bein / (q.dauer ? q.dauer[k.g] : q.n / q.fps); },
    /** steil, quer: Steigung unter der Figur längs und quer, die Füsse folgen ihr. Eigene Figur: quer = true nimmt die Haltung aus stelleEigen.
        f Figur, Ort, Drehung a (+x voraus), g Grösse, clip und Zeit in Sekunden, k [Oberteil, Hose, Tasche, Haar], clip2/t2/mix zum Überblenden */
    setze(cam, f, x, y, z, a, g, clip, t, k, clip2, t2, mix = 0, lage = null, steil = 0, quer = 0) {
      const e = Math.hypot(cam.x - x, cam.y - y - 1, cam.z - z); let st = e < STUFE[0] ? 0 : e < STUFE[1] ? 1 : 2, h = st === 2 ? fernzu[f] : f; if (f === EIGEN) { st = 0; h = f; if (!fertig_) return; } else if (bild.da[h] !== 1) { h = fernzu[f]; if (bild.da[h] !== 1) return; } if (e < 16 && !lage && f !== EIGEN) nah_.push([f, x, y, z, e]); const s = S[h][st]; if (s.n >= s.m) return; const i = s.n++, c = Math.cos(a) * g, q = Math.sin(a) * g, E = s.o.instanceMatrix.array, o = i * 16;
      E[o] = c; E[o + 1] = steil * g; E[o + 2] = -q; E[o + 3] = 0; E[o + 4] = 0; E[o + 5] = g; E[o + 6] = 0; E[o + 7] = 0; E[o + 8] = q; E[o + 9] = quer * g; E[o + 10] = c; E[o + 11] = 0; E[o + 12] = x; E[o + 13] = y; E[o + 14] = z; E[o + 15] = 1;
      if (lage) lage.toArray(E, o); const F_ = h === EIGEN ? EG : J.figuren[h]; const fremd = h !== f && J.figuren[f].bunt; ton(F_, 'ober', k[0] || fremd && fremd.ober, s.I.tA.array, i * 4); s.I.tA.array[i * 4 + 3] = f === EIGEN || st === 2 ? 0 : schauW; schauW = 0; ton(F_, 'hose', k[1] || fremd && fremd.hose, s.I.tB.array, i * 3); k[2].toArray(s.I.tC.array, i * 3); ton(F_, 'haar', k[3] || fremd && fremd.haar, s.I.tD.array, i * 3); const b = s.I.bew.array; const ding = 2048 * (clip2 && mix > .5 ? C[clip2].ding : C[clip].ding);
      if (h === EIGEN) { const m = quer === true ? eigen : gemischt(clip, t, clip2, t2, mix); if (quer !== true && FE.arm) armFreiAus(m, J.figuren[EG.nr].kopf); ED.set(m, i * ALLE * 12); federe(m, x, y, z, a, i * ALLE * 12); kne.needsUpdate = true; b[i * 4] = i; b[i * 4 + 1] = b[i * 4 + 2] = 0; b[i * 4 + 3] = ding; if (quer === true) E[o + 1] = E[o + 9] = 0; else eigen = null; return; }
      b[i * 4] = zeile(C[clip], t); b[i * 4 + 1] = clip2 ? zeile(C[clip2], t2) : 0; b[i * 4 + 2] = mix; b[i * 4 + 3] = J.figuren[h].spalte + ding; },
    /** Die nächsten Personen und ihr Weg seit dem letzten Bild, damit die Glättung sie nicht verwischt */
    bewegte: () => bewegt, fertig() { nah_.sort((a, b) => a[4] - b[4]); nah_.length = Math.min(nah_.length, 24); for (const p of nah_) { let w = .36, v = null; for (const q of vorher) if (q[0] === p[0]) { const d = (q[1] - p[1]) ** 2 + (q[3] - p[3]) ** 2; if (d < w) { w = d; v = q; } } p.push(v ? p[1] - v[1] : 0, v ? p[2] - v[2] : 0, v ? p[3] - v[3] : 0); } bewegt = vorher = nah_; nah_ = [];
      for (const l of S) for (const s of l) if (s) { s.o.count = s.n; s.o.visible = s.n > 0; if (s.n) for (const a of [s.o.instanceMatrix, ...Object.values(s.I)]) { a.clearUpdateRanges(); a.addUpdateRange(0, s.n * a.itemSize); a.needsUpdate = true; } s.n = 0; } } };
}
