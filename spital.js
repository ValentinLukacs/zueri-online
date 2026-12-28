// Universitätsspital (Paket 63): dunkle Dachkanten, Vorfahrt an der Rämistrasse, Notaufnahme an der Schmelzbergstrasse, Landeplatz auf dem Dach, Spitalpark.
// Vorbilder: Fotos auf Wikimedia Commons (pakete/paket-63.md). Alles von Hand gesetzt, Dachkanten aus kampus.py.
import * as THREE from 'three';
import { topf } from './suedstrasse.js';
import { markierungen } from './strasse.js';
import { DACH } from './spitaldaten.js';

const DUNKEL = [.045, .038, .032], STAHL = [.07, .062, .055], HELL = [.62, .61, .57], STEIN = [.40, .385, .345], BLAU = [.018, .075, .33], WEISS = [.80, .80, .78], ROT = [.62, .025, .02], GELB = [.80, .72, .02], GLAS = [.02, .028, .034], GUMMI = [.018, .018, .02], HOLZ = [.36, .045, .03], GRUEN = [.035, .16, .06];
/** Örtliches System: u vorne, h hoch, v quer */
const ort = (x, y, z, a) => { const c = Math.cos(a), s = Math.sin(a); return (u, h, v) => [x + c * u + s * v, y + h, z - s * u + c * v]; };
export const LANDEPLATZ = [686, 81.6, -519];
/** Weg durch den Park: Rämistrasse, Musikpavillon, Gloriastrasse, dazu ein Bogen am Bettenhaus vorbei */
const WEGE = [[[549, -392], [566, -398], [585, -402], [606, -399], [628, -393], [646, -386], [664, -381], [684, -379]], [[585, -402], [590, -420], [588, -440], [594, -457], [607, -464]]];
const BAENKE = [[571, -396.2, 1], [599, -396.6, 1], [622, -391.4, 1], [586.2, -430, 0], [592.6, -412, 2], [641, -384.6, 1]];

/** Weiche Linie durch die Punkte, alle 1,2 m */
function linie(P) { const c = new THREE.CatmullRomCurve3(P.map(q => new THREE.Vector3(q[0], 0, q[1]))), n = Math.round(c.getLength() / 1.2); return Array.from({ length: n + 1 }, (_, i) => { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n); return [p.x, p.z, t.x, t.z]; }); }
function wegband() {
  const D = [], b = 1.15, r = v => Math.round(v * 32);
  for (const P of WEGE) { const L = linie(P); for (let i = 0; i + 1 < L.length; i++) for (const k of [-1, 0]) { const q = ([x, z, a, c], v) => [r(x - c * v), r(z + a * v)], A = q(L[i], k * b), B = q(L[i], (k + 1) * b), C = q(L[i + 1], (k + 1) * b), E = q(L[i + 1], k * b); D.push(...A, ...B, ...C, ...A, ...C, ...E); } }
  return D;
}

/** Karosserie: Seitenriss (Länge, Höhe) mit eingezogener Oberkante; schliesst sich zu einem Körper */
function koerper(T, o, riss, breite, farbe, einzug = h => 0) {
  const n = riss.length, P = (i, s) => { const [u, h] = riss[i]; return o(u, h, s * (breite - einzug(h))); }, m = s => { const u = riss.reduce((a, q) => a + q[0], 0) / n, h = riss.reduce((a, q) => a + q[1], 0) / n; return o(u, h, s * (breite - einzug(h))); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; T.vier(P(i, -1), P(j, -1), P(j, 1), P(i, 1), farbe); for (const s of [-1, 1]) s > 0 ? T.vier(m(s), P(i, s), P(j, s), P(j, s), farbe) : T.vier(m(s), P(j, s), P(i, s), P(i, s), farbe); }
}
function rad(T, o, u, v, r = .36) { const n = 14, s = Math.sign(v), P = (w, q, t) => o(u + Math.cos(w) * q, r + Math.sin(w) * q, v + s * t); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; const f = (A, B, C, D, c) => s > 0 ? T.vier(A, B, C, D, c) : T.vier(A, D, C, B, c); f(P(a, r, -.12), P(b, r, -.12), P(b, r, .11), P(a, r, .11), GUMMI); f(P(a, r, .11), P(b, r, .11), P(b, r * .66, .12), P(a, r * .66, .12), GUMMI); f(P(a, r * .66, .12), P(b, r * .66, .12), P(b, .05, .09), P(a, .05, .09), i % 2 ? [.34, .35, .36] : [.20, .21, .22]); } }

