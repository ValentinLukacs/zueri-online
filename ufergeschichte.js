// «Links und rächts»: wer wo steht, Flaschen auf der Limmat, die Wähe in den Händen, zwei Schwestern im Boot oder am Strich auf der Rathausbrücke.
// Regeln und Texte stehen in uferregeln.js, Gespräch, Karte und Übergaben kommen aus auftraege.js.
import * as THREE from 'three';
import { REIHE, ORT, WER, START, FLASCHEN, ZETTEL, N, REDEN as T, naechstes, zusammen } from './uferregeln.js';
import { topf } from './suedstrasse.js';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, winkel = a => Math.atan2(Math.sin(a), Math.cos(a)), D2 = Math.hypot, PI = Math.PI;
/** Plätze im Boot: x voraus, z rechts, Höhe des Sitzbodens über dem Wasser. Berti sitzt links */
const BANK = { berti: [-1.18, -.36], elsi: [-1.18, .36] }, SITZH = .06, LAND = { berti: [-4.6, -38], elsi: [42.4, 28.2] };

/** w: Werkzeuge aus auftraege.js */
export function ufergeschichte(w) {
  const { scene, U, volk, fig, welt, pos, ctl, person, leute, ist, L, d, melde, sprich, sage, ton, setz, Hd, groundAt, blocked, hr } = w, z = () => w.z(), fz = () => w.fz(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), V = new THREE.Vector3();
  const KL = { berti: ['#3f5f86', '#3a3d45', '#4a3026', '#dad6cf'], elsi: ['#b5552f', '#4a4038', '#6b2f2a', '#d3cdc4'] }, boot = () => { const b = fz()?.an; return b?.art === 'boot' ? b : null; };
  for (const [id, n, f, a] of [['berti', 'Berti', 'esther', 0], ['elsi', 'Elsi', 'hanna', PI]]) { const p = person(id, n, f, ...ORT[id], a, 'warten2', { fest: true }); p.e[7] = KL[id].map(h => new THREE.Color(h)); p.e.merk = true; }

  // ---------- Formen: Flasche mit Zettel, Apfelwähe auf dem Blech, Tischchen
  const vc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: THREE.DoubleSide }), form = f => { const t = topf(); f(t, (x, y, zz) => [x, y, zz]); const o = t.netz(vc); o.visible = false; o.matrixAutoUpdate = false; o.frustumCulled = false; o.receiveShadow = true; scene.add(o); return o; };
  const flasche = (() => { const P = [[0, 0], [.036, .002], [.04, .012], [.04, .165], [.032, .2], [.0155, .232], [.0145, .285], [.018, .287], [.018, .3], [.0, .3]], g = new THREE.LatheGeometry(P.map(q => new THREE.Vector2(...q)), 14), c = new Float32Array(g.attributes.position.count * 3), y = g.attributes.position, gr = lin('#2f6a45'), pa = lin('#f0e6c8'), ko = lin('#b98a56'); for (let i = 0; i < y.count; i++) (y.getY(i) > .284 ? ko : y.getY(i) > .05 && y.getY(i) < .15 ? pa : gr).forEach((v, k) => c[i * 3 + k] = v); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.translate(0, -.12, 0); const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .18 }), 4); m.count = 0; m.frustumCulled = false; scene.add(m); return m; })();
  const scheibe = (t, r, y, h, f, n = 26) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + 1) / n * 2 * PI, A = [Math.cos(a) * r, Math.sin(a) * r], C = [Math.cos(b) * r, Math.sin(b) * r]; t.vier([A[0], y, A[1]], [A[0], y + h, A[1]], [C[0], y + h, C[1]], [C[0], y, C[1]], f); t.vier([0, y + h, 0], [C[0], y + h, C[1]], [(A[0] + C[0]) / 2, y + h, (A[1] + C[1]) / 2], [A[0], y + h, A[1]], f); } };
  const wahe = form((t, o) => { scheibe(t, .172, 0, .010, lin('#3b3d40')); scheibe(t, .165, .008, .020, lin('#d9a561')); scheibe(t, .146, .012, .019, lin('#efc46a')); /* Teigrand */ for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI, b = (i + 1.15) / 30 * 2 * PI; t.stab([Math.cos(a) * .157, .030, Math.sin(a) * .157], [Math.cos(b) * .157, .030, Math.sin(b) * .157], .0105, lin(i % 3 ? '#c98d45' : '#b87a38'), 5); }
    /* Apfelschnitze in zwei Kreisen */ for (const [r, n, l] of [[.108, 17, .030], [.055, 9, .025]]) for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, c = Math.cos(a), s = Math.sin(a), q = (u, h, v) => [c * (r + u) - s * v, .033 + h + v * .16, s * (r + u) + c * v]; t.quader(q, 0, .004, 0, l, .005, .010, lin(i % 2 ? '#f2d488' : '#ecc873')); t.quader(q, l * .96, .005, 0, .002, .0052, .010, lin('#a83a2c')); } });
  const tisch = form((t, o) => { scheibe(t, .34, .70, .022, lin('#f2efe6')); scheibe(t, .20, 0, .018, lin('#3a3d40')); t.stab([0, .01, 0], [0, .70, 0], .022, lin('#3a3d40'), 8); for (const s of [-1, 1]) { const q = (x, y, zz) => [x + s * .2, y + .722, zz + .17]; t.stab(q(0, 0, 0), q(0, .010, 0), .075, lin('#e7e9ea'), 14); t.stab(q(0, .008, 0), q(0, .030, 0), .028, lin('#d9a561'), 3); } });

  /* Kreidestrich quer über die Brücke, mit B und E daneben */ const strich = form((t, o) => { const k = lin('#f4f2ea'); for (let i = 0; i < 13; i++) t.quader(o, Math.sin(i * 2.3) * .006, .006, -1.5 + i * .25, .022 + (i % 3) * .003, .002, .112, k); const zug = (x, l) => l.forEach(([u, v, a, b]) => t.quader(o, x + u, .006, v, a, .002, b, k)); zug(-.42, [[-.07, .6, .012, .1], [-.0, .51, .06, .012], [0, .6, .05, .012], [0, .69, .06, .012], [.06, .555, .012, .035], [.06, .645, .012, .035]]); zug(.42, [[-.06, .6, .012, .1], [0, .51, .06, .012], [-.01, .6, .05, .012], [0, .69, .06, .012]]); });

  // ---------- Flaschen treiben im Kreis, damit man sie findet
  const F = FLASCHEN.map(([x, zz], i) => ({ x, z: zz, x0: x, z0: zz, y: 6.84, i })); let eilig = 0;
  const offene = () => z().fertig.flasche && !ist('flasche') ? [] : ist('flasche') ? d().offen : REIHE.includes(L()?.id) ? [] : [0, 1, 2];
  function treiben(dt, t) { const b = boot(), s = w.bad()?.an, nass = s && /taucht|schwimmt/.test(s.ph) ? s : null, suche = ist('flasche', 'fisch'); eilig = Math.max(0, eilig - dt);
    for (const k of offene()) { const f = F[k]; f.x = f.x0 + Math.sin(t * .05 + k * 2) * 2.6; f.z = f.z0 + Math.cos(t * .041 + k * 3) * 3.4; f.y = (fz()?.wasserAt(f.x, f.z) ?? 6.84) + Math.sin(t * 1.7 + k) * .03; if (!suche) continue;
      const nah = nass ? D2(f.x - nass.x, f.z - nass.z) < 1.5 : b ? w.amBoot(b, f) < .9 : false; if (!nah) continue; if (b && Math.abs(b.v) > 3.4) { if (!eilig) { eilig = 8; sage('Zu schnell zum Greifen. Langsamer vorbeifahren.', 4); } continue; }
      const n = N - d().offen.length, q = ZETTEL[n]; ton('platsch', { g: .35, ton: 1.5 }); ton('glas', { g: .25, ton: 1.6 }); melde({ art: 'nimm', k }); sage(`<b>Flaschenpost ${n + 1} von ${N}</b> ${q[0]}<br><small>${q[1]}</small>`, 9); } }

  // ---------- Wer wo ist. Alles folgt aus dem Stand, dazu drei Bewegungen: einsteigen, mitgehen, heimgehen
  let danach = false, schiff = null, rein = null, arm = null, wegT = 0, kalt = 0, letzt = ''; const auf = {}; // auf: zurückgelegter Weg zu Fuss
  const steht = (id, x, zz, a, clip = 'warten2', y = null) => { const e = leute[id].e; e[1] = x; e[3] = zz; e[2] = y ?? groundAt(x, zz) ?? e[2]; e[4] = a; leute[id].a = a; if (w.rede()?.wo !== leute[id] || /^sitz/.test(clip)) e[5] = clip; leute[id].clip = clip; };
  const sitze = id => { const b = schiff, [u, v] = BANK[id]; return [b.x + b.dx * u - b.dz * v, b.y + SITZH, b.z + b.dz * u + b.dx * v]; };
  const imBoot = id => !!schiff && boot() === schiff && (ist('mitti') ? d().ort === 'boot' && d().drin.includes(id) : danach);
  const schau = (x, zz, X, Z) => Math.atan2(-(Z - zz), X - x);
  function lage() {
    const zu = zusammen(z(), welt.h);
    for (const id of WER) { const an = id === 'berti' ? 'elsi' : 'berti', s = id === 'berti' ? -1 : 1; if (rein?.id === id || arm?.id === id) continue;
      if (imBoot(id)) { const [x, y, zz] = sitze(id), ba = Math.atan2(-schiff.dz, schiff.dx), eins = !ist('mitti') || d().s === 'rezept' || L()?.s === 'rezept'; /* zuerst Rücken an Rücken, dann einander zugewandt */ auf[id] = (auf[id] ?? s * -.75) + ((eins ? s * 1.0 : s * -.75) - (auf[id] ?? 0)) * .06; steht(id, x, zz, ba + auf[id], 'sitz_ruhig', y); continue; }
      if (ist('mitti') && d().ort === 'brugg') { const da = d().drin.includes(id), m = ORT.mitte; if (da) steht(id, m[0] + s * .62, m[1], s < 0 ? 0 : PI); else { const q = ORT.bruecke[id]; steht(id, ...q, s < 0 ? 0 : PI); } continue; }
      if (zu) { const [x, zz] = ORT[zu], t = tischOrt(zu), r = id === zu ? 0 : 1; const X = t[0] + (r ? .15 : -.15), Z = t[1] + (r ? .78 : -.78); steht(id, X, Z, schau(X, Z, ...t), r ? 'red1' : 'hoer1'); continue; }
      const o = id === 'elsi' && ist('mitti') ? ORT.steg : ORT[id], e2 = D2(pos.x - o[0], pos.z - o[1]); steht(id, ...o, e2 < 7 ? schau(...o, pos.x, pos.z) : id === 'berti' ? 0 : PI); }
  }
  const tischOrt = wo => wo === 'berti' ? [-7.7, -35.9] : [48.4, -7.6];
  /** Einsteigen: ans Ufer gehen, ein grosser Schritt über die Kante, hinsetzen. Das Boot muss so lange still liegen */
  function einsteigen(id) { const e = leute[id].e; schiff = boot(); rein = { id, x: e[1], z: e[3], y: e[2], t: 0 }; e[5] = 'geh1'; }
  function reinStep(dt) { const q = rein, e = leute[q.id].e, b = boot(); if (!b || b !== schiff || Math.abs(b.v) > 1.5 || D2(b.x - e[1], b.z - e[3]) > 13) { rein = null; sage(`${leute[q.id].name} bleibt am Ufer. Das Boot muss still liegen.`, 5); return; }
    const [X, Y, Z] = sitze(q.id), dx = X - e[1], dz = Z - e[3], r = D2(dx, dz), v = 1.25 * dt; if (r < .06) { const id = q.id; rein = null; auf[id] = undefined; ton('kies0', { g: .3, ton: .6 }); melde({ art: 'ein', wer: id }); sprich(T.mitti.ein[id]); return; }
    e[4] += winkel(Math.atan2(-dz, dx) - e[4]) * Math.min(1, dt * 7); e[1] += dx / r * Math.min(r, v); e[3] += dz / r * Math.min(r, v); const land = !fz().seeZu(e[1], e[3]) ? null : groundAt(e[1], e[3]), soll = land ?? (r > .7 ? Math.max(b.y + .62, Y) : Y + (b.y + .2 - Y) * klemm(0, 1, r / .7)); e[2] += (soll - e[2]) * Math.min(1, dt * 8); e[5] = r > .35 ? 'geh1' : 'sitz_ruhig'; }
  /** Am Arm: Sie geht neben einem her und hört am Strich auf */
  function armStep(dt) { const e = leute[arm.id].e, m = ORT.mitte, s = arm.id === 'berti' ? -1 : 1, zx = m[0] + s * .62, r0 = D2(pos.x - e[1], pos.z - e[3]); if (r0 > 16) { sage(`${leute[arm.id].name} geht ohne dich keinen Schritt.`, 5); arm = null; return; }
    if (D2(zx - e[1], m[1] - e[3]) < .25 || s < 0 && e[1] > zx - .05 || s > 0 && e[1] < zx + .05) { const id = arm.id; arm = null; melde({ art: 'ein', wer: id }); if (d()?.drin?.length === 1) sage(`${leute[id].name} steht am Strich. ${leute[id === 'berti' ? 'elsi' : 'berti'].name} schaut demonstrativ zur Seite.`, 6); return; }
    const mit = r0 < 2.1 && D2(ctl.v.x, ctl.v.z) > .3 || arm.v > .2 && r0 < 3 || r0 >= 2.1, nahM = (pos.x - e[1]) * -s > -.6; arm.v += ((mit && nahM ? 1.15 : 0) - arm.v) * Math.min(1, dt * 5); const dx = zx - e[1], dz = m[1] - e[3], l = D2(dx, dz) || 1; e[1] += dx / l * arm.v * dt; e[3] += dz / l * arm.v * dt; e[2] += ((groundAt(e[1], e[3]) ?? e[2]) - e[2]) * Math.min(1, dt * 10); e[4] += winkel(Math.atan2(-dz, dx) - e[4]) * Math.min(1, dt * 6); e[5] = arm.v > .25 ? 'geh1' : 'warten2'; }

  /** Am Ziel: sie reden. Wer dazwischen weggeht, hört es beim Zurückkommen nochmals von vorn */
  function treffen() { const nett = z().fertig.bote?.nett || 0, erst = d().drin[0]; sprich([...T.mitti.treff(erst), ...T.mitti.lies(nett)], null, null, k => sprich([...T.mitti[k](nett), ...T.mitti.schluss], () => { danach = !!schiff; melde({ art: 'lies', wort: k }); })); }
  const da = () => WER, traegt = () => ist('bote', 'her') ? 'kopf' : null;

  // ---------- Was kann man hier tun?
  function punkte() { const l = [], bei = (id, was, tun, r = 3.2) => { const q = leute[id]; if (q?.da) l.push({ x: q.x, y: q.y, z: q.z, r, was, tun, wo: q }); }, f = z().fertig, b = boot();
    if (ist('mitti', 'holen')) { if (rein) return l; for (const id of WER) { if (d().drin.includes(id)) continue; const q = leute[id]; if (d().ort === 'boot') { if (b && Math.abs(b.v) < 1 && D2(b.x - q.x, b.z - q.z) < 9.5 && w.amBoot(b, { x: LAND[id][0], z: LAND[id][1] }) < 3.6) l.push({ x: b.x, y: b.y, z: b.z, r: 9, was: `${q.name} einsteigen lassen`, tun: () => einsteigen(id) }); else if (!b) bei(id, 'Reden', () => sprich([id === 'berti' ? ['Berti', 'Ohni Boot? Wotsch mich träge?', 'Ohne Boot? Willst du mich tragen?'] : ['Elsi', 'Wo isch s Boot? Ich wart sit eimedrissg Jahr, aber nöd ewig.', 'Wo ist das Boot? Ich warte seit einunddreissig Jahren, aber nicht ewig.']], null, q)); }
      else if (arm?.id !== id && !arm) bei(id, 'Den Arm geben', () => sprich(T.mitti.arm[id], () => { arm = { id, v: 0 }; sage('Langsam vorausgehen, sie geht mit.', 5); }, q)); } return l; }
    if (ist('mitti')) return l; const zu = zusammen(z(), welt.h); if (zu) { for (const id of WER) bei(id, 'Reden', () => sprich(T.plausch.zusammen(f.mitti.wort), null, leute[id])); return l; }
    if (ist('flasche', 'heim')) bei('berti', 'Flaschen geben', () => hr.gib('flasche', leute.berti.e, () => sprich(T.flasche.gib, () => melde({ art: 'gib' }), leute.berti)));
    if (ist('bote', 'hin')) bei('elsi', 'Ausrichten', () => sprich(T.bote.hin, null, leute.elsi, k => sprich([...T.bote[k], ...T.bote.wahe], () => hr.nimm('waehe', leute.elsi.e, () => melde({ art: 'sag', wie: k })), leute.elsi)));
    if (ist('bote', 'her')) bei('berti', 'Wähe übergeben', () => hr.gib('waehe', leute.berti.e, () => sprich(T.bote.her, () => melde({ art: 'gib' }), leute.berti)));
    if (ist('bote', 'letzt')) bei('elsi', 'Ausrichten', () => sprich(T.bote.letzt, null, leute.elsi, k => sprich([...T.bote[k === 'wort' ? 'letztWort' : 'letztNett'], ...T.bote.schluss], () => melde({ art: 'sag', wie: k }), leute.elsi)));
    const n = !L() && !w.gast()?.an ? naechstes(z()) : null; if (n) bei('berti', 'Ansprechen', () => n === 'mitti' ? sprich(T.mitti.anfang, null, leute.berti, k => sprich(T.mitti[k], () => { w.beginne('mitti'); melde({ art: 'wahl', ort: k }); w.stelle(); }, leute.berti)) : sprich(T[n].anfang, () => w.beginne(n), leute.berti));
    for (const id of WER) if (!l.some(q => q.wo === leute[id])) bei(id, 'Reden', () => sprich(T.plausch[id](f, REIHE.includes(L()?.id)), null, leute[id])); return l; }
  function ziele() { const p = (id, q = {}) => ({ x: leute[id].x, z: leute[id].z, y: leute[id].y + 2.15, ...q }), b = boot(); if (!L()) { const n = naechstes(z()); return n ? [p('berti', { id: n, neu: true })] : []; }
    if (ist('flasche', 'fisch')) return d().offen.map(k => ({ x: F[k].x, y: F[k].y + 1.1, z: F[k].z, wasser: true, name: 'Flasche' })); if (ist('flasche')) return [p('berti')]; if (ist('bote')) return [p(ist('bote', 'her') ? 'berti' : 'elsi')];
    if (ist('mitti', 'holen')) { if (arm) return [{ x: ORT.mitte[0], y: (groundAt(...ORT.mitte) ?? 9) + 2, z: ORT.mitte[1], name: 'Mitte' }]; const l = WER.filter(k => !d().drin.includes(k)); if (d().ort === 'brugg') return l.map(k => p(k, { name: leute[k].name })); if (b) return l.map(k => ({ x: LAND[k][0], y: 9.4, z: LAND[k][1], wasser: true, name: leute[k].name }));
      let q = null, g = 1e9; for (const o of volk.D.boot) { if (o.weg || o[4] !== 0 || Math.abs(o[0] - 20) > 60 || o[2] > 40 || o[2] < -120) continue; const e = D2(o[0] - pos.x, o[2] - pos.z); if (e < g) { g = e; q = o; } } return q ? [{ x: q[0], y: q[1] + 1.8, z: q[2], name: 'Boot' }] : []; }
    if (ist('mitti', 'mitte')) return [{ x: ORT.fluss[0], y: 8.6, z: ORT.fluss[1], wasser: true, name: 'Mitte' }]; if (ist('mitti', 'rezept') && d().ort === 'brugg') return [{ x: ORT.mitte[0], y: 11, z: ORT.mitte[1], name: 'Mitte' }]; return []; }

  // ---------- Je Bild
  function step(dt, t) { treiben(dt, t); if (kalt > 0) kalt -= dt;
    if (rein) { if (ist('mitti', 'holen')) reinStep(dt); else rein = null; } if (arm) { if (ist('mitti', 'holen') && d().ort === 'brugg') armStep(dt); else arm = null; }
    if (ist('mitti') && d().ort === 'boot' && d().drin.length && (!schiff || boot() !== schiff)) { schiff = null; melde({ art: 'raus' }); sage('Ohne dich fahren sie nicht. Beide sind wieder an ihrem Ufer.', 6); }
    if (!ist('mitti') && schiff && (!danach || boot() !== schiff)) { schiff = null; danach = false; w.stelle(); }
    if (ist('mitti', 'mitte') && !w.rede() && schiff && D2(schiff.x - ORT.fluss[0], schiff.z - ORT.fluss[1]) < 9) { if (Math.abs(schiff.v) < .7) { melde({ art: 'da' }); kalt = 1.2; } else if (!eilig) { eilig = 9; sage('Hier ist die Mitte. Anhalten.', 4); } }
    if (ist('mitti', 'rezept') && !w.rede() && kalt <= 0) { const q = d().ort === 'boot' ? schiff : { x: ORT.mitte[0], z: ORT.mitte[1] }; if (q && D2(q.x - pos.x, q.z - pos.z) < 7 && !(schiff && Math.abs(schiff.v) > 1.2)) { kalt = 2; treffen(); } }
    lage(); }
  function zeichne(c) { const t = U.uTime.value, s = fig.s, G = hr.an; let n = 0;
    for (const k of offene()) { const f = F[k]; if (D2(f.x - c.x, f.z - c.z) < 240) flasche.setMatrixAt(n++, setz(M, f.x, f.y, f.z, t * .15 + k, .55 + Math.sin(t * 1.3 + k) * .16, Math.sin(t * 1.1 + k * 2) * .2, 1.7)); } if (G?.was === 'flasche') { hr.griff(M); flasche.setMatrixAt(n++, M.multiply(setz(M2, 0, -.05, 0))); } flasche.count = n; if (n) flasche.instanceMatrix.needsUpdate = true;
    // Wähe: bei Elsi, in den eigenen Armen, bei Berti, oder auf dem Tischchen
    wahe.visible = false; const fb = leute.berti.e, fe = leute.elsi.e, hat = ist('bote') && w.rede() && fb.hat === 'waehe', zeig = e => { hr.brustVon(M, e, 'waehe'); wahe.matrix.copy(M); wahe.visible = true; };
    if (!hat && fb.gib === 1 && !G) fb.gib = 0; if (!ist('bote') && fb.hat === 'waehe') fb.hat = null;
    if (G?.was === 'waehe' && G.art === 'nimm' && G.ph === 'hin') { fe.gib = 1; fe.gibC = 'tragen'; zeig(fe); }
    else if (hat) { fb.gib = 1; fb.gibC = 'tragen'; zeig(fb); }
    else if ((ist('bote', 'her') || G?.was === 'waehe') && !w.bahn()?.an) { const q = fz()?.an; if (q?.M) { wahe.matrix.multiplyMatrices(q.M, setz(M2, ...({ boot: [-1.1, .60, 0], auto: [-.5, 1.5, 0], velo: [-.62, .90, 0] }[q.art]))); wahe.visible = true; } else if (s.sichtbar && s.cb || s.ego) { const f = fig.wahl.f, gr = w.FG[f].hoehe / 1.72; setz(M, s.ort.x, s.hy ?? s.ort.y, s.ort.z, s.ego ? ctl.yaw + PI / 2 : s.a); M.multiply(setz(M2, s.ego ? .58 : .46, Hd(f, 'LeftArm')[1] - .42 * gr + Math.sin(s.phase * 12.57) * .012, 0)); if (!s.ego) hr.mitte(M, 'waehe'); wahe.matrix.copy(M); wahe.visible = true; } }
    { const a = ist('mitti') && d().ort === 'brugg', [x, zz] = ORT.mitte; strich.visible = a; if (a) strich.matrix.copy(setz(M, x, (groundAt(x, zz) ?? 8.7) + .006, zz)); }
    const zu = zusammen(z(), welt.h); tisch.visible = false; if (zu) { const [x, zz] = tischOrt(zu), y = groundAt(x, zz); if (y !== null && D2(x - c.x, zz - c.z) < 120) { tisch.matrix.copy(setz(M, x, y, zz, PI / 2)); tisch.visible = true; wahe.matrix.copy(setz(M, x, y + .724, zz)); wahe.visible = true; } } }
  function beginnt() { rein = arm = schiff = null; danach = false; }
  return { reihe: REIHE, da, traegt, punkte, ziele, balken: () => null, step, zeichne, beginnt, F, get schiff() { return schiff; }, get rein() { return rein; }, get arm() { return arm; } };
}
