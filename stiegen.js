// Kleine Treppen, wo ein eingezeichneter Gehweg an einer Geländestufe endete (gefunden mit pakete/pruefung/p60-umweg.mjs).
// Je Treppe [x, z, dx, dz, Höhe, Breite]: oberer Rand in der Mitte, Richtung hinunter, Höhenunterschied, Breite in Metern.
import * as THREE from 'three';
export const STEIL = 1.75, TRITT = .17; // Meter Länge je Meter Höhe

/** Felder und Höhen einer Treppe: [[Spalte, Zeile, Höhe]] im 1-m-Raster. mitte(i,j) gibt die Lage eines Feldes */
export function felder([x, z, dx, dz, h, b], oben) {
  const L = [], l = h * STEIL, r = Math.ceil(l + b + 2); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const X = Math.floor(x + i) + .5, Z = Math.floor(z + j) + .5, u = (X - x) * dx + (Z - z) * dz, v = (X - x) * dz - (Z - z) * dx; if (u > -.55 && u < l + .2 && Math.abs(v) < b / 2 + .35) L.push([X, Z, oben - h * Math.max(0, Math.min(1, u / l))]); } return L;
}
/** ebene: { boden(x,z), setze(x,z,y), oeffne(x,z) } */
export function lege(T, { boden, setze, oeffne }) {
  const [x, z, dx, dz, h, b] = T, oben = boden(x - dx * .6, z - dz * .6); if (oben === null) return null; for (const [X, Z, y] of felder(T, oben)) setze(X, Z, y);
  const l = h * STEIL; for (let u = -1.3; u <= l + .7; u += .25) for (let v = -b / 2 + .12; v <= b / 2 - .1; v += .25) oeffne(x + dx * u + dz * v, z + dz * u - dx * v); return oben;
}
/** Sichtbare Tritte mit Wangen, in Metern der Stadt. uv in Metern */
export function netz(T, oben) {
  const [x, z, dx, dz, h, b] = T, P = [], N = [], U = [], C = [], n = Math.max(2, Math.round(h / TRITT)), l = h * STEIL, s = l / n, r = h / n, welt = (u, y, v) => [x + dx * u + dz * v, y, z + dz * u - dx * v];
  const quad = (a, c, d, e, nn, w, hh, t = 1) => { P.push(...a, ...c, ...d, ...a, ...d, ...e); for (let i = 0; i < 6; i++) { N.push(...nn); C.push(t, t, t); } U.push(0, 0, w, 0, w, hh, 0, 0, w, hh, 0, hh); };
  const kiste = (u0, u1, y0, y1, v0, v1, t) => { const q = welt; const vo = [dx, 0, dz], se = [dz, 0, -dx], ne = v => v.map(k => -k); quad(q(u0, y1, v1), q(u1, y1, v1), q(u1, y1, v0), q(u0, y1, v0), [0, 1, 0], u1 - u0, v1 - v0, t); quad(q(u1, y0, v1), q(u1, y0, v0), q(u1, y1, v0), q(u1, y1, v1), vo, v1 - v0, y1 - y0, t * .6); quad(q(u0, y0, v1), q(u1, y0, v1), q(u1, y1, v1), q(u0, y1, v1), se, u1 - u0, y1 - y0, t * .92); quad(q(u1, y0, v0), q(u0, y0, v0), q(u0, y1, v0), q(u1, y1, v0), ne(se), u1 - u0, y1 - y0, t * .92); };
  for (let i = 0; i < n; i++) kiste(i ? i * s : -.35, (i + 1) * s, oben - h - .6, oben - (i + 1) * r + r * .5, -b / 2, b / 2, i % 2 ? .76 : .8);
  for (const v of [-b / 2 - .16, b / 2]) for (let i = 0; i < n; i += 2) kiste(i * s - (i ? 0 : .35), Math.min(n, i + 2) * s, oben - h - .6, oben - i * r + .1, v, v + .16, .68);
  const g = new THREE.BufferGeometry(); for (const [k, a, m] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, m)); return g;
}
export const STIEGEN = [
  [435.89, 536.72, 0.89, 0.45, 5.42, 1.8], // Weg 2061
  [-128.63, -248.97, -1, -0.03, 3.61, 1.8], // Weg 3732
  [27.39, -803.49, -0.94, 0.33, 4.12, 1.8], // Weg 4877 Walchetreppe
  [217.09, -355.98, -0.9, 0.43, 1.02, 1.6], // Weg 5354 Gräbligasse
];
