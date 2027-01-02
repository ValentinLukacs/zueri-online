// Aussenquartiere Enge und Wollishofen («Wollihood»): Kacheln zu 256 m laden, wenn man sich nähert, und wieder abbauen.
// Koordinaten wie in der Innenstadt (x Ost, z Süd). Spalte c = floor(x / 256), Zeile r = floor((z - 1024) / 256).
import { lagen, bahnen, deckBei } from './hochstrassenfeld.js';
import { HALB } from './hochstrassendaten.js';
import { molenfeld } from './hafenenge.js';
import * as THREE from 'three';
import { teile, kachel, speicher, RAND, LB } from './gebietrechnen.js';
const V3 = THREE.Vector3, FB = 768, LF = 1024, W = 1536, H = 2048; // Kantenlängen: Fenster der Kollision, Fenster des Nachtlichts, Innenstadt
export const BOX = { x0: -1792, x1: 256, z0: 1024, z1: 4864 };
/** Quartier beim Bahnhof Enge: liegt westlich neben der Innenstadt, Zeilen -2 und -1 */
export const WEST = { x0: -1280, x1: -768, z0: 512, z1: 1024 };
/** Gehört dieser Ort zu den Kacheln? Sonst zur Innenstadt */
export const draussen = (x, z) => z > 1024 || x < -768;
const key = (c, r) => c + '_' + r;

