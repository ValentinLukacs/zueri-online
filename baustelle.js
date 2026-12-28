// Grossbaustelle beim Universitätsspital (Paket 63). Lage, Umriss, Rohbauachsen und die drei roten Krane nach dem amtlichen Luftbild (SWISSIMAGE, swisstopo). Alles von Hand gesetzt.
import * as THREE from 'three';
import { topf } from './suedstrasse.js';
import { UMRISS, RASTER } from './baustellendaten.js';

const BETON = [.31, .30, .275], BETON2 = [.25, .243, .225], ROT = [.60, .032, .022], GELB = [.80, .47, .02], SCHAL = [.74, .50, .06], ROST = [.24, .105, .05], DUNKEL = [.045, .045, .05], GLAS = [.03, .045, .055], WEISS = [.60, .60, .58], BLAU = [.03, .13, .38], HOLZ = [.40, .27, .14], GUMMI = [.02, .02, .022];
const ort = (x, y, z, a) => { const c = Math.cos(a), s = Math.sin(a); return (u, h, v) => [x + c * u + s * v, y + h, z - s * u + c * v]; };
const zufall = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
/** Aushubhaufen: x, z, Halbmesser, Höhe */
const HAUFEN = [[752, -388, 9, 3.4], [765, -372, 11, 4.2], [772, -346, 8, 2.8], [812, -456, 7, 2.0]];
const innen = (x, z) => { let d = false; for (let i = 0, j = UMRISS.length - 1; i < UMRISS.length; j = i++) { const [a, b] = UMRISS[i], [c, e] = UMRISS[j]; if (b > z !== e > z && x < (c - a) * (z - b) / (e - b) + a) d = !d; } return d; };
/** Im Bauzaun oder knapp daneben: hier steht sonst nichts */
export const bauzone = (x, z) => x > 728 && x < 851 && z > -483 && z < -320 && [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].some(([a, b]) => innen(x + a, z + b));
const boden = (x, z) => { const { s, n, h } = RASTER, m = h.length / n, u = Math.min(n - 1.001, Math.max(0, (x - RASTER.x) / s)), v = Math.min(m - 1.001, Math.max(0, (z - RASTER.z) / s)), i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j; return ((h[j * n + i] * (1 - p) + h[j * n + i + 1] * p) * (1 - q) + (h[(j + 1) * n + i] * (1 - p) + h[(j + 1) * n + i + 1] * p) * q) / 10; };
const grund = (x, z) => { let y = boden(x, z) + .34 + .10 * Math.sin(x * .9) * Math.sin(z * .7); for (const [a, b, r, h] of HAUFEN) { const d = Math.hypot(x - a, (z - b) * 1.25) / r * (1 + .16 * Math.sin(Math.atan2(z - b, x - a) * 5 + a)); if (d < 1) y += h * (1 - d) ** .8 * (1 + .07 * Math.sin(x * 1.3 + z * .9)); } return y; };

