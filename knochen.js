// Bewegungen als Bild voller Knochenmatrizen: je Figur Spalten, je Aufnahme und Zeitpunkt eine Zeile. Reines Rechnen ohne three.js,
// damit es auch im eigenen Faden läuft (gebietfaden.js). Die ersten Figuren rechnet der Hauptfaden, den Rest der zweite Prozessorkern.
import { HAAR, KLEID, HAARKN, TASCHE, plaetze, schwung, armFrei } from './weich.js';
export const TRAGEN = { anna: 'schulter', carla: 'schulter', esther: 'schulter', ivo: 'hand' }; // Vorlagen der Taschen
export const NOETIG = [0, 4, 5, 9, 20, 23]; // Knochen, an denen Weiches hängt
/** 16-Bit-Kommazahl, gleiche Tabelle wie THREE.DataUtils.toHalfFloat */
const HF = new Float32Array(1), HI = new Uint32Array(HF.buffer), HB = new Uint32Array(512), HS = new Uint32Array(512);
for (let i = 0; i < 256; i++) { const e = i - 127; const [b, s] = e < -27 ? [0, 24] : e < -14 ? [0x0400 >> -e - 14, -e - 1] : e <= 15 ? [e + 15 << 10, 13] : e < 128 ? [0x7c00, 24] : [0x7c00, 13]; HB[i] = b; HB[i | 256] = b | 0x8000; HS[i] = HS[i | 256] = s; }
export const halb = v => { HF[0] = v > 65504 ? 65504 : v < -65504 ? -65504 : v; const f = HI[0], e = f >> 23 & 0x1ff; return HB[e] + ((f & 0x007fffff) >> HS[e]); };
/** Kopf der Datei menschen.txt lesen */
export const lesen = d => { const n = new Uint32Array(d, 0, 1)[0]; return [JSON.parse(new TextDecoder().decode(new Uint8Array(d, 4, n))), d.slice(4 + n)]; };
/** Im eigenen Faden: Figuren l rechnen, auch ihr Weiches. Je Figur gehen nur ihre Spalten zurück. weichVon: im Hauptfaden schon gerechnet, nur das Weiche fehlt noch */
export function figuren(d, l, weichVon, gib) {
  const [J, B] = lesen(d), K = knochenbild(J, B, []); for (const i of [...weichVon, ...l]) { const f = J.figuren[i]; K.rechne(i); while (K.offen.length) K.offen.shift()();
    const b = f.weich * 12, S = new Uint16Array(b * K.nz); for (let r = 0; r < K.nz; r++) { const o = (r * K.W + f.spalte * 3) * 4; S.set(K.D.subarray(o, o + b), r * b); } gib({ i, S, tief: f.tief }, [S.buffer]); }
}

