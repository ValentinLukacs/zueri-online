// Wandbilder und Malschriften auf Brandmauern (Standorte: kahl/waehlen.py, Bilder: kahl/bilder.py). Ein Netz, ein Bild für die ganze Stadt.
import * as THREE from 'three';
const blob = d => new Blob([Uint8Array.from(atob(d.split(',')[1]), z => z.charCodeAt(0))], { type: 'image/webp' });
export async function wandbilder(scene, liste, tex) {
  const bild = await tex(blob((await import('./kahlbild.js')).default)), P = [], N = [], T = [], I = [];
  for (const [c, x, y, z, yaw, b, h] of liste) {
    // yaw: Richtung der Wand nach aussen, 0 = Norden, positiv nach Osten
    const nx = Math.sin(yaw), nz = -Math.cos(yaw), tx = -nz, tz = nx, i = P.length / 3; // t: von der Strasse aus nach links
    const [u0, v0, u1, v1] = c < 4 ? [c % 2 / 2, 1 - (c >> 1) / 4, c % 2 / 2 + .5, .75 - (c >> 1) / 4] : [(c - 4) / 4, .5, (c - 3) / 4, 0], r = .0012;
    for (const [s, q, u, v] of [[.5, .5, u0 + r, v0 - r], [-.5, .5, u1 - r, v0 - r], [-.5, -.5, u1 - r, v1 + r], [.5, -.5, u0 + r, v1 + r]]) { P.push(x + nx * .07 + tx * s * b, y + q * h, z + nz * .07 + tz * s * b); N.push(nx, 0, nz); T.push(u, v); }
    I.push(i, i + 3, i + 2, i, i + 2, i + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
  const m = new THREE.MeshStandardMaterial({ map: bild, roughness: .95, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, color: 0xd8d2c8 }), o = new THREE.Mesh(g, m); o.name = 'Wandbilder'; o.receiveShadow = true; o.renderOrder = 1; scene.add(o); return o;
}
