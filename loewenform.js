// Ein sitzender Löwe aus Stein: aus weich verschmolzenen Körpern geformt und als Netz abgetastet. Für das Denkmal am Hafen Enge und die zwei Löwen am Portal des Hauptbahnhofs.
// Eigene Form nach Fotos des Löwendenkmals (Urs Eggenschwyler), keine Abformung. x voraus, y hoch, z rechts, in Metern; die Pfoten stehen auf 0, die Mähne reicht bis etwa 1.52.
import * as THREE from 'three';
const H = Math.hypot, abs = Math.abs, max = Math.max, min = Math.min, sin = Math.sin, cos = Math.cos, klemm = (a, b, x) => max(a, min(b, x));
const weich = (a, b, k) => { const h = max(0, k - abs(a - b)) / k; return min(a, b) - h * h * k * .25; };
const ei = (x, y, z, a, b, c) => { const k = H(x / a, y / b, z / c), m = H(x / (a * a), y / (b * b), z / (c * c)); return m < 1e-9 ? -min(a, b, c) : k * (k - 1) / m; };
const kegel = (x, y, z, a, b, r, s) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], t = klemm(0, 1, ((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz)); return H(x - a[0] - ux * t, y - a[1] - uy * t, z - a[2] - uz * t) - r - (s - r) * t; };
/** Mitte und Masse des Halses: hier liegt der Schal. ax: Neigung nach vorn */
export const HALS = { x: .36, y: .98, r: [.335, .315], neig: -.38 };
/** Abstand zur Oberfläche, innen negativ */
export function form(x, y, z) {
  const q = abs(z); let d = kegel(x, y, z, [.20, .74, 0], [-.36, .33, 0], .26, .275);
  d = weich(d, ei(x - .30, y - .74, z, .27, .33, .245), .12);
  // Hinterläufe: Schenkel, Fuss, Zehen
  let h = ei(x + .25, y - .30, q - .225, .30, .275, .135); h = weich(h, kegel(x, y, q, [-.20, .075, .27], [.20, .06, .285], .075, .062), .07); h = weich(h, ei(x - .24, y - .055, q - .285, .095, .058, .082), .03); d = weich(d, h, .055);
  // Vorderläufe: Schulter, Unterarm, Pfote
  let v = ei(x - .32, y - .74, q - .20, .15, .22, .095); v = weich(v, kegel(x, y, q, [.37, .66, .205], [.45, .11, .165], .098, .066), .09); v = weich(v, ei(x - .52, y - .06, q - .165, .125, .066, .088), .04); d = weich(d, v, .06);
  for (const e of [0, 1]) { const zl = e ? [.60, .165] : [.305, .285]; const w = (q - zl[1]) / .042; if (abs(w) < 2.2 && y < .13 && abs(x - zl[0]) < .09) d += .011 * (1 - min(1, abs(abs(w) - .55) * 3.2)) * (1 - y / .13); }
  // Schwanz liegt um den rechten Schenkel
  let s = kegel(x, y, z, [-.56, .13, .02], [-.58, .05, .26], .05, .042); s = min(s, kegel(x, y, z, [-.58, .05, .26], [-.34, .045, .43], .042, .038)); s = min(s, kegel(x, y, z, [-.34, .045, .43], [-.06, .045, .455], .038, .035)); s = weich(s, ei(x - .01, y - .055, z - .455, .115, .055, .058), .05); d = weich(d, s, .03);
  // Kopf
  let k = ei(x - .535, y - 1.24, z, .20, .185, .172); k = weich(k, ei(x - .70, y - 1.175, z, .155, .088, .122), .06); k = weich(k, ei(x - .765, y - 1.155, q - .055, .085, .062, .062), .025); k = weich(k, ei(x - .70, y - 1.068, z, .115, .058, .085), .03); k = weich(k, kegel(x, y, q, [.60, 1.335, .025], [.79, 1.245, .03], .062, .040), .035); k = weich(k, kegel(x, y, q, [.655, 1.345, .035], [.62, 1.315, .125], .036, .034), .025); k = weich(k, ei(x - .832, y - 1.232, z, .034, .034, .060), .012); k = weich(k, ei(x - .60, y - 1.17, q - .135, .10, .08, .055), .05);
  k = max(k, -ei(x - .715, y - 1.285, q - .095, .036, .025, .034)); k = min(k, ei(x - .682, y - 1.284, q - .092, .030, .023, .030)); // Augen
  if (x > .62 && y < 1.16 && y > 1.06) k += .016 * max(0, 1 - abs(y - 1.108 - q * .10 + (q > .1 ? (q - .1) * .5 : 0)) / .016); if (x > .76 && y > 1.11 && y < 1.215) k += .014 * max(0, 1 - q / .016); // Maul und Lefzenspalt
  // Mähne: Kragen um das Gesicht, Hals und Brust, in Strähnen
  let m = ei(x - .41, y - 1.215, z, .185, .30, .285); m = weich(m, ei(x - .27, y - 1.02, z, .285, .36, .30), .12); m = weich(m, ei(x - .46, y - .86, z, .17, .30, .20), .10);
  if (m < .09) { const w = Math.atan2(z, y - 1.2 + (x - .41) * .5), l = H(z, y - 1.2, (x - .5) * .8), a = sin(w * 8 + sin(l * 9 + w * 2) * 1.1), b = sin(w * 17 + l * 10 + sin(l * 13 + 2) * .9), c = sin(l * 21 + sin(w * 8 + 1) * 1.7); m -= (.030 * (1 - a * a) + .010 * (1 - b * b) + .007 * c) * klemm(0, 1, (l - .12) / .14); }
  m = max(m, -ei(x - .80, y - 1.205, z, .30, .18, .185)); // Gesicht frei
  k = weich(k, m, .022); const o = max(ei(x - .47, y - 1.425, q - .165, .045, .062, .055), -ei(x - .51, y - 1.43, q - .17, .035, .04, .032)); k = weich(k, o, .015);
  return weich(d, k, .035);
}
const B0 = [-.70, -.02, -.42], B1 = [.92, 1.60, .56];
/** Netz der Form, e: Kantenlänge des Rasters in Metern. warte: zwischendurch aufgerufen, damit das Bild weiterläuft */
export async function loewennetz(e = .027, warte = async () => {}) {
  const n = [0, 1, 2].map(i => Math.ceil((B1[i] - B0[i]) / e) + 1), [X, Y, Z] = n, D = new Float32Array(X * Y * Z).fill(9), G = 5, nr = (i, j, k) => (k * Y + j) * X + i; let t0 = performance.now();
  // zuerst grob: nur Würfel rechnen, durch die die Oberfläche geht
  for (let k = 0; k < Z; k += G) { for (let j = 0; j < Y; j += G) for (let i = 0; i < X; i += G) { const m = (G / 2) * e, c = form(B0[0] + i * e + m, B0[1] + j * e + m, B0[2] + k * e + m); if (abs(c) > G * e * 1.15) { if (c < 0) for (let c_ = k; c_ < min(Z, k + G); c_++) for (let b = j; b < min(Y, j + G); b++) for (let a = i; a < min(X, i + G); a++) D[nr(a, b, c_)] = -9; continue; } for (let c_ = k; c_ < min(Z, k + G); c_++) for (let b = j; b < min(Y, j + G); b++) for (let a = i; a < min(X, i + G); a++) D[nr(a, b, c_)] = form(B0[0] + a * e, B0[1] + b * e, B0[2] + c_ * e); } if (performance.now() - t0 > 6) { await warte(); t0 = performance.now(); } }
  const P = [], V = new Int32Array(X * Y * Z).fill(-1), I = [];
  for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) { let s = 0, a = 0, b = 0, c = 0, m = 0; for (let q = 0; q < 8; q++) if (D[nr(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))] < 0) m |= 1 << q; if (!m || m === 255) continue;
    for (const [p, q] of KANTEN) { if ((m >> p & 1) === (m >> q & 1)) continue; const u = D[nr(i + (p & 1), j + (p >> 1 & 1), k + (p >> 2))], w = D[nr(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))], t = u / (u - w); a += (p & 1) + ((q & 1) - (p & 1)) * t; b += (p >> 1 & 1) + ((q >> 1 & 1) - (p >> 1 & 1)) * t; c += (p >> 2) + ((q >> 2) - (p >> 2)) * t; s++; }
    V[nr(i, j, k)] = P.length / 3; P.push(B0[0] + (i + a / s) * e, B0[1] + (j + b / s) * e, B0[2] + (k + c / s) * e); }
  await warte();
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const o = D[nr(i, j, k)] < 0; for (const [a, u, v] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]) { if (D[nr(i + a[0], j + a[1], k + a[2])] < 0 === o) continue; const f = (p, q) => V[nr(i - u[0] * p - v[0] * q, j - u[1] * p - v[1] * q, k - u[2] * p - v[2] * q)], A = f(0, 0), E = f(1, 0), C = f(1, 1), F = f(0, 1); if (o) I.push(A, E, C, A, C, F); else I.push(A, C, E, A, F, C); } }
  // Verwitterung: in den Fugen dunkel, oben von Regen und Flechten grau, unten heller
  const z = P.length / 3, N = new Float32Array(z * 3), K = new Float32Array(z * 3); t0 = performance.now();
  for (let i = 0; i < z; i++) { const x = P[i * 3], y = P[i * 3 + 1], w = P[i * 3 + 2], h = .016, a = form(x + h, y, w) - form(x - h, y, w), b = form(x, y + h, w) - form(x, y - h, w), c = form(x, y, w + h) - form(x, y, w - h), l = H(a, b, c) || 1; N[i * 3] = a / l; N[i * 3 + 1] = b / l; N[i * 3 + 2] = c / l; const fuge = klemm(0, 1, form(x + a / l * .045, y + b / l * .045, w + c / l * .045) / .045), fleck = .5 + .5 * sin(x * 9 + sin(y * 7 + w * 5) * 2) * sin(w * 11 + y * 4), s = (.42 + .58 * fuge) * (.80 + .20 * fleck) * (1 - .22 * max(0, b / l)); K[i * 3] = s; K[i * 3 + 1] = s * .985; K[i * 3 + 2] = s * .95; if (!(i & 255) && performance.now() - t0 > 6) { await warte(); t0 = performance.now(); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setIndex(z > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1)); g.computeBoundingSphere(); return g;
}
const KANTEN = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
/** Ein gestrickter Schal, der dem Hals wirklich folgt: von der Achse nach aussen gesucht, bis die Mähne aufhört. Ring, danach die zwei Enden vorn auf der Seite seite (1 rechts, -1 links).
 *  Das Netz ist der Länge nach geordnet, teil(u) zeigt es bis zum Anteil u (0 bis 1): so wächst der Schal beim Binden */