/** Rettungswagen: Kastenaufbau auf Lieferwagen, 5,9 m lang. art 0 weiss mit roten Streifen, 1 leuchtgelb */
function ambulanz(T, L, o, art) {
  const F = art ? GELB : WEISS, S = art ? ROT : ROT;
  koerper(T, o, [[-2.95, .38], [2.55, .38], [2.86, .52], [2.92, .82], [2.80, 1.10], [1.95, 1.28], [1.32, 2.08], [1.20, 2.16], [.72, 2.16], [.72, 1.9], [-2.95, 1.9]], .98, F, h => h > 1.2 ? (h - 1.2) * .10 : 0);
  T.quader(o, -1.1, 1.62, 0, 1.86, 1.02, 1.06, F); T.quader(o, -1.1, 2.665, 0, 1.80, .03, 1.0, [F[0] * .9, F[1] * .9, F[2] * .9]);
  // Frontscheibe, Seitenscheiben, Heckfenster
  T.vier(o(1.99, 1.31, -.86), o(1.36, 2.06, -.80), o(1.36, 2.06, .80), o(1.99, 1.31, .86), GLAS); T.vier(o(2.0, 1.31, .86), o(1.37, 2.07, .80), o(1.37, 2.07, -.80), o(2.0, 1.31, -.86), GLAS);
  for (const s of [-1, 1]) { const q = [o(.82, 1.32, s * .985), o(1.78, 1.32, s * .985), o(1.24, 1.98, s * .925), o(.82, 1.98, s * .925)]; s > 0 ? T.vier(...q, GLAS) : T.vier(q[3], q[2], q[1], q[0], GLAS);
    T.quader(o, -1.1, 1.20, s * 1.064, 1.86, .12, .004, S); T.quader(o, -1.1, 2.42, s * 1.064, 1.86, .04, .004, S); T.quader(o, 1.75, .92, s * .984, 1.0, .10, .004, S); T.quader(o, .05, 1.98, s * 1.064, .50, .24, .006, GLAS);
    for (let i = 0; i < 9; i++) T.quader(o, -2.8 + i * .42, .92, s * 1.064, .10, .09, .004, art ? [.02, .30, .10] : GELB); // Schachbrett
    T.quader(o, 1.72, 1.36, s * 1.16, .06, .16, .09, DUNKEL); rad(T, o, 1.92, s * .90); rad(T, o, -1.85, s * .92); T.quader(o, 2.86, .86, s * .70, .05, .10, .17, [.72, .75, .78]); T.quader(o, -2.965, 1.05, s * .92, .012, .22, .06, ROT); T.quader(o, -2.97, 2.02, s * .42, .006, .28, .30, GLAS); T.quader(o, -2.97, 1.3, s * .50, .008, .9, .47, F); }
  T.quader(o, -2.975, 1.3, 0, .004, .9, .008, DUNKEL); T.quader(o, 2.90, .70, 0, .035, .08, .48, DUNKEL); T.quader(o, 2.93, .46, 0, .04, .09, .92, DUNKEL); T.quader(o, -3.0, .42, 0, .07, .06, .96, DUNKEL);
  // Blaulichtbalken über der Kabine und zwei Lichter am Heck
  T.quader(o, 1.0, 2.20, 0, .13, .03, .72, DUNKEL); for (const v of [-.50, .50]) L.quader(o, 1.0, 2.28, v, .11, .06, .20, [.03, .12, .95]); for (const v of [-.85, .85]) L.quader(o, -2.85, 2.72, v, .07, .05, .09, [.03, .12, .95]);
}

