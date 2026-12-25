// Im Tram mitfahren: an der Haltestelle einsteigen, am Fenster sitzen, an einem anderen Halt wieder hinaus. Wo das Tram ist, sagt allein der Fahrplan (tram.js).
import * as THREE from 'three';
import { TEILE } from './tram.js';
import { typ } from './trambild.js';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), winkel = a => Math.atan2(Math.sin(a), Math.cos(a)), nahe = (a, b, k) => a + (b - a) * k, zufall = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const AUGE = 1.60, WG = 2; // eigener Platz: dritter Wagenteil, am Fenster rechts
const PL = {}, platzVon = i => PL[i] ||= typ(i).sitze[typ(i).teile[WG][0]].filter(p => p[1] > .7).sort((a, b) => Math.abs(a[0] + .3) - Math.abs(b[0] + .3))[0];
export const HILFE = '<b>Maus</b> umsehen, <b>V</b> Blick von aussen, <b>E</b> am Halt aussteigen';

export function mitfahren({ volk, teile, routes, TA, U, groundAt, blocked, fig, ctl, cam, pos, ton }) {
  const B = new THREE.Matrix4(), B2 = new THREE.Matrix4(), M = new THREE.Matrix4(), P = new THREE.Vector3(); let z = null, will = false, maus = 9, yawAlt = 0;
  const wagen = (i, j, o) => { const m = TA[i * TEILE + j]; return !m || (!m.elements[0] && !m.elements[2]) ? null : o.copy(m); };
  /** Tram, das hier gerade hält */
  function nah(p) { if (z) return null; for (let i = 0; i < routes.length; i++) { const q = routes[i].jetzt; if (!q?.hier || q.rest < .9) continue; for (let j = 0; j < TEILE; j++) { const m = wagen(i, j, B); if (!m) continue; P.copy(p).applyMatrix4(B2.copy(m).invert()); if (Math.abs(P.x) < typ(i).teile[j][1] / 2 && Math.abs(P.z) < 3.4 && Math.abs(P.y - 1.7) < 1.6) return { i, was: 'Tram einsteigen' }; } } return null; }
  function ein(n) { const q = routes[n.i].jetzt, m = wagen(n.i, WG, B); if (!m) return null; z = { i: n.i, von: q.hier, t: 0, halt: q.hier, a: Math.atan2(-m.elements[2], m.elements[0]), blend: 1, x: cam.position.x, y: cam.position.y, zz: cam.position.z }; ctl.yaw = z.a - Math.PI / 2; ctl.pitch = -.04; will = false; yawAlt = ctl.yaw; maus = 9; fig.s.sichtbar = false; ton()?.einmal('tuer_zu', { g: .5, ton: .8 }); return z; }
  function platz() { for (const j of [1, 3, WG, 0]) { const m = wagen(z.i, j, B); if (!m) continue; for (const s of [1, -1]) for (const d of [2.0, 2.6, 3.3, 4.2]) for (const x of [-1.6, 0, 1.6]) { P.set(x, 0, s * d).applyMatrix4(m); const g = groundAt(P.x, P.z); if (g !== null && Math.abs(g - P.y) < 1 && !blocked(P.x, P.z) && !blocked(P.x + .4, P.z) && !blocked(P.x - .4, P.z) && !blocked(P.x, P.z + .4) && !blocked(P.x, P.z - .4)) return [P.x, g, P.z]; } } return null; }
  function aus(hart) { if (!z) return null; const p = platz(); if (!p && !hart) return null; const a = z.a; z = null; will = false; if (p) { pos.set(p[0], p[1] + 1.7, p[2]); fig.neu(a); } ton()?.einmal('tuer_auf', { g: .5, ton: .8 }); return { p }; }
  /** Einmal je Bild. Gibt { raus } zurück, wenn man ausgestiegen ist */
  function schritt(dt) { const q = routes[z.i].jetzt, m = wagen(z.i, WG, B); z.t += dt;
    if (!q || !m) return { raus: aus(true) || {} }; if (q.hier && q.hier !== z.halt) { z.halt = q.hier; ton()?.einmal('tuer_auf', { g: .35, ton: .8 }); } if (!q.hier && z.halt) { z.halt = null; ton()?.einmal('tramglocke', { g: .35 }); }
    if (will && q.hier && q.rest > .4) { const r = aus(false); if (r) return { raus: r }; }
    const e = m.elements, a = Math.atan2(-e[2], e[0]), da = winkel(a - z.a), neu = Math.abs(winkel(ctl.yaw - yawAlt)) > .0015; z.a = a; maus = neu ? 0 : maus + dt; ctl.yaw += da; z.v = q.v; z.q = q; yawAlt = ctl.yaw;
    if (fig.s.ego !== undefined && z.aussen) { P.set(0, 2.4, 0).applyMatrix4(m); const cp = Math.cos(ctl.pitch), hx = Math.sin(ctl.yaw) * cp, hy = -Math.sin(ctl.pitch - .12), hz = Math.cos(ctl.yaw) * cp; let d = 2; for (; d < 13; d += .3) { const X = P.x + hx * d, Z = P.z + hz * d, g = groundAt(X, Z); if (blocked(X, Z) && blocked(X + .5, Z) && blocked(X, Z + .5) || g !== null && P.y + hy * d < g + .4) break; } z.d = nahe(z.d ?? 5, d, 1 - Math.exp(-dt * (d < (z.d ?? 5) ? 12 : 2))); cam.position.set(P.x + hx * z.d, P.y + hy * z.d + .6, P.z + hz * z.d); cam.rotation.set(ctl.pitch - .12, ctl.yaw, 0, 'YXZ'); }
    else { const w = Math.sin(z.t * 5.1) * .004 * klemm(0, 1, q.v / 5); P.set(platzVon(z.i)[0] + .10, AUGE + w, platzVon(z.i)[1] - .16).applyMatrix4(m); cam.position.copy(P); cam.rotation.set(ctl.pitch, ctl.yaw, 0, 'YXZ'); }
    if (z.blend > 0) { z.blend = Math.max(0, z.blend - dt / .6); const b = z.blend * z.blend * (3 - 2 * z.blend); cam.position.lerp(P.set(z.x, z.y, z.zz), b); } P.set(0, 0, 0).applyMatrix4(m); pos.set(P.x, P.y + 1.7, P.z); fig.s.sichtbar = false; return null; }
  // Wer mitfährt, sitzt am eigenen Platz; dort und auf dem Sitz davor bleibt frei
  const meide = (i, j, p) => { if (!z || i !== z.i || j !== WG) return false; const q = platzVon(i); return p[1] * q[1] > 0 && Math.abs(p[0] - q[0]) < .1; };
  return { get an() { return z; }, nah, ein, aus, schritt, get tram() { return { get an() { return z && { i: z.i, meide }; } }; }, will() { will = !will; return will; }, get wartet() { return will; }, sicht() { if (z) z.aussen = !z.aussen; } };
}
