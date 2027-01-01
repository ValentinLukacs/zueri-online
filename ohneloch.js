// Weniger unsichtbare Arbeit für die Grafikkarte.
// 1. Wände, Böden und Dächer haben Löcher für offene Türen und Durchgänge. Solange der Shader Bildpunkte verwerfen darf, muss die Grafikkarte
//    auch rechnen, was hinter einer Wand liegt, besonders auf dem Handy. Löcher gibt es aber nur an ein, zwei Stellen der Stadt.
//    Alle übrigen Netze bekommen darum einen Zwilling ihres Materials ohne Löcher.
// 2. Von vorne nach hinten zeichnen, in groben Abständen: Nahes verdeckt Fernes, bevor es gerechnet wird. Innerhalb eines Abstands bleibt
//    gleiches Material beisammen, damit die Karte nicht dauernd umstellen muss. Laub und Gitter (alphaTest) kommen nach den festen Dingen.
import * as THREE from 'three';

const STUFEN = [18, 45, 110, 260], stufe = d => { let i = 0; while (i < STUFEN.length && d > STUFEN[i]) i++; return i; };
const rang = q => { if (q.material.uniforms?.rayleigh) return 20; /* der Himmel zuletzt: nur, wo nichts davor steht */ if (q.object.userData.rang) return q.object.userData.rang; const g = q.object.geometry, r = g.boundingSphere?.radius ?? 1e6, s = q.object.scale.x; return (q.material.alphaTest > 0 ? 8 : 0) + (r * s > 220 ? 6 : stufe(q.z - r * s)); };
/** Reihenfolge für undurchsichtige Netze (renderer.setOpaqueSort) */
let zug = 0; /** Je Bild einmal: Der Rang eines Netzes wird beim Sortieren nur einmal gerechnet */ export const neuesBild = () => { zug++; };
const rang1 = q => { const u = q.object.userData; if (u.zug !== zug) { u.zug = zug; u.rg = rang(q); } return u.rg; };
export const vonVorn = (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || rang1(a) - rang1(b) || a.material.id - b.material.id || a.z - b.z || a.id - b.id;

/** Material m kann Löcher haben. art: 'tuer' (uTor, uTorB) oder 'kapp' (uKapp, uKappL) */
export const kannLoch = (m, art) => { m.userData.loch = art; return m; };

const zwillinge = new WeakMap();
function zwilling(m) {
  let t = zwillinge.get(m); if (t) return t; const u = m.userData; m.userData = {}; try { t = new m.constructor().copy(m); } finally { m.userData = u; }
  t.userData = u; const key = m.customProgramCacheKey; t.customProgramCacheKey = () => 'ohne|' + key.call(m);
  t.onBeforeCompile = (s, r) => { m.onBeforeCompile(s, r); s.fragmentShader = s.fragmentShader.replace(/\bdiscard\s*;/g, '{}'); }; zwillinge.set(m, t); return t;
}

export class OhneLoch {
  /** U: Uniforms mit uTor, uTorB; kapp: () => [[x, z, nx, nz, Länge]…] feste Durchgänge */
  constructor({ renderer, scene, cam, U, kapp, ziel }) { Object.assign(this, { renderer, scene, cam, U, kapp, ziel, L: [], bekannt: new WeakSet(), bereit: new WeakSet(), wartet: new Map(), tor: '', n: 0, an: true }); }
  /** neue Netze aufnehmen: selten rufen */
  suche() { this.L = this.L.filter(q => q.o.parent); for (const o of this.scene.children) { if (!o.isMesh || o.isInstancedMesh || this.bekannt.has(o) || o.userData.istBuendel || !o.material?.userData?.loch) continue; this.bekannt.add(o); const g = o.geometry, da = g.attributes.position.array?.length; if (!g.boundingBox && !da) { this.bekannt.delete(o); continue; } /* Ecken schon freigegeben: Werkstoff mit Loch behalten */ g.boundingBox || g.computeBoundingBox(); o.updateMatrixWorld(); const K = new THREE.Box3().copy(g.boundingBox).applyMatrix4(o.matrixWorld); this.L.push({ o, m: o.material, K }); } this.stelle(); }
  offen(q) {
    if (q.m.userData.loch === 'tuer') { const t = this.U.uTor.value, b = this.U.uTorB.value; if (b.z < .1) return false; const r = Math.max(b.z, b.w) + 1.5; return t.x > q.K.min.x - r && t.x < q.K.max.x + r && t.y > q.K.min.z - r && t.y < q.K.max.z + r; }
    return this.kapp().some(k => k[0] > q.K.min.x - 30 && k[0] < q.K.max.x + 30 && k[1] > q.K.min.z - 30 && k[1] < q.K.max.z + 30);
  }
  stelle() {
    for (const q of this.L) { /* Dächer wechseln den Werkstoff, wenn das genaue Luftbild da ist */ if (q.o.userData.stoff) q.m = q.o.userData.stoff; if (q.o.material !== q.m && q.o.material !== zwillinge.get(q.m)) continue; const loch = !this.an || this.offen(q); if (loch) { q.o.material = q.m; continue; } const t = zwilling(q.m); if (this.bereit.has(t)) q.o.material = t; else this.uebersetze(q, t); }
  }
  /** Zwilling im Hintergrund übersetzen, erst danach einsetzen: sonst hält das Bild an */
  uebersetze(q, t) { if (this.wartet.has(t)) return; const d = new THREE.Mesh(q.o.geometry, t); d.receiveShadow = q.o.receiveShadow; const fertig = () => { this.bereit.add(t); this.wartet.delete(t); this.stelle(); }; const alt = this.renderer.getRenderTarget(); this.renderer.setRenderTarget(this.ziel?.() ?? alt); const w = this.renderer.compileAsync(d, this.cam, this.scene); this.renderer.setRenderTarget(alt); this.wartet.set(t, w); w.then(fertig, () => { }); }
  /** je Bild */
  schritt() { const t = this.U.uTor.value, b = this.U.uTorB.value, s = b.z < .1 ? '' : t.x + '_' + t.y; if (++this.n % 240 === 1 || this.zahl !== this.scene.children.length && this.n % 30 === 0) { this.zahl = this.scene.children.length; this.suche(); } if (s !== this.tor) { this.tor = s; this.stelle(); } }
}
