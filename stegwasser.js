// Wasser unter den Schiffsstegen: die Seefläche hatte dort Löcher, weil die Stege als Land galten.
import { STEGE } from './stegdaten.js';
export function stegwasser(W) { const y = W[1], o = [];
  for (const { a, d, L, w, land } of STEGE) { const r = w / 2 + 4.2, p = (u, v) => [a[0] + d[0] * u - d[1] * v, y, a[1] + d[1] * u + d[0] * v], u0 = land > 1 ? .2 : -3, A = p(u0, -r), B = p(L + 5, -r), C = p(L + 5, r), D = p(u0, r); o.push(...A, ...C, ...B, ...A, ...D, ...C); }
  const Z = new Float32Array(W.length + o.length); Z.set(W); Z.set(o, W.length); return Z; }
/** Dreiecke des alten Unterbaus unter den Stegen weglassen */
export function ohneDamm(T) { const o = []; for (let i = 0; i < T.length; i += 9) { const x = (T[i] + T[i + 3] + T[i + 6]) / 3, z = (T[i + 2] + T[i + 5] + T[i + 8]) / 3; if (z < 660 || z > 806 || !STEGE.some(({ a, d, L, w }) => { const p = x - a[0], q = z - a[1], u = p * d[0] + q * d[1], v = -p * d[1] + q * d[0]; return u > .4 && u < L + 5 && Math.abs(v) < w / 2 + 4.2; })) for (let k = 0; k < 9; k++) o.push(T[i + k]); } return new Float32Array(o); }
