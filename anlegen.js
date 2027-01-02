// Boote anlegen: Wo ist die Kante des Ufers, wie liegt das Boot längs daran, und passt es dorthin. Ohne Bild.
// Boot: x voraus, z rechts, in Metern. Einstieg hinter den Sitzen bei x = EIN, Bordkante bei |z| = BORD, BK über dem Wasser.
export const EIN = -.9, BORD = 1.05, BK = .78, FUGE = .12, TRITT = 1.6; // ab TRITT über dem Wasser geht es über eine Leiter
const D = Math.hypot, winkel = a => Math.atan2(Math.sin(a), Math.cos(a));

/** w: { wasserAt(x, z), groundAt(x, z), frei(x, z) begehbar, boote() Liste der liegenden Boote } */
export function anlegen(w) {
  /** Wasser, auf dem ein Boot Platz hat: nicht unter einem Steg, wohl aber unter einer Brücke */
  const nass = (x, z) => { const y = w.wasserAt(x, z); if (y === null) return false; const g = w.groundAt(x, z); return g === null || g < y + .12 || g > y + 3.4; };
  /** Kante zwischen dem Boot (x, z) und einem Stehplatz p: Ort, Richtung aufs Land, Höhe über dem Wasser. null, wenn dort keine gerade Kante ist */
  function kante(x, z, p, weit = 1.6) {
    const l = D(p[0] - x, p[2] - z) || 1, ux = (p[0] - x) / l, uz = (p[2] - z) / l; let r = l; while (r > 0 && !nass(p[0] - ux * (l - r), p[2] - uz * (l - r))) r -= .05; if (r <= 0 || l - r > weit) return null;
    const ex = x + ux * r, ez = z + uz * r; let nx = 0, nz = 0; for (let i = 0; i < 32; i++) { const c = Math.cos(i * .19635), f = Math.sin(i * .19635); for (const d of [.4, .8, 1.3]) if (!nass(ex + c * d, ez + f * d)) { nx += c; nz += f; } } const m = D(nx, nz); if (m < 8) return null; nx /= m; nz /= m;
    const y = w.wasserAt(ex - ux * .2, ez - uz * .2); if (y === null) return null; for (let d = .25; d < (p[1] - y > TRITT ? .7 : 1.3); d += .1) { const X = ex + nx * d, Z = ez + nz * d, g = w.groundAt(X, Z); if (g !== null && Math.abs(g - p[1]) < .4 && w.frei(X, Z)) return { x: ex, z: ez, nx, nz, y, H: g - y, d, land: [X, g, Z] }; } return null;
  }
  /** Passt der Rumpf in diese Lage? ich: das eigene Boot */
  function passt(x, z, a, ich) {
    const c = Math.cos(a), s = -Math.sin(a); for (const u of [-2.7, -1.8, -.9, 0, .9, 1.8, 2.6]) for (const v of [-1, 0, 1]) { const b = v * (u > 1.2 ? .6 : .92); if (!nass(x + c * u - s * b, z + s * u + c * b)) return false; }
    for (const q of w.boote()) { if (q === ich || q.weg || Math.abs(q[0] - x) > 6 || Math.abs(q[2] - z) > 6) continue; const e = Math.cos(q[3]), f = -Math.sin(q[3]), r = q[4] === 0 ? 1.55 : 1.25; for (const u of q[4] === 0 ? [-1.9, 0, 1.8] : [-1, .9]) for (const v of [-1.9, 0, 1.8]) if (D(q[0] + e * u - x - c * v, q[2] + f * u - z - s * v) < r) return false; } return true;
  }
  /** Lage am Ufer, die vom Boot (x, z, a) aus am schnellsten geht: mit der Seite, dem Bug oder dem Heck zur Kante k */
  function lage(x, z, a, k, ich, fest) {
    let best = null; for (const [art, q, px, pz, fuge, b0, schief, preis] of [['seite', 1, EIN, BORD, FUGE, Math.atan2(k.nx, k.nz), .2, 0], ['seite', -1, EIN, -BORD, FUGE, Math.atan2(-k.nx, -k.nz), .2, 0], ['bug', 1, 2.8, 0, .10, Math.atan2(-k.nz, k.nx), .5, .5], ['heck', 1, -2.8, .5, .48, Math.atan2(k.nz, -k.nx), .45, .3]]) {
      const ab = winkel(a - b0); for (const b of Math.abs(ab) < schief ? [a, b0] : [b0 + Math.sign(ab) * schief, b0]) { const c = Math.cos(b), s = -Math.sin(b); for (const t of fest ? [0] : [0, .7, -.7, 1.5, -1.5]) { const ex = k.x - k.nz * t, ez = k.z + k.nx * t; if (t && (!w.frei(ex + k.nx * k.d, ez + k.nz * k.d) || nass(ex + k.nx * .15, ez + k.nz * .15) || !nass(ex - k.nx * .15, ez - k.nz * .15))) continue;
        const X = ex - k.nx * fuge - c * px + s * pz, Z = ez - k.nz * fuge - s * px - c * pz, dreh = winkel(b - a), e = D(X - x, Z - z) + Math.abs(dreh) * 1.6 + Math.abs(t) * .2 + preis; if (best && e >= best.e || !passt(X, Z, b, ich)) continue;
        best = { art, q, x: X, z: Z, a: b, dreh, e, H: k.H, y: k.y, d: k.d, fuge, n: [k.nx, k.nz], phi: winkel(Math.atan2(-k.nz, k.nx) - b), ufer: [ex, ez], land: [ex + k.nx * k.d, k.land[1], ez + k.nz * k.d] }; } } }
    return best;
  }
  return { nass, kante, passt, lage };
}
