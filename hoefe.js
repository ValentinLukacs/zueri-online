// Höfe und leere Plätze der Innenstadt: Velobügel, Beete, Container, Pingpongtische. Tische, Kübel, Velos und Autos zeichnet leben.js.
// Standorte aus hofdaten.js (pipeline/hoefe.py). Je Feld von 256 m ein Netz, das beim Näherkommen entsteht.
import * as THREE from 'three';
import daten from './hofdaten.js';
import { suedquartier, ganz } from './suedquartier.js';
import { orteSued } from './suedstrasse.js';
import { markierungen } from './strasse.js';

const RASTER = 256, LISTEN = ['buegel', 'container', 'rund', 'beet', 'pingpong', 'tisch', 'kuebel', 'velo', 'park'];

/** falsch(q): dort steht inzwischen etwas anderes; fest(x, z): Feld von 25 cm sperren */
export function hoefe({ scene, volk, groundAt, falsch, fest, belag }) {
  { const f = falsch; falsch = q => f(q) || q[0] > 418.6 && q[0] < 431 && q[2] > 514.8 && q[2] < 527.2; } // Aussichtsterrasse (verweilen.js)
  const D = { weiss: daten.weiss }; for (const n of LISTEN) D[n] = (daten[n] || []).filter(q => !falsch(q));
  volk.dazuSued({ tisch: D.tisch, kuebel: D.kuebel, velo: D.velo, stand: [], trocken: [] }, orteSued(volk.F), fest); volk.D.auto.push(...D.park);
  const leute = (daten.leute || []).filter(q => !falsch(q.slice(1, 4))); volk.ich.stehDazu(leute, D.tisch);
  const Q = suedquartier(D, groundAt), stoff = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .15, side: THREE.DoubleSide }), K = new Map(); for (const q of Q.fest) fest(...q);
  { const o = new THREE.Mesh(markierungen(D.weiss, groundAt), belag.weiss); o.name = 'Hof Markierung'; o.scale.setScalar(1 / 128); o.position.set(0, 30, 0); o.receiveShadow = true; scene.add(o); }
  for (const n of ['buegel', 'container', 'rund', 'beet', 'pingpong']) for (const q of D[n]) { const c = Math.floor(q[0] / RASTER), r = Math.floor((q[2] - 1024) / RASTER); K.set(c + '_' + r, { x: (c + .5) * RASTER, z: 1024 + (r + .5) * RASTER, L: null }); }
  return { D, leute,
    /** Höchstens ein Feld je Bild bauen, das nächste zuerst; Fernes ausblenden */
    schritt(p, neu) {
      let wahl = null, nah = 150;
      for (const [k, f] of K) {
        const d = Math.hypot(Math.max(0, Math.abs(p.x - f.x) - RASTER / 2), Math.max(0, Math.abs(p.z - f.z) - RASTER / 2));
        if (!f.L) { if (d < nah) { nah = d; wahl = k; } } else for (const o of f.L) o.visible = d < o.userData.weit * .55;
      }
      if (!wahl) return; const f = K.get(wahl); f.L = [];
      for (const [T, weit] of ganz(Q.kachel(wahl))) { const o = T.netz(stoff); if (!o) continue; o.name = 'Hof'; o.userData.weit = weit; scene.add(o); f.L.push(o); }
      neu?.();
    } };
}
