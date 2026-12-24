// Rathausbrücke von Hand: im Bodenmodell war sie ein Damm. Hier fliesst die Limmat darunter durch, auf Pfeilern in Flussrichtung.
// Dieselben Masse stehen in scripts/wasserkarte.py, damit Boote dort fahren, wo man Wasser sieht.
import * as THREE from 'three';
const UNTEN = 7.82, WASSER = 5.67, X0 = -1.4, X1 = 45;
// Umriss der Platte, im Uhrzeigersinn von Nordwesten
const PLATTE = [[-1.4, 46.4], [9.6, 46.4], [20.9, 45.5], [32, 44.8], [45, 43.9], [45, 84.6], [36.8, 85.3], [36.8, 92.5], [14.6, 93.9], [14.6, 101.6], [0, 102.3], [0, 87.7], [9.5, 85.9], [7.9, 71.5], [5.6, 69.6], [0, 69.4], [-1.4, 69.5]];
const PFEILER = [[11.2, 48, 99], [22.6, 47.5, 91.5], [34, 46.6, 90.5]]; // x, von z, bis z
/** Ufermauer, die quer durch den Fluss stand, wird zur Kante der Brückenplatte. ox, oz: Mitte des Netzes (Raster 1/128 m, Höhe ab 30 m) */
export function anheben(g, ox, oz) {
  if (Math.abs(ox - 20) > 170 || Math.abs(oz - 72) > 190) return; const p = g.attributes.position, y = (UNTEN - 30) * 128;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 128 + ox, z = p.getZ(i) / 128 + oz; if (x > -1.45 && x < 45.05 && z > 43 && z < 103 && p.getY(i) < y - 60) p.setY(i, y); }
}
/** Hauswände auf der Brücke enden in der Platte statt im Wasser. P: x, y, z, w in cm */
export function waendeKuerzen(P, ox, oz) {
  if (Math.abs(ox - 20) < 170 && Math.abs(oz - 72) < 190) for (let i = 0; i < P.length; i += 4) { const x = P[i] / 100 + ox, z = P[i + 2] / 100 + oz; if (x > -1.3 && x < 44.9 && z > 44.5 && z < 102 && P[i + 1] < 800) P[i + 1] = 800; } return P;
}
export function rathausbruecke({ add, stein, wasser }) {
  const form = new THREE.Shape(PLATTE.map(([x, z]) => new THREE.Vector2(x, z))), flach = new THREE.ShapeGeometry(form).rotateX(Math.PI / 2).translate(0, UNTEN, 0); { const n = flach.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, -1, 0); }
  add(flach, new THREE.MeshStandardMaterial({ color: 0x77736a, roughness: .95, side: THREE.DoubleSide }), true);
  const P = []; const q = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d), wand = (l, y0, y1) => { for (let i = 0; i + 1 < l.length; i++) q([l[i][0], y0, l[i][1]], [l[i + 1][0], y0, l[i + 1][1]], [l[i + 1][0], y1, l[i + 1][1]], [l[i][0], y1, l[i][1]]); };
  wand([[X0, 46.1], [X0, 69.6]], 3.5, UNTEN); wand([[X1, 43.7], [X1, 84.7]], 3.5, UNTEN); // Widerlager
  for (const [x, a, b] of PFEILER) { const l = []; for (let i = 0; i <= 8; i++) { const w = Math.PI * i / 8; l.push([x - Math.cos(w) * .6, a - Math.sin(w) * .9]); } for (let i = 0; i <= 8; i++) { const w = Math.PI * i / 8; l.push([x + Math.cos(w) * .6, b + Math.sin(w) * .9]); } l.push(l[0]); wand(l, 3.5, UNTEN); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); add(g, stein, true);
  // Unterzüge quer zum Fluss geben der Unterseite Tiefe
  const B = []; for (let z = 50; z < 84; z += 5.6) B.push(new THREE.BoxGeometry(X1 - X0 - (z > 68 ? 12 : 0), .34, .5).translate((X0 + X1) / 2 + (z > 68 ? 6 : 0), UNTEN - .17, z)); for (const b of B) add(b, stein, true);
  const w = new THREE.PlaneGeometry(X1 - X0 + 1.6, 52, 8, 8).rotateX(-Math.PI / 2).translate((X0 + X1) / 2, WASSER, 70); add(w, wasser);
}