export async function gebiet({ scene, lade, liste, kern, stadt, wand, dach, belag, wasser, wald, moebel, schienen, hand, sperren, U, stufe, mobil, geaendert, punkte }) {
  const K = new Map(), buendel = new Map(), alle = Object.entries(liste).map(([k, [datei, lo, hi]]) => { const [c, r] = k.split('_').map(Number); return { k, c, r, datei, lo, hi }; }), hat = new Set(alle.map(q => q.k));
  // ---------- Eigener Faden, sonst hier
  let faden = null, nr = 0; const wartet = new Map(); try { faden = new Worker(new URL('./gebietfaden.js', import.meta.url), { type: 'module' }); const da = await new Promise(f => { faden.onmessage = () => f(true); faden.onerror = e => { e.preventDefault?.(); f(false); }; setTimeout(() => f(false), 4000); }); if (!da) { faden.terminate(); faden = null; } } catch { faden = null; }
  if (faden) faden.onmessage = ({ data }) => { const w = wartet.get(data.nr); wartet.delete(data.nr); data.R ? w[0](data.R) : w[1](new Error(data.fehler)); };
  const rechne = b => faden ? new Promise((f, g) => { wartet.set(++nr, [f, g]); const q = b.slice(); faden.postMessage({ nr, b: q }, [q.buffer]); }) : new Promise(f => setTimeout(() => f(kachel(b)), 0));
  async function bytes(q) { let p = buendel.get(q.datei); if (!p) { p = lade(`data/gebiet/${q.datei}.txt`).then(b => new Map(teile(b).map(([c, r, d]) => [key(c, r), d]))); p.catch(() => buendel.delete(q.datei)); } buendel.delete(q.datei); buendel.set(q.datei, p); while (buendel.size > (mobil ? 3 : 6)) buendel.delete(buendel.keys().next().value); return (await p).get(q.k); }

  // ---------- Höhen und Hindernisse
  /** Höhe im 1-m-Feld; n zählt nach Norden (floor(-z)), 0 = nicht begehbar */
  const zelle = (i, n) => { if (n >= -1024 && i >= -W / 2) { const a = i + W / 2, b = n + H / 2; return a < 0 || b < 0 || a >= W || b >= H ? 0 : stadt.walk[b * W + a]; } const r = -1025 - n >> 8, t = K.get(key(i >> 8, r)); return t?.h ? (t.deck?.u || t.h)[(1280 + 256 * r + n) * 256 + (i & 255)] : 0; };
  function hoehe(x, z) { const u = x - .5, v = -z - .5, i = Math.floor(u), j = Math.floor(v), a = zelle(i, j), b = zelle(i + 1, j), c = zelle(i, j + 1), d = zelle(i + 1, j + 1); if (!a || !b || !c || !d) return null; const f = u - i, k = v - j; return ((a * (1 - f) + b * f) * (1 - k) + (c * (1 - f) + d * f) * k) / 100 - 10; }
  function fest(x, z) { if (z <= 1024 && x >= -W / 2) return x >= W / 2 ? true : stadt.fest(x, z); const c = Math.floor(x / 256), r = Math.floor((z - 1024) / 256), t = K.get(key(c, r)); if (!t?.s) return true; const i = Math.floor((x - c * 256) * 4), j = Math.min(1023, Math.floor((1280 + r * 256 - z) * 4)); return (t.s[j * 128 + (i >> 3)] >> (i & 7) & 1) === 1; }
  /** Feste Dinge aus ausbau.txt in die Sperren der Kachel eintragen */
  function versperre(t) { const l = sperren?.get(key(t.c, t.r)); if (!l || !t.s || t.versperrt) return; t.versperrt = true; for (let k = 0; k < l.length; k += 2) { const i = Math.floor((l[k] - t.c * 256) * 4), j = Math.min(1023, Math.floor((1280 + t.r * 256 - l[k + 1]) * 4)), n = j * 128 + (i >> 3), b = 1 << (i & 7); t.s[n] |= b; if (t.s0) t.s0[n] |= b; } }
  /** Ein Feld von 25 cm sperren (1), öffnen (0) oder wieder wie geladen (-1) */
  function setze(x, z, v) { const c = Math.floor(x / 256), r = Math.floor((z - 1024) / 256), t = K.get(key(c, r)); if (!t?.s) return; const i = Math.floor((x - c * 256) * 4), j = Math.min(1023, Math.floor((1280 + r * 256 - z) * 4)), n = j * 128 + (i >> 3), b = 1 << (i & 7); t.s0 ??= t.s.slice(); if (v < 0) v = t.s0[n] & b; v ? t.s[n] |= b : t.s[n] &= ~b; veraltet = true; }
  // Fenster des Spielkerns: 768 m im Quadrat, wandert in Schritten von 128 m mit der Figur
  const Kk = kern?.k; let karte = 0, mitte = [1e9, 0], veraltet = false, ph, pb, pf; if (Kk) { ph = Kk.kern_speicher(FB * FB * 2); pb = Kk.kern_speicher(FB * FB * 4); pf = Kk.kern_speicher(FB * FB * 2); karte = Kk.kern_karte(FB, FB, Kk.kern_speicher(FB * FB * 2), Kk.kern_speicher(FB * FB * 4)); }
  function fensterBauen(ox, oz) {
    mitte = [ox, oz]; veraltet = false; const h = new Uint16Array(Kk.memory.buffer, ph, FB * FB), f = new Uint8Array(Kk.memory.buffer, pf, FB * FB * 2), x0 = ox - FB / 2, n0 = -oz - FB / 2; h.fill(0); f.fill(255); const SF = stadt.fein();
    // Innenstadt: Zeilen mit n >= -1024
    for (let b = Math.max(0, -1024 - n0); b < FB; b++) { const n = n0 + b, y = n + H / 2; if (y >= H) break; const a0 = Math.max(x0, -W / 2), a1 = Math.min(x0 + FB, W / 2); if (a1 <= a0) continue; h.set(stadt.walk.subarray(y * W + a0 + W / 2, y * W + a1 + W / 2), b * FB + a0 - x0); if (SF) for (let q = 0; q < 4; q++) { const o = (y * 4 + q) * W / 2 + (a0 + W / 2 >> 1); f.set(SF.subarray(o, o + (a1 - a0 >> 1)), (b * 4 + q) * FB / 2 + (a0 - x0 >> 1)); } }
    for (const t of K.values()) { if (!t.h) continue; const tx = t.c * 256 - x0, tn = -(1280 + t.r * 256) - n0; if (tx <= -256 || tx >= FB || tn <= -256 || tn >= FB) continue; const a0 = Math.max(0, tx), a1 = Math.min(FB, tx + 256);
      for (let j = Math.max(0, -tn); j < 256 && tn + j < FB; j++) { h.set(t.h.subarray(j * 256 + a0 - tx, j * 256 + a1 - tx), (tn + j) * FB + a0); for (let q = 0; q < 4; q++) { const von = (j * 4 + q) * 128 + (a0 - tx >> 1), n = a1 - a0 >> 1, nach = ((tn + j) * 4 + q) * FB / 2 + (a0 >> 1), D = t.deck; if (!D) f.set(t.s.subarray(von, von + n), nach); else for (let e = 0; e < n; e++) f[nach + e] = t.s[von + e] & ~D.b[von + e] | D.o[von + e]; } } }
    const LG = lagen(K.values(), x0, n0, FB); Kk.kern_fenster(karte, ox, oz, ph, pb, pf);
    for (const l of LG) { const n = l.nr.length, p = Kk.kern_speicher(n * 7); new Uint32Array(Kk.memory.buffer, p, n).set(l.nr); new Uint16Array(Kk.memory.buffer, p + n * 4, n).set(l.h); new Uint8Array(Kk.memory.buffer, p + n * 6, n).set(l.art); Kk.kern_unten(karte, p, p + n * 4, p + n * 6, n); Kk.kern_frei(p, n * 7); }
  }
  /** Karte des Spielkerns für diesen Ort, 0 = Innenstadt */
  function karteBei(x, z) { if (!karte || z < 980 && x > -W / 2 + 2) return 0; if (veraltet || Math.abs(x - mitte[0]) > 250 || Math.abs(z - mitte[1]) > 250) fensterBauen(Math.round(x / 128) * 128, Math.round(z / 128) * 128); return karte; }

  // ---------- See für das Boot: dasselbe Fenster, aber nass statt trocken. Wo keine Kachel liegt, ist offener See
  let see = 0, sm = [1e9, 0], sStand = -1, sh, sb, sf;
  /** Wasserhöhe im Süden, null = Land, Steg oder ausserhalb */
  const wasserBei = (x, z) => { const c = Math.floor(x / 256), r = Math.floor((z - 1024) / 256), t = K.get(key(c, r)); if (!hat.has(key(c, r))) return x > -600 && x < 560 && z < BOX.z1 ? stadt.seeHoehe() : null; if (!t?.w) return null; const j = Math.floor(1280 + r * 256 - z), i = Math.floor(x - c * 256); return t.w[Math.min(255, j) * 32 + (i >> 3)] >> (i & 7) & 1 ? stadt.seeHoehe() : null; };
  function seeBei(x, z) { if (!Kk || z < 940) return 0; if (!see) { sh = Kk.kern_speicher(FB * FB * 2); sb = Kk.kern_speicher(FB * FB * 4); sf = Kk.kern_speicher(FB * FB * 2); see = Kk.kern_karte(FB, FB, Kk.kern_speicher(FB * FB * 2), Kk.kern_speicher(FB * FB * 4)); }
    if (sStand !== stand || Math.abs(x - sm[0]) > 250 || Math.abs(z - sm[1]) > 250) { sStand = stand; const ox = Math.round(x / 128) * 128, oz = Math.round(z / 128) * 128, x0 = ox - FB / 2, n0 = -oz - FB / 2; sm = [ox, oz]; const h = new Uint16Array(Kk.memory.buffer, sh, FB * FB), b = new Uint8Array(Kk.memory.buffer, sb, FB * FB * 4); h.fill(0); b.fill(255); new Uint8Array(Kk.memory.buffer, sf, FB * FB * 2).fill(0);
      for (let j = 0; j < FB; j++) for (let i = 0; i < FB; i++) { const X = x0 + i + .5, Z = -(n0 + j + .5), w = Z < 1024 ? stadt.wasserAt(X, Z) : wasserBei(X, Z); if (w === null) continue; h[j * FB + i] = Math.round((w + 10) * 100); for (let q = 0; q < 2; q++) for (let p = 0; p < 2; p++) b[(j * 2 + q) * FB * 2 + i * 2 + p] = Z < 1024 && stadt.seeZu(x0 + i + p / 2 + .25, -(n0 + j + q / 2 + .25)) ? 255 : 0; } Kk.kern_fenster(see, ox, oz, sh, sb, sf); }
    return see; }

  // ---------- Nachtlicht: ein Fenster von 1024 m, das mitwandert
  const D = new Uint8Array(LF * LF * 4), LT = new THREE.DataTexture(D, LF, LF, THREE.RGBAFormat); LT.minFilter = LT.magFilter = THREE.LinearFilter; let lm = [1e9, 0], lStand = -1; const lStadt = [U.tLicht.value, U.uLM.value.clone()];
  function lichtBauen(ox, oz) {
    lm = [ox, oz]; lStand = stand; D.fill(0); const x0 = ox - LF / 2, n0 = -oz - LF / 2, S = lStadt[0].image.data;
    for (let b = Math.max(1, -1024 - n0); b < LF - 1; b++) { const y = n0 + b + H / 2; if (y >= H) break; const a0 = Math.max(x0 + 1, -W / 2), a1 = Math.min(x0 + LF - 1, W / 2); if (a1 > a0) D.set(S.subarray((y * W + a0 + W / 2) * 4, (y * W + a1 + W / 2) * 4), (b * LF + a0 - x0) * 4); }
    for (const t of K.values()) if (t.licht) { const tx = t.c * 256 - RAND - x0, tn = -(1280 + t.r * 256) - RAND - n0, L = t.licht; for (let j = Math.max(0, 1 - tn); j < LB && tn + j < LF - 1; j++) for (let i = Math.max(0, 1 - tx); i < LB && tx + i < LF - 1; i++) { const p = (j * LB + i) * 3; if (!L[p + 2]) continue; const q = ((tn + j) * LF + tx + i) * 4; if (L[p] > D[q]) D[q] = L[p]; if (!D[q + 2]) D[q + 2] = L[p + 2]; } }
    LT.needsUpdate = true;
  }
  function lichtBei(p) { const hier = p.z > 860 || p.x < -W / 2; if (!hier) { if (U.tLicht.value !== lStadt[0]) { U.tLicht.value = lStadt[0]; U.uLM.value.copy(lStadt[1]); } return; }
    if (U.uNight.value > .01 && (lStand !== stand || Math.abs(p.x - lm[0]) > 190 || Math.abs(p.z - lm[1]) > 190)) lichtBauen(Math.round(p.x / 128) * 128, Math.round(p.z / 128) * 128); if (lm[0] < 1e8) { U.tLicht.value = LT; U.uLM.value.set(LF / 2 - lm[0], LF / 2 + lm[1], 1 / LF, 1 / LF); } }

  // ---------- Bild
  const MA = new Uint8Array(8 * 17), maske = U.tMaske.value = new THREE.DataTexture(MA, 8, 17, THREE.RedFormat); maske.unpackAlignment = 1; maske.needsUpdate = true; let stand = 0; const arbeit = [];
  const M4 = (o, x, y, z, s) => { o.position.set(x, y, z); o.scale.setScalar(s); o.updateMatrix(); o.matrixAutoUpdate = false; };
  const kugel = (g, s, x0, y0, z0, x1, y1, z1) => { g.boundingSphere = new THREE.Sphere(new V3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).multiplyScalar(s), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 * s); };
  function aufbauen(t, R) {
    const cx = t.c * 256 + 128, cz = 1152 + t.r * 256, [lo, hi] = R.hoehe, neu = (g, m, wirft) => { const o = new THREE.Mesh(g, m); o.castShadow = wirft; o.receiveShadow = true; t.netze.push(o); scene.add(o); return o; };
    for (const b of R.boden) arbeit.push([t, () => { if (!belag[b.name]) return; const g = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(b.P, 4); g.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0)); g.setAttribute('winkel', new THREE.InterleavedBufferAttribute(ib, 1, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(b.N, 4), 3, 0, true)); g.setIndex(new THREE.BufferAttribute(b.I, 1)); g.boundingSphere = new THREE.Sphere(new V3(0, (b.lo + b.hi) / 2, 0), Math.hypot(128 * 1.42 * 128, (b.hi - b.lo) / 2 + 128));
      const o = neu(g, belag[b.name], b.name === 'mauer' || b.name === 'stab'); M4(o, cx, 30, cz, 1 / 128); if (['rand', 'stab', 'bord', 'gelb'].includes(b.name)) o.userData.fein = b.name === 'bord' || b.name === 'gelb' ? 230 : 150; }]);
    if (R.wp) arbeit.push([t, () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(R.wp, 4), 3, 0)); g.setAttribute('fuv', new THREE.BufferAttribute(R.wu, 2)); g.setAttribute('run', new THREE.BufferAttribute(R.wr, 1)); g.setIndex(new THREE.BufferAttribute(R.wi, 1)); kugel(g, 100, -150, lo - 5, -150, 150, hi + 5, 150);
      const x = new THREE.DataTexture(R.lauf, 2048, R.lauf.length / 8192, THREE.RGBAFormat, THREE.FloatType); x.needsUpdate = true; const m = wand(x), o = neu(g, m, true); M4(o, cx, 0, cz, .01); t.weg.push(() => { x.dispose(); m.dispose(); }); }]);
    if (R.dp) arbeit.push([t, () => { const g = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(R.dp, 4); g.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0)); g.setAttribute('flag', new THREE.InterleavedBufferAttribute(ib, 1, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(R.dn, 4), 3, 0, true)); g.setIndex(new THREE.BufferAttribute(R.di, 1)); kugel(g, 100, -150, lo - 5, -150, 150, hi + 12, 150); M4(neu(g, dach, true), cx, 0, cz, .01); }]);
    if (R.wasser.length && R.wl !== null) arbeit.push([t, () => { const P = []; for (const p of R.wasser) { const v = r => { const o = []; for (let i = 0; i < r.length - 2; i += 2) o.push(new THREE.Vector2(r[i], r[i + 1])); return o; }, a = v(p[0]), l = p.slice(1).map(v).filter(q => q.length > 2); if (a.length < 3) continue; const A = [a, ...l].flat(); for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(a, l)) { const [u, w, q] = [A[i], A[j], A[k]], d = (w.x - u.x) * (q.y - u.y) - (w.y - u.y) * (q.x - u.x); for (const e of d > 0 ? [u, q, w] : [u, w, q]) P.push(e.x, R.wl, e.y); } }
      if (!P.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const n = new Float32Array(P.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); neu(g, wasser, false); }]);
    if (R.tram.length || R.bahn.length) arbeit.push([t, () => { for (const o of schienen(R.tram, R.bahn)) { t.netze.push(o); scene.add(o); } }]);
    if (hand) arbeit.push([t, () => { for (const o of hand.kachel(t.c, t.r, R.schild)) { o.userData.fein = 260; t.netze.push(o); scene.add(o); } }]);
    arbeit.push([t, () => nachreichen(t)]);
    arbeit.push([t, () => { t.wald = []; return stueckweise(wald.dazu(R.baum, R.hecke, t.wald)); }]);
    arbeit.push([t, () => { t.fertig = true; for (const o of t.netze) if (!o.userData.regt) { o.updateMatrix(); o.matrixAutoUpdate = false; } MA[t.r * 8 + t.c + 23] = 255; maske.needsUpdate = true; stand++; moebelNeu = true; geaendert(t); t.bereit?.(); }]);
  }
  /** Strassenraum aus suedstrasse.js: kommt mit der Kachel oder, wenn sie schon steht, nachträglich */
  let strasse = null; const nachreichen = t => { if (!strasse || t.nachgereicht) return; t.nachgereicht = true; return stueckweise(strasse.kachel(t.c, t.r), l => { for (const o of l) { o.userData.fein = o.userData.weit; t.netze.push(o); scene.add(o); } }); };
  /** Ein Bau, der sich mit yield unterbrechen lässt: je Bild höchstens 2 ms. Gibt eine Funktion zurück, die wahr liefert, solange noch etwas fehlt */
  const stueckweise = (g, fertig = () => {}) => { const weiter = () => { const t0 = performance.now(); do { const q = g.next(); if (q.done) { fertig(q.value); return false; } } while (hetzen || performance.now() - t0 < 2); return true; }; return weiter; };
  let moebelNeu = false; const art = { leuchte: 1, bench: 1, waste_basket: 1, fountain: 1, traffic_signals: 1 };
  function moebelBauen() { moebelNeu = false; const L = {}; for (const k in art) { L[k] = []; for (const t of K.values()) if (t.fertig) { if (k === 'leuchte') for (let i = 0; i < t.leuchte.length; i += 4) L[k].push([t.leuchte[i], t.leuchte[i + 1], t.leuchte[i + 2], t.leuchte[i + 3]]); else L[k].push(...t[k]); } } moebel(L); }
  async function holen(q) {
    const t = { ...q, netze: [], weg: [], laedt: true }; K.set(q.k, t); t.da = new Promise(f => t.bereit = f);
    try { const b = await bytes(q); if (K.get(q.k) !== t) return; const R = await rechne(b); if (K.get(q.k) !== t) return; Object.assign(t, { h: R.h, deck: R.deck, s: R.s, w: R.w, g: R.g, wl: R.wl, licht: R.licht, leuchte: R.leuchte, bench: R.bench, waste_basket: R.waste_basket, fountain: R.fountain, traffic_signals: R.traffic_signals, schild: R.schild, laedt: false }); molenfeld(t); versperre(t); veraltet = true; aufbauen(t, R); }
    catch (e) { if (K.get(q.k) === t) { K.delete(q.k); t.bereit(); } console.error('Gebiet', q.k, e.message); fehler = performance.now(); }
  }
  let fehler = -1e9;
  function abbauen(t) { K.delete(t.k); for (let i = arbeit.length - 1; i >= 0; i--) if (arbeit[i][0] === t) arbeit.splice(i, 1); for (const o of t.netze) { scene.remove(o); o.geometry.dispose(); } for (const f of t.weg) f(); if (t.wald) wald.weg(t.wald); if (t.fertig) { MA[t.r * 8 + t.c + 23] = 0; maske.needsUpdate = true; stand++; moebelNeu = true; } veraltet = true; geaendert(); t.bereit?.(); }
  const weg = (q, p, wo) => Math.min(weit(q, p.x, p.z), weit(q, wo.x, wo.z), anker && performance.now() < ankerBis ? weit(q, ...anker) : 1e9), weit = (q, x, z) => Math.hypot(Math.max(0, Math.abs(q.c * 256 + 128 - x) - 128), Math.max(0, Math.abs(1152 + q.r * 256 - z) - 128));
  let takt = 0; const reichweite = () => (mobil ? 250 : 330) + 150 * Math.min(1.2, stufe().k);
  /** Je Bild: was fehlt, wird geholt, was weit weg ist, abgebaut. p: Kamera, wo: Figur */
  function schritt(p, wo) {
    lichtBei(p); if (takt++ % 10 === 0) { const R = reichweite(); let laedt = 0; for (const t of K.values()) if (t.laedt) laedt++;
      if (laedt < 3 && performance.now() - fehler > 4000) { let b = null, g = R; for (const q of alle) { if (K.has(q.k)) continue; const d = weg(q, p, wo); if (d < g) { g = d; b = q; } } if (b) holen(b); }
      for (const t of [...K.values()]) if (weg(t, p, wo) > R + 170) abbauen(t);
      for (const t of K.values()) for (const o of t.netze) if (o.userData.fein) o.visible = weit(t, p.x, p.z) + Math.max(0, p.y - 60) < o.userData.fein; }
    const t0 = performance.now(); let n = 0; while (arbeit.length && performance.now() - t0 < (hetzen ? 40 : 2.5) && (hetzen || n++ < 3)) { const a = arbeit[0], r = a[1](); /* eine Funktion zurück heisst: in Stücken weiter */ if (typeof r === 'function') a[1] = r; else if (!r) arbeit.shift(); } if (!arbeit.length && moebelNeu) moebelBauen(); wald.schritt(p);
  }
  let hetzen = false, anker = null, ankerBis = 0;
  /** Alles im Umkreis von m Metern um x, z laden */
  async function bereit(x, z, m = 150) { hetzen = true; anker = [x, z]; ankerBis = performance.now() + 40000; try { for (let k = 0; k < 3; k++) await Promise.all(alle.filter(q => weit(q, x, z) < m).map(q => { if (!K.has(q.k)) holen(q); return K.get(q.k).fertig ? 0 : K.get(q.k).da; })); } finally { hetzen = false; ankerBis = performance.now() + 6000; } }
  const drin = (x, z) => draussen(x, z) && hat.has(key(Math.floor(x / 256), Math.floor((z - 1024) / 256)));
  /** Wohin die Fahrt führt: dort schon laden */
  function voraus(x, z) { if (hetzen) return; anker = [x, z]; ankerBis = performance.now() + 3000; }
  /** Hochstrassen: oben die Fahrbahn, darunter der Boden. y = Höhe der Füsse */
  const deckFuer = (x, z, y) => { const d = deckBei(x, z, y); if (d === null) return null; const g = hoehe(x, z); return y > (g ?? 5) + (d - (g ?? 5)) * .6 ? d : null; };
  const bodenBei = (x, z, y) => deckFuer(x, z, y) ?? hoehe(x, z), festBei = (x, z, y) => { const d = deckFuer(x, z, y); return d === null ? fest(x, z) : !bahnen(x, z).some(q => Math.abs(q[0] - d) < 1.3 && q[1] < HALB - .35); };
  /** Unterseite der Fahrbahn über den Füssen, sonst null */
  const deckeBei = (x, z, y) => { let r = null; for (const q of bahnen(x, z)) if (q[0] > y + 2.6 && (r === null || q[0] < r)) r = q[0]; return r === null ? null : r - 1.9; };
  return { bodenBei, festBei, deckeBei, voraus, hoehe, fest, setze, ausbau: s => { strasse = s; for (const t of K.values()) { versperre(t); if (t.fertig) arbeit.push([t, () => nachreichen(t)]); } veraltet = true; }, karteBei, seeBei, wasserBei, schritt, bereit, drin, da: (x, z) => !!K.get(key(Math.floor(x / 256), Math.floor((z - 1024) / 256)))?.fertig, K, stand: () => stand, info: () => ({ kacheln: K.size, fertig: [...K.values()].filter(t => t.fertig).length, arbeit: arbeit.length, faden: !!faden }), gras: (x, z) => { const c = Math.floor(x / 256), r = Math.floor((z - 1024) / 256), t = K.get(key(c, r)); if (!t?.g) return false; const i = Math.floor(x - c * 256), j = Math.floor(1280 + r * 256 - z); return (t.g[j * 32 + (i >> 3)] >> (i & 7) & 1) === 1; } };
}
