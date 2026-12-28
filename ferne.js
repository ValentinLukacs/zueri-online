// Einfachere Formen für die Ferne: Was weiter weg ist, als man seine Einzelheiten sehen kann, wird mit weniger Dreiecken gezeichnet.
// Die Formen entstehen nach dem Start in einem Nebenprozess aus den genauen. Eine Form weicht höchstens FEHLER Meter ab, und
// gewechselt wird erst dort, wo diese Abweichung kleiner ist als ein Bildpunkt. Geht hier etwas schief, bleibt es bei den genauen Formen.
import * as THREE from 'three';
export const FEHLER = [.05, .2, .6, 1.5];
/** ab wie vielen Dreiecken sich eine einfachere Form lohnt, und wie viel sie sparen muss */ const VIEL = 5000, SPART = .75;
let helfer = null, nr = 0; const wartet = new Map(), feste = []; let punkte = 900;
const starte = () => { if (helfer !== null) return helfer; try { helfer = new Worker(new URL('./vereinfacher.js', import.meta.url), { type: 'module' }); helfer.onmessage = e => { const w = wartet.get(e.data.id); wartet.delete(e.data.id); w?.(e.data); }; helfer.onerror = () => { helfer = false; for (const w of wartet.values()) w(null); wartet.clear(); }; } catch { helfer = false; } return helfer; };
/** Bildpunkte je Meter in einem Meter Abstand: stellt ein, ab welcher Weite gewechselt wird */
export const stelle = p => { punkte = p; };
/** Ab hier genügt Form i (m) */
export const ab = i => ohne ? 1e9 : Math.max(18, FEHLER[i] * punkte);
/** Zum Vergleichen: überall die genauen Formen */ let ohne = false; export const aus = v => { ohne = v; };
let still = () => false; const schlaf = ms => new Promise(r => setTimeout(r, ms));
/** Solange f() wahr ist, wird nichts gerechnet, etwa im Leistungstest */ export const ruhe = f => { still = f; };
/** Frage an den Nebenprozess. Lesen, Vergleichen und Ablegen der Formen geschieht alles dort, hier werden nur Speicherblöcke kopiert */
const frage = (daten, mit = []) => new Promise(r => { if (!starte()) return r(null); const id = nr++; wartet.set(id, r); helfer.postMessage({ id, ...daten }, mit); });
let eile = false; /** Mitgelieferte Formen (data/formen.txt, hosting/formen.mjs), f: () => Promise<Uint8Array> */ export const liefere = f => { f().then(d => { const k = d.slice(); return frage({ art: 'pack', d: k }, [k.buffer]); }).catch(() => frage({ art: 'pack', d: null })); };
/** Ohne Pausen rechnen, zum Vorausrechnen */ export const eilig = v => { eile = v; if (v) frage({ art: 'pack', d: null }); };
/** Alles Gerechnete als [Marke, Formen], für hosting/formen.mjs */ export const alles = async () => (await frage({ art: 'alles' }))?.aus || [];
/** Alles gerechnet: Formen früherer Fassungen wegräumen */ export const aufraeumen = () => frage({ art: 'aufraeumen' });
const zahl = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
/** Einfachere Fassungen einer Form. Sie teilen sich die Ecken mit der genauen, neu ist nur, welche davon Dreiecke bilden. null: lohnt sich nicht */
export async function einfacher(g, fehler = FEHLER.slice(0, 2), mal = 1, rand = false, nurDa = false) {
  if (!starte() || g.morphAttributes.position || !g.attributes.position.array?.length) return null; /* Worauf ausser der Lage geachtet wird: Richtung und Farbe im Verhältnis zum Fehler, alles andere (Lage im Muster, Art der Fläche) wie Meter */ const P = g.attributes.position, n = P.count, W = Object.keys(g.attributes).filter(k => k !== 'position' && !g.attributes[k].isInstancedBufferAttribute).map(k => [g.attributes[k], Math.min(3, g.attributes[k].itemSize), k === 'normal' ? .5 : k === 'color' ? 3 : k === 'uv' ? -1 : 0]);
  const felder = [], platz = new Map(), roh = a => { const q = a.data?.array || a.array; if (!platz.has(q)) { platz.set(q, felder.length); felder.push(q.slice()); } return { f: platz.get(q), s: a.data?.stride ?? a.itemSize, o: a.offset ?? 0, norm: !!a.normalized, halb: !!a.isFloat16BufferAttribute }; }, ix = g.index ? g.index.array.slice() : null;
  let a = await frage({ art: 'form', felder, ort: roh(P), merk: W.map(w => [roh(w[0]), w[1], w[2]]), ix, n, mal, fehler, rand, nurDa }, [...felder.map(q => q.buffer), ...(ix ? [ix.buffer] : [])]); if (a?.fehlt && nurDa) return;
  if (a?.fehlt) { while (still()) await schlaf(500); const t = performance.now(); a = await frage({ art: 'rechne', von: a.id }); if (!eile) await schlaf((performance.now() - t) * 1.5); /* Pause, damit das Handy nicht heiss läuft und das Spiel seine Kerne behält */ } const aus = a?.aus;
  if (!aus) return null; let voll = g.index?.count ?? n; return aus.map(ix => { if (!ix.length || ix.length > voll * SPART) return null; voll = ix.length; const f = new THREE.BufferGeometry(); for (const k in g.attributes) if (!g.attributes[k].isInstancedBufferAttribute) f.setAttribute(k, g.attributes[k]); f.setIndex(new THREE.BufferAttribute(ix, 1)); f.boundingSphere = g.boundingSphere?.clone() ?? null; f.boundingBox = g.boundingBox?.clone() ?? null; return f; });
}
/** Könnte dieses Netz noch einfachere Formen bekommen? */ export const offen = o => !o.userData.ferne && zahl(o.geometry) >= VIEL;
/** Festes Netz anmelden. nurDa: nur, wenn die Formen schon gerechnet sind. rand: Der Umriss bleibt, damit zwischen Kacheln keine Fugen aufgehen */
export async function netz(o, rand = false, nurDa = false) {
  const g = o.geometry; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || g.isInstancedBufferGeometry || g.groups.length > 1 || !g.attributes.position.array?.length || zahl(g) < VIEL || o.userData.ferne) return; o.updateMatrixWorld(); g.boundingSphere || g.computeBoundingSphere(); g.boundingBox || g.computeBoundingBox();
  const K = new THREE.Box3().copy(g.boundingBox).applyMatrix4(o.matrixWorld), G = K.getSize(new THREE.Vector3()); if (Math.max(G.x, G.z) > 260) return; const f = await einfacher(g, FEHLER, o.matrixWorld.getMaxScaleOnAxis(), rand, nurDa); if (f === undefined) return; o.userData.ferne = true; if (f?.some(Boolean) && o.geometry === g) feste.push({ o, K, formen: f.reduce((l, h) => [...l, h || l.at(-1)], [g]), jetzt: 0 });
}
/** Für jedes feste Netz die passende Form wählen. Mit etwas Spiel, damit es an der Grenze nicht hin und her wechselt */
export function waehle(p) { const W = FEHLER.map((_, i) => ab(i)); for (const q of feste) { const d = q.K.distanceToPoint(p), z = q.jetzt; let i = 0; while (i < W.length && d > W[i] * (z > i ? .92 : 1)) i++; if (i !== z) { q.jetzt = i; q.o.geometry = q.formen[i]; } } }
/** Alle Formen eines Netzes, von genau bis einfach */ export const formen = o => feste.find(q => q.o === o)?.formen;
export const stand = () => feste.map(q => [q.o.name, q.jetzt, ...q.formen.map(zahl)]);
