// Bündeln statt einzeln: Feste Netze gleicher Art (Boden, Dächer, Wände, gebaute Häuser) kommen in gemeinsame Speicherblöcke der Grafikkarte.
// Vorher war jede Kachel ein eigener Zeichenaufruf, den der Prozessor jedes Mal vorbereiten muss. Jetzt wird je Werkstoff einmal vorbereitet,
// und eine Liste sagt der Karte, welche Abschnitte zu zeichnen sind (WEBGL_multi_draw). Fehlt die Erweiterung, geht es Abschnitt um Abschnitt.
// Die Netze selbst bleiben in der Szene und behalten ihre Regeln: Sichtbarkeit, Form für die Ferne, Werkstoff mit oder ohne Löcher werden
// weiterhin an ihnen gestellt und hier je Bild abgelesen. Nur gezeichnet werden sie nicht mehr selbst.
import * as THREE from 'three';
import { kleiner } from './schlank.js';
import { ab as weit } from './ferne.js';
/** Höchstens so viele Ecken je Block: grössere liessen das Bild beim Hochladen stocken */ const VOLL = 260000;
const HIER = new THREE.Sphere(new THREE.Vector3(), 1e7), WEG = new THREE.Sphere(new THREE.Vector3(0, -1e8, 0), 1), F = new THREE.Frustum(), M = new THREE.Matrix4(), K = new THREE.Sphere(), LEER = new Float32Array(0);
const MASS = ['winkel', 'fuv', 'flag']; // Werkstoffe dieser Netze rechnen mit der Weltlage, ihre Kacheln dürfen verschoben sein
/** Grosse Netze sind innen nach Ort geordnet: Gezeichnet werden nur Stücke im Bild. So viele Ecken hat ein Stück ungefähr, ab dem Dreifachen wird geteilt */ const STUECK = 4500;
const stueckzahl = f => f.index ? f.index.count : f.attributes.position.count, gross = f => stueckzahl(f) > STUECK * 3;
/** Dreiecke eines grossen Netzes nach Feldern sortieren, in allen Formen gleich geteilt. Gibt je Form die neue Reihenfolge der Ecken zurück und je Feld Mitte, Radius und die Bereiche in jeder Form */
function stuecke(formen, e) {
  const p = formen[0].attributes.position, A = roh(p), st = p.data?.stride ?? p.itemSize, of = p.offset ?? 0; let s = 0, nx = 0, nz = 0, x0 = 1 / 0, x1 = -x0, z0 = x0, z1 = -x0; const L = [], R = [];
  for (const f of formen) {
    const I = f.index?.array, n = stueckzahl(f), T = n / 3 | 0, ec = i => (I ? I[i] : i) * st + of, X = new Float32Array(T), Z = new Float32Array(T); for (let t = 0; t < T; t++) { const a = ec(t * 3), b = ec(t * 3 + 1), c = ec(t * 3 + 2), x = X[t] = (A[a] + A[b] + A[c]) / 3, z = Z[t] = (A[a + 2] + A[b + 2] + A[c + 2]) / 3; if (!s) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } }
    if (!s) { const w = x1 - x0 + 1e-3, h = z1 - z0 + 1e-3; s = Math.max(Math.sqrt(w * h * STUECK / n), Math.max(w, h) / 64); nx = Math.ceil(w / s); nz = Math.ceil(h / s); for (let i = 0; i < nx * nz; i++) L.push({ u: [1 / 0, 1 / 0, 1 / 0], o: [-1 / 0, -1 / 0, -1 / 0], ab: [], n: [], c: new THREE.Vector3(), r: 0 }); }
    const N = nx * nz, F = new Uint32Array(T), zahl = new Uint32Array(N + 1), fest = (v, m) => v < 0 ? 0 : v >= m ? m - 1 : v | 0; for (let t = 0; t < T; t++) zahl[(F[t] = fest((X[t] - x0) / s, nx) + nx * fest((Z[t] - z0) / s, nz)) + 1]++; for (let i = 0; i < N; i++) zahl[i + 1] += zahl[i];
    const ab = zahl.slice(), O = new Uint32Array(T * 3); for (let t = 0; t < T; t++) { const q = L[F[t]], k = ab[F[t]]++ * 3; for (let j = 0; j < 3; j++) { const i = O[k + j] = I ? I[t * 3 + j] : t * 3 + j, v = i * st + of; for (let c = 0; c < 3; c++) { const w = A[v + c]; if (w < q.u[c]) q.u[c] = w; if (w > q.o[c]) q.o[c] = w; } } }
    L.forEach((q, i) => { q.ab.push(zahl[i] * 3); q.n.push((zahl[i + 1] - zahl[i]) * 3); }); R.push(O);
  }
  const Z = L.filter(q => q.n.some(Boolean)); for (const q of Z) { const { u, o } = q; q.r = Math.hypot(o[0] - u[0], o[1] - u[1], o[2] - u[2]) / 2 * e[0]; q.c.set((u[0] + o[0]) / 2 * e[0] + e[12], (u[1] + o[1]) / 2 * e[0] + e[13], (u[2] + o[2]) / 2 * e[0] + e[14]); delete q.u; delete q.o; } return [R, Z];
}
const roh = a => a.data?.array || a.array, eigen = o => o.matrixWorld.elements;
const gerade = e => e[0] === e[5] && e[5] === e[10] && !e[1] && !e[2] && !e[4] && !e[6] && !e[8] && !e[9], daheim = e => e[0] === 1 && !e[12] && !e[13] && !e[14];