/** Gitterträger zwischen zwei Punkten, vier Gurte und Diagonalen */
function gitter(T, o, L, b, f, r = .075, n = Math.round(L / (b * 1.5))) {
  const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => [p * b / 2, q * b / 2]);
  for (const [p, q] of e) T.stab(o(0, p, q), o(L, p, q), r, f, 4);
  for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const A = e[k], B = e[(k + 1) % 4], u = i / n * L, w = (i + 1) / n * L; T.stab(i % 2 ? o(u, ...A) : o(u, ...B), i % 2 ? o(w, ...B) : o(w, ...A), r * .55, f, 3); }
}
/** Turmdrehkran: fester Mast und drehender Oberbau mit Ausleger L */
function kran(T, stoff, x, z, H, L, nr) {
  const y = grund(x, z), o = ort(x, y, z, .4); T.quader(o, 0, .3, 0, 2.6, .6, 2.6, BETON); gitter(T, (u, p, q) => o(p, u, q), H, 1.9, ROT, .11, Math.round(H / 2.4));
  const K = topf(), g = new THREE.Group(), w = (u, h, v) => [u, h, v];
  K.quader(w, 0, .35, 0, 1.3, .35, 1.3, DUNKEL); K.quader(w, .9, 1.7, 1.75, 1.0, 1.05, .72, WEISS); K.quader(w, 1.3, 1.9, 1.75, .66, .62, .74, GLAS); gitter(K, (u, p, q) => w(p, u + .7, q), 9.5, 1.5, ROT, .09, 5);
  gitter(K, (u, p, q) => w(u + .9, 3.2 + p, q), L, 1.25, ROT, .085, Math.round(L / 2.1)); gitter(K, (u, p, q) => w(-u - .9, 3.2 + p, q), 15, 1.25, ROT, .085, 7);
  for (let i = 0; i < 3; i++) K.quader(w, -12.5 - i * 1.15, 2.0, 0, .5, 1.6, .75, BETON2); K.quader(w, -9.2, 4.6, 0, 1.4, .7, .7, WEISS);
  for (const [a, b] of [[L * .38, 3.8], [L * .78, 3.8], [-15, 3.8]]) K.stab([0, 10.1, 0], [a, b, 0], .05, DUNKEL, 4);
  K.quader(w, 5.2, 4.55, 0, 2.4, .62, .05, WEISS); // Tafel am Ausleger
  const t = L * (.45 + .16 * nr), tief = H * (.42 + .1 * nr); K.quader(w, t, 2.4, 0, .9, .14, .8, DUNKEL); for (const v of [-.3, .3]) K.stab([t, 2.3, v], [t, 2.3 - tief, v * .5], .025, DUNKEL, 3); K.quader(w, t, 2.0 - tief, 0, .3, .4, .22, GELB);
  if (nr === 0) { K.quader(w, t, .3 - tief, 0, 2.8, .05, .9, SCHAL); for (const [a, b] of [[-2.6, -.8], [2.6, -.8], [2.6, .8], [-2.6, .8]]) K.stab([t, 1.7 - tief, 0], [t + a, .3 - tief, b], .018, DUNKEL, 3); }
  g.add(K.netz(stoff)); g.position.set(x, y + H, z); return { g, spitzen: [[0, 10.6, 0], [L, 4.0, 0], [-15.5, 4.0, 0]] };
}
/** Raupenbagger, Arm zeigt nach vorne; tief 0 bis 1: Löffel am Boden */
function bagger(T, x, z, a, tief) {
  const o = ort(x, grund(x, z), z, a), b = ort(x, grund(x, z), z, a + .5);
  for (const s of [-1, 1]) { T.quader(o, 0, .45, s * 1.15, 1.75, .34, .28, DUNKEL); for (const u of [-1.75, 1.75]) T.stab(o(u, .45, s * 1.15 - .28), o(u, .45, s * 1.15 + .28), .34, GUMMI, 10); }
  T.quader(b, -.35, 1.45, 0, 1.75, .50, 1.3, GELB); T.quader(b, -1.6, 1.75, 0, .62, .52, 1.28, DUNKEL); T.quader(b, .72, 2.25, .72, .72, .85, .55, GELB); T.quader(b, .80, 2.42, .72, .68, .56, .57, GLAS);
  const P = [[.9, 1.7], [3.1, 4.5], [5.3, 4.3 - tief * .5], [5.9 - tief, 1.9 - tief * 1.4]]; const arm = (p, q, r) => { const d = Math.atan2(q[1] - p[1], q[0] - p[0]), l = Math.hypot(q[0] - p[0], q[1] - p[1]), c = Math.cos(d), s = Math.sin(d); T.quader((u, h, v) => b(p[0] + c * u - s * h, p[1] + s * u + c * h, v - .25), l / 2, 0, 0, l / 2 + .12, r, .2, GELB); };
  arm(P[0], P[1], .30); arm(P[1], P[2], .27); arm(P[2], P[3], .20); T.stab(b(1.2, 1.6, -.25), b(2.6, 3.5, -.25), .09, WEISS, 6); T.stab(b(3.3, 4.75, -.25), b(5.0, 4.75 - tief * .3, -.25), .08, WEISS, 6); const [u, h] = P[3]; T.quader(b, u - .35, h - .3, -.25, .5, .45, .6, DUNKEL);
}
/** Baucontainer, 6 m lang */
function container(T, o, u, h, v, f) { T.quader(o, u, h + 1.3, v, 3.0, 1.28, 1.2, f); T.quader(o, u, h + 2.62, v, 3.03, .05, 1.23, DUNKEL); for (const s of [-1, 1]) { for (const k of [-1.7, 1.2]) { T.quader(o, u + k, h + 1.55, v + s * 1.21, .62, .5, .012, GLAS); T.quader(o, u + k, h + 1.02, v + s * 1.22, .68, .035, .03, WEISS); } T.quader(o, u - .3, h + 1.12, v + s * 1.21, .42, 1.0, .014, WEISS); } }

