// Lindenhof: Kiesplatz statt Pflaster, Lindenlaub am Boden und zwei grosse Schachfelder. Von Hand gesetzt nach Fotos des Platzes.
import * as THREE from 'three';
const RAND = [[-127.1, -50], [-116.6, -24.6], [-93.5, -27.2], [-76.4, -28.3], [-76.5, -33.4], [-44.1, -35.5], [-36, -37.8], [-36.8, -49.6], [-41.7, -74.9], [-55.2, -94.2], [-92.4, -106.3], [-107.2, -105.5], [-121.7, -95.1], [-134.2, -83.3], [-131.2, -63.9]];
const BRETTER = [[-55, -61, .10], [-91, -73, .10]], FELD = .46;
export const imLindenhof = (x, z) => { let c = false; for (let i = 0, j = RAND.length - 1; i < RAND.length; j = i++) { const [a, b] = RAND[i], [d, e] = RAND[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
/** Trennt die Dreiecke des Platzes aus einem Bodennetz (Raster 1/128 m) und gibt sie als eigenes Netz zurück, sonst null. */
export function platzAbtrennen(g, ox, oz) {
  if (ox + 128 < -135 || ox - 128 > -35 || oz + 128 < -107 || oz - 128 > -24) return null;
  const p = g.attributes.position, ix = g.index.array, A = [], B = [], m = (i, f) => (p[f](ix[i]) + p[f](ix[i + 1]) + p[f](ix[i + 2])) / 384;
  for (let i = 0; i < ix.length; i += 3) (imLindenhof(m(i, 'getX') + ox, m(i, 'getZ') + oz) ? B : A).push(ix[i], ix[i + 1], ix[i + 2]);
  if (!B.length) return null;
  const k = new THREE.BufferGeometry(); for (const n in g.attributes) k.setAttribute(n, g.attributes[n]);
  k.setIndex(new THREE.BufferAttribute(new Uint32Array(B), 1)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(A), 1)); k.boundingSphere = g.boundingSphere; return k;
}
const zufall = s => () => (s = s * 16807 % 2147483647) / 2147483647;
// Gedrechselte Figuren: Halbprofil aus Radius und Höhe in Zentimetern
const FUSS = [[0, 0], [12, 0], [12.5, 2], [11, 5], [8, 7]], PROFIL = {
  bauer: [...FUSS, [5, 14], [4.2, 22], [7, 24], [4, 26], [6.6, 30], [7.2, 34], [5, 39], [0, 41]],
  turm: [...FUSS, [7.4, 16], [6.6, 32], [9, 35], [9.4, 45], [7, 45], [7, 41], [0, 41]],
  laeufer: [...FUSS, [5.6, 16], [4.4, 36], [7.6, 38], [4.6, 41], [7, 47], [6, 54], [2, 60], [2.4, 62], [0, 64]],
  dame: [...FUSS, [6.4, 18], [4.8, 46], [8.4, 48], [5, 51], [9, 66], [6, 66], [3, 70], [0, 72]],
  koenig: [...FUSS, [6.8, 18], [5.2, 50], [9, 52], [5.4, 55], [8.6, 69], [4, 73], [0, 74]]
};
function figur(art) {
  if (art !== 'springer') { const l = new THREE.LatheGeometry(PROFIL[art].map(([r, h]) => new THREE.Vector2(r / 100, h / 100)), 14); if (art !== 'koenig') return [l]; return [l, new THREE.BoxGeometry(.03, .13, .03).translate(0, .80, 0), new THREE.BoxGeometry(.10, .03, .03).translate(0, .81, 0)]; }
  const s = new THREE.Shape(); [[-8, 8], [7, 8], [6, 20], [9, 30], [6, 41], [2, 47], [0, 52], [-2, 46], [-12, 37], [-13, 32], [-9, 31], [-3, 33], [-6, 22]].forEach(([x, y], i) => i ? s.lineTo(x / 100, y / 100) : s.moveTo(x / 100, y / 100));
  return [new THREE.LatheGeometry([...FUSS, [0, 8]].map(([r, h]) => new THREE.Vector2(r / 100, h / 100)), 14), new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .012, bevelThickness: .015, bevelSegments: 2 }).translate(0, 0, -.035)];
}
// Zwei Partien nach einigen Zügen: Linie, Reihe, Figur, Seite. Geschlagene Figuren stehen neben dem Feld.
const PARTIEN = [
  'a1tw e1kw f1tw d1dw c3sw f3sw c4lw c1lw a2bw b2bw c2bw d3bw e4bw f2bw g2bw h2bw a8ts e8ks h8ts d8ds c6ss f6ss c5ls c8ls a7bs b7bs c7bs d6bs e5bs f7bs g7bs h7bs',
  'g1kw f1tw d4dw a2bw b3bw e5bw g2bw h2bw e3lw g8ks e8ts c7ds a6bs b7bs f7bs g6bs h7bs d5bs'];