/** Betonbrüstung vor den Rettungswagen; das Dach darüber steht schon in den Stadtdaten */
function bruestung(T, o) { T.quader(o, 0, .38, -2.5, 7.2, .42, .14, STEIN); T.quader(o, 0, .82, -2.5, 7.23, .035, .18, [.5, .48, .43]); }

/** Rollstuhl mit grossen Rädern */
function rollstuhl(T, o) {
  for (const s of [-1, 1]) { const v = s * .30, n = 16; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; T.stab(o(-.12 + Math.cos(a) * .30, .30 + Math.sin(a) * .30, v), o(-.12 + Math.cos(b) * .30, .30 + Math.sin(b) * .30, v), .016, GUMMI, 4); if (i % 2) T.stab(o(-.12, .30, v), o(-.12 + Math.cos(a) * .29, .30 + Math.sin(a) * .29, v), .004, HELL, 3); }
    T.stab(o(-.24, .44, s * .24), o(-.30, .98, s * .24), .014, HELL, 5); T.stab(o(-.30, .98, s * .24), o(-.42, .99, s * .24), .018, DUNKEL, 5); T.quader(o, -.02, .67, s * .25, .20, .018, .03, DUNKEL); T.stab(o(.22, .44, s * .22), o(.42, .12, s * .20), .013, HELL, 5); T.quader(o, .47, .10, s * .11, .10, .012, .09, DUNKEL); T.stab(o(.30, .02, s * .22), o(.30, .14, s * .22), .02, GUMMI, 5); }
  T.quader(o, -.02, .44, 0, .22, .025, .22, [.03, .05, .16]); T.quader(o, -.275, .70, 0, .02, .22, .22, [.03, .05, .16]);
}
function bank(T, o) { for (const v of [-.72, .72]) { T.stab(o(-.20, 0, v), o(-.14, .44, v), .022, DUNKEL, 5); T.stab(o(.22, 0, v), o(.18, .44, v), .022, DUNKEL, 5); T.stab(o(-.16, .42, v), o(-.32, .88, v), .02, DUNKEL, 5); T.stab(o(-.18, .43, v), o(.22, .43, v), .018, DUNKEL, 5); } for (let i = 0; i < 4; i++) T.quader(o, -.12 + i * .10, .46, 0, .042, .017, .92, HOLZ); for (let i = 0; i < 3; i++) T.quader(o, -.215 - i * .045, .57 + i * .125, 0, .016, .045, .92, HOLZ); }

