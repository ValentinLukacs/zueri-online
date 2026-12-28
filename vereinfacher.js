// Nebenprozess von ferne.js: vereinfacht Netze mit meshoptimizer (Arseny Kapoulkine, MIT), damit das Bild dabei nicht stockt.
import { MeshoptSimplifier as M } from './lib/vereinfachen.js';
/** Netz ohne Eckenliste: gleiche Ecken bekommen dieselbe Nummer, sonst hängt kein Dreieck am andern */
function verschweisse(index, ort, art, breit) {
  const n = index.length, A = new Uint32Array(ort.buffer), B = new Uint32Array(art.buffer), gross = 1 << Math.ceil(Math.log2(n * 2)), tafel = new Int32Array(gross).fill(-1);
  const gleich = (a, b) => { for (let k = 0; k < 3; k++) if (A[a * 3 + k] !== A[b * 3 + k]) return false; for (let k = 0; k < breit; k++) if (B[a * breit + k] !== B[b * breit + k]) return false; return true; };
  for (let i = 0; i < n; i++) { let h = 2166136261; for (let k = 0; k < 3; k++) h = Math.imul(h ^ A[i * 3 + k], 16777619); for (let k = 0; k < breit; k++) h = Math.imul(h ^ B[i * breit + k], 16777619); h = (h ^ h >>> 15) & gross - 1; while (tafel[h] >= 0 && !gleich(tafel[h], i)) h = h + 1 & gross - 1; if (tafel[h] < 0) tafel[h] = i; index[i] = tafel[h]; }
}
self.onmessage = async e => {
  await M.ready; const { id, ort, art, breit, gewicht, index, fehler, rand, lose } = e.data, aus = [];
  if (lose) verschweisse(index, ort, art, breit);
  // Permissive: Kanten mit eigener Richtung oder Farbe dürfen verschwinden, sonst bliebe jede Kiste stehen. Die Lage im Muster (uv) zählt mit der Weite immer weniger
  const uv = f => f < .1 ? 1 : f < .4 ? .5 : f < 1 ? .15 : .02;
  for (const f of fehler) aus.push(M.simplifyWithAttributes(index, ort, 3, art, breit, gewicht.map(g => g > 0 ? g * f : g < 0 ? uv(f) : 1), null, 0, f, rand ? ['ErrorAbsolute', 'LockBorder', 'Permissive'] : ['ErrorAbsolute', 'Prune', 'Permissive'])[0]);
  self.postMessage({ id, aus }, aus.map(a => a.buffer));
};
