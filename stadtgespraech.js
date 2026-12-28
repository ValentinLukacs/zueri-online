// «Stadtgespräch»: Unterwegs spricht einen ab und zu jemand an. Wer kommt und was gesagt wird, steht in stadtregeln.js;
// hier steht nur, wo die Person auftaucht (am Rand eines Gehwegs, ausser Sicht), wie sie ruft und wann sie wieder geht.
import * as THREE from 'three';
import { WER, LEUTE, PAUSE, PAUSE_WEG, lade, naechste, gespraech, fertig } from './stadtregeln.js';
const KL = { parkuhr: ['#3f6d8c', '#2a2c33', '#8a2f2b', '#7b5a38'], sänger: ['#b0413a', '#2f3a4a', '#7a5638', '#8a6a45'], date: ['#e6e2d8', '#2a2c33', '#5a3b26', '#8a6a45'], banker: ['#dfe6ee', '#22242a', '#1c1512', '#6b4a2c'], glas: ['#6b6a4a', '#4a4038', '#5a3b26', '#8d877c'], grosi: ['#7f9a8c', '#5a4f58', '#6b2f2a', '#e6e2da'], velo: ['#d8a63a', '#38404a', '#d9d6cc', '#15110f'], tourist: ['#c9732f', '#38404a', '#d9d6cc', '#1c1512'], kai: ['#4d6a8a', '#8a7a5e', '#5a3b26', '#c9a86a'], meili: ['#8f3b45', '#4a4f57', '#6b2f2a', '#a86a3a'] };