/** Rumpf aus Ringen: [Länge, Mitte hoch, Halbhöhe, Halbbreite] */
function rumpf(T, R, farbe, n = 16) { const P = (r, w) => { const [u, h, a, b] = r, c = Math.cos(w), s = Math.sin(w); return [u, h + Math.sign(s) * Math.abs(s) ** .85 * a, Math.sign(c) * Math.abs(c) ** .85 * b]; }; for (let i = 0; i + 1 < R.length; i++) for (let k = 0; k < n; k++) { const a = k / n * 6.2832, b = (k + 1) / n * 6.2832; T.vier(P(R[i], a), P(R[i], b), P(R[i + 1], b), P(R[i + 1], a), farbe(i, (a + b) / 2, R[i])); } }
/** Rettungshelikopter, 11 m lang; Nase in Richtung +x */
function helikopter(stoff) {
  const g = new THREE.Group(), T = topf(), W = [.78, .78, .76];
  rumpf(T, [[2.55, 1.05, .02, .02], [2.45, 1.05, .30, .34], [2.1, 1.12, .56, .62], [1.5, 1.28, .78, .78], [.7, 1.38, .88, .82], [-.3, 1.40, .88, .82], [-1.2, 1.46, .78, .72], [-1.9, 1.62, .52, .46], [-2.4, 1.74, .30, .26], [-4.2, 1.88, .20, .16], [-5.7, 2.0, .14, .11], [-5.9, 2.0, .02, .02]], (i, w) => { const s = Math.sin(w); return i < 4 && s > -.12 && s < .93 && !(i === 3 && Math.abs(Math.cos(w)) < .3) ? GLAS : s < -.35 || i > 7 && i < 10 ? ROT : W; });
  const o = (u, h, v) => [u, h, v]; for (const s of [-1, 1]) { T.stab([1.35, .06, s * 1.0], [-1.5, .06, s * 1.0], .045, STAHL, 6); T.stab([1.35, .06, s * 1.0], [1.75, .22, s * 1.0], .045, STAHL, 6); for (const u of [.75, -.85]) T.stab([u, .06, s * 1.0], [u, .72, s * .45], .035, STAHL, 6); T.quader(o, -.5, 1.42, s * .835, .48, .52, .006, GLAS); T.quader(o, -.2, .92, s * .80, 1.2, .05, .02, ROT); T.quader(o, -5.0, 2.0, s * .55, .22, .025, .42, W); T.quader(o, -5.0, 2.1, s * .98, .30, .34, .02, ROT); }
  T.quader(o, -.55, 2.42, 0, .95, .24, .36, W); T.quader(o, -.45, 2.72, 0, .08, .16, .08, STAHL); T.quader(o, -5.75, 2.5, 0, .28, .55, .035, ROT); T.quader(o, -5.55, 1.6, 0, .16, .35, .03, W);
  g.add(T.netz(stoff)); const D = topf(), dreh = new THREE.Group(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), q = (u, h, v) => [c * u - s * v, h, s * u + c * v]; D.quader(q, 2.75, 0, 0, 2.5, .012, .135, DUNKEL); D.quader(q, 5.0, .001, 0, .22, .0125, .136, GELB); } D.quader(o, 0, 0, 0, .22, .06, .22, STAHL); dreh.add(D.netz(stoff)); dreh.position.set(-.45, 2.92, 0); g.add(dreh);
  const scheibe = new THREE.Mesh(new THREE.CircleGeometry(5.25, 40), new THREE.MeshBasicMaterial({ color: 0x20242a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); scheibe.rotation.x = -Math.PI / 2; scheibe.position.copy(dreh.position); g.add(scheibe);
  const H = topf(); for (let k = 0; k < 2; k++) { const a = k * Math.PI / 2; H.quader((u, h, v) => [u * Math.cos(a) - h * Math.sin(a), u * Math.sin(a) + h * Math.cos(a), v], 0, 0, 0, .92, .05, .012, DUNKEL); } const heck = H.netz(stoff); heck.position.set(-5.75, 2.35, .16); g.add(heck);
  return { g, dreh, heck, scheibe };
}

/** Tafeln auf einem Bild: Stele, Notfallstele, Leuchtband, Schriftzug, H */
function tafelbild() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d'), S = (t, px, py, g, f = '#fff', w = 600, al = 'left') => { x.font = `${w} ${g}px "Archivo", "Helvetica Neue", Arial, sans-serif`; x.fillStyle = f; x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillText(t, px, py); };
  x.fillStyle = '#123a8c'; x.fillRect(0, 0, 340, 640); S('Universitäts', 28, 74, 44); S('Spital Zürich', 28, 124, 44); x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(28, 150, 284, 3); ['Haupteingang', 'Bettenhaus Ost', 'Bettenhaus West', 'Poliklinik', 'Hörsäle', 'Spitalpark', 'Cafeteria'].forEach((t, i) => { S(t, 28, 200 + i * 46, 29, '#e8edf8', 500); S('↑→→←↑→↑'[i], 312, 200 + i * 46, 30, '#e8edf8', 600, 'right'); }); x.fillStyle = '#c8141a'; x.fillRect(0, 540, 340, 100); S('Notfall', 28, 606, 48); S('←', 312, 606, 50, '#fff', 700, 'right');
  x.fillStyle = '#c8141a'; x.fillRect(350, 0, 340, 640); S('Notfall', 378, 100, 76, '#fff', 700); S('Emergency', 378, 152, 40, '#ffe3e1', 500); x.fillStyle = '#fff'; x.fillRect(478, 230, 84, 240); x.fillRect(400, 308, 240, 84); S('Ambulanz 144', 378, 570, 42); S('24 h', 378, 618, 36, '#ffe3e1', 500);
  x.fillStyle = '#c8141a'; x.fillRect(0, 650, 1024, 110); S('NOTFALL', 512, 734, 84, '#fff', 700, 'center');
  x.clearRect(0, 770, 1024, 110); S('UniversitätsSpital Zürich', 512, 850, 76, '#f2f0ea', 600, 'center');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Tafel im örtlichen System o bei u, sichtbar in Richtung +u; uv in Bildpunkten */
function flaeche(o, u, h0, h1, b, [x0, y0, x1, y1], P, N, V, I) { const n0 = o(1, 0, 0), n1 = o(0, 0, 0), k = P.length / 3; for (const [v, h, s, t] of [[b, h0, x0, y1], [-b, h0, x1, y1], [-b, h1, x1, y0], [b, h1, x0, y0]]) { P.push(...o(u, h, v)); N.push(n0[0] - n1[0], 0, n0[2] - n1[2]); V.push(s / 1024, 1 - t / 1024); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); }

export function spital({ scene, volk, groundAt, belag, fest, nacht }) {
  const G = new THREE.Group(), T = topf(), L = topf(), B = { P: [], N: [], V: [], I: [] }, tafel = (o, u, h0, h1, b, uv) => flaeche(o, u, h0, h1, b, uv, B.P, B.N, B.V, B.I), hoch = (x, z) => groundAt(x, z) ?? 55; G.name = 'Spital';
  const stoff = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .58, metalness: .08, side: THREE.DoubleSide }), blau = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, emissive: 0x1040ff, emissiveIntensity: .15 }), bild = new THREE.MeshStandardMaterial({ map: tafelbild(), roughness: .5, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0, alphaTest: .4 }); bild.emissiveMap = bild.map;
  for (const [x, y, z, a, l] of DACH) T.quader(ort(x, y, z, a), .38, .02, 0, .48, .15, l / 2 + .40, DUNKEL);
  const stele = (x, z, a, uv) => { const o = ort(x, hoch(x, z), z, a); T.quader(o, 0, 1.25, 0, .09, 1.25, .66, uv[0] ? ROT : BLAU); T.quader(o, 0, .06, 0, .13, .1, .70, STAHL); for (const s of [1, -1]) tafel(s > 0 ? o : ort(x, hoch(x, z), z, a + Math.PI), .094, .08, 2.46, .645, uv); fest(x, z); fest(x + Math.sin(a) * .5, z + Math.cos(a) * .5); fest(x - Math.sin(a) * .5, z - Math.cos(a) * .5); };
  stele(513.4, -492, -1.318, [0, 0, 340, 640]); stele(609, -566.5, .39, [350, 0, 690, 640]); stele(551.6, -388.6, -1.2, [0, 0, 340, 640]);
  // Vorfahrt: Vordach auf hellen Stützen vor der Westfront
  { const a = Math.PI - .27, x = 527.2, z = -478.5, y = hoch(x, z), o = ort(x, y, z, a); T.quader(o, 0, 3.75, 0, 2.6, .16, 9.2, STEIN); T.quader(o, 0, 3.95, 0, 2.7, .05, 9.3, DUNKEL); T.quader(o, 0, 3.57, 0, 2.45, .02, 9.0, [.55, .53, .47]); for (const v of [-8.2, -4.1, 0, 4.1, 8.2]) { const p = o(2.0, 0, v), h = hoch(p[0], p[2]) - y; T.stab(o(2.0, h, v), o(2.0, 3.6, v), .16, WEISS, 12); T.quader(o, 2.0, h + .06, v, .26, .1, .26, STEIN); fest(p[0], p[2]); } tafel(o, 2.712, 3.62, 3.99, 3.45, [0, 770, 1024, 880]); }
  // Notaufnahme: zwei Rettungswagen darunter
  { const a = Math.atan2(15, 16), x = 637.4, z = -556.6, y = hoch(x, z), o = ort(x, y, z, a); bruestung(T, o); ambulanz(T, L, ort(...o(-2.6, 0, .35).map((v, i) => i === 1 ? hoch(o(-2.6, 0, .35)[0], o(-2.6, 0, .35)[2]) : v), a), 0); ambulanz(T, L, ort(...o(3.9, 0, .35).map((v, i) => i === 1 ? hoch(o(3.9, 0, .35)[0], o(3.9, 0, .35)[2]) : v), a), 1); tafel(ort(x, y, z, a - Math.PI / 2), -2.75 + 5.6, 3.05, 3.55, 2.3, [0, 650, 1024, 760]); T.quader(ort(x, y, z, a - Math.PI / 2), 2.8, 3.3, 0, .04, .27, 2.34, ROT); for (let i = -7; i <= 7; i++) for (const v of [-2.5, -1, 0, 1]) { const p = o(i, 0, v); fest(p[0], p[2]); } }
  // Landeplatz
  { const [x, y, z] = LANDEPLATZ, o = ort(x, y, z, -.785), n = 24, R = 11.5, P = (i, r, h) => o(Math.cos(i / n * 6.2832) * r, h, Math.sin(i / n * 6.2832) * r); for (let i = 0; i < n; i++) { T.vier(o(0, 0, 0), P(i + 1, R, 0), P(i, R, 0), P(i, R, 0), [.13, .135, .14]); T.vier(P(i, R, 0), P(i + 1, R, 0), P(i + 1, R, -.5), P(i, R, -.5), [.45, .45, .43]); T.vier(P(i, R, -.5), P(i + 1, R, -.5), o(0, -.5, 0), o(0, -.5, 0), [.30, .30, .29]); T.vier(P(i, R - .5, .012), P(i + 1, R - .5, .012), P(i + 1, R - .9, .012), P(i, R - .9, .012), WEISS); T.vier(P(i, R, -.3), P(i + 1, R, -.3), P(i + 1, R + 1.5, .05), P(i, R + 1.5, .05), [.22, .23, .23]); if (i % 2) L.quader(ort(...P(i, R - .2, .06), 0), 0, 0, 0, .1, .06, .1, [.05, .9, .25]); if (i % 4 === 0) { T.stab(P(i, R - 2.5, -.5), P(i, R - 2.5, -5), .16, STAHL, 8); T.stab(P(i, R - 2.5, -4.2), P(i + 2, R - .6, -.5), .07, STAHL, 6); } }
    for (const v of [-1.5, 1.5]) T.quader(o, 0, .014, v, 2.1, .004, .24, WEISS); T.quader(o, 0, .014, 0, .26, .004, 1.3, WEISS); T.stab(P(3, R + 1, -1), P(3, R + 1, 4.2), .05, HELL, 6); const w = P(3, R + 1, 4.1), k = (s, r) => [w[0] + .2 + s * 1.9, w[1] - s * .35, w[2] + s * .5, r]; for (let i = 0; i < 5; i++) { const [a0, b0, c0] = k(i / 5), [a1, b1, c1] = k((i + 1) / 5); T.stab([a0, b0, c0], [a1, b1, c1], .24 - i * .03, i % 2 ? WEISS : [.85, .22, .02], 8); } }
  // Park: Bänke, Papierkörbe, Rollstühle
  const leute = [], L0 = linie(WEGE[0]); const dreh = (x, z) => { let b = null, d = 99; for (const P of WEGE) for (const q of linie(P)) { const e = Math.hypot(q[0] - x, q[1] - z); if (e < d) { d = e; b = q; } } return Math.atan2(-(b[1] - z), b[0] - x); };
  BAENKE.forEach(([x, z, n], i) => { const a = dreh(x, z), y = hoch(x, z), o = ort(x, y, z, a); bank(T, o); for (const v of [-.6, 0, .6]) { const p = o(0, 0, v); fest(p[0], p[2]); } for (let k = 0; k < n; k++) { const p = o(.02, 0, k ? .45 : -.4); leute.push([['sitz_ruhig', 'sitz_red', 'sitz_handy', 'sitz_trinken'][(i + k) % 4], p[0], y, p[2], a]); } if (i % 2) { const k = ort(...o(0, 0, 1.6), a); T.quader(k, 0, .42, 0, .17, .42, .17, GRUEN); T.quader(k, 0, .87, 0, .19, .03, .19, STAHL); } });
  for (const [x, z, a] of [[612, -400.6, .2], [652, -386.8, 2.6], [540.5, -505, 2.2]]) { const y = hoch(x, z), o = ort(x, y, z, a); rollstuhl(T, o); fest(x, z); leute.push(['sitz_ruhig', ...o(-.02, 0, 0), a]); const p = o(-.72, 0, 0); leute.push(['warten', p[0], y, p[2], a]); }
  leute.push(['red1', 633.2, 0, -560.4, 2.3], ['hoer1', 634.0, 0, -561.6, -.9], ['red2', 521.5, 0, -470, -.9], ['hoer2', 522.4, 0, -471, 2.2]); for (const q of leute) q[2] = q[2] || hoch(q[1], q[3]);
  volk.ich.stehDazu(leute);
  for (const [t, m] of [[T, stoff], [L, blau]]) { const o = t.netz(m); o.name = 'Spital'; G.add(o); }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.V, 2)); g.setIndex(B.I); const o = new THREE.Mesh(g, bild); o.name = 'Spital Tafeln'; G.add(o); }
  { const o = new THREE.Mesh(markierungen(wegband(), groundAt), belag.kies); o.name = 'Parkweg'; o.scale.setScalar(1 / 128); o.position.set(0, 30, 0); o.receiveShadow = true; G.add(o); }
  const heli = helikopter(stoff); G.add(heli.g); scene.add(G); let dr = 0, tempo = 0; const [hx, hy, hz] = LANDEPLATZ, ZIEL = new THREE.Vector3(-520, 230, -900), p = new THREE.Vector3();
  /** Flugplan: 210 s am Boden, dann Abflug nach Nordwesten, nach zwei Minuten zurück */
  const lage = t => { t %= 360; const flug = k => { const e = k * k * (3 - 2 * k), s = Math.min(1, k * 7); return p.set(hx + (ZIEL.x - hx) * e, hy + (14 * s + (ZIEL.y - hy - 14) * e), hz + (ZIEL.z - hz) * e); }; if (t < 210) return [p.set(hx, hy, hz), 0, t > 196 || t < 8 ? 1 : 0, true]; if (t < 250) { const k = (t - 210) / 40; return [flug(k), k, 1, true, 1]; } if (t < 320) return [p.set(...ZIEL), 1, 1, false]; const k = 1 - (t - 320) / 40; return [flug(k), k, 1, true, -1]; };
  return { G, leute, lage,
    schritt(dt, t, cam) {
      const d = Math.hypot(cam.position.x - 640, cam.position.z + 510); G.visible = d < 1500; if (!G.visible) return; const n = nacht(); blau.emissiveIntensity = .15 + 2.2 * n * (Math.sin(t * 9) > .2 ? 1 : .35); bild.emissiveIntensity = .75 * n;
      const [q, k, an, da, ri = 0] = lage(t); heli.g.visible = da; heli.g.position.copy(q); const kurs = Math.atan2(-(ZIEL.z - hz), ZIEL.x - hx); heli.g.rotation.set(0, ri < 0 ? kurs + Math.PI * Math.min(1, k * 6) : kurs, ri ? -.10 * Math.sin(Math.min(1, k * 3) * Math.PI) * (ri > 0 ? 1 : -1) : 0); tempo += (an * 38 - tempo) * Math.min(1, dt * .5); dr += tempo * dt; heli.dreh.rotation.y = dr; heli.heck.rotation.z = dr * 3; heli.scheibe.material.opacity = Math.min(.16, tempo / 38 * .16); heli.dreh.visible = true;
    } };
}