export class Buendel {
  constructor({ renderer, scene, formen, warte, frei }) {
    Object.assign(this, { renderer, scene, formen, warte, frei, B: [], drin: new WeakSet(), zahl: { bloecke: 0, teile: 0, ecken: 0 } });
    scene.addEventListener('childadded', () => { this.neu = true; }); scene.addEventListener('childremoved', () => { this.neu = true; }); this.neu = true;
    const gl = this.gl = renderer.getContext(), mehr = gl.getExtension('WEBGL_multi_draw'), P = Object.getPrototypeOf(gl); let auf = null; this.setze = q => { auf = q; };
    /* three bereitet vor wie immer und ruft am Schluss drawElements oder drawArrays: Dort treten die Abschnitte an die Stelle des ganzen Netzes */
    const ab = (ix, art) => { const q = auf; auf = null; if (!q.n) return; if (mehr) return ix ? mehr.multiDrawElementsWEBGL(art, q.zahl, 0, gl.UNSIGNED_INT, q.ab, 0, q.n) : mehr.multiDrawArraysWEBGL(art, q.ab, 0, q.zahl, 0, q.n); for (let i = 0; i < q.n; i++) ix ? P.drawElements.call(gl, art, q.zahl[i], gl.UNSIGNED_INT, q.ab[i]) : P.drawArrays.call(gl, art, q.ab[i], q.zahl[i]); };
    gl.drawElements = function (a, n, t, o) { if (auf) ab(true, a); else P.drawElements.call(gl, a, n, t, o); }; gl.drawArrays = function (a, o, n) { if (auf) ab(false, a); else P.drawArrays.call(gl, a, o, n); };
  }
  /** Eignet sich ein Netz? Es steht fest, ist undurchsichtig, ungedreht und hat keine eigenen Zeichenregeln */
  taugt(o) {
    const g = o.geometry, m = o.material, A = g?.attributes; if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.isBatchedMesh || o.parent !== this.scene || o.children.length || o.matrixAutoUpdate || this.drin.has(o)) return false;
    if (Array.isArray(m) || m.transparent || m.visible === false || o.userData.regt || o.userData.buendel || o.renderOrder || o.customDepthMaterial || !o.frustumCulled || Object.hasOwn(o, 'onBeforeRender') || o.boundingSphere) return false;
    if (!A.position || g.isInstancedBufferGeometry || Object.keys(g.morphAttributes).length || g.drawRange.start || g.drawRange.count !== Infinity || !A.position.count) return false;
    for (const k in A) { const a = A[k], d = a.data || a; if (a.isInstancedBufferAttribute || !roh(a)?.length || d.usage !== THREE.StaticDrawUsage) return false; } if (g.index && !g.index.array.length) return false; o.updateMatrixWorld(true); const e = eigen(o); return gerade(e) && (daheim(e) || MASS.some(k => A[k]));
  }
  /** Alle tauglichen Netze zusammenlegen. waehle: Vorauswahl. Läuft nebenher und gibt nach jedem Stück ein Bild ab */
  async sammle(waehle = () => true) {
    const G = new Map(), nr = new Map(), id = x => nr.get(x) ?? (nr.set(x, nr.size), nr.size - 1); for (const o of this.scene.children) { if (!this.taugt(o) || !waehle(o)) continue; const A = o.geometry.attributes, k = [id(o.material.userData), +o.castShadow, +o.receiveShadow, ...Object.keys(A).sort().map(k => k + A[k].itemSize + (A[k].normalized ? 'n' : '') + (k === 'position' ? '' : roh(A[k]).constructor.name + (A[k].isFloat16BufferAttribute ? 'h' : '')))].join(); G.has(k) ? G.get(k).push(o) : G.set(k, [o]); }
    const mitte = o => { const g = o.geometry; g.boundingSphere || g.computeBoundingSphere(); const c = g.boundingSphere.center, e = eigen(o); return Math.floor((c.x * e[0] + e[12]) / 512) * 1000 + Math.floor((c.z * e[0] + e[14]) / 512); };
    for (const l of G.values()) { if (l.length < 2 && !gross(l[0].geometry)) continue; const S = l.map(o => [mitte(o), o]).sort((a, b) => a[0] - b[0]).map(q => q[1]); let T = [], n = 0, bei = new Set(); const los = async () => { if (T.length > 1 || T.length && gross(T[0].geometry)) await this.lege(T); T = []; n = 0; bei = new Set(); };
      for (const o of S) { const p = o.geometry.attributes.position, c = bei.has(p) ? 0 : p.count; if (n && n + c > VOLL) await los(); T.push(o); bei.add(p); n += c; } await los(); }
  }
  async lege(L) {
    /* Netze, die sich Ecken teilen, liegen nur einmal im Block */
    const bloecke = new Map(), teile = []; let ne = 0, ni = 0, mitIx = false; for (const o of L) { const g = o.geometry, l = this.formen(o) || [g], A = g.attributes, e = eigen(o); let b = [...bloecke.values()].find(q => q.p === A.position && q.e[12] === e[12] && q.e[13] === e[13] && q.e[14] === e[14] && q.e[0] === e[0]); if (!b) { b = { p: A.position, A, e, ab: ne, n: A.position.count }; bloecke.set(o, b); ne += b.n; } const F_ = [...new Set(l)]; if (F_.some(f => f.index) || gross(F_[0])) mitIx = true; teile.push({ o, b, F: F_, ab: new Map(), Z: null, stufe: l.map(f => F_.indexOf(f)), c: new THREE.Vector3(), r: 0, m: null, x: 0, y: 0, z: 0 }); }
    for (const t of teile) for (const f of t.F) { const n = f.index ? f.index.count : t.b.n; t.ab.set(f, mitIx ? [ni * 4, n] : [t.b.ab, n]); ni += n; }
    const g = new THREE.BufferGeometry(), A0 = L[0].geometry.attributes; let arbeit = 0; const pause = async n => { arbeit += n; if (arbeit > 6e4) { arbeit = 0; await this.warte(); } };
    for (const k in A0) {
      const a0 = A0[k], s = a0.itemSize, ort = k === 'position', T = ort ? Float32Array : roh(a0).constructor, byte = T.BYTES_PER_ELEMENT, b = Math.ceil(s * byte / 4) * 4 / byte, Z = new T(ne * b);
      for (const q of bloecke.values()) { const a = q.A[k], Q = roh(a), st = a.data?.stride ?? s, of = a.offset ?? 0, n = q.n; if (!ort && st === b && !of) Z.set(Q.subarray(0, n * b), q.ab * b); else for (let i = 0, u = of, v = q.ab * b; i < n; i++, u += st, v += b) for (let j = 0; j < s; j++) Z[v + j] = Q[u + j]; if (ort) { const e = q.e, f = e[0], x = e[12], y = e[13], z = e[14]; if (f !== 1 || x || y || z) for (let v = q.ab * 3, E = v + n * 3; v < E; v += 3) { Z[v] = Z[v] * f + x; Z[v + 1] = Z[v + 1] * f + y; Z[v + 2] = Z[v + 2] * f + z; } } await pause(n); }
      const neu = b === s ? a0.isFloat16BufferAttribute ? new THREE.Float16BufferAttribute(Z, s) : new THREE.BufferAttribute(Z, s, a0.normalized) : new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(Z, b), s, 0, a0.normalized);
      const kl = b === s && !a0.isFloat16BufferAttribute ? kleiner(k, neu) : null; if (kl || T === Float32Array) await this.warte(); g.setAttribute(k, kl || neu);
    }
    if (mitIx) { const I = new Uint32Array(ni); let v = 0; for (const t of teile) { const a = t.b.ab; let O = null; if (gross(t.F[0])) { [O, t.Z] = stuecke(t.F, t.b.e); let w = v; t.F.forEach((f, i) => { for (const q of t.Z) q.ab[i] = (q.ab[i] + w) * 4; w += stueckzahl(f); }); await pause(stueckzahl(t.F[0])); }
        for (let k = 0; k < t.F.length; k++) { const f = t.F[k], n = stueckzahl(f), Q = O ? O[k] : f.index?.array; if (Q) for (let i = 0; i < n; i++) I[v++] = Q[i] + a; else for (let i = 0; i < n; i++) I[v++] = a + i; await pause(n); } } g.setIndex(new THREE.BufferAttribute(I, 1)); }
    for (const t of teile) { const q = t.o.geometry, e = t.b.e; q.boundingSphere || q.computeBoundingSphere(); t.c.copy(q.boundingSphere.center).multiplyScalar(e[0]); t.c.x += t.x = e[12]; t.c.y += t.y = e[13]; t.c.z += t.z = e[14]; t.r = q.boundingSphere.radius * e[0]; }
    g.boundingSphere = HIER; g.boundingBox = new THREE.Box3(new THREE.Vector3(-1e6, -1e6, -1e6), new THREE.Vector3(1e6, 1e6, 1e6)); // die Türen der Stadt prüfen ihre Teile einzeln
    const B = { g, teile, netze: new Map(), ix: mitIx, name: Object.keys(A0).join() }; if (this.frei) for (const a of new Set([...Object.values(g.attributes), g.index].filter(Boolean).map(a => a.data || a))) { const n = a.count; a.onUpload(function () { this.array = LEER; this.count = n; }); } await this.hoch(g); if (L.some(o => o.parent !== this.scene)) teile.splice(0, teile.length, ...teile.filter(t => t.o.parent === this.scene)); if (!teile.length) return g.dispose();
    /* Ab jetzt zeichnet der Block. Die einzelnen Netze gelten als ausserhalb des Bildes, ihr Platz auf der Karte wird frei */
    const fremd = new Set(); if (this.frei) { const mein = new Set(teile.map(t => t.o)); for (const o of this.scene.children) if (o.isMesh && !mein.has(o)) for (const f of this.formen(o) || [o.geometry]) for (const a of [...Object.values(f.attributes), f.index]) a && fremd.add(a.data || a); }
    for (const t of teile) { this.drin.add(t.o); t.o.userData.buendel = B; t.o.boundingSphere = WEG; for (const f of t.F) { if (this.frei && !f.boundingBox && t.o.material?.userData?.loch) f.computeBoundingBox(); /* danach sind die Ecken weg, ohneloch.js braucht die Grösse noch */ f.dispose(); if (!this.frei) continue; for (const a of [...Object.values(f.attributes), f.index]) { const d = a && (a.data || a); if (!d || d.weg || fremd.has(d)) continue; d.weg = true; const c = d.count; d.array = LEER; d.count = c; } } }
    this.B.push(B); this.neu = true; for (const t of teile) if (!B.netze.has(t.o.material)) this.mesh(B, t.o.material, t.o); this.zahl.bloecke++; this.zahl.teile += teile.length; this.zahl.ecken += ne; await this.warte();
  }
  /** Den Block Merkmal um Merkmal auf die Karte legen, je Bild eines. Auf einmal stockte das Bild */
  async hoch(g) {
    const R = this.renderer, v = this.vorlader ||= { s: new THREE.Scene(), k: new THREE.OrthographicCamera(), z: new THREE.WebGLRenderTarget(1, 1), m: new THREE.MeshBasicMaterial() }, L = [...Object.keys(g.attributes), ...g.index ? ['index'] : []], t = new THREE.BufferGeometry(); t.boundingSphere = HIER; t.setDrawRange(0, 0); const o = new THREE.Mesh(t, v.m); o.frustumCulled = false; v.s.children = [o]; t.setAttribute('position', g.attributes.position);
    for (const k of L) { if (k === 'index') t.setIndex(g.index); else t.setAttribute(k, g.attributes[k]); const ziel = R.getRenderTarget(), auto = R.autoClear, sch = R.shadowMap.enabled; R.autoClear = false; R.shadowMap.enabled = false; R.setRenderTarget(v.z); R.render(v.s, v.k); R.setRenderTarget(ziel); R.autoClear = auto; R.shadowMap.enabled = sch; await this.warte(); } v.s.children = [];
  }
  mesh(B, m, von) {
    const o = new THREE.Mesh(B.g, m), n = B.teile.reduce((s, t) => s + (t.Z?.length || 1), 0); o.name = 'Bündel ' + B.name; o.castShadow = von.castShadow; o.receiveShadow = von.receiveShadow; o.matrixAutoUpdate = false; o.userData.istBuendel = true; o.userData.rang = B.g.attributes.fuv || B.g.attributes.muster ? 1.5 : B.g.attributes.winkel ? 2.6 : B.g.attributes.flag ? 3.5 : 2.2; o.layers.enable(1); o.frustumCulled = true; o.boundingSphere = HIER; const q = { o, ab: new Int32Array(n), zahl: new Int32Array(n), n: 0, tiefe: new Float32Array(n), kam: null };
    const vor = kam => { if (q.kam !== kam) this.liste(B, m, q, kam); let s = 0; for (let i = 0; i < q.n; i++) s += q.zahl[i]; B.g.drawRange.count = s || 1; this.setze(q); }; const nach = () => { B.g.drawRange.count = Infinity; this.setze(null); };
    o.onBeforeRender = (r, s, kam) => vor(kam); o.onAfterRender = nach; o.onBeforeShadow = (r, x, kam, licht) => vor(licht); o.onAfterShadow = nach; B.netze.set(m, q); this.scene.add(o); o.updateMatrixWorld(true); return q;
  }
  /** Welche Abschnitte sieht diese Kamera? Nahes zuerst, dann verdeckt es Fernes, bevor es gerechnet wird */
  liste(B, m, q, kam) {
    F.setFromProjectionMatrix(M.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse)); const p = this.auge = kam.matrixWorld.elements, schatten = !kam.isPerspectiveCamera; q.n = 0; q.kam = schatten ? null : kam;
    for (const t of B.teile) { const o = t.o; if (o.material !== m || !o.visible || !o.parent || !(schatten || o.layers.mask & kam.layers.mask)) continue; K.center.copy(t.c); K.radius = t.r; if (!F.intersectsSphere(K)) continue; this.dazu(t, q, Math.hypot(t.c.x - p[12], t.c.y - p[13], t.c.z - p[14]) - t.r); }
  }
  dazu(t, q, d) { const f = t.o.geometry; if (t.Z) { /* jedes Stück in der Form, die zu seinem Abstand passt */ const p = this.auge, k = this.kam || p, W = t.stufe; for (const s of t.Z) { K.center.copy(s.c); K.radius = s.r; if (!F.intersectsSphere(K)) continue; const e = Math.hypot(s.c.x - k[12], s.c.y - k[13], s.c.z - k[14]) - s.r; let i = 0; while (i + 1 < W.length && e > weit(i) * 1.6) i++; const j = W[i]; if (s.n[j]) this.rein(q, k === p ? e : 0, s.ab[j], s.n[j]); } return; } const s = t.ab.get(f); if (!s) { this.fremd = (this.fremd || 0) + 1; return; } this.rein(q, d, s[0], s[1]); }
  rein(q, d, ab, zahl) { let i = q.n++; while (i > 0 && q.tiefe[i - 1] > d) { q.tiefe[i] = q.tiefe[i - 1]; q.ab[i] = q.ab[i - 1]; q.zahl[i] = q.zahl[i - 1]; i--; } q.tiefe[i] = d; q.ab[i] = ab; q.zahl[i] = zahl; }
  /** Wie viele Ecken wirft dieser Block als Schatten? */
  last(o) { let n = 3e3; for (const B of this.B) if (B.g === o.geometry) for (const t of B.teile) if (t.o.parent && t.o.material === o.material) n += t.ab.get(t.o.geometry)?.[1] || 0; return n; }
  /** Unmittelbar vor dem Zeichnen: für die Kamera des Spiels alle Listen in einem Zug */
  vor(kam) { this.kam = kam.matrixWorld.elements;
    F.setFromProjectionMatrix(M.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse)); const p = this.auge = kam.matrixWorld.elements, L = kam.layers.mask; let tot = false;
    for (const B of this.B) {
      let lebt = 0; for (const q of B.netze.values()) { q.n = 0; q.kam = kam; }
      for (const t of B.teile) { const o = t.o; if (!o.parent) { t.tot = true; continue; } lebt++; if (!o.visible || !(o.layers.mask & L)) continue; K.center.copy(t.c); K.radius = t.r; if (!F.intersectsSphere(K)) continue; let q = B.netze.get(o.material); if (!q) { q = this.mesh(B, o.material, o); q.kam = kam; } this.dazu(t, q, Math.hypot(t.c.x - p[12], t.c.y - p[13], t.c.z - p[14]) - t.r); }
      if (!lebt) { B.weg = tot = true; for (const q of B.netze.values()) this.scene.remove(q.o); B.g.dispose(); continue; } for (const q of B.netze.values()) q.o.boundingSphere = q.n ? HIER : WEG;
    }
    if (tot) this.B = this.B.filter(B => !B.weg);
  }
  /** Die Kamera des Spiels hat ausgewählt: Schatten und andere Kameras stellen ihre Liste selbst zusammen */
  offen() { for (const B of this.B) for (const q of B.netze.values()) q.o.boundingSphere = HIER; }
  /** Während f zeichnet, hat die Szene nur, was selbst gezeichnet wird: Über tausend gebündelte Netze muss niemand mehr durchgehen */
  ohneTeile(f) { const s = this.scene, alle = s.children; if (this.neu) { this.neu = false; this.kurz = alle.filter(o => !(o.userData.buendel && o.boundingSphere === WEG)); } s.children = this.kurz; try { f(); } finally { s.children = alle; } }
  /** Nach dem Bild gilt keine Liste mehr */
  danach() { for (const B of this.B) for (const q of B.netze.values()) { q.o.boundingSphere = HIER; q.kam = null; } }
  /** Zum Vergleichen: wieder jedes Netz einzeln (nur, wo das Programm sein Exemplar behält) */
  aus(v) { this.neu = true; for (const B of this.B) { for (const t of B.teile) if (v) delete t.o.boundingSphere; else t.o.boundingSphere = WEG; for (const q of B.netze.values()) q.o.visible = !v; } }
  /** Für Prüfungen: Netze, die sich seit dem Bündeln bewegt haben, und Formen, die der Block nicht kennt */
  pruefe() { const L = []; for (const B of this.B) for (const t of B.teile) { const e = eigen(t.o); t.o.parent && (e[12] !== t.x || e[13] !== t.y || e[14] !== t.z || !t.ab.has(t.o.geometry)) && L.push(t.o.name || B.name); } return L; }
}