/** w: Werkzeuge aus auftraege.js */
export function stadtgespraech(w) {
  const { volk, welt, pos, cam, ctl, person, leute, L, sprich, groundAt, blocked, frei, abseits } = w, ich = volk.ich, GANG = volk.D.gang;
  let z = lade(null); try { z = lade(JSON.parse(localStorage.getItem('stadt') || 'null')); } catch { }
  const merke = () => { try { localStorage.setItem('stadt', JSON.stringify(z)); } catch { } };
  for (const k in WER) { const p = person('st_' + k, WER[k].name, WER[k].figur, 0, 0, 0, WER[k].clip); p.e[1] = 1e5; p.e[7] = KL[k].map(h => new THREE.Color(h)); }
  let an = null, warte = 55, letzt = null, vx = pos.x, vz = pos.z; // an: { k, p, g, stand: 'wartet' | 'gerufen' | 'redet' | 'vorbei', t }
  const zufall = (a, b) => a + Math.random() * (b - a), weit = p => Math.hypot(p.x - pos.x, p.z - pos.z);
  /** Ist von der Kamera bis dorthin freie Sicht? In Schritten von einem Meter, das genügt für Häuser */
  function sicht(x, zz) { const dx = x - cam.position.x, dz = zz - cam.position.z, n = Math.ceil(Math.hypot(dx, dz)); if (-dx * Math.sin(ctl.yaw) - dz * Math.cos(ctl.yaw) < 0) return false; for (let i = 1; i < n; i++) if (blocked(cam.position.x + dx * i / n, cam.position.z + dz * i / n)) return false; return true; }
  const ruhig = () => !L() && !w.gast()?.an && !w.rede() && !w.fz()?.an && !w.bahn()?.an && !ich.raum?.drin && !ctl.fly && !ctl.menu && !w.beschaeftigt?.();
  /** Ein Platz am Rand eines Gehwegs, wo die Person nicht im Weg steht und nicht vor den Augen erscheint */
  function platz() { const a = ctl.yaw, k = []; for (let j = 0; j < GANG.length; j++) { const l = GANG[j]; for (let i = j % 2 * 2; i + 3 < l.length; i += 4) { const dx = l[i] - pos.x, dz = l[i + 1] - pos.z, e2 = dx * dx + dz * dz; if (e2 < 676 || e2 > 5625) continue; const e = Math.sqrt(e2); k.push([(-dx * Math.sin(a) - dz * Math.cos(a)) / e * 30 - Math.abs(e - 40) * .4 + Math.random() * 14, l, i, e]); } }
    k.sort((p, q) => q[0] - p[0]); for (const [, l, i, e] of k.slice(0, 40)) { const ux = l[i + 2] - l[i], uz = l[i + 3] - l[i + 1], u = Math.hypot(ux, uz) || 1; /* die teuren Fragen nur für die besten Plätze */
      for (const s of [1, -1]) { const x = l[i] - uz / u * s * 1.15, zz = l[i + 1] + ux / u * s * 1.15, y = groundAt(x, zz); if (y === null || Math.abs(y - (pos.y - 1.7)) > 9 || Math.abs(y - (groundAt(l[i], l[i + 1]) ?? 1e3)) > .5 || !frei(x, zz) || !abseits(x, zz) || e < 58 && sicht(x, zz)) continue; let eng = 0; for (let q = 0; q < 8; q++) if (blocked(x + Math.cos(q * .785) * .9, zz + Math.sin(q * .785) * .9)) eng++; if (eng > 4 || Object.values(leute).some(p => p.da && Math.hypot(p.x - x, p.z - zz) < 5)) continue; return [x, y, zz, Math.atan2(-(l[i + 1] - zz), l[i] - x)]; } } return null; }
  function kommt(k, o) { const g0 = Math.random(); k ||= naechste(z, welt.h, g0, letzt); if (!k) return false; const b = o || platz(); if (!b) return false; const g = gespraech(z, k, { x: b[0], z: b[2], wurf: Math.random() }); if (!g) { letzt = k; return false; } const p = leute['st_' + k], e = p.e; e[1] = b[0]; e[2] = b[1]; e[3] = b[2]; e[4] = p.a = b[3]; e[5] = p.clip = WER[k].clip; an = { k, p, g, stand: 'wartet', t: 0 }; w.stelle(); return true; }
  function geht(pause) { if (!an) return; letzt = an.k; an.p.e[1] = 1e5; an = null; warte = pause; w.stelle(); }
  function reden() { const { k, p, g } = an, name = p; an.stand = 'redet'; if (an.b) an.b.X = 1e6; /* die Blase weicht dem Gespräch */ const ende = v => { const n = fertig(z, k, g, v); if (n !== z) { z = n; merke(); } an.stand = 'vorbei'; an.t = 0; warte = zufall(...PAUSE); };
    const fluss = r => { if (r > 0) ich.geld?.verdiene(r); }; sprich(g.zeilen, g.dann ? null : () => { fluss(g.geld); ende(null); }, name, v => { const a = g.dann?.[v]; if (!a) return; if (a.geld < 0 && !ich.geld?.zahle(-a.geld)) { an.stand = 'gerufen'; w.sage('So viel hast du gerade nicht dabei.', 4); return; } fluss(a.geld); ende(v); sprich(a.zeilen, null, name); }); }
  const punkte = () => an && (an.stand === 'wartet' || an.stand === 'gerufen') && ruhig() ? [{ x: an.p.x, y: an.p.y, z: an.p.z, r: 4.2, was: 'Stehen bleiben', tun: reden, wo: an.p }] : [];
  function step(dt) { const v = dt > 0 ? Math.hypot(pos.x - vx, pos.z - vz) / dt : 0; vx = pos.x; vz = pos.z;
    if (!an) { if (ruhig() && v > .5 && v < 12) warte -= dt; if (warte <= 0 && ruhig()) { if (!kommt()) warte = 12; } return; }
    an.t += dt; const { p } = an, e = weit(p), h = Math.abs(p.y + 1.7 - pos.y);
    if (an.stand === 'redet' && !w.rede()) { an.stand = 'gerufen'; an.t = 0; } // weggegangen, bevor etwas entschieden war: Man kann nochmals hin
    if (an.stand === 'wartet' && e < 11 && h < 3 && ruhig() && (e < 5 || sicht(p.x, p.z))) { an.stand = 'gerufen'; an.t = 0; ruf(); }
    if (an.stand !== 'vorbei' && e < 12) { const a = Math.atan2(-(pos.z - p.z), pos.x - p.x), d = Math.atan2(Math.sin(a - p.e[4]), Math.cos(a - p.e[4])); p.e[4] += d * Math.min(1, dt * 4); p.a = p.e[4]; if (an.winkt && an.t > 2.6) { an.winkt = false; if (!w.rede()) p.e[5] = p.clip; } }
    const fort = an.stand === 'vorbei' ? an.t > 8 && e > 24 && !sicht(p.x, p.z) || e > 60 : e > 95 || an.stand === 'gerufen' && e > 45 && !sicht(p.x, p.z) || L() || an.t > 240 && !sicht(p.x, p.z) && !w.rede(); if (fort) geht(an.stand === 'vorbei' ? warte : PAUSE_WEG); }
  function ruf() { const { p, g } = an; an.winkt = true; if (!w.rede()) { p.e[5] = 'winken'; p.e[6] = -w.zeit(); } an.b ??= {}; Object.assign(an.b, { X: p.x, y: p.y, Z: p.z, wut: 1 }); ich.sagt?.(an.b, g.ruf); }
  return { reihe: [], da: () => an ? ['st_' + an.k] : [], traegt: () => null, punkte, ziele: () => [], balken: () => null, step, zeichne() { }, beginnt() { geht(PAUSE_WEG); }, S: { ziel: null }, kommt, geht, get an() { return an; }, get z() { return z; }, set z(v) { z = lade(v); }, get warte() { return warte; }, set warte(v) { warte = v; }, platz, LEUTE };
}