// Haltungen am Steuer: für jede Figur eigens gelöst, damit Hände und Füsse auch bei Gross und Klein am Fahrzeug sitzen.
// Alle Masse ab Sitzfläche (Sattel, Sitz) in Metern: x voraus, y hoch, z rechts. Der Lenkeinschlag läuft von -1 (links) bis 1.
const rund = (o, r, w, neig) => [o[0] - r * Math.cos(w) * neig, o[1] + r * Math.cos(w) * Math.sqrt(1 - neig * neig), o[2] + r * Math.sin(w)];
const PEDAL = [.17, -.66], GRIFF = [.375, .055, .268], KOPF = [.605, -.255], amLenker = (s, l) => { const a = l * .42, x = GRIFF[0] - KOPF[0], z = s * GRIFF[2], c = Math.cos(a), n = Math.sin(a); return [KOPF[0] + x * c - z * n, GRIFF[1], x * n + z * c]; };
const tritt = (s, w) => [PEDAL[0] + s * .17 * Math.cos(w) - .10, PEDAL[1] + s * .17 * Math.sin(w) + .105 + .02 * s * Math.cos(w), s * .135];
const amRad = (s, l, o, r) => rund(o, r, s * 1.35 + l * 1.7 * (s * l > 0 ? .75 : 1), .42);
const zeigt = seite => ({ n: 16, fps: 16, neig: .14, hand: (s, u) => s === seite ? [.16, .47, s * .80] : amLenker(s, 0), fuss: (s, u) => tritt(s, -u * 6.28319), elle: s => s === seite ? [-.3, -.8, .1] : [-.45, -.6, .55], hd: s => s === seite ? [.12, -.05, .99] : [.86, -.42, -.06] });
const RITT = {
  velo: { n: 16, fps: 16, ding: 0, neig: .20, hand: (s, u) => amLenker(s, 0), fuss: (s, u) => tritt(s, -u * 6.28319), elle: [-.45, -.6, .55], hd: [.86, -.42, -.06] },
  velo_links: { n: 16, fps: 16, neig: .20, hand: (s, u) => amLenker(s, -1), fuss: (s, u) => tritt(s, -u * 6.28319), elle: [-.45, -.6, .55], hd: [.86, -.42, -.06] },
  velo_rechts: { n: 16, fps: 16, neig: .20, hand: (s, u) => amLenker(s, 1), fuss: (s, u) => tritt(s, -u * 6.28319), elle: [-.45, -.6, .55], hd: [.86, -.42, -.06] },
  velo_zeigl: zeigt(-1), velo_zeigr: zeigt(1), // Handzeichen beim Abbiegen, die andere Hand bleibt am Lenker
  velo_halt: { n: 1, fps: 1, neig: .14, hand: s => amLenker(s, 0), fuss: s => s > 0 ? tritt(1, .5) : [.10, -.80, -.36], elle: [-.45, -.6, .55], hd: [.86, -.42, -.06], seite: -.10 },
  auto: { n: 8, fps: 8, neig: -.20, hand: (s, u) => amRad(s, u * 2 - 1, [.535, .34, 0], .17), fuss: s => [.82, -.24, s * .13], elle: [-.2, -.8, .5], hd: [.80, .30, -.28], fl: .35 },
  // Auf der Picknickdecke (Paket 71): eine Hand stützt hinten, die andere ruht auf dem Knie oder führt den Becher
  picknick: { n: 40, fps: 8, neig: -.24, hand: (s, u) => s < 0 ? [-.30, .055, -.27] : [.36 + .02 * Math.sin(u * 6.28319), .40, .15], fuss: s => s < 0 ? [.62, .075, -.13] : [.47, .075, .15], elle: s => s < 0 ? [-.8, -.1, .5] : [-.3, -.7, .6], hd: s => s < 0 ? [-.35, -.55, .4] : [.75, -.5, -.2], fl: .05 },
  picknick_trinken: { n: 48, fps: 8, neig: -.18, hand: (s, u) => { if (s < 0) return [-.28, .055, -.27]; const g = weich01((u - .15) / .2) * (1 - weich01((u - .5) / .2)); return [.34 - .17 * g, .34 + .33 * g, .22 - .13 * g]; }, fuss: s => s < 0 ? [.50, .075, -.15] : [.66, .075, .12], elle: s => s < 0 ? [-.8, -.1, .5] : [-.2, -.7, .7], hd: s => s < 0 ? [-.35, -.55, .4] : [.45, .35, -.6], fl: .05 },
  boot: { n: 8, fps: 8, neig: .16, hand: (s, u) => amRad(s, u * 2 - 1, [.70, .22, 0], .17), fuss: s => [.55, -.22, s * .16], elle: [-.2, -.8, .5], hd: [.90, .05, -.22], fl: .1 } };
