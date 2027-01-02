// Eiserne Leitern an hohen Ufermauern. Die Orte stehen nirgends, sie folgen einer Regel: je Feld von 26 m höchstens eine, wo die Mauer gerade ist
// und oben ein begehbarer Platz. Immer dieselben, damit man sie wiederfindet. Nach und nach um die Kamera herum gerechnet.
import * as THREE from 'three';
const FELD = 26, WEIT = 120, D = Math.hypot; export const AB = 1.45, BIS = 3.6, SPROSSE = .34;

/** w: { scene, ufer: anlegen(), wasserAt, groundAt, frei(x, z), mobil } */
export function leitern(w) {
  const M = new Map(), L = [], MAX = w.mobil ? 14 : 30, stahl = new THREE.MeshStandardMaterial({ color: 0x6b6f70, roughness: .55, metalness: .5 }), A = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), HOCH = new THREE.Vector3(0, 1, 0); let T = 0, neu = true;
  const netz = (g, n, name) => { const o = new THREE.InstancedMesh(g, stahl, n); o.count = 0; o.frustumCulled = false; o.castShadow = false; o.receiveShadow = true; o.name = name; w.scene.add(o); return o; }, holm = netz(new THREE.CylinderGeometry(.021, .021, 1, 6), MAX * 4, 'leiterholm'), sprosse = netz(new THREE.CylinderGeometry(.014, .014, .42, 5).rotateX(Math.PI / 2), MAX * 12, 'leitersprosse');
  function suche(i, j) {
    const W = []; for (let u = 1; u < FELD; u += 2) for (let v = 1; v < FELD; v += 2) { const x = i * FELD + u, z = j * FELD + v; if (!w.ufer.nass(x, z)) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!w.ufer.nass(x + a * 2, z + b * 2)) { W.push([x, z, a, b]); break; } }
    for (let n = 0; n < W.length; n++) { const [x, z, a, b] = W[(n * 7 + 3) % W.length]; for (const r of [1.2, 1.9, 2.6]) { const X = x + a * r, Z = z + b * r, g = w.groundAt(X, Z), y = w.wasserAt(x, z); if (g === null || w.ufer.nass(X, Z) || g - y < AB || g - y > BIS || !w.frei(X, Z)) continue; const k = w.ufer.kante(x, z, [X, g, Z], 2.8); if (!k || k.H < AB || k.H > BIS) continue;
      // gerade Mauer: links und rechts davon dieselbe Kante, davor freies Wasser
      let gut = true; for (const t of [-1.2, -.6, .6, 1.2]) { const ex = k.x - k.nz * t, ez = k.z + k.nx * t; if (w.ufer.nass(ex + k.nx * .35, ez + k.nz * .35) || !w.ufer.nass(ex - k.nx * .45, ez - k.nz * .45)) gut = false; } for (const t of [1, 2, 3]) if (!w.ufer.nass(k.x - k.nx * t, k.z - k.nz * t)) gut = false; const o = w.groundAt(k.x - k.nx * .6, k.z - k.nz * .6); if (o !== null && o > k.y + .2) gut = false; if (gut) return k; } }
    return null;
  }
  function bild() {
    let h = 0, s = 0; const stab = (x, y, z, l) => { A.compose(P.set(x, y, z), Q.identity(), S.set(1, l, 1)); holm.setMatrixAt(h++, A); };
    for (const k of L.slice(0, MAX)) { const a = Math.atan2(-k.nz, k.nx); for (const v of [-.21, .21]) { const x = k.x - k.nx * .07 - k.nz * v, z = k.z - k.nz * .07 + k.nx * v, l = k.H + .55; stab(x, k.y - .5 + l / 2, z, l); const q = Q.setFromAxisAngle(HOCH, a).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2)); A.compose(P.set(x + k.nx * .15, k.y + k.H + .05, z + k.nz * .15), q, S.set(1, .32, 1)); holm.setMatrixAt(h++, A); }
      Q.setFromAxisAngle(HOCH, a); for (let n = -1, y; (y = .16 + n * SPROSSE) < k.H - .05 && n < 11; n++) { A.compose(P.set(k.x - k.nx * .07, k.y + y, k.z - k.nz * .07), Q, S.set(1, 1, 1)); sprosse.setMatrixAt(s++, A); } }
    holm.count = h; sprosse.count = s; holm.visible = h > 0; sprosse.visible = s > 0; holm.instanceMatrix.needsUpdate = sprosse.instanceMatrix.needsUpdate = true;
  }
  return {
    /** Einmal je Bild: höchstens ein neues Feld rechnen, alle halbe Sekunden neu zeigen */
    schritt(dt, p) {
      const i0 = Math.floor(p.x / FELD), j0 = Math.floor(p.z / FELD), n = Math.ceil(WEIT / FELD); aussen: for (let r = 0; r <= n; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const s = (i0 + i) + ',' + (j0 + j); if (M.has(s)) continue; M.set(s, suche(i0 + i, j0 + j)); neu = true; break aussen; }
      if ((T -= dt) > 0 || !neu && T > -.5) return; T = .5; const alt = L.map(k => k.x).join(); L.length = 0; for (const k of M.values()) if (k && D(k.x - p.x, k.z - p.z) < WEIT) L.push(k); L.sort((a, b) => D(a.x - p.x, a.z - p.z) - D(b.x - p.x, b.z - p.z)); neu = false; if (L.map(k => k.x).join() !== alt) bild();
    },
    /** Nächste Leiter bei x, z, höchstens r weit */
    nah(x, z, r) { let b = null; for (const k of L) { const d = D(k.x - x, k.z - z); if (d < r) { r = d; b = k; } } return b; },
    vergiss() { M.clear(); neu = true; }, get alle() { return L; }
  };
}
