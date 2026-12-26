// Was die eigene Figur ausser Gehen tut: Gesten, Leute ansprechen, auf eine Bank sitzen. Dazu die Sprechblasen der Leute.
// Regeln der Begegnungen: begegnung.js, Bewegungen: figur.js
import * as THREE from 'three';
const $ = id => document.getElementById(id), winkel = a => Math.atan2(Math.sin(a), Math.cos(a));
export const AKTIONEN = [['Winken', ['winken2', 'winken']], ['Klatschen', ['klatsch2']], ['Jubeln', ['jubeln']], ['Tanzen', ['tanz1', 'tanz2']], ['Foto machen', ['foto']], ['Sich dehnen', ['dehnen', 'gaehnen']], ['Nachdenken', ['denken', 'kratzen']], ['Abstauben', ['staub', 'schulter']]];

/** baenke: [x, y, z, Drehung wie im Modell]. ruhig(): die Figur geht zu Fuss und nichts anderes ist offen */
export function aktionen({ volk, fig, pos, cam, ctl, bodenBei, festBei, baenke, ruhig, ton, mobil }) {
  const ich = volk.ich, leiste = $('akte'), knopf = $('geste'), zahl = {}; let offen = false, wer = null, bank = null, wo = 0;
  ich.boden = (x, z, y) => festBei(x, z, y) ? null : bodenBei(x, z, y);
  // ---------- Leiste mit den Gesten ----------
  AKTIONEN.forEach(([name], i) => { const b = document.createElement('button'); b.innerHTML = `<kbd>${i + 1}</kbd><span>${name}</span>`; b.onclick = () => { tue(i); b.blur(); }; leiste.append(b); });
  function auf(an = !offen) { if (an && !ruhig()) return; offen = an; leiste.hidden = !an; knopf.setAttribute('aria-expanded', an); document.body.classList.toggle('gestik', an); if (an) waehle(0); }
  const waehle = d => { wo = (wo + d + AKTIONEN.length) % AKTIONEN.length; [...leiste.children].forEach((b, i) => b.classList.toggle('an', i === wo)); };
  function tue(i) { if (!ruhig() || fig.s.sitz || !AKTIONEN[i]) return; const l = AKTIONEN[i][1], n = zahl[i] = (zahl[i] ?? -1) + 1, c = l[n % l.length]; wo = i; auf(false); if (fig.s.akt && l.includes(fig.s.akt.c)) return fig.lass(); fig.tue(c); }
  knopf.onclick = () => { auf(); knopf.blur(); };
  // ---------- Sprechblasen ----------
  const blasen = [0, 1].map(() => { const e = document.createElement('div'); e.className = 'sprech'; e.hidden = true; $('blasen').append(e); return { e, m: null, t: 0 }; }), P = new THREE.Vector3();
  ich.sagt = (m, [ch, de]) => { let b = blasen.find(b => b.m === m) || blasen.find(b => !b.m) || blasen.reduce((a, b) => a.t < b.t ? a : b); if (b.m && b.m !== m && blasen.length > 1 && b.t > 2.2 && !m.wut) return; Object.assign(b, { m, t: 2.3 + ch.length * .045 }); b.e.innerHTML = ''; const p = document.createElement('p'), s = document.createElement('small'); p.textContent = ch; s.textContent = de; b.e.append(p); if (ch !== de) b.e.append(s); };
  function sprechen(dt) { for (const b of blasen) { if (!b.m) continue; b.t -= dt; const m = b.m, d = Math.hypot(m.X - cam.position.x, m.Z - cam.position.z); P.set(m.X, (m.y ?? 0) + (m.kind ? 1.35 : m.sitzt ? 1.5 : 2.0), m.Z).project(cam); if (b.t <= 0 || d > 16 || ctl.menu) { b.m = null; b.e.hidden = true; continue; }
      const da = P.z < 1 && Math.abs(P.x) < 1.05; b.e.hidden = !da; if (!da) continue; const h = b.e.offsetWidth / 2 + 8, x = Math.max(h, Math.min(innerWidth - h, (P.x * .5 + .5) * innerWidth)), y = Math.max(b.e.offsetHeight + (mobil ? 64 : 14), (-P.y * .5 + .5) * innerHeight); b.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`; b.e.style.opacity = Math.min(1, b.t * 4); } }
  // ---------- Bänke: zwei Plätze je Bank ----------
  const f = () => volk.V_.figuren[fig.wahl.f], tief = () => (f().bein ?? .9) * .53;
  function platz() { let r = null, w = 1.5; for (const [x, y, z, a, einzeln, amTisch] of baenke) { if (Math.abs(x - pos.x) > 2.6 || Math.abs(z - pos.z) > 2.6 || Math.abs(y - pos.y + 1.7) > .8) continue; const r_ = a + Math.PI / 2, vx = Math.sin(r_), vz = Math.cos(r_); for (const u of einzeln ? [0] : [-.46, .46]) { const X = x + vz * u, Z = z - vx * u, T = tief() + .02, sx = X + vx * T, sz = Z + vz * T, d = Math.hypot(sx - pos.x, sz - pos.z); if (d >= w || ich.besetzt?.(X, Z) || ich.boden(sx, sz, y) === null && !amTisch) continue; w = d; r = { x: sx, z: sz, a: r_ - Math.PI / 2 }; if (amTisch) r.weg = [pos.x, pos.z]; } } return r; }
  const blick = () => ({ x: -Math.sin(ctl.yaw), z: -Math.cos(ctl.yaw) });
  /** Was die Taste E hier täte. Personen gehen den Bänken vor */
  function nah() { wer = bank = null; if (fig.s.sitz) return fig.s.sitz.ph === 'da' ? { was: 'Aufstehen' } : null; if (!ruhig() || fig.s.v > 4) return null; wer = ich.ansprechbar?.(blick()) || null; if (wer) return { was: wer[0].wut > .3 ? 'Exgüsi sagen' : wer[0].kind ? 'Hoi sagen' : 'Grüezi sagen' }; bank = platz(); return bank ? { was: 'Hinsetzen' } : null; }
  function tun() { if (fig.s.sitz) { fig.s.sitz.auf(); return true; } if (wer) { const m = wer[0]; fig.s.dahin = Math.atan2(-(m.Z - pos.z), m.X - pos.x); fig.tue(m.wut > .3 ? 'nicken' : Math.random() < .6 ? 'winken' : 'nicken'); ich.gruess(wer); wer = null; return true; } if (bank) { fig.lass(true); const s = fig.s.sitz = { ...bank, ph: 'heran', t: 0, w: 0, seit: 0, nr: Math.floor(Math.random() * 3), auf() { if (s.ph === 'da') { s.ph = 'auf'; s.t = 0; } } }; bank = null; return true; } return false; }
  /** Solange man sitzt oder sich setzt, führt dies die Figur. will: Eingabe zum Gehen. Gibt die Blickrichtung zurück oder undefined, wenn man frei gehen kann */
  function sitzt(dt, will) { const s = fig.s.sitz; if (!s) return undefined; const C = volk.V_.clips, l = c => (C[c].n - 1) / C[c].fps; s.seit += dt;
    if (s.ph === 'heran') { const dx = s.x - pos.x, dz = s.z - pos.z, d = Math.hypot(dx, dz), k = Math.min(1, dt * 1.3 / (d || 1)); if (will && s.seit > .4 || s.seit > 4) { fig.s.sitz = null; return undefined; } pos.x += dx * k; pos.z += dz * k; const h = bodenBei(pos.x, pos.z, pos.y - 1.7); if (h !== null) pos.y += (h + 1.7 - pos.y) * Math.min(1, dt * 12); if (d < .03) { if (Math.abs(winkel(s.a - fig.s.a)) < .12) { s.ph = 'hin'; s.t = 0; } return s.a; } return d < .35 ? s.a : null; }
    if (s.ph === 'hin') { s.t += dt; if (s.t >= l('hinsetzen')) { s.ph = 'da'; s.t = 0; } } else if (s.ph === 'da') { s.t += dt; s.w = Math.min(1, s.w + dt * 2.2); if (will && s.t > .5) s.auf(); } else if (s.ph === 'auf') { s.t += dt; s.w = Math.max(0, s.w - dt * 3); if (s.weg && s.t > l('aufstehen') * .6) { /* zwischen Stuhl und Tisch hinaus, dorthin, wo man herkam */ const k = Math.min(1, dt * 6); pos.x += (s.weg[0] - pos.x) * k; pos.z += (s.weg[1] - pos.z) * k; if (s.t >= l('aufstehen')) [pos.x, pos.z] = s.weg; } if (s.t >= l('aufstehen')) { fig.s.sitz = null; return undefined; } } return s.a; }
  /** einmal je Bild nach den Leuten */
  function step(dt) { const frei = ruhig(); if (!frei) { if (offen) auf(false); if (fig.s.akt) fig.lass(true); if (fig.s.sitz) fig.s.sitz = null; } knopf.hidden = !frei || !!fig.s.sitz; const p = ich.begegnung?.prall(); if (p) { fig.prall(p); ton()?.einmal?.('tuer_zu', { x: pos.x, y: pos.y - .5, z: pos.z, ref: 2, g: .16, ton: 1.5, tief: 420 }); if (mobil) navigator.vibrate?.(28); } ich.tut = fig.s.akt && !fig.s.akt.aus ? fig.s.akt.c : null; sprechen(dt); }
  return { auf, tue, waehle, nah, tun, sitzt, step, get offen() { return offen; }, get wo() { return wo; }, platz };
}