// Arme neu geführt, alles andere aus der Aufnahme `auf`: Geige spielen, einen grossen Kopf oder einen Kasten vor sich tragen.
// Masse in Metern ab Schulterhöhe zwischen den Schultern: x voraus, y hoch, z rechts.
export const GEIGE = { kinn: [.085, .045, -.115], hals: [.80, .10, -.59], breit: [.585, -.09, .806] }; // Kinnhalter, Richtung des Halses, Strichrichtung
const strich = u => { const w = Math.sin(u * 6.28319), k = .34 + .23 * w; return GEIGE.kinn.map((v, i) => v + GEIGE.hals[i] * .175 + GEIGE.breit[i] * k + (i === 1 ? .055 : 0)); };
const FUEHRUNG = {
  geige: { auf: 'warten', n: 32, fps: 22, hand: (s, u) => s < 0 ? GEIGE.kinn.map((v, i) => v + GEIGE.hals[i] * .54 + (i === 1 ? -.03 : 0)) : strich(u), elle: s => s < 0 ? [.1, -1, -.05] : [-.15, -.75, .7], hd: s => s < 0 ? [.45, .75, .35] : [.55, -.25, -.75], neig: [.10, -.32] },
  tragen: { auf: 'warten', hand: s => [.40, -.30, s * .35], elle: s => [-.35, -.8, s * .45], hd: s => [.80, .1, -s * .25] },
  geh_tragen: { auf: 'geh1', hand: s => [.40, -.30, s * .35], elle: s => [-.35, -.8, s * .45], hd: s => [.80, .1, -s * .25] },
  renn_tragen: { auf: 'renn', hand: s => [.42, -.28, s * .35], elle: s => [-.35, -.8, s * .45], hd: s => [.80, .1, -s * .25] },
  // Arbeit auf der Strasse (Paket 69). beuge: Rumpf nach vorn, tiefe: Hüfte tiefer bei stehenden Füssen, beides über u
  wischen: { auf: 'warten', n: 34, fps: 22, beuge: u => .20 + .05 * Math.sin(u * 6.28319), hand: (s, u) => amStiel(s, [.20, -.20, -.03], .72 * Math.sin(u * 6.28319) + .16, .53, .44), elle: s => [-.25, -.8, s * .55], hd: s => [.62, -.45, -s * .4] },
  rechen: { auf: 'warten', n: 38, fps: 22, beuge: u => .20 + .12 * Math.cos(u * 6.28319), hand: (s, u) => { const w = Math.cos(u * 6.28319); return amStiel(s, [.17 + .10 * w, -.20, -.04], .08, .54 + .18 * w, .46); }, elle: s => [-.3, -.8, s * .5], hd: s => [.62, -.45, -s * .4] },
  giessen: { auf: 'warten', n: 30, fps: 10, beuge: () => .14, hand: (s, u) => s > 0 ? [.40, -.40 + .015 * Math.sin(u * 6.28319), .10 + .10 * Math.sin(u * 6.28319)] : [.06, -.53, -.24], elle: s => [-.4, -.8, s * .4], hd: s => s > 0 ? [.75, -.55, -.1] : [.15, -.98, 0] },
  // Kleine Szenen (Paket 71): Kugel aus dem Handgelenk legen, Krümel streuen, eine Figur ziehen
  alphorn: { auf: 'warten', n: 24, fps: 8, beuge: u => .03 + .02 * Math.sin(u * 6.28319), hand: (s, u) => s > 0 ? [.36, .05, .05] : [.58, -.07, -.05], elle: s => [-.1, -.9, s * .5], hd: s => [.75, .15, -s * .35], neig: [.06, 0] },
  leute_tanz: { auf: 'tanz1', n: 67, fps: 7.444 }, leute_jubeln: { auf: 'jubeln', n: 37, fps: 7.4 },
  handorgel: { auf: 'sitz_ruhig', n: 26, fps: 13.68, hand: (s, u) => { const w = .5 - .5 * Math.cos(u * 6.28319); return [.27 + .02 * w, -.30 - .02 * w, s * (.17 + .13 * w)]; }, elle: s => [-.35, -.6, s * .75], hd: s => [.55, .1, -s * .75] },
  boule: { auf: 'warten', n: 34, fps: 22, beuge: u => .30 * Math.sin(Math.min(1, u / .85) * 3.14159), tiefe: u => .13 * Math.sin(Math.min(1, u / .85) * 3.14159), hand: (s, u) => { if (s < 0) return [.02, -.52, -.24]; const r = weich01(u / .38), v = weich01((u - .40) / .24), z = weich01((u - .72) / .28); return [.06 - .44 * r + (.94 * v) * (1 - z) + .38 * v * z * .0 + .38 * z, -.55 + .14 * r + .46 * v * (1 - z) - .14 * z, .22]; }, elle: s => [-.5, -.8, s * .3], hd: (s, u) => s > 0 ? [.55, -.6 + .9 * weich01((u - .4) / .24) * (1 - weich01((u - .72) / .28)), -.05] : [.15, -.95, .05] },
  streuen: { auf: 'warten', n: 34, fps: 22, beuge: () => .12, hand: (s, u) => { if (s < 0) return [.24, -.33, -.10]; const g = weich01((u - .32) / .22) * (1 - weich01((u - .68) / .3)); return [.26 + .32 * g, -.30 + .02 * g + .05 * Math.sin(Math.min(1, u / .3) * 3.14), -.03 + .28 * g]; }, elle: s => [-.4, -.8, s * .45], hd: (s, u) => s < 0 ? [.65, -.1, .45] : [.8, -.25, .05] },
  sitz_zug: { auf: 'sitz_ruhig', n: 36, fps: 20, hand: (s, u) => { if (s < 0) return [.30, -.46, -.17]; const g = weich01(u / .34) * (1 - weich01((u - .68) / .32)); return [.30 + .24 * g, -.46 + .19 * g + .06 * Math.sin(Math.max(0, Math.min(1, (u - .34) / .34)) * 3.14), .17 - .10 * g]; }, elle: s => [-.4, -.75, s * .5], hd: s => [.8, -.45, -s * .12] },
  heben: { auf: 'warten', n: 25, fps: 20, beuge: u => .85 * glocke(u), tiefe: u => .20 * glocke(u), hand: (s, u) => { const g = glocke(u), e = weich01(u); return [.05 + .32 * e + .02 * g, -.56 + .26 * e - .24 * g, s * (.22 - .03 * g)]; }, elle: s => [-.35, -.8, s * .45], hd: (s, u) => [.25 + .55 * weich01(u), -.8 + .9 * weich01(u), -s * .2] },
  packen: { auf: 'warten', n: 25, fps: 20, beuge: u => .80 * glocke(u), tiefe: u => .20 * glocke(u), hand: (s, u) => { const g = glocke(u); return s > 0 ? [.05 + .27 * g, -.56 - .08 * g, .23 - .10 * g] : [.05 + .16 * g, -.56 + .10 * g, -.22 + .02 * g]; }, elle: s => [-.4, -.7, s * .5], hd: () => [.25, -.96, 0] },
  werfen: { auf: 'warten', n: 30, fps: 20, beuge: u => .22 * Math.sin(Math.min(1, u / .8) * 3.14159), hand: (s, u) => { const w = u < .34 ? -weich01(u / .34) : u < .60 ? -1 + 2.1 * weich01((u - .34) / .26) : 1.1 * (1 - weich01((u - .60) / .40)); return s > 0 ? [.05 + (w > 0 ? .46 : .30) * w, -.56 + .52 * Math.max(0, w) + .10 * Math.max(0, -w), .22 - .08 * Math.max(0, w)] : [.05 - .14 * w, -.54, -.25]; }, elle: s => [-.35, -.75, s * .5], hd: s => [.45, -.85, 0] } };
