// Nebenprozess von ferne.js: vereinfacht Netze mit meshoptimizer (Arseny Kapoulkine, MIT), damit das Bild dabei nicht stockt.
// Auch das Nachschlagen geschieht hier: Netz lesen, Marke rechnen, mitgelieferte oder früher gerechnete Formen auspacken.
import { MeshoptSimplifier as M } from './lib/vereinfachen.js';
/** Netz ohne Eckenliste: gleiche Ecken bekommen dieselbe Nummer, sonst hängt kein Dreieck am andern */
function verschweisse(index, ort, art, breit) {
  const n = index.length, A = new Uint32Array(ort.buffer), B = new Uint32Array(art.buffer), gross = 1 << Math.ceil(Math.log2(n * 2)), tafel = new Int32Array(gross).fill(-1);
  const gleich = (a, b) => { for (let k = 0; k < 3; k++) if (A[a * 3 + k] !== A[b * 3 + k]) return false; for (let k = 0; k < breit; k++) if (B[a * breit + k] !== B[b * breit + k]) return false; return true; };
  for (let i = 0; i < n; i++) { let h = 2166136261; for (let k = 0; k < 3; k++) h = Math.imul(h ^ A[i * 3 + k], 16777619); for (let k = 0; k < breit; k++) h = Math.imul(h ^ B[i * breit + k], 16777619); h = (h ^ h >>> 15) & gross - 1; while (tafel[h] >= 0 && !gleich(tafel[h], i)) h = h + 1 & gross - 1; if (tafel[h] < 0) tafel[h] = i; index[i] = tafel[h]; }
}
// Einmal gerechnet, bleiben die Formen auf dem Gerät: Beim nächsten Start sind sie sofort da, und der Nebenprozess nimmt dem Spiel keine Kraft weg
let lager = null; const gebraucht = new Set(), offen = new Map(), LAGER = 'zueri-formen2';
const oeffne = () => lager ??= (async () => { try { return await caches.open(LAGER); } catch { return null; } })();
const marke = (ort, art, index, rest) => { let a = 2166136261, b = 5381; for (const L of [new Uint32Array(ort.buffer), new Uint32Array(art.buffer), index]) for (let i = 0; i < L.length; i++) { a = Math.imul(a ^ L[i], 16777619); b = Math.imul(b, 33) + L[i] | 0; } return `formen/${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}-${index.length}-${rest}`; };
async function hole(k) { gebraucht.add(k); const v = (await pack)?.get(k.slice(7)); if (v) return entpacke(v); try { const r = await (await oeffne())?.match(k); if (!r) return null; const u = new Uint32Array(await r.arrayBuffer()), aus = []; let p = 1 + u[0]; for (let i = 0; i < u[0]; i++) { aus.push(u.slice(p, p + u[1 + i])); p += u[1 + i]; } return aus; } catch { return null; } }
async function lege(k, aus) { try { const n = aus.reduce((a, q) => a + q.length, 1 + aus.length), u = new Uint32Array(n); u[0] = aus.length; let p = 1 + aus.length; aus.forEach((q, i) => { u[1 + i] = q.length; u.set(q, p); p += q.length; }); await (await oeffne())?.put(k, new Response(u.buffer)); } catch { /* Speicher voll: nächstes Mal wieder rechnen */ } }
// Mitgeliefert: Marke -> gepackte Formen. So stehen sie auch beim ersten Besuch gleich bereit.
// Passt eine Marke nicht, weil sich eine Form geändert hat oder das Gerät anders rundet, wird selbst gerechnet.
let packDa, pack = new Promise(r => packDa = r);
const liesPack = d => { const v = new DataView(d.buffer, d.byteOffset), M = new Map(), T = new TextDecoder(); let p = 0; while (p < d.length) { const n = d[p], l = v.getUint32(p + 1, true); M.set(T.decode(d.subarray(p + 5, p + 5 + n)), d.subarray(p + 5 + n, p + 5 + n + l)); p += 5 + n + l; } return M; };
/** Eckennummern als Abstand zur vorigen, ein bis fünf Byte: Nachbardreiecke teilen sich Ecken, die Abstände sind klein */
function packe(L) { const o = [], z = n => { while (n > 127) { o.push(n & 127 | 128); n >>>= 7; } o.push(n); }; z(L.length); for (const u of L) { z(u.length); let v = 0; for (const i of u) { const d = i - v; z(d < 0 ? -d * 2 - 1 : d * 2); v = i; } } return Uint8Array.from(o); }
function entpacke(d) { let p = 0; const z = () => { let n = 0, s = 0, b; do { b = d[p++]; n |= (b & 127) << s; s += 7; } while (b > 127); return n >>> 0; }; return Array.from({ length: z() }, () => { const u = new Uint32Array(z()); let v = 0; for (let i = 0; i < u.length; i++) { const e = z(); v += e & 1 ? -(e + 1) / 2 : e / 2; u[i] = v; } return u; }); }
/** Zahl eines Feldes so lesen, wie three.js es tut: gepackte Werte auf -1 bis 1 oder 0 bis 1, 16-Bit-Kommazahlen ausgepackt */
const halb = h => { const s = h & 0x8000 ? -1 : 1, e = h >> 10 & 31, m = h & 1023; return e === 0 ? s * m * 2 ** -24 : e === 31 ? (m ? NaN : s * Infinity) : s * (1 + m / 1024) * 2 ** (e - 15); };
function leser(F, { f, s, o, norm, halb: h }) { const A = F[f], t = A.constructor.name, d = { Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 }[t]; return h ? (i, k) => halb(A[i * s + o + k]) : norm && d ? t[0] === 'I' ? (i, k) => Math.max(A[i * s + o + k] / d, -1) : (i, k) => A[i * s + o + k] / d : (i, k) => A[i * s + o + k]; }
function lesen({ felder, ort: P, merk, ix, n, mal, fehler, rand }) {
  const breit = merk.reduce((a, w) => a + w[1], 0), ort = new Float32Array(n * 3), art = new Float32Array(n * breit), p = leser(felder, P); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) ort[i * 3 + k] = p(i, k) * mal;
  let j0 = 0; for (const [q, m] of merk) { const l = leser(felder, q); for (let i = 0, j = j0; i < n; i++, j += breit) for (let k = 0; k < m; k++) art[j + k] = l(i, k); j0 += m; }
  const lose = !ix, index = lose ? Uint32Array.from({ length: n - n % 3 }, (_, i) => i) : Uint32Array.from(ix); return { ort, art, breit, index, lose, rand, fehler, n, gewicht: merk.flatMap(w => Array(w[1]).fill(w[2])) };
}
const gib = (id, aus, n) => { const l = n < 65536 ? aus.map(u => Uint16Array.from(u)) : aus; self.postMessage({ id, aus: l }, l.map(a => a.buffer)); };
let kette = Promise.resolve(); self.onmessage = e => { if (e.data.art === 'pack') { mach(e.data); return; } /* darauf warten die andern */ kette = kette.then(() => mach(e.data)).catch(f => { console.warn('Fernform fehlt:', f.message); self.postMessage({ id: e.data.id, aus: null }); }); };
async function mach(d) {
  const { id } = d;
  if (d.art === 'pack') { let m = null; try { m = d.d && liesPack(d.d); } catch { } packDa(m); return self.postMessage({ id }); }
  if (d.art === 'alles') { const L = []; for (const k of gebraucht) { const a = await hole(k); if (a) L.push([k.slice(7), packe(a)]); } return self.postMessage({ id, aus: L }); }
  if (d.art === 'aufraeumen') { try { await caches.delete('zueri-formen'); const l = await oeffne(), da = new Set([...gebraucht].map(k => new URL(k, location.href).href)); for (const q of await l?.keys() || []) if (!da.has(q.url)) await l.delete(q); } catch { } return self.postMessage({ id }); }
  if (d.art === 'form') { const N = lesen(d), k = marke(N.ort, N.art, N.index, N.fehler.join('_') + (N.lose ? 'l' : '') + (N.rand ? 'r' : '')), aus = await hole(k); if (aus) return gib(id, aus, N.n); if (!d.nurDa) offen.set(id, [N, k]); return self.postMessage({ id, fehlt: true }); }
  const [N, k] = offen.get(d.von); offen.delete(d.von); const aus = await rechne(N); await lege(k, aus); gib(id, aus, N.n);
}
async function rechne({ ort, art, breit, gewicht, index, fehler, rand, lose }) {
  await M.ready; const aus = [];
  if (lose) verschweisse(index, ort, art, breit);
  // Permissive: Kanten mit eigener Richtung oder Farbe dürfen verschwinden, sonst bliebe jede Kiste stehen. Die Lage im Muster (uv) zählt mit der Weite immer weniger
  const uv = f => f < .1 ? 1 : f < .4 ? .5 : f < 1 ? .15 : .02;
  for (const f of fehler) aus.push(M.simplifyWithAttributes(index, ort, 3, art, breit, gewicht.map(g => g > 0 ? g * f : g < 0 ? uv(f) : 1), null, 0, f, rand ? ['ErrorAbsolute', 'LockBorder', 'Permissive'] : ['ErrorAbsolute', 'Prune', 'Permissive'])[0]);
  return aus;
}
