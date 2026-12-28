// Verkehr auf der Autobahn bei Leimbach, Manegg und auf der Sihlhochstrasse, ohne Grafik.
// Strecken aus data/gebiet/ausbau.txt, Teil «fahrt» (gebiet/autobahn_fahrt.py): je Spur von Portal zu Portal oder bis zum Kartenrand, Punkte alle 4 m.
const SCHRITT = 4, WEIT = 420, ZWEI = 1.9;

export function autobahn({ strecken, groundAt, mobil, zufall = Math.random }) {
  const R = strecken.map(({ t, v, p }) => { const l = Float32Array.from(p, q => q / 10); return { t, v, l, n: l.length / 2, L: (l.length / 2 - 1) * SCHRITT }; }), wagen = []; let nr = 0, voll = false;
  const ort = (r, s, o) => { const u = Math.max(0, Math.min(r.n - 1.001, s / SCHRITT)), i = Math.floor(u), f = u - i; o[0] = r.l[i * 2] * (1 - f) + r.l[i * 2 + 2] * f; o[1] = r.l[i * 2 + 1] * (1 - f) + r.l[i * 2 + 3] * f; return o; }, A = [0, 0], B = [0, 0];
  function stelle(c) {
    ort(c.r, c.s - 1.3, A); ort(c.r, c.s + 1.3, B); const l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, a = groundAt(A[0], A[1], c.y), b = groundAt(B[0], B[1], c.y);
    if (a === null || b === null) { c.blind = true; if (c.y === undefined) return false; } else { c.blind = false; const n = Math.atan2(b - a, l); c.nick = c.y === undefined ? n : c.nick + (n - c.nick) * .3; c.y = c.y === undefined ? (a + b) / 2 : c.y + ((a + b) / 2 - c.y) * .5; }
    c.x = (A[0] + B[0]) / 2; c.z = (A[1] + B[1]) / 2; c.dx = (B[0] - A[0]) / l; c.dz = (B[1] - A[1]) / l; return true;
  }
  const frei = (x, z, r = 32) => !wagen.some(c => Math.hypot(c.x - x, c.z - z) < r);
  /** Neues Auto: aus einem Portal, am Kartenrand oder weit weg; beim ersten Füllen überall ausser direkt vor der Kamera */
  function neu(p, blick) {
    for (let k = 0; k < 30; k++) {
      const r = R[Math.floor(zufall() * R.length)], anfang = voll && zufall() < .6, s = anfang ? 1.5 : 4 + zufall() * (r.L - 8); ort(r, s, A); const dx = A[0] - p.x, dz = A[1] - p.z, d = Math.hypot(dx, dz); if (d > WEIT) continue;
      if (!(anfang && r.t[0]) && d < (voll ? 260 : (dx * blick.x + dz * blick.z) / (d || 1) > .3 ? 110 : 40)) continue; if (!frei(A[0], A[1])) continue;
      const c = { id: 7000 + nr++, r, s, soll: r.v * (.86 + zufall() * .26), v: r.v * .9, steht: 0, bahn: true }; if (!stelle(c)) continue; wagen.push(c); return;
    }
  }
  /** ich: Figur oder Fahrzeug der Figur, { x, z, v } oder null */
  function schritt(dt, p, blick, stunde, ich) {
    const h = stunde % 24, nah = p.x < -300 && p.z > 760 && R.some(r => { for (let i = 0; i < r.n; i += 12) if (Math.hypot(r.l[i * 2] - p.x, r.l[i * 2 + 1] - p.z) < WEIT) return true; return false; });
    if (!nah) { wagen.length = 0; voll = false; return wagen; } if (!(dt > 0)) return wagen;
    const soll = Math.round((mobil ? 9 : 18) * (h < 5 ? .3 : h < 6.5 || h > 21 ? .6 : 1)); for (let k = 0; k < (voll ? 1 : 8) && wagen.length < soll; k++) neu(p, blick); voll = true;
    for (let i = wagen.length - 1; i >= 0; i--) {
      const c = wagen[i]; let raum = 90, vorn = 99; const sehen = (x, z, v) => { const dx = x - c.x, dz = z - c.z, u = dx * c.dx + dz * c.dz; if (u < 1 || u > 90 || Math.abs(dx * c.dz - dz * c.dx) > ZWEI) return; if (u - 5 < raum) { raum = u - 5; vorn = v; } };
      for (const o of wagen) if (o !== c && o.dx * c.dx + o.dz * c.dz > .5) sehen(o.x, o.z, o.v); if (ich) sehen(ich.x, ich.z, ich.v || 0);
      const luft = Math.max(0, raum - 3), ziel = Math.min(c.soll, luft < 90 ? vorn + Math.max(-vorn, (luft - vorn * 1.2) * .5) : 99, Math.sqrt(2 * 5 * luft) + vorn), a = ziel > c.v ? Math.min(ziel - c.v, 2.2 * dt) : Math.max(ziel - c.v, -7.5 * dt);
      c.v = Math.max(0, c.v + a); c.brems = a < -.4 * dt; c.steht = c.v < .2 ? c.steht + dt : 0; c.s += c.v * dt;
      if (c.s > c.r.L - 1.4 || Math.hypot(c.x - p.x, c.z - p.z) > WEIT + 60 || c.steht > 40 && Math.hypot(c.x - p.x, c.z - p.z) > 60 || !stelle(c)) wagen.splice(i, 1);
    }
    return wagen;
  }
  return { schritt, wagen, R };
}
