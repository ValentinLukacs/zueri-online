// Gelbe Radstreifen: je Strich Lage und Richtung aus data/velo.txt (scripts/velostreifen.py), 15 cm breit, liegt 8 mm über der Fahrbahn
import * as THREE from 'three';
export function velostreifen(D, groundAt, laenge = 2.6, breite = .15) {
  const P = [], N = [], I = [], hoehe = (x, z, h) => { const g = groundAt(x, z); return g === null ? h : g; };
  for (let i = 0; i + 2 < D.length; i += 3) {
    const x = D[i] / 16, z = D[i + 1] / 16, a = D[i + 2] / 2000, c = Math.cos(a), s = Math.sin(a), m = groundAt(x, z); if (m === null) continue; const n = P.length / 3;
    for (const l of [-.5, 0, .5]) for (const b of [-.5, .5]) { const X = x + c * l * laenge - s * b * breite, Z = z + s * l * laenge + c * b * breite; P.push(X * 128, (hoehe(X, Z, m) + .008 - 30) * 128, Z * 128); N.push(0, 1, 0); }
    for (const k of [0, 2]) I.push(n + k, n + k + 1, n + k + 2, n + k + 2, n + k + 1, n + k + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); g.computeBoundingSphere(); return g;
}