/** Rohbau: Decken auf Stützen, zwei Kerne, Eisen oben, gelbe Schalung */
function rohbau(T) {
  const o = ort(803, 0, -424, -.737), F = 3.7, NULL = 57.0, tiefst = (u, v) => { const p = o(u, 0, v); return grund(p[0], p[2]); };
  // Untergeschoss mit Baugrubenwand, dann zwei Geschosse, das oberste erst halb
  const D = [[0, -27, 27, -19, 19], [1, -27, 27, -19, 11], [2, -27, 6, -19, 11]];
  for (const [e, a, b, c, d] of D) { const y = NULL + e * F; T.quader(o, (a + b) / 2, y - .16, (c + d) / 2, (b - a) / 2, .16, (d - c) / 2, e % 2 ? BETON2 : BETON); for (let u = a + .6; u <= b; u += (b - a - 1.2) / Math.round((b - a) / 7.6)) for (let v = c + .6; v <= d; v += (d - c - 1.2) / Math.round((d - c) / 7.4)) { const y0 = e ? y - F : Math.min(y - .4, tiefst(u, v) - .4); if (y - y0 > .8) T.quader(o, u, (y0 + y - .3) / 2, v, .22, (y - .3 - y0) / 2, .22, BETON); } // Geländer
    for (const [p, q] of [[[a, c], [b, c]], [[b, c], [b, d]], [[b, d], [a, d]], [[a, d], [a, c]]]) for (const k of [.55, 1.05]) T.stab(o(p[0], y + k, p[1]), o(q[0], y + k, q[1]), .025, k > 1 ? ROT : WEISS, 4); }
  for (const [u, v, a, b, h] of [[-16, -6, 3.4, 4.2, 14.5], [13, -4, 4.4, 3.2, 11.0]]) { for (const s of [-1, 1]) { T.quader(o, u + s * a, NULL + h / 2 - 1, v, .15, h / 2 + 1, b, BETON); T.quader(o, u, NULL + h / 2 - 1, v + s * b, a, h / 2 + 1, .15, BETON); } for (let k = -a; k <= a + .01; k += .85) for (const s of [-1, 1]) T.stab(o(u + k, NULL + h, v + s * b), o(u + k + .05, NULL + h + 1.1, v + s * b), .028, ROST, 3); T.quader(o, u - a - .22, NULL + h - 2, v, .07, 2.1, b * .8, SCHAL); for (let k = 0; k < 4; k++) T.quader(o, u - a - .34, NULL + h - 3.6 + k * 1.1, v, .06, .07, b * .8, DUNKEL); T.quader(o, u - a - .85, NULL + h - 3.2, v, .6, .05, b * .85, HOLZ); }
  // Stützen mit Eisen, die nächste Schalung, Stapel auf den Decken
  for (let i = 0; i < 6; i++) { const u = 9 + (i % 3) * 7.4, v = i < 3 ? 2 : 9.5; for (let k = 0; k < 6; k++) T.stab(o(u + (k % 3 - 1) * .14, NULL + F, v + (k < 3 ? -.14 : .14)), o(u + (k % 3 - 1) * .14, NULL + F + 2.6, v + (k < 3 ? -.14 : .14)), .02, ROST, 3); if (i === 1 || i === 4) T.quader(o, u, NULL + F + 1.2, v, .36, 1.2, .36, SCHAL); }
  for (const [u, v, h, f] of [[20, 15, 0, SCHAL], [17, 15, 0, ROST], [-4, 15.5, 0, HOLZ], [22, -14, 1, SCHAL], [-22, 7, 2, HOLZ], [-1, -14, 2, SCHAL]]) for (let k = 0; k < 5; k++) T.quader(o, u, NULL + h * F + .1 + k * .15, v, 1.4 - k * .03, .06, .6, k % 2 ? f : f.map(q => q * .8));
  // Fassadengerüst an der Langseite
  for (let i = 0; i <= 16; i++) { const u = -26 + i * 2.6, y = tiefst(u, -20.4); for (const v of [-19.6, -20.6]) T.stab(o(u, y, v), o(u, NULL + 2 * F + 2, v), .03, WEISS, 4); if (i < 16) for (let k = 0; k < 4; k++) { const h = NULL - 1.6 + k * 2.2; T.quader(o, u + 1.3, h, -20.1, 1.28, .025, .45, HOLZ); T.stab(o(u, h + 1, -20.6), o(u + 2.6, h + 1, -20.6), .022, WEISS, 3); } }
}

