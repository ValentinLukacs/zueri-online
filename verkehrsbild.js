// Lichter des Verkehrs: Ampeln, Blinker, Bremslichter aus der Ferne. Alles leuchtet selbst, je Sorte ein Zeichenaufruf.
import * as THREE from 'three';
const ROT = [2.6, .22, .10], GELB = [2.4, 1.25, .12], GRUEN = [.25, 2.1, .95], AUS = [.035, .034, .032], BLINK = [2.8, 1.05, .06], BREMS = [2.3, .10, .06];
/** signale: [x, y, z, Drehung] je Ampelkasten; masse: Achsen je Autoart */
export function verkehrsbild({ scene, V, signale, fest, formen, wagen, art, masse, U, mobil }) {
  const n = signale.length, stoff = () => new THREE.MeshBasicMaterial({ color: 0xffffff }), farbe = new THREE.Color(), M = new THREE.Matrix4(), B = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), EINS = new THREE.Vector3(1, 1, 1);
  const ampeln = new THREE.InstancedMesh(new THREE.CircleGeometry(.095, 14), stoff(), Math.max(1, n * 3)); ampeln.name = 'Ampellichter'; ampeln.userData.regt = true;
  const von = signale.map(p => [p[4], p[5]]);
  // Mast und Kasten mit Blenden über den drei Lichtern
  const eins = (...G) => { const o = new THREE.BufferGeometry(); for (const [k, w] of [['position', 3], ['normal', 3]]) o.setAttribute(k, new THREE.Float32BufferAttribute(G.flatMap(g => Array.from(g.toNonIndexed().attributes[k].array)), w)); return o; };
  const rohr = (r0, r1, h, y, s) => new THREE.CylinderGeometry(r0, r1, h, s).translate(0, y, 0), kiste = (b, h, t, y, z) => new THREE.BoxGeometry(b, h, t).translate(0, y, z);
  for (const [g, m, wirft] of [[eins(rohr(.05, .065, 3.4, 1.7, 8), rohr(.09, .10, .5, .25, 8)), new THREE.MeshStandardMaterial({ color: 0x6d7377, roughness: .5, metalness: .6 }), true], [eins(kiste(.3, .92, .2, 2.95, .14), kiste(.44, 1.06, .02, 2.95, .05), ...[2.68, 2.96, 3.24].map(y => new THREE.CylinderGeometry(.115, .115, .15, 10, 1, true, Math.PI * .5, Math.PI).rotateX(Math.PI / 2).translate(0, y, .31))), new THREE.MeshStandardMaterial({ color: 0x15181a, roughness: .7, side: THREE.DoubleSide }), false]]) { const o = new THREE.InstancedMesh(g, m, Math.max(1, n)); signale.forEach((p, i) => o.setMatrixAt(i, M.compose(P.set(p[0], p[1], p[2]), Q.setFromEuler(E.set(0, p[3], 0)), EINS))); o.castShadow = wirft; o.receiveShadow = true; o.name = 'Ampeln'; o.computeBoundingSphere(); scene.add(o); }
  for (const p of signale) if (p[6]) fest(p[0], p[2]);
  signale.forEach((p, i) => { for (let k = 0; k < 3; k++) { M.compose(P.set(p[0], p[1], p[2]), Q.setFromEuler(E.set(0, p[3], 0)), EINS).multiply(B.makeTranslation(0, 3.24 - k * .28, .246)); ampeln.setMatrixAt(i * 3 + k, M); ampeln.setColorAt(i * 3 + k, farbe.setRGB(...AUS)); } });
  ampeln.computeBoundingSphere(); scene.add(ampeln); const alt = new Int8Array(n).fill(-1);
  const max = mobil ? 90 : 200, licht = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, .07, .16), stoff(), max); licht.name = 'Blinker'; licht.count = 0; licht.frustumCulled = false; licht.userData.regt = true; for (let i = 0; i < max; i++) licht.setColorAt(i, farbe.setRGB(...BLINK)); scene.add(licht);
  // Wo Bug und Heck neben der Mitte enden: am Blech der Form gemessen, damit die Lichter bündig sitzen
  const ecken = {}; for (const a in masse) { const g = formen(a)?.attributes.position, y = masse[a].y - .10, q = ecken[a] = { v: -9, h: 9, y }; if (!g) { q.v = masse[a].xv + .75; q.h = masse[a].xh - .7; continue; } for (let i = 0; i < g.count; i++) { const X = g.getX(i), Y = g.getY(i), Z = Math.abs(g.getZ(i)); if (Math.abs(Z - y) > .10) continue; if (Y > .55 && Y < .78) q.v = Math.max(q.v, X); if (Y > .72 && Y < .98) q.h = Math.min(q.h, X); } }
  let k = 0; const punkt = (x, y, z, f) => { if (k >= max) return; licht.setMatrixAt(k, M.multiplyMatrices(B, new THREE.Matrix4().makeTranslation(x, y, z))); licht.setColorAt(k++, farbe.setRGB(...f)); };
  return { ampeln, licht, von, zeichne(cam, t) {
    let um = false; for (let i = 0; i < n; i++) { const f = V.farbe(...von[i]); if (f === alt[i]) continue; alt[i] = f; um = true; for (let j = 0; j < 3; j++) ampeln.setColorAt(i * 3 + j, farbe.setRGB(...(j === 0 && f === 2 ? ROT : j === 1 && f === 1 ? GELB : j === 2 && f === 0 ? GRUEN : AUS))); } if (um) ampeln.instanceColor.needsUpdate = true;
    k = 0; for (const c of wagen) { if (c.weg || !c.blink && !c.bremst) continue; const d = Math.hypot(c.x - cam.x, c.z - cam.z); if (d > (mobil ? 90 : 150)) continue; const m = ecken[art(c.id)], an = c.blink && (t * 1.45 + c.id * .37) % 1 < .55, fern = c.bremst && d > (mobil ? 19 : 29); if (!an && !fern) continue; B.compose(P.set(c.x, c.y, c.z), Q.setFromEuler(E.set(0, Math.atan2(-c.dz, c.dx), c.nick, 'YXZ')), EINS); const { v, h, y } = m;
      if (an) { punkt(v, .66, -c.blink * y, BLINK); punkt(h, .80, -c.blink * y, BLINK); } if (fern) { punkt(h - .02, .84, y - .12, BREMS); punkt(h - .02, .84, .12 - y, BREMS); } }
    licht.count = k; if (k) { licht.instanceMatrix.needsUpdate = true; licht.instanceColor.needsUpdate = true; } } };
}
