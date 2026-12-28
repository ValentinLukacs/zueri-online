// Die Stadt liegt nach dem Laden doppelt im Speicher: einmal für das Programm, einmal auf der Grafikkarte, und fast alles in 32 Bit je Zahl.
// Hier werden Richtungen, Farben und Muster fester Netze in 8 oder 16 Bit abgelegt, wo es niemand sieht. Auf dem Handy wird danach das Exemplar
// des Programms freigegeben. Lagen bleiben genau. Läuft nebenher, je Bild ein Netz, damit nichts ruckelt.
import * as THREE from 'three';
const H = THREE.DataUtils.toHalfFloat, V = THREE.DataUtils.fromHalfFloat, LEER = new Float32Array(0), fertig = new WeakSet();
/** Kleinere Ablage für ein Merkmal, null wenn sie zu ungenau wäre. Vier Byte je Ecke sind das kleinste Mass der Grafikkarte */
export function kleiner(name, a) {
  if (!(a.array instanceof Float32Array) || a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute || name === 'position' || a.normalized) return null; const q = a.array, n = a.count, s = a.itemSize;
  let lo = Infinity, hi = -Infinity; for (let i = 0; i < q.length; i++) { const v = q[i]; if (v < lo) lo = v; if (v > hi) hi = v; } if (!(lo > -Infinity && hi < Infinity)) return null;
  /* Drei Werte brauchen vier Plätze: Der vierte bleibt leer und unsichtbar, sonst hielte three ihn bei Farben für die Deckkraft */
  const lege = (A, b, f, norm) => { const o = new A(n * b); for (let i = 0; i < n; i++) for (let k = 0; k < s; k++) o[i * b + k] = f(q[i * s + k]); if (b !== s) return new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(o, b), s, 0, norm); return norm === 'halb' ? new THREE.Float16BufferAttribute(o, s) : new THREE.BufferAttribute(o, s, norm); };
  if (name === 'normal' && s === 3 && lo >= -1.001 && hi <= 1.001) return lege(Int8Array, 4, v => Math.round(Math.max(-1, Math.min(1, v)) * 127), true);
  const b = s + (s & 1); if (b * 2 >= s * 4) return null;
  if (lo >= 0 && hi <= 1) return lege(Uint16Array, b, v => Math.round(v * 65535), true);
  let f = 0; if (b !== s) return null; for (let i = 0; i < q.length; i++) { const e = Math.abs(V(H(q[i])) - q[i]); if (e > f) f = e; } return f > 4e-4 || b !== s ? null : lege(Uint16Array, b, H, 'halb');
}
/** Wie computeBoundingBox, aber direkt über die Zahlen: bei grossen Netzen zehnmal schneller */
function kasten(g) { const a = g.attributes.position; if (a.normalized || a.isFloat16BufferAttribute || a.itemSize !== 3) return g.computeBoundingBox(); const q = a.data?.array || a.array, s = a.data?.stride || 3, E = a.count * s; let x0 = Infinity, y0 = x0, z0 = x0, x1 = -x0, y1 = x1, z1 = x1; for (let i = a.offset || 0; i < E; i += s) { const x = q[i], y = q[i + 1], z = q[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } g.boundingBox = new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)); }
/** Alle Netze, die sich Ecken teilen, gehören zusammen: Tauscht man bei einem etwas aus, muss es bei allen sein */
function gruppen(netze, formen) { const bei = new Map(), G = new Set(); for (const o of netze) { const l = formen(o) || [o.geometry]; let z = { g: new Set() }; G.add(z); for (const g of l) for (const a of Object.values(g.attributes)) { const y = bei.get(a); if (y && y !== z) { for (const h of y.g) { z.g.add(h); for (const c of Object.values(h.attributes)) bei.set(c, z); } G.delete(y); } } for (const g of l) { z.g.add(g); for (const a of Object.values(g.attributes)) bei.set(a, z); } } return G; }
/** netze: feste Netze, die niemand mehr verändert. frei: Exemplar des Programms nach dem Hochladen loslassen. warte: gibt das nächste Bild ab */
export async function schlank(netze, { frei, warte, formen = () => null }) {
  let vorher = 0, nachher = 0, los = 0; for (const z of gruppen(netze, formen)) { const l = [...z.g].filter(g => !fertig.has(g)); if (!l.length) continue; let gross = 0; const alle = new Set(l.flatMap(g => Object.values(g.attributes))); for (const a of alle) gross += a.array?.byteLength || 0; if (gross < 2e4 || [...alle].some(a => a.isInstancedBufferAttribute || (a.data || a).usage !== THREE.StaticDrawUsage || (a.data || a).version > 0)) continue;
    const neu = new Map(); for (const g of l) { fertig.add(g); g.boundingSphere || g.computeBoundingSphere(); g.boundingBox || kasten(g); for (const [k, a] of Object.entries(g.attributes)) if (!neu.has(a)) { neu.set(a, kleiner(k, a)); if (a.array.byteLength > 3e5) await warte(); } }
    if (![...neu.values()].some(Boolean) && !frei) continue; for (const g of l) g.dispose();
    for (const g of l) { for (const [k, a] of Object.entries(g.attributes)) { const b = neu.get(a); if (b) g.setAttribute(k, b); } } for (const [a, b] of neu) { vorher += a.array.byteLength; nachher += (b || a).array.byteLength; }
    if (frei) for (const g of l) for (const a of [...Object.values(g.attributes), g.index]) { const d = a && (a.data || a); if (!d || d.frei) continue; d.frei = true; const n = d.count; d.onUpload(function () { los += this.array.byteLength; this.array = LEER; this.count = n; }); }
    await warte(); }
  return { vorher, nachher, get los() { return los; } };
}
