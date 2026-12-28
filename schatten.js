// Sonnenschatten in zwei Schichten: Häuser, Bäume und Möbel werden nur neu gezeichnet, wenn sich der Ausschnitt oder die Sonne merklich ändert,
// und das über mehrere Bilder verteilt. Menschen, Autos und Trams kommen laufend auf eine Kopie davon.
import * as THREE from 'three';
import { werfen, frei } from './enger.js';
const V = THREE.Vector3, leer = () => { };

// Weiche Kante über drei mal drei Bildpunkte der Karte. Der Grafikchip vergleicht und mischt je Abfrage vier Nachbarn selbst:
// vier Abfragen geben genau dasselbe Bild wie die sechzehn von three.
{ const C = THREE.ShaderChunk, a = C.shadowmap_pars_fragment, i = a.indexOf('float getShadow('), j = a.indexOf('vec2 cubeToUV(');
  C.shadowmap_pars_fragment = a.slice(0, i).replace('uniform sampler2D directionalShadowMap[', 'uniform highp sampler2DShadow directionalShadowMap[') + `float getShadow( highp sampler2DShadow karte, vec2 mass, float kraft, float bias, float radius, vec4 c ) {
    c.xyz /= c.w; c.z += bias; if ( min( c.x, c.y ) < 0. || max( c.x, max( c.y, c.z ) ) > 1. ) return 1.;
    vec2 u = c.xy * mass + .5, f = fract( u ), k = u - f - .5, w0 = 2. - f, w1 = 1. + f, a = ( k - 1. + 1. / w0 ) / mass, b = ( k + 1. + f / w1 ) / mass;
    float s = w0.x * w0.y * texture( karte, vec3( a, c.z ) ) + w1.x * w0.y * texture( karte, vec3( b.x, a.y, c.z ) ) + w0.x * w1.y * texture( karte, vec3( a.x, b.y, c.z ) ) + w1.x * w1.y * texture( karte, vec3( b, c.z ) );
    return mix( 1., s / 9., kraft ); }
  ` + a.slice(j); }

