// Nebenprozess von ferne.js: vereinfacht Netze mit meshoptimizer (Arseny Kapoulkine, MIT), damit das Bild dabei nicht stockt.
import { MeshoptSimplifier as M } from './lib/vereinfachen.js';
self.onmessage = async e => {
  await M.ready; const { id, ort, art, breit, gewicht, index, fehler, rand } = e.data, aus = [];
  for (const f of fehler) aus.push(M.simplifyWithAttributes(index, ort, 3, art, breit, gewicht.map(g => g ? g * f : 1), null, 0, f, rand ? ['ErrorAbsolute', 'LockBorder'] : ['ErrorAbsolute', 'Prune'])[0]);
  self.postMessage({ id, aus }, aus.map(a => a.buffer));
};
