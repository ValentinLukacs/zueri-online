// Ein kurzer geführter Weg: durch eine Türe ins Tram oder in den Zug und wieder hinaus. Die Figur geht einer Linie nach, die in den Achsen eines
// stehenden Fahrzeugs liegt. Die Gangart kommt wie sonst aus dem Tempo. E überspringt, Laufen in die andere Richtung bricht ab, solange man draussen ist.
import * as THREE from 'three';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x));

export function wegfuehrung({ fig, pos, strasse }) {
  const V = new THREE.Vector3(), IM = new THREE.Matrix4(); let g = null;
  const punkt = s => { const { P, D } = g; let i = 1; while (i < D.length - 1 && D[i] < s) i++; const a = P[i - 1], b = P[i], u = klemm(0, 1, (s - D[i - 1]) / (D[i] - D[i - 1] || 1)); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
  const lokal = (x, y, z) => V.set(x, y, z).applyMatrix4(IM);
  return {
    get an() { return g; },
    /** o: { m Matrix4, P: [[x, y, z], …] örtlich, tempo, tuer: [x, Breite, Oberkante], wand: |z| der Aussenhaut, innen: |z| bis wohin man drinnen sieht, seite ±1, boden: Fussboden, fertig(), hinein } */
    beginne(o) { const P = o.P.filter((p, i, l) => !i || Math.hypot(p[0] - l[i - 1][0], p[2] - l[i - 1][2]) > .02), D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2])); const L = D[D.length - 1]; g = { ...o, m: o.m.clone(), P, D, L, s: 0, v: o.v0 ?? 1, tempo: o.tempo ?? klemm(1.5, 3, L / 1.7), t: 0 }; IM.copy(g.m).invert(); fig.s.akt = null; return g; },
    aus() { g = null; },
    /** ein: eigene Eingabe [x, z] in der Welt. Gibt 'weg' zurück, wenn abgebrochen, 'fertig' am Ende, sonst null. Setzt pos */
    schritt(dt, ein, sofort) {
      g.t += dt; const rest = g.L - g.s; g.v += (g.tempo - g.v) * (1 - Math.exp(-dt * 6)); g.s = sofort ? g.L : Math.min(g.L, g.s + Math.min(g.v, 1.1 + rest * 3) * dt); const p = punkt(g.s), q = punkt(Math.min(g.L, g.s + .3)); V.set(p[0], p[1], p[2]).applyMatrix4(g.m); pos.set(V.x, V.y + 1.7, V.z); g.p = p;
      const e = g.m.elements, dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz); if (l > .05) { g.hx = (e[0] * dx + e[8] * dz) / l; g.hz = (e[2] * dx + e[10] * dz) / l; }
      if (!sofort && g.t > .15 && Math.hypot(...ein) > .5) { const vor = ein[0] * (g.hx || 0) + ein[1] * (g.hz || 0), draussen = Math.abs(p[2]) > g.wand + .15; if (draussen && (vor < -.2 || !g.hinein)) { g = null; return 'weg'; } }
      if (g.s >= g.L - .01) { const f = g.fertig; g = null; f?.(); return 'fertig'; } return null; },
    /** Blickrichtung zur Türe, bis auf einen Rest, null: passt */
    blick(yaw) { if (!g || g.hx === undefined || Math.abs(g.s - g.L) < .2) return null; const e = g.m.elements, s = g.seite * (g.hinein ? -1 : 1), z = Math.atan2(-e[8] * s, -e[10] * s), w = Math.atan2(Math.sin(z - yaw), Math.cos(z - yaw)), r = g.hinein ? .45 : .2; return Math.abs(w) < r ? null : yaw + w - Math.sign(w) * r; },
    /** Boden unter den Füssen: im Fahrzeug der Wagenboden, auf dem Tritt dazwischen die Linie, draussen nichts Besonderes (null) */
    boden(x, z, y) { if (!g) return null; const q = lokal(x, y, z); return Math.abs(q.z) < g.wand + .05 && q.z * g.seite > -1.2 && Math.abs(q.x) < 15 ? g.m.elements[13] + g.boden : null; },
    /** Für die Kamera: durch die offene Türe ja, durch das Blech nein */
    eng() { return g && { weit: 3.1, frei: (x, z, y) => { const q = lokal(x, y, z), a = Math.abs(q.z), [tx, b, oben] = g.tuer; if (q.z * g.seite > g.wand + .03) return strasse(x, z); if (a > g.innen) return q.z * g.seite > 0 && Math.abs(q.x - tx) < b / 2 - .1 && q.y < oben - .12; return a < g.innen && Math.abs(q.x - tx) < (g.raum ?? 2.4) && q.y < oben + .05; } }; }
  };
}