export class Schatten {
  /** scene: Bewegtes trägt userData.regt = true, alles andere mit castShadow gilt als stehend */
  constructor({ renderer, scene, sun }) {
    Object.assign(this, { renderer, scene, sun, sm: renderer.shadowMap, groesse: 0, scheiben: 3, takt: 2, n: 0, karten: [], vorne: null, hinten: null, dirty: true, zahl: { stehend: 0, bewegt: 0 } });
    this.orig = this.sm.render; this.wurzel = new THREE.Object3D(); this.auge = new THREE.Camera(); this.auge.layers.enableAll(); // auch was man selbst nicht sieht, wirft Schatten
    this.wurzel.matrixAutoUpdate = false; this.sm.render = (l, s, c) => { if (this.sm.needsUpdate) this.zeichne(l, c); };
  }
  stelle({ groesse, scheiben, takt }) {
    this.scheiben = scheiben; this.takt = takt; groesse = Math.min(groesse, this.renderer.capabilities.maxTextureSize); if (groesse === this.groesse) return; this.groesse = groesse;
    this.sun.shadow.map = null; for (const k of this.karten) k.dispose(); this.karten = [0, 1, 2].map(() => this.karte(groesse)); this.bild = { texture: this.karten[0].depthTexture, dispose: leer };
    this.sun.shadow.mapSize.set(groesse, groesse); this.vorne = this.hinten = null;
  }
  /** Nur Tiefe, keine Farbe: halb so viel Speicherverkehr beim Zeichnen und Kopieren */
  karte(n) {
    const r = this.renderer, gl = r.getContext(), k = new THREE.WebGLRenderTarget(n, n), t = k.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); t.compareFunction = THREE.LessEqualCompare; t.minFilter = t.magFilter = THREE.LinearFilter;
    r.initRenderTarget(k); const alt = r.getRenderTarget(), p = r.properties.get(k.texture); r.setRenderTarget(k); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); gl.deleteTexture(p.__webglTexture); r.setRenderTarget(alt); return k;
  }
  /** Nach dem Laden und immer, wenn etwas dazukommt: welche Netze stehen, welche sich bewegen */
  ordne() {
    const st = [], be = []; this.anzahl = this.scene.children.length; for (const o of this.scene.children) { if (o.userData.buendel && o.boundingSphere) continue; /* wirft im Block */ let wirft = false, regt = false; o.traverse(q => { if (q.castShadow && q.isMesh) wirft = true; if (q.userData.regt) regt = true; }); if (wirft) (regt ? be : st).push(o); }
    this.stehend = st; this.bewegt = be;
  }
  scheibenBauen() { // etwa gleich schwere Teile
    const last = o => { let n = 0; if (o.userData.istBuendel) return this.buendel.last(o); o.traverse(q => { if (q.castShadow && q.geometry) n += (q.geometry.index?.count ?? q.geometry.attributes.position.count) * (q.isInstancedMesh ? q.count : 1) + 3e3; }); return n; };
    const L = Array.from({ length: this.scheiben }, () => ({ n: 0, l: [] })); for (const [n, o] of this.stehend.filter(o => o.visible).map(o => [last(o), o]).sort((a, b) => b[0] - a[0])) { const k = L.reduce((a, b) => b.n < a.n ? b : a); k.n += n; k.l.push(o); } return L.map(k => k.l);
  }
  /** Lage der Sonne und Ausschnitt, auf ganze Bildpunkte der Karte gerundet, damit die Kanten nicht flimmern */
  lage(x, y, z, R, dir) {
    const d = dir.clone().normalize(), r = new V(0, 1, 0).cross(d).normalize(), u = new V().crossVectors(d, r), c = new V(x, y, z), t = 2 * R / this.groesse, a = Math.round(c.dot(r) / t) * t, b = Math.round(c.dot(u) / t) * t;
    return { x, z, R, dir: d, ziel: r.multiplyScalar(a).addScaledVector(u, b).addScaledVector(d, c.dot(d)) };
  }
  setze(l) {
    const { sun } = this, c = sun.shadow.camera; sun.target.position.copy(l.ziel); sun.position.copy(l.ziel).addScaledVector(l.dir, 900); sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
    if (c.right !== l.R) { c.left = c.bottom = -l.R; c.right = c.top = l.R; c.near = 200; c.far = 1500; c.updateProjectionMatrix(); } sun.shadow.normalBias = l.R / 1500;
  }
  /** Einmal je Bild vor dem Zeichnen. sofort: ohne Verteilen, etwa nach einem Sprung */
  schritt({ x, y, z, R, dir, sofort = false, bewegtes = true }) {
    if (this.scene.children.length !== this.anzahl) this.ordne(); const v = this.vorne, weg = l => Math.hypot(l.x - x, l.z - z);
    if (!v || sofort || weg(v) > v.R * .5 || Math.abs(v.R - R) > R * .6) { this.hinten = null; this.auftrag = { voll: this.lage(x, y, z, R, dir) }; this.dirty = false; }
    else {
      if (!this.hinten && (this.dirty || weg(v) > R * .085 || Math.abs(v.R - R) > R * .12 || v.dir.dot(dir) < .99998)) { this.dirty = false; this.hinten = { lage: this.lage(x, y, z, R, dir), teile: this.scheibenBauen(), i: 0 }; }
      this.auftrag = {};
    }
    const mit = ++this.n % this.takt === 0; this.auftrag.bewegt = (bewegtes && mit) || !!this.auftrag.voll; this.auftrag.menge = bewegtes; if (bewegtes !== this.vorherB) { this.auftrag.bewegt = true; this.vorherB = bewegtes; }
    if (this.auftrag.voll || this.auftrag.bewegt || this.hinten) this.sm.needsUpdate = true; if (this.auftrag.voll) this.setze(this.auftrag.voll);
  }
  malen(lichter, cam, ziel, lage, kinder, loeschen) {
    const { renderer: r, sm, sun, wurzel } = this; this.setze(lage); sun.shadow.map = ziel; wurzel.children = kinder; const clear = r.clear; if (!loeschen) r.clear = leer; sm.needsUpdate = true; try { this.orig.call(sm, lichter, wurzel, this.auge); } finally { r.clear = clear; }
  }
  kopie(von, nach) {
    const r = this.renderer, gl = r.getContext(), n = this.groesse; for (const k of [von, nach]) if (!r.properties.get(k).__webglFramebuffer) r.initRenderTarget(k); const alt = r.getRenderTarget(); r.setRenderTarget(nach); r.state.setScissorTest(false);
    r.state.bindFramebuffer(gl.READ_FRAMEBUFFER, r.properties.get(von).__webglFramebuffer); gl.blitFramebuffer(0, 0, n, n, 0, 0, n, n, gl.DEPTH_BUFFER_BIT, gl.NEAREST); r.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null); r.setRenderTarget(alt);
  }
  zeichne(lichter, cam) {
    const a = this.auftrag, [D, A, B] = this.karten; if (!a) return; frei(); this.buendel?.offen(); const l = lichter.includes(this.sun) ? [this.sun] : lichter; let frisch = a.bewegt;
    if (a.voll) { this.vorne = { ...a.voll, karte: this.vorne?.karte ?? A }; this.malen(l, cam, this.vorne.karte, this.vorne, this.stehend, true); this.zahl.stehend++; }
    else if (this.hinten) {
      const h = this.hinten, k = this.vorne.karte === A ? B : A; this.malen(l, cam, k, h.lage, h.teile[h.i], h.i === 0); if (++h.i >= h.teile.length) { this.vorne = { ...h.lage, karte: k }; this.hinten = null; frisch = true; this.zahl.stehend++; }
    }
    if (frisch) { this.kopie(this.vorne.karte, D); this.malen(l, cam, D, this.vorne, a.menge ? werfen(this.bewegt, this.vorne) : [], false); this.zahl.bewegt++; }
    this.setze(this.vorne); this.sun.shadow.map = this.bild; this.sun.shadow.updateMatrices(this.sun); this.auftrag = null; this.sm.needsUpdate = false;
  }
}
