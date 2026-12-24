// Im Tram mitfahren: an der Haltestelle einsteigen, am Fenster sitzen, an einem anderen Halt wieder hinaus. Wo das Tram ist, sagt allein der Fahrplan (tram.js).
import * as THREE from 'three';
import { WAGEN } from './tram.js';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), winkel = a => Math.atan2(Math.sin(a), Math.cos(a)), nahe = (a, b, k) => a + (b - a) * k, zufall = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const REIHEN = [-3.05, -.10, .72, 1.54, 2.36, 3.14], PLATZ = [1, -.10, .84], AUGE = 1.60; // eigener Platz: zweiter Wagen, Fenster rechts
const DABEI = ['sitz_ruhig', 'sitz_handy', 'sitz_ruhig', 'sitz_red', 'sitz_handy'];
export const HILFE = '<b>Maus</b> umsehen, <b>V</b> Blick von aussen, <b>E</b> am Halt aussteigen';

export function mitfahren({ volk, teile, routes, TA, U, groundAt, blocked, fig, ctl, cam, pos, ton }) {
  const S = volk.neuerSchwarm(teile.t_innen, 5), B = new THREE.Matrix4(), B2 = new THREE.Matrix4(), M = new THREE.Matrix4(), P = new THREE.Vector3(), HALB = new THREE.Matrix4().makeRotationY(Math.PI), leute = volk.leute; let z = null, will = false, maus = 9, yawAlt = 0;
  // Wagen in Fahrtrichtung; der hinterste steht im Bild verkehrt herum
  const wagen = (i, j, o) => { const m = TA[i * 5 + j]; if (!m || (!m.elements[0] && !m.elements[2])) return null; o.copy(m); if (j === 4) o.multiply(HALB); return o; };
  /** Tram, das hier gerade hält */
  function nah(p) { if (z) return null; for (let i = 0; i < routes.length; i++) { const q = routes[i].jetzt; if (!q?.hier || q.rest < .9) continue; for (let j = 0; j < 5; j++) { const m = wagen(i, j, B); if (!m) continue; P.copy(p).applyMatrix4(B2.copy(m).invert()); if (Math.abs(P.x) < WAGEN / 2 && Math.abs(P.z) < 3.4 && Math.abs(P.y - 1.7) < 1.6) return { i, was: 'Tram einsteigen' }; } } return null; }
  function ein(n) { const q = routes[n.i].jetzt, m = wagen(n.i, PLATZ[0], B); if (!m) return null; z = { i: n.i, von: q.hier, t: 0, halt: q.hier, a: Math.atan2(-m.elements[2], m.elements[0]), blend: 1, x: cam.position.x, y: cam.position.y, zz: cam.position.z }; ctl.yaw = z.a - Math.PI / 2; ctl.pitch = -.04; will = false; yawAlt = ctl.yaw; maus = 9; fig.s.sichtbar = false; ton()?.einmal('tuer_zu', { g: .5, ton: .8 }); return z; }
  function platz() { for (const j of [PLATZ[0], 0, 2, 3]) { const m = wagen(z.i, j, B); if (!m) continue; for (const s of [1, -1]) for (const d of [2.0, 2.6, 3.3, 4.2]) for (const x of [-1.6, 0, 1.6]) { P.set(x, 0, s * d).applyMatrix4(m); const g = groundAt(P.x, P.z); if (g !== null && Math.abs(g - P.y) < 1 && !blocked(P.x, P.z) && !blocked(P.x + .4, P.z) && !blocked(P.x - .4, P.z) && !blocked(P.x, P.z + .4) && !blocked(P.x, P.z - .4)) return [P.x, g, P.z]; } } return null; }
  function aus(hart) { if (!z) return null; const p = platz(); if (!p && !hart) return null; const a = z.a; z = null; will = false; if (p) { pos.set(p[0], p[1] + 1.7, p[2]); fig.neu(a); } ton()?.einmal('tuer_auf', { g: .5, ton: .8 }); return { p }; }
  /** Einmal je Bild. Gibt { raus } zurück, wenn man ausgestiegen ist */
  function schritt(dt) { const q = routes[z.i].jetzt, m = wagen(z.i, PLATZ[0], B); z.t += dt;
    if (!q || !m) return { raus: aus(true) || {} }; if (q.hier && q.hier !== z.halt) { z.halt = q.hier; ton()?.einmal('tuer_auf', { g: .35, ton: .8 }); } if (!q.hier && z.halt) { z.halt = null; ton()?.einmal('tramglocke', { g: .35 }); }
    if (will && q.hier && q.rest > .4) { const r = aus(false); if (r) return { raus: r }; }
    const e = m.elements, a = Math.atan2(-e[2], e[0]), da = winkel(a - z.a), neu = Math.abs(winkel(ctl.yaw - yawAlt)) > .0015; z.a = a; maus = neu ? 0 : maus + dt; ctl.yaw += da; z.v = q.v; z.q = q; yawAlt = ctl.yaw;
    if (fig.s.ego !== undefined && z.aussen) { P.set(0, 2.4, 0).applyMatrix4(m); const cp = Math.cos(ctl.pitch), hx = Math.sin(ctl.yaw) * cp, hy = -Math.sin(ctl.pitch - .12), hz = Math.cos(ctl.yaw) * cp; let d = 2; for (; d < 13; d += .3) { const X = P.x + hx * d, Z = P.z + hz * d, g = groundAt(X, Z); if (blocked(X, Z) && blocked(X + .5, Z) && blocked(X, Z + .5) || g !== null && P.y + hy * d < g + .4) break; } z.d = nahe(z.d ?? 5, d, 1 - Math.exp(-dt * (d < (z.d ?? 5) ? 12 : 2))); cam.position.set(P.x + hx * z.d, P.y + hy * z.d + .6, P.z + hz * z.d); cam.rotation.set(ctl.pitch - .12, ctl.yaw, 0, 'YXZ'); }
    else { const w = Math.sin(z.t * 5.1) * .004 * klemm(0, 1, q.v / 5); P.set(PLATZ[1] + .10, AUGE + w, PLATZ[2] - .16).applyMatrix4(m); cam.position.copy(P); cam.rotation.set(ctl.pitch, ctl.yaw, 0, 'YXZ'); }
    if (z.blend > 0) { z.blend = Math.max(0, z.blend - dt / .6); const b = z.blend * z.blend * (3 - 2 * z.blend); cam.position.lerp(P.set(z.x, z.y, z.zz), b); } P.set(0, 0, 0).applyMatrix4(m); pos.set(P.x, P.y + 1.7, P.z); fig.s.sichtbar = false; return null; }
  function zeichne(cam, t) { if (z && !z.aussen) for (let j = 0; j < 5; j++) { const m = wagen(z.i, j, B); if (!m) continue; S.setze(m, null, null, null, null, 0, U.uNight.value > .05 ? -1 : -2); for (let k = 0; k < 24; k++) { const s = z.i * 131 + j * 29 + k, x = REIHEN[k % 6], y = [.42, .84, -.42, -.84][k / 6 | 0]; if (zufall(s) > .30 || (j === PLATZ[0] && Math.abs(x - PLATZ[1]) < .1 && y > 0)) continue; M.makeTranslation(x + .02, .37, y).premultiply(m); volk.gast(s, cam, M, DABEI[s % DABEI.length], t); } } S.fertig(); }
  return { get an() { return z; }, nah, ein, aus, schritt, zeichne, will() { will = !will; return will; }, get wartet() { return will; }, sicht() { if (z) z.aussen = !z.aussen; } };
}