export function schalnetz(farben, seite = 1) {
  const P = [], N = [], C = [], I = [], n = 112, m = 7, br = .125, [fa, fb] = farben.map(h => new THREE.Color(h)), ca = cos(HALS.neig), sa = sin(HALS.neig), ort = (w, r, v) => { const a = cos(w) * r, b = sin(w) * r * seite; return [HALS.x - .02 + a * ca - v * sa, HALS.y - .02 + a * sa + v * ca, b]; }, farbe = (s, j, k) => { const c = Math.floor(s / .105) % 2 ? fb : fa, masche = .80 + .2 * abs(sin(s * 95)) * (j % 2 ? .8 : 1); C.push(c.r * masche * k, c.g * masche * k, c.b * masche * k); };
  const band = (L, wende) => { const a = P.length / 3; L.forEach((q, i) => { for (let j = 0; j <= m; j++) { P.push(...q.p[j]); N.push(0, 0, 0); farbe(q.s, j, j === 0 || j === m ? .72 : 1); } if (i) for (let j = 0; j < m; j++) { const e = a + i * (m + 1) + j, d = e - m - 1; wende ? I.push(d, d + 1, e, d + 1, e + 1, e) : I.push(d, e, d + 1, d + 1, e, e + 1); } }); };
  // Ring: beginnt vorn beim Knoten
  const W0 = .62, R = []; for (let i = 0; i <= n; i++) { const w = W0 + i / n * 2 * PI, p = []; for (let j = 0; j <= m; j++) { const v = (j / m - .5) * 2, h = v * br / 2 * (1 + .12 * sin(w * 3)) + .018 * sin(w * 2 + 1); let r = .62; for (let k = 0; k < 40; k++) { const q = ort(w, r, h), d = form(...q); if (d < .012) break; r -= max(.004, d * .8); } p.push(ort(w, r + .012 + .030 * Math.sqrt(max(0, 1 - v * v * .98)) + .006 * sin(w * 9 + j), h)); } R.push({ p, s: i / n * 2.1 }); } for (let d = 0; d < 2; d++) for (let i = 1; i < n; i++) for (let j = 0; j <= m; j++) { const a = R[i - 1].p[j], b = R[i].p[j], c = R[i + 1].p[j]; for (const k of [0, 1, 2]) b[k] = (a[k] + b[k] * 2 + c[k]) / 4; }
  band(R, seite < 0); const ring = I.length;
  // Knoten und zwei Enden, die an der Brust hängen
  const K = R[0].p[3], kn = []; for (let i = 0; i <= 10; i++) { const w = i / 10 * 2 * PI, p = []; for (let j = 0; j <= m; j++) { const u = j / m * PI, r = .062 * sin(u) + .004; p.push([K[0] + .025 + cos(u) * .02 + cos(w) * r * .75, K[1] + cos(u) * .075, K[2] + sin(w) * r * 1.1]); } kn.push({ p, s: .05 + i * .012 }); } band(kn, false);
  for (const [off, lang, dreh] of [[-.045, .46, .25], [.055, .37, -.3]]) { const E = []; for (let i = 0; i <= 14; i++) { const t = i / 14, y = K[1] - .03 - t * lang, p = []; for (let j = 0; j <= m; j++) { const v = (j / m - .5) * .135 * (.75 + .25 * t), z = K[2] + off * (.4 + t) + v * cos(dreh) + .012 * sin(t * 5); let x = K[0] + .09; for (let k = 0; k < 30; k++) { const d = form(x, y, z); if (d < .012) break; x -= max(.004, min(.03, d * .8)); if (x < K[0] - .10) break; } p.push([max(x, K[0] - .10) + .022 + v * sin(dreh) * .25 + .010 * cos(v * 40), y, z]); } E.push({ p, s: t * lang }); } for (let d = 0; d < 3; d++) for (let i = 1; i < 14; i++) for (let j = 0; j <= m; j++) E[i].p[j][0] = (E[i - 1].p[j][0] + E[i].p[j][0] * 2 + E[i + 1].p[j][0]) / 4; band(E, false);
    /* Fransen */ const l = E[14].p; for (let j = 0; j < m; j++) { const a = P.length / 3, x = l[j][0], y = l[j][1], z = (l[j][2] + l[j + 1][2]) / 2; for (const q of [[x, y, z - .006], [x, y, z + .006], [x + .006, y - .075, z + .004], [x + .006, y - .075, z - .004]]) { P.push(...q); N.push(0, 0, 0); C.push(fb.r * .9, fb.g * .9, fb.b * .9); } I.push(a, a + 1, a + 2, a, a + 2, a + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); return { g, teil: u => g.setDrawRange(0, u >= .999 ? Infinity : Math.round(ring / 3 * klemm(0, 1, u / .8)) * 3) };
}
const PI = Math.PI;