const weich01 = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, glocke = u => weich01(u / .42) * (1 - weich01((u - .52) / .48));
/** Zwei Hände an einem Stiel: links oben, rechts um l weiter unten. w Richtung zur Seite, q Neigung (Sinus) */
const amStiel = (s, o, w, q, l) => s < 0 ? o : [o[0] + l * q * Math.cos(w), o[1] - l * Math.sqrt(1 - q * q), o[2] + l * q * Math.sin(w)];
/** Drehungen liegen als Unterschiede von Bild zu Bild vor, je Zahlenreihe hintereinander, tiefes und hohes Byte getrennt (bau/leute.py, sparsam) */
function entpacke(b, zeilen, spalten) { const o = new Int16Array(zeilen * spalten), n = o.length; for (let s = 0, i = 0; s < spalten; s++) for (let z = 0, v = 0; z < zeilen; z++, i++) { v = (v + (b[i] | b[n + i] << 8)) << 16 >> 16; o[z * spalten + s] = v; } return o; }
export function knochenbild(J, B, erste) {
  for (const k in FUEHRUNG) { const c = FUEHRUNG[k], b = J.clips[c.auf]; c.n ??= b.n; c.fps ??= b.fps; c.ab = b.ab; c.bn = b.n; c.schritt = b.schritt; }
  // Vorwärtskinematik je Figur und Bild; Füsse werden auf den Boden gestellt
  const nb = J.knochen.length, n0 = J.bildzeilen ?? J.zeilen, nq = J.zeilen, nz = n0 + [...Object.values(RITT), ...Object.values(FUEHRUNG)].reduce((a, c) => a + c.n + 1, 0), NB = J.figuren.reduce((a, f) => { f.spalte = a; f.weich = plaetze(HAAR[f.name], KLEID[f.name], TRAGEN[f.name]); return a + f.weich; }, 0), W = NB * 3, D = new Uint16Array(W * nz * 4), half = halb, QG = J.dreh.map(o => entpacke(new Uint8Array(B, o, nq * nb * 8), nq, nb * 4)), HG = J.huefte.map(o => new Float32Array(B, o, nq * 3)), I = Object.fromEntries(J.knochen.map((k, i) => [k, i]));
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
      for (const [sn, s] of [['Left', -1], ['Right', 1]]) { const A = I[sn + 'Arm'], F = I[sn + 'ForeArm'], G = I[sn + 'Hand'], O = I[sn + 'UpLeg'], K = I[sn + 'Leg'], X = I[sn + 'Foot'], Y = I[sn + 'ToeBase'], hd_ = c.hd.call ? c.hd(s) : c.hd, el_ = c.elle.call ? c.elle(s) : c.elle, hd = nn([hd_[0], hd_[1], hd_[2] * s]), g = c.hand(s, u), hl = .085 * gr;
        glied(A, F, G, [g[0] - hd[0] * hl, g[1] - hd[1] * hl + .015, g[2] - hd[2] * hl], [el_[0], el_[1], el_[2] * s], [-.6, -.1, .8 * s]);
        for (const k of [sn + 'Hand', sn + 'FingerBase', sn + 'HandFinger1', sn[0] + 'Thumb']) rahmen(I[k], ruhe(G, I[sn + 'HandFinger1']), [.75, .25, .1 * s], hd, [0, k.endsWith('Finger1') ? 1 : 1, 0]);
        if (c.neig > -.5) { const q = I[sn + 'HandFinger1'], w = nn([hd[0] * .35, -.9, hd[2]]); folge(I[sn + 'FingerBase']); rahmen(q, ruhe(I[sn + 'FingerBase'], q), [.75, .25, .1 * s], w, [1, 0, 0]); } folge(I[sn + 'FingerBase']); folge(I[sn + 'HandFinger1']); folge(I[sn[0] + 'Thumb']);
        const z = c.fuss(s, u); glied(O, K, X, z, [1, .5, .10 * s], [1, 0, 0]); const n = c.fl || (sn === 'Left' && se ? 0 : -.12), CC = Math.cos(n), SS = Math.sin(n); for (const k of [X, Y]) { R.set([CC, -SS, 0, SS, CC, 0, 0, 0, 1], k * 9); } folge(Y); } };
    /** Arme und Hände nach Zielpunkten, die mit dem Brustkorb mitgehen */
    const fuehre = (c, i) => { const r = c.ab + Math.round(i / c.n * c.bn) % (c.bn + 1); lage(c.auf === 'warten' && (c.fps === 22 || c.beuge) ? c.ab : r); const u = i / c.n, gr = f.hoehe / 1.72;
      if (c.beuge) { const w = -c.beuge(u), tf = (c.tiefe?.(u) || 0) * gr, fu = ['Left', 'Right'].map(k => ort(I[k + 'Foot'])); P[1] -= tf; P[0] -= tf * .45; for (let b = 1; b < nb; b++) { if (/Hip|Leg|Foot|Toe/.test(J.knochen[b])) continue; const kf = /Neck/.test(J.knochen[b]) ? .75 : /Head/.test(J.knochen[b]) ? .6 : J.knochen[b] === 'Spine' ? .55 : 1, C = Math.cos(w * kf), S = Math.sin(w * kf), m = b * 9; for (let j = 0; j < 3; j++) { const x = R[m + j], y = R[m + 3 + j]; R[m + j] = C * x - S * y; R[m + 3 + j] = S * x + C * y; } }
        for (let b = 1; b < nb; b++) folge(b); if (tf > .002) for (const [n, s] of [[0, -1], [1, 1]]) { const k = s < 0 ? 'Left' : 'Right'; glied(I[k + 'UpLeg'], I[k + 'Leg'], I[k + 'Foot'], fu[n], [1, .3, .12 * s], [1, 0, 0]); folge(I[k + 'ToeBase']); } }
      const a = ort(I.LeftArm), b = ort(I.RightArm), m = [0, 1, 2].map(k => (a[k] + b[k]) / 2);
      if (c.neig) { const [vor, seit] = c.neig, C = Math.cos(-vor), S = Math.sin(-vor), D2 = Math.cos(-seit), T = Math.sin(-seit); for (const k of ['Neck1', 'Head']) { const g = I[k] * 9; for (let j = 0; j < 3; j++) { let x = R[g + j], y = R[g + 3 + j], z = R[g + 6 + j]; const y1 = D2 * y - T * z, z1 = T * y + D2 * z; y = y1; z = z1; R[g + j] = C * x - S * y; R[g + 3 + j] = S * x + C * y; R[g + 6 + j] = z; } } folge(I.Head); }
      if (c.hand) for (const [sn, s] of [['Left', -1], ['Right', 1]]) { const A = I[sn + 'Arm'], F = I[sn + 'ForeArm'], G = I[sn + 'Hand'], hd = nn(c.hd(s, u)), hl = .085 * gr, g = c.hand(s, u);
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
    for (const k in J.clips) { const c = J.clips[k]; if (c.ab + c.n >= nz) continue; const m = Math.max(1, Math.ceil(40 / c.fps)), dt = 1 / c.fps / m, W_ = { v: { velo: 4.5, velo_zeigl: 4.5, velo_zeigr: 4.5, velo_links: 4.5, velo_rechts: 4.5, boot: 4 }[k] ?? c.schritt[f.g] * f.bein * c.fps / c.n }; let fremd = 0; for (let i = 0; i < NN * 12; i++) fremd = Math.max(fremd, Math.abs(MR[c.ab * NN * 12 + i] - MR[(c.ab + c.n) * NN * 12 + i])); const vor = Math.min(c.n, Math.ceil(1.3 * c.fps));
      s.neu(); for (let i = -vor; i <= c.n; i++) { for (let j = i === -vor ? m : 1; j <= m; j++) { const t = i - 1 + j / m, q = t < 0 ? fremd > .25 ? 0 : t + c.n : t, r = Math.min(c.n, Math.floor(q)); stell(c.ab + r, r < c.n ? q - r : 0); s.schritt(R, P, 0, dt, W_); }
        if (c.art === 'sitz' && TRAGEN[f.name] === 'hand') { const o = (TASCHE - HAARKN) * 12; s.O.fill(0, o, o + 12); s.O[o] = s.O[o + 5] = s.O[o + 10] = 1; s.O[o + 3] = .06; s.O[o + 7] = -.752; s.O[o + 11] = .31; } // beim Sitzen steht die Mappe neben dem Fuss
        if (i >= 0) for (let b = nb; b < f.weich; b++) for (let k = 0; k < 12; k++) D[((c.ab + i) * W + (f.spalte + b) * 3) * 4 + k] = half(s.O[(b - nb) * 12 + k]); } }
    });
  }; for (const n of erste) rechne(n);
  return { D, W, nz, QG, HG, rechne, offen };
}