/** Bauwand rundum, 2,2 m hoch; das Tor bleibt zu */
function bauwand(T, fest, tafel) {
  let nr = 0;
  for (let i = 0; i < UMRISS.length; i++) { const A = UMRISS[i], B = UMRISS[(i + 1) % UMRISS.length], l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(l / 2.5)), a = Math.atan2(-(B[1] - A[1]), B[0] - A[0]);
    for (let k = 0; k < n; k++, nr++) { const P = f => [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f], [x, z] = P((k + .5) / n), y = Math.min(boden(...P(k / n)), boden(...P((k + 1) / n))), o = ort(x, y, z, a), f = nr % 7 === 3 ? BLAU : WEISS; T.quader(o, 0, 1.1, 0, l / n / 2 + .02, 1.25, .025, f); T.quader(o, 0, 2.38, 0, l / n / 2 + .03, .045, .06, HOLZ); T.quader(o, -l / n / 2, 1.1, .07, .05, 1.25, .05, HOLZ); if (nr % 9 === 5) tafel(o, nr); }
    if (fest) for (let k = 0; k <= l * 2; k++) { const f = k / (l * 2), x = A[0] + (B[0] - A[0]) * f; if (x < 768) fest(x, A[1] + (B[1] - A[1]) * f); } }
}
function plakat() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384; const x = c.getContext('2d'); x.fillStyle = '#123a8c'; x.fillRect(0, 0, 512, 384); x.fillStyle = '#e9edf5'; x.fillRect(0, 262, 512, 122);
  x.fillStyle = '#fff'; x.font = '700 52px "Archivo", "Helvetica Neue", Arial, sans-serif'; x.fillText('Hier wächst das', 32, 82); x.fillText('neue Spital', 32, 142); x.font = '500 27px "Archivo", "Helvetica Neue", Arial, sans-serif'; x.fillText('Danke für Ihre Geduld.', 32, 200); x.fillText('Es wird schön. Und laut.', 32, 236);
  x.fillStyle = '#c22a1c'; x.fillRect(32, 290, 64, 64); x.fillStyle = '#fff'; x.fillRect(58, 300, 12, 44); x.fillRect(42, 316, 44, 12); x.fillStyle = '#26303d'; x.font = '700 29px "Archivo", "Helvetica Neue", Arial, sans-serif'; x.fillText('Betreten verboten', 116, 318); x.font = '500 24px "Archivo", "Helvetica Neue", Arial, sans-serif'; x.fillText('Eltern haften für ihre Kinder', 116, 350);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export async function baustelle({ ruhe = async () => { }, scene, fest, nacht }) {
  const T = topf(), L = topf(), G = new THREE.Group(), stoff = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: .03, side: THREE.DoubleSide }), licht = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 0 });
  // Erde und Kies, Raster 1 m, Rand am Zaun
  const s = 1, nummer = new Map(), I = [], X = UMRISS.map(q => q[0]), Z = UMRISS.map(q => q[1]), P = [], C = [], F = (x, z) => { const k = .5 + .5 * Math.sin(x * .23 + 1.3 * Math.sin(z * .17)) * Math.sin(z * .29), r = .84 + .28 * zufall(Math.round(x * 4) * 3.1 + Math.round(z * 4) * 7.7), h = Math.min(1, Math.max(0, grund(x, z) - boden(x, z) - .4)); return [.185 + .085 * k - .045 * h, .150 + .078 * k - .05 * h, .108 + .064 * k - .045 * h].map(v => v * r); };
  for (let z = Math.floor(Math.min(...Z)); z < Math.max(...Z); z += s) for (let x = Math.floor(Math.min(...X)); x < Math.max(...X); x += s) { if (!innen(x + s / 2, z + s / 2)) continue; for (const [a, b] of [[x, z], [x, z + s], [x + s, z + s], [x, z], [x + s, z + s], [x + s, z]]) { const k = a + ',' + b; if (!nummer.has(k)) { nummer.set(k, P.length / 3); P.push(a, grund(a, b), b); C.push(...F(a, b)); } I.push(nummer.get(k)); } }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const o = new THREE.Mesh(g, stoff); o.name = 'Baustelle Boden'; o.receiveShadow = true; G.add(o); }
  await ruhe(); rohbau(T); await ruhe();
  const tp = [], tu = []; bauwand(T, fest, o => { for (const v of [-.034, .034]) { const e = [[-1.1, .35], [1.1, .35], [1.1, 2.0], [-1.1, 2.0]].map(([a, b]) => o(v > 0 ? a : -a, b, v)); for (const i of [0, 1, 2, 0, 2, 3]) { tp.push(...e[i]); tu.push(...[[0, 0], [1, 0], [1, 1], [0, 1]][i]); } } });
  const tm = new THREE.MeshStandardMaterial({ map: plakat(), roughness: .6 }); { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(tu, 2)); g.computeVertexNormals(); const o = new THREE.Mesh(g, tm); o.name = 'Baustelle Tafeln'; G.add(o); }
  await ruhe(); bagger(T, 759, -378, .5, .9); bagger(T, 776, -358, 2.4, .2); bagger(T, 806, -462, -2.2, .7);
  { const x = 790, z = -345.5, o = ort(x, grund(x, z), z, .62); for (const [u, h, v, f] of [[-6.3, 0, 0, WEISS], [0, 0, 0, WEISS], [6.3, 0, 0, BLAU], [-6.3, 2.68, 0, WEISS], [0, 2.68, 0, BLAU]]) container(T, o, u, h, v, f); T.stab(o(3.3, .1, 1.5), o(8.2, 2.7, 1.5), .05, WEISS, 4); T.quader(o, 6.2, 2.75, 1.6, 2.6, .04, .4, HOLZ); }
  for (const [x, z, a, f] of [[772, -396, .3, ROST], [774.5, -393, .3, ROST], [835, -400, -1.1, SCHAL], [838, -412, -1.1, HOLZ], [782, -470, -.7, SCHAL], [789, -471, -.7, ROST]]) { const o = ort(x, grund(x, z), z, a); for (let k = 0; k < 7; k++) T.quader(o, .1 * (k % 2), .12 + k * .14, 0, 2.6, .055, .75, f.map(v => v * (.8 + .4 * zufall(k + x)))); }
  await ruhe(); const K = [[834, -416, 58, 52, 0, 2.75], [789, -447, 47, 50, 1, -1.9], [750, -371, 66, 56, 2, 2.1]].map(([x, z, H, l, nr, a]) => { const k = kran(T, stoff, x, z, H, l, nr), r = topf(), w = (u, h, v) => [u, h, v]; for (const q of k.spitzen) r.quader(w, ...q, .22, .22, .22, [.9, .03, .02]); r.quader(w, 1.6, 2.7, 0, .3, .2, .5, [.95, .9, .75]); k.g.add(r.netz(licht)); G.add(k.g); k.a = a; k.nr = nr; return k; });
  for (const [x, z] of [[768, -404], [822, -446], [812, -356]]) { const y = grund(x, z), o = ort(x, y, z, x); T.stab(o(0, 0, 0), o(0, 9, 0), .09, WEISS, 6); for (const v of [-.6, .6]) L.quader(o, .12, 9, v, .08, .28, .4, [.95, .92, .8]); }
  await ruhe(); { const o = T.netz(stoff); o.name = 'Baustelle'; G.add(o); G.add(L.netz(licht)); } scene.add(G); let t = 0;
  return { G, schritt(dt, cam) { const d = Math.hypot(cam.position.x - 795, cam.position.z + 405); G.visible = d < 1900; if (!G.visible) return; t += dt; licht.emissiveIntensity = 2.4 * nacht(); for (const k of K) k.g.rotation.y = k.a + .55 * Math.sin(t * .035 + k.nr * 2.1) + .12 * Math.sin(t * .11 + k.nr); } };
}
