// Einfachere Formen für die Ferne: Was weiter weg ist, als man seine Einzelheiten sehen kann, wird mit weniger Dreiecken gezeichnet.
// Die Formen entstehen nach dem Start in einem Nebenprozess aus den genauen. Eine Form weicht höchstens FEHLER Meter ab, und
// gewechselt wird erst dort, wo diese Abweichung kleiner ist als ein Bildpunkt. Geht hier etwas schief, bleibt es bei den genauen Formen.
import * as THREE from 'three';
export const FEHLER = [.05, .2, .6];
/** ab wie vielen Dreiecken sich eine einfachere Form lohnt, und wie viel sie sparen muss */ const VIEL = 5000, SPART = .75;
let helfer = null, nr = 0; const wartet = new Map(), feste = []; let punkte = 900;
const starte = () => { if (helfer !== null) return helfer; try { helfer = new Worker(new URL('./vereinfacher.js', import.meta.url), { type: 'module' }); helfer.onmessage = e => { const w = wartet.get(e.data.id); wartet.delete(e.data.id); w?.(e.data.aus); }; helfer.onerror = () => { helfer = false; for (const w of wartet.values()) w(null); wartet.clear(); }; } catch { helfer = false; } return helfer; };
/** Bildpunkte je Meter in einem Meter Abstand: stellt ein, ab welcher Weite gewechselt wird */
export const stelle = p => { punkte = p; };
/** Ab hier genügt Form i (m) */
export const ab = i => ohne ? 1e9 : Math.max(18, FEHLER[i] * punkte);
/** Zum Vergleichen: überall die genauen Formen */ let ohne = false; export const aus = v => { ohne = v; };
// Einmal gerechnet, bleiben die Formen auf dem Gerät: Beim nächsten Start sind sie sofort da, und der Nebenprozess nimmt dem Spiel keine Kraft weg
let lager = null, still = () => false; const gebraucht = new Set(), LAGER = 'zueri-formen', schlaf = ms => new Promise(r => setTimeout(r, ms));
/** Solange f() wahr ist, wird nichts gerechnet, etwa im Leistungstest */ export const ruhe = f => { still = f; };
const oeffne = () => lager ??= (async () => { try { return await caches.open(LAGER); } catch { return null; } })();
const marke = (ort, art, index, rest) => { let a = 2166136261, b = 5381; for (const L of [new Uint32Array(ort.buffer), new Uint32Array(art.buffer), index]) for (let i = 0; i < L.length; i++) { a = Math.imul(a ^ L[i], 16777619); b = Math.imul(b, 33) + L[i] | 0; } return `formen/${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}-${index.length}-${rest}`; };
async function hole(k) { gebraucht.add(k); try { const r = await (await oeffne())?.match(k); if (!r) return null; const u = new Uint32Array(await r.arrayBuffer()), aus = []; let p = 1 + u[0]; for (let i = 0; i < u[0]; i++) { aus.push(u.slice(p, p + u[1 + i])); p += u[1 + i]; } return aus; } catch { return null; } }
async function lege(k, aus) { try { const n = aus.reduce((a, q) => a + q.length, 1 + aus.length), u = new Uint32Array(n); u[0] = aus.length; let p = 1 + aus.length; aus.forEach((q, i) => { u[1 + i] = q.length; u.set(q, p); p += q.length; }); await (await oeffne())?.put(k, new Response(u.buffer)); } catch { /* Speicher voll: nächstes Mal wieder rechnen */ } }
/** Alles gerechnet: Formen früherer Fassungen wegräumen */
export async function aufraeumen() { try { const l = await oeffne(), da = new Set([...gebraucht].map(k => new URL(k, location.href).href)); for (const q of await l?.keys() || []) if (!da.has(q.url)) await l.delete(q); } catch { } }
const zahl = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
/** Einfachere Fassungen einer Form. Sie teilen sich die Ecken mit der genauen, neu ist nur, welche davon Dreiecke bilden. null: lohnt sich nicht */
export async function einfacher(g, fehler = FEHLER.slice(0, 2), mal = 1, rand = false) {
  if (!starte() || !g.index || g.morphAttributes.position) return null; /* Worauf ausser der Lage geachtet wird: Richtung und Farbe im Verhältnis zum Fehler, alles andere (Lage im Muster, Art der Fläche) wie Meter */ const P = g.attributes.position, W = Object.keys(g.attributes).filter(k => k !== 'position' && !g.attributes[k].isInstancedBufferAttribute).map(k => [g.attributes[k], Math.min(3, g.attributes[k].itemSize), k === 'normal' ? .5 : k === 'color' ? 1.5 : 0]), n = P.count, b = W.reduce((a, w) => a + w[1], 0), ort = new Float32Array(n * 3), art = new Float32Array(n * b);
  /* Grosse Netze in Portionen lesen, damit kein Bild hängen bleibt */ for (let i = 0; i < n; i++) { if (i % 12000 === 11999) await new Promise(r => setTimeout(r, 0)); ort[i * 3] = P.getX(i) * mal; ort[i * 3 + 1] = P.getY(i) * mal; ort[i * 3 + 2] = P.getZ(i) * mal; let j = i * b; for (const [a, m] of W) for (let k = 0; k < m; k++) art[j++] = a.getComponent(i, k); }
  const index = Uint32Array.from(g.index.array), k = marke(ort, art, index, fehler.join('_') + (rand ? 'r' : '')); let aus = await hole(k);
  if (!aus) { while (still()) await schlaf(500); const id = nr++, t = performance.now(); aus = await new Promise(r => { wartet.set(id, r); helfer.postMessage({ id, ort, art, breit: b, gewicht: W.flatMap(w => Array(w[1]).fill(w[2])), index, fehler, rand }, [ort.buffer, art.buffer, index.buffer]); }); if (aus) lege(k, aus); await schlaf((performance.now() - t) * 1.5); /* Pause, damit das Handy nicht heiss läuft und das Spiel seine Kerne behält */ }
  if (!aus) return null; let voll = g.index.count; return aus.map(ix => { if (!ix.length || ix.length > voll * SPART) return null; voll = ix.length; const f = new THREE.BufferGeometry(); for (const k in g.attributes) if (!g.attributes[k].isInstancedBufferAttribute) f.setAttribute(k, g.attributes[k]); f.setIndex(new THREE.BufferAttribute(n < 65536 ? Uint16Array.from(ix) : ix, 1)); f.boundingSphere = g.boundingSphere?.clone() ?? null; f.boundingBox = g.boundingBox?.clone() ?? null; return f; });
}
/** Festes Netz anmelden. rand: Der Umriss bleibt, damit zwischen Kacheln keine Fugen aufgehen */
export async function netz(o, rand = false) {
  const g = o.geometry; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || g.isInstancedBufferGeometry || g.groups.length > 1 || !g.index || zahl(g) < VIEL || o.userData.ferne) return; o.updateMatrixWorld(); g.boundingSphere || g.computeBoundingSphere(); g.boundingBox || g.computeBoundingBox();
  const K = new THREE.Box3().copy(g.boundingBox).applyMatrix4(o.matrixWorld), G = K.getSize(new THREE.Vector3()); if (Math.max(G.x, G.z) > 260) return; o.userData.ferne = true; const f = await einfacher(g, FEHLER, o.matrixWorld.getMaxScaleOnAxis(), rand); if (f?.some(Boolean) && o.geometry === g) feste.push({ o, K, formen: f.reduce((l, h) => [...l, h || l.at(-1)], [g]), jetzt: 0 });
}
/** Für jedes feste Netz die passende Form wählen. Mit etwas Spiel, damit es an der Grenze nicht hin und her wechselt */
export function waehle(p) { const W = FEHLER.map((_, i) => ab(i)); for (const q of feste) { const d = q.K.distanceToPoint(p), z = q.jetzt; let i = 0; while (i < W.length && d > W[i] * (z > i ? .92 : 1)) i++; if (i !== z) { q.jetzt = i; q.o.geometry = q.formen[i]; } } }
/** Alle Formen eines Netzes, von genau bis einfach */ export const formen = o => feste.find(q => q.o === o)?.formen;
export const stand = () => feste.map(q => [q.o.name, q.jetzt, ...q.formen.map(zahl)]);