const ART = { t: 'turm', s: 'springer', l: 'laeufer', d: 'dame', k: 'koenig', b: 'bauer' };
export function lindenhof({ scene, groundAt }) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), r = zufall(77); x.fillStyle = '#8d8a83'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const h = (i + j) % 2, v = r() * 10 | 0; x.fillStyle = h ? `rgb(${176 + v},${171 + v},${160 + v})` : `rgb(${74 + v},${72 + v},${70 + v})`; x.fillRect(18 + i * 59.5 + .8, 18 + j * 59.5 + .8, 58, 58); }
  for (let i = 0; i < 2600; i++) { x.fillStyle = r() < .5 ? 'rgba(40,36,30,.10)' : 'rgba(230,220,200,.08)'; x.fillRect(r() * 512, r() * 512, 1 + r() * 5, 1 + r() * 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const br = 8.6 * FELD, H = [];
  const platte = new THREE.MeshStandardMaterial({ map: t, roughness: .85 }), kante = new THREE.MeshStandardMaterial({ color: 0x8d8a83, roughness: .9 });
  const holz = { w: new THREE.MeshStandardMaterial({ color: 0x9a6430, roughness: .42 }), s: new THREE.MeshStandardMaterial({ color: 0x1d1a18, roughness: .38 }) }, L = {};
  BRETTER.forEach(([X, Z, w], n) => {
    const y = Math.max(...[-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => groundAt(X + a * br / 2, Z + b * br / 2) ?? 0))) + .03, o = new THREE.Mesh(new THREE.BoxGeometry(br, .5, br), [kante, kante, platte, kante, kante, kante]); H.push([X, Z]);
    o.position.set(X, y - .25, Z); o.rotation.y = w; o.receiveShadow = true; scene.add(o); const q = zufall(5 + n);
    const stell = (a, u, v, s, h) => (L[a + s] ||= []).push([X + Math.cos(w) * u + Math.sin(w) * v, h ?? (groundAt(X + Math.cos(w) * u + Math.sin(w) * v, Z - Math.sin(w) * u + Math.cos(w) * v) ?? y), Z - Math.sin(w) * u + Math.cos(w) * v, a === 'springer' ? w + (s === 'w' ? -1.57 : 1.57) + (q() - .5) * .5 : q() * 6]);
    for (const z of PARTIEN[n].split(' ')) stell(ART[z[2]], (z.charCodeAt(0) - 100.5) * FELD + (q() - .5) * .08, (+z[1] - 4.5) * FELD + (q() - .5) * .08, z[3], y);
    if (n) ['bauer', 'turm', 'springer', 'laeufer', 'bauer', 'springer'].forEach((a, i) => stell(a, br / 2 + .35 + (q() - .5) * .2, -1.3 + i * .42, i % 2 ? 's' : 'w'));
  });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), E = new THREE.Vector3(1, 1, 1);
  for (const [k, l] of Object.entries(L)) for (const g of figur(k.slice(0, -1))) { const o = new THREE.InstancedMesh(g, holz[k.slice(-1)], l.length); l.forEach((p, i) => o.setMatrixAt(i, M.compose(P.set(p[0], p[1], p[2]), Q.setFromAxisAngle(Y, p[3]), E))); o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); scene.add(o); }
  // Gefallenes Laub und Lindenblüten, in lockeren Haufen
  const blatt = new THREE.BufferGeometry(); blatt.setAttribute('position', new THREE.Float32BufferAttribute([0, .004, -.055, .035, .018, 0, 0, .004, .06, -.035, .012, 0], 3)); blatt.setIndex([0, 2, 1, 0, 3, 2]); blatt.computeVertexNormals();
  const n = 3200, o = new THREE.InstancedMesh(blatt, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), n), F = new THREE.Color(), T = [[.62, .34, .07], [.74, .52, .14], [.44, .21, .06], [.52, .48, .14]]; let i = 0, hx = 0, hz = 0;
  for (let v = 0; v < 16000 && i < n; v++) { if (v % 26 === 0) { hx = -135 + r() * 100; hz = -107 + r() * 83; } const a = r() * 6.283, d = r() * r() * 7, X = hx + Math.cos(a) * d, Z = hz + Math.sin(a) * d; if (!imLindenhof(X, Z) || H.some(b => Math.hypot(b[0] - X, b[1] - Z) < 2.6 && r() < .9)) continue; const y = groundAt(X, Z); if (y === null) continue; const f = T[r() * 4 | 0], g = 1.0 + r() * .8; o.setMatrixAt(i, M.compose(P.set(X, y + .012, Z), Q.setFromAxisAngle(Y, r() * 6.283), E.set(g, 1, g * (.8 + r() * .5)))); o.setColorAt(i++, F.setRGB(...f)); }
  o.count = i; o.receiveShadow = true; o.computeBoundingSphere(); scene.add(o);
}
