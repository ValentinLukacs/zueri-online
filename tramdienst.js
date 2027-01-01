// Tramdienst im Bild: wer auf Ablösung wartet, Leute an der Haltestelle, jemand rennt, jemand steht auf dem Gleis, Anzeige und Abrechnung.
// Regeln, Fahrplan, Note und Texte stehen in dienstregeln.js, die Fahrphysik in tramregeln.js, das Tram bewegt mitfahren.js (fuehre).
import * as THREE from 'three';
import * as D from './dienstregeln.js';
import { HALTE, SUED } from './tram.js';
import { fahrpult } from './fahrpult.js';
import { franken } from './geld.js';
const UNI = ['#22304a', '#22304a', '#16181c', '#c9c4ba'], FIG = ['anna', 'dario', 'mira', 'paul', 'lea', 'kofi', 'sofie', 'jin', 'hanna', 'leo'], TON = [['#c9563c', '#2c3440', '#7a5638', '#3a2418'], ['#3f6d8c', '#2f2a2c', '#2b2f36', '#1c1512'], ['#7a8f5a', '#38404a', '#8a2f2b', '#8a6a45'], ['#d8a63a', '#20304a', '#5a3b26', '#2a1c14'], ['#dfe5ea', '#5a4a3c', '#6b2f2a', '#c9c4ba'], ['#8f3b45', '#2a2c33', '#c9a25a', '#5a3a22']];

/** w: Werkzeuge aus auftraege.js */
export function tramdienst(w) {
  const { volk, pos, cam, person, leute, sprich, sage, ton, groundAt, blocked, routes, L } = w, bahn = () => w.bahn(), pult = fahrpult(w), weit = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  let stand = D.lade(null); try { stand = D.lade(JSON.parse(localStorage.getItem('tramdienst'))); } catch { } const merke = () => { try { localStorage.setItem('tramdienst', JSON.stringify(stand)); } catch { } };
  let A = null, parkt = null, parkT = 0, wartet = 0; // A: laufender Dienst; parkt: das Tram danach, bis man weg ist

  // ---------- Ort auf einem Gleisweg, auch ohne dass man fährt
  const auf = (i, s) => { const r = routes[i], l = r.l; s = D.klemm(0, r.L - .01, s); let a = 0, b = r.d.length - 1; while (b - a > 1) { const m = a + b >> 1; r.d[m] <= s ? a = m : b = m; } const f = (s - r.d[a]) / (r.d[b] - r.d[a] || 1), g = 1 - f; a *= 3; b *= 3; return [l[a] * g + l[b] * f, l[a + 1] * g + l[b + 1] * f, l[a + 2] * g + l[b + 2] * f]; };
  const richtung = (i, s) => { const a = auf(i, s - 1), b = auf(i, s + 1), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [(b[0] - a[0]) / l, (b[2] - a[2]) / l]; };
  /** Platz neben dem Gleis: [x, y, z, dx, dz], quer > 0 ist rechts */
  const neben = (i, s, quer) => { const p = auf(i, s), [dx, dz] = richtung(i, s), x = p[0] - dz * quer, z = p[2] + dx * quer; return [x, groundAt(x, z) ?? p[1], z, dx, dz]; };
  const steht = (q, y) => !blocked(q[0], q[2]) && groundAt(q[0], q[2]) !== null && Math.abs(q[1] - y) < .6;

  // ---------- Wer auf Ablösung wartet: vorne rechts neben dem Halt, erst aufgestellt, wenn man in der Nähe ist
  const halteVon = d => routes[d.weg].plan.ab.filter(q => q.hier && q.s >= (d.ab || 0)), startVon = d => halteVon(d).find(q => q.hier === d.von);
  const ORTE = Object.keys(D.LEUTE), id = n => 'td_' + ORTE.indexOf(n), gestellt = {};
  for (const n of ORTE) { const [name, f] = D.LEUTE[n], p = person(id(n), name, f, 0, 0, 0, 'warten2', { fest: true }); p.e[7] = UNI.map(h => new THREE.Color(h)); p.e[1] = 1e5; p.halt = n; }
  const ortVon = n => { const d = D.DIENSTE.find(q => q.von === n), q = startVon(d); return { x: auf(d.weg, q.s - 6)[0], z: auf(d.weg, q.s - 6)[2], d, s: q.s }; }, orte = () => orte.l ||= Object.fromEntries(ORTE.map(n => [n, ortVon(n)]));
  function stelleAuf(n) { const o = orte()[n]; if (groundAt(o.x, o.z) === null) return; const y = auf(o.d.weg, o.s - 3)[1]; for (const s of [-3, -5, -1, -8, -12, 2, 5]) for (const q of [3.0, 3.6, 4.3, 5.2, 6.2, -3.2, -4.2]) { const p = neben(o.d.weg, o.s + s, q); if (!steht(p, y) || [0, 1, 2, 3, 4, 5, 6, 7].filter(i => !w.frei(p[0] + Math.cos(i * .785) * 1.8, p[2] + Math.sin(i * .785) * 1.8)).length > 3 || routes.some((r, i) => i !== o.d.weg && nahGleis(i, p) < 1.9)) continue; const e = leute[id(n)].e; [e[1], e[2], e[3]] = p; leute[id(n)].a = e[4] = Math.atan2(-(auf(o.d.weg, o.s + s)[2] - p[2]), auf(o.d.weg, o.s + s)[0] - p[0]); gestellt[n] = true; return; } }
  const nahGleis = (i, p) => { const r = routes[i], l = r.l; let g = 1e9; for (let k = 0; k < r.d.length; k++) { const e = (l[k * 3] - p[0]) ** 2 + (l[k * 3 + 2] - p[2]) ** 2; if (e < g) g = e; } return Math.sqrt(g); };

  // ---------- Leute für unterwegs: ein kleiner Vorrat
  const vorrat = [], farben = k => TON[k % TON.length].map(h => new THREE.Color(h)); for (let i = 0; i < 10; i++) { const p = person('td_g' + i, '', FIG[i], 0, 0, 0, 'warten', { fest: true }); p.e[7] = farben(i); p.e[1] = 1e5; vorrat.push(Object.assign(p, { frei: true })); }
  const hol = () => { const p = vorrat.find(q => q.frei); if (p) { p.frei = false; p.da = true; p.e.weg = false; } return p; }, fort = p => { p.frei = true; p.da = false; p.e.weg = true; p.e[1] = 1e5; p.geh = null; };
  const setze = (p, q, a, clip) => { const e = p.e; e[1] = q[0]; e[2] = q[1]; e[3] = q[2]; if (a !== undefined) p.a = e[4] = a; if (clip) p.clip = e[5] = clip; };
  /** Schritt für Schritt zum Ziel. true: angekommen */
  function gehe(p, x, z, v, dt, clip = 'geh1') { const e = p.e, dx = x - e[1], dz = z - e[3], l = Math.hypot(dx, dz); if (l < v * dt + .05) return true; const X = e[1] + dx / l * v * dt, Z = e[3] + dz / l * v * dt; setze(p, [X, groundAt(X, Z) ?? e[2], Z], Math.atan2(-dz, dx), clip); return false; }

  // ---------- Dienst beginnen
  const angebote = n => D.DIENSTE.filter(d => d.von === n && D.offen(d, stand.punkte)), bis = d => `Linie ${d.nr} bis ${d.bis}`;
  function rede(n) { const p = leute[id(n)], [name, , gruss] = D.LEUTE[n], l = angebote(n), zu = D.DIENSTE.filter(d => d.von === n); if (!l.length) { const r = D.STUFEN[Math.min(...zu.map(d => d.rang))]; sprich([[name, 'Sorry, die Strecki gib i nöd jedem. Fahr zerscht na es paar churzi.', `Diese Strecke bekommst du ab der Stufe «${r[1]}». Kurze Dienste gibt es am Bellevue, am Paradeplatz und am Bahnhofplatz.`]], null, p); return; }
    sprich([[name, ...gruss], [name, l.length > 1 ? 'Weli nimmsch?' : `${l[0].name}: ${bis(l[0])}. Nimmsch si?`, l.length > 1 ? 'Welche nimmst du?' : `${l[0].was}.`, [...l.map(d => [`${l.length > 1 ? bis(d) : 'Ja, ich übernehme'}`, d.id, l.length > 1 ? d.was : stand.best[d.id] ? `Deine beste Note: ${D.noteText(stand.best[d.id])}` : 'Erste Fahrt auf dieser Strecke']), ['Nein, heute nicht', 'nei']]]], null, p, k => { if (k !== 'nei') beginne(D.dienst(k)); }); }
  /** Trams, die dasselbe Gleis in dieselbe Richtung brauchen, machen so lange Pause. Alle anderen fahren weiter */
  function pause(d, von, bis_) { const mein = []; for (let s = von - 50; s < bis_ + 30; s += 6) mein.push([...auf(d.weg, s), ...richtung(d.weg, s)]); routes.forEach((r, i) => { if (i === d.weg || r.ruht) return; let n = 0; const l = r.l; for (let k = 0; k + 1 < r.d.length && n < 8; k++) { const x = l[k * 3], z = l[k * 3 + 2]; if (mein.some(m => Math.abs(m[0] - x) < 1.3 && Math.abs(m[2] - z) < 1.3 && m[3] * (l[k * 3 + 3] - x) + m[4] * (l[k * 3 + 5] - z) > 0)) n += (r.d[k + 1] - r.d[k]) / 6; } if (n >= 8) r.ruht = true; }); }
  function beginne(d) {
    const r = routes[d.weg], plan = D.fahrplan(d, r.plan.ab, s => auf(d.weg, s)); if (!plan) return; w.gast()?.aufgeben(); if (parkt) parkWeg(); const keim = (Date.now() / 1000 | 0) % 9973 + stand.dienste * 3.7; w.blende?.(() => { });
    pause(d, plan[0].s, plan[plan.length - 1].s); const v = bahn().fuehre({ i: d.weg, dienst: true, s: plan[0].s, halte: plan, nur: false, ereignis, sperre: () => A?.gleis?.zu ? A.gleis.s - A.f.s : 99 }); if (!v) { for (const q of routes) q.ruht = false; return; }
    A = { d, plan, f: v.fahr, T: 0, k: 0, h: [], keim, vf: D.vorfaelle(plan.length - 1, keim, !stand.dienste), rein: [], raus: [], gaeste: 0, nett: 0, grob: 0, zug: 0, sagt: 0, warn: 0, blick: 0 }; anHalt(0, true); w.stelle();
    sage(w.mobil ? '<b>Linker Daumen</b> nach oben: fahren, nach unten: bremsen, loslassen: rollen. Weich anhalten, pünktlich sein.' : w.pad?.() ? '<b>RT</b> fahren, <b>LT</b> bremsen, loslassen: rollen, <b>B</b> läuten, <b>R3</b> Blick von aussen. Weich anhalten, pünktlich sein.' : '<b>W</b> fahren, <b>S</b> bremsen, loslassen: rollen, <b>H</b> läuten, <b>V</b> Blick von aussen. Weich anhalten, pünktlich sein.', 9); }

  // ---------- Am Halt
  const wo = (k, zurueck, quer) => neben(A.d.weg, A.plan[k].s - zurueck, quer), TUER = [3.2, 9.5, 15.8, 22.1, 28.4, 34.7];
  /** Wartende hinstellen, sobald der Halt in Sicht kommt */
  function warteAuf(k) { if (A.auf === k) return; A.auf = k; for (const p of A.rein) fort(p); A.rein = []; const n = D.andrang(k, A.plan.length - 1, w.welt.h % 24, A.keim).ein, y = auf(A.d.weg, A.plan[k].s)[1]; for (let i = 0; i < Math.min(5, n); i++) { const t = TUER[i % TUER.length], q = [3.1, 3.7, 2.7].map(c => wo(k, t + (D.zufall(A.keim + i * 3 + k) - .5) * 2.4, c + D.zufall(i + k) * .5)).find(c => steht(c, y)); if (!q) continue; const p = hol(); if (!p) break; p.tuer = t; setze(p, q, Math.atan2(q[3], q[4]), ['warten', 'handy', 'warten2', 'telefon', 'schauen'][(i + k) % 5]); A.rein.push(p); } }
  function anHalt(k, start) { const a = A.an = D.andrang(k, A.plan.length - 1, w.welt.h % 24, A.keim); A.k = k; A.da = 0; A.zeit = D.tuerzeit(a); A.gaeste += a.ein; warteAuf(k); A.rein.forEach((p, i) => p.ab = .7 + i * D.TUERZEIT); const v = A.vf.find(q => q.k === k); A.jetzt = v?.art || null; A.warn = 0; A.druck = 0;
    if (!start) for (let i = 0; i < Math.min(3, a.aus); i++) { const p = hol(); if (!p) break; const t = TUER[(i * 2 + 1) % TUER.length], q = wo(k, t, 1.75), z = wo(k, t + (i % 2 ? 9 : -4), 4.2 + i * .6); setze(p, [q[0], q[1], q[2]], 0, 'warten'); p.e.weg = true; p.da = false; p.ab = .3 + i * .9; p.ziel = blocked(z[0], z[2]) ? wo(k, t, 3.2) : z; p.lang = 7; A.raus.push(p); } }
  function leuteStep(dt) { const offen = A.f.tuer; if (offen) A.da += dt;
    for (const p of [...A.rein]) { if (!offen || A.auf !== A.k || A.da < p.ab) continue; const q = wo(A.k, p.tuer, 1.55); if (gehe(p, q[0], q[2], 1.5, dt) || A.da > p.ab + 5) { fort(p); A.rein.splice(A.rein.indexOf(p), 1); } }
    for (const p of [...A.raus]) { if (A.da < p.ab && offen) continue; p.da = true; p.e.weg = false; p.lang -= dt; if (gehe(p, p.ziel[0], p.ziel[2], 1.35, dt)) setze(p, [p.e[1], p.e[2], p.e[3]], undefined, 'handy'); if (p.lang < 0 && (!offen && Math.hypot(p.e[1] - cam.position.x, p.e[3] - cam.position.z) > 50)) { fort(p); A.raus.splice(A.raus.indexOf(p), 1); } } }
  const sagt = (t, dauer = 5, wer) => { sage(`${wer ? `<b>${wer}</b> ` : ''}${t[0]}<br><small>${t[1]}</small>`, dauer); A && (A.sagt = dauer); }, nim = (l, k) => l[Math.floor(D.zufall(A.keim + k) * l.length) % l.length];

  // ---------- Zwischenfälle
  function vorfallStep(dt) { const f = A.f;
    if (A.jetzt === 'kafi' && f.tuer && A.da > 1.2) { A.jetzt = null; A.kafi = f.ruhe; sagt(D.TEXT.kafi, 6, 'Fahrgast'); }
    if (A.jetzt === 'frag' && f.tuer && A.da > 1.4 && !w.rede()) { A.jetzt = null; const kommt = A.plan.slice(A.k + 1).map(q => q.n), alle = [...HALTE, ...SUED].map(q => q[0]).filter(n => n !== A.plan[A.k].n), [n, ja] = D.frage(kommt, alle, A.keim + A.k); const t = D.FRAGT[Math.floor(D.zufall(A.keim + A.k * 2) * 3)](n);
      sprich([['Fahrgast', ...t, [['Ja, steigen Sie ein', 'ja'], ['Nein, mit diesem Tram nicht', 'nei']]]], null, null, k => { if (!A) return; const gut = (k === 'ja') === ja; A.nett += gut ? 1 : 0; A.grob += gut ? 0 : 1; sagt(gut ? ja ? D.TEXT.fragja[0] : D.TEXT.fragnei[0] : D.TEXT.fragfalsch[0], 4, 'Fahrgast'); }); }
    if (A.jetzt === 'rennt' && f.tuer && A.da > A.zeit - 1.5) { A.jetzt = null; const y = auf(A.d.weg, f.s)[1]; let q = null; for (const s of [27, 24, 21, 17]) { q = [3.2, 3.9, 4.8].map(c => neben(A.d.weg, f.s + s, c)).find(c => steht(c, y)); if (q) break; } const p = q && hol(); if (p) { setze(p, q, 0, 'renn'); A.lauf = p; p.lang = 0; sagt(D.TEXT.rennt, 5); } }
    if (A.lauf) { const p = A.lauf; if (f.tuer) { const q = wo(A.k, 3.2, 1.6); p.lang += dt; if (gehe(p, q[0], q[2], 3.7, dt, 'renn') || p.lang > 12) { fort(p); A.lauf = null; A.nett++; A.gewartet = (A.gewartet || 0) + 1; A.gaeste++; sagt(nim(D.TEXT.drin, A.k), 4, 'Fahrgast'); } } else if (p.lang >= 0) { p.lang = -1; setze(p, [p.e[1], p.e[2], p.e[3]], undefined, 'winken'); sagt(nim(D.TEXT.weg, A.k), 4, 'Draussen'); } else if (Math.hypot(p.e[1] - cam.position.x, p.e[3] - cam.position.z) > 45) { fort(p); A.lauf = null; } }
    const g = A.gleis; if (g) { const e = g.s - f.s, p = g.p; if (!g.sah && e < 90) { g.sah = true; sagt(D.TEXT.gleis, 6); } if (g.geht > 0) { g.geht += dt; const z = neben(A.d.weg, g.s + 1, 3.4); if (g.geht > .5) { if (!gehe(p, z[0], z[2], 1.9, dt)) { if (Math.hypot(p.e[1] - auf(A.d.weg, g.s)[0], p.e[3] - auf(A.d.weg, g.s)[2]) > 1.7) g.zu = false; } else { g.zu = false; setze(p, [p.e[1], p.e[2], p.e[3]], undefined, 'winken'); } } } if (e < -60) { fort(p); A.gleis = null; } } }
  /** Jemand auf dem Gleis, mitten auf der Strecke nach Halt k */
  function stelleGleis(k) { const a = A.plan[k].s, b = A.plan[k + 1].s; if (b - a < 180) return; const p = hol(); if (!p) return; const s = Math.min(a + (b - a) * (.45 + .2 * D.zufall(A.keim + 9)), b - 75), [dx, dz] = richtung(A.d.weg, s), q = auf(A.d.weg, s); setze(p, [q[0], groundAt(q[0], q[2]) ?? q[1], q[2]], Math.atan2(-dz, dx) + 1.9, 'foto'); A.gleis = { s, p, zu: true, n: 0, geht: 0 }; }

  // ---------- Was das Tram meldet
  function ereignis(art, was) {
    if (!A) return;
    if (art === 'aus') return ende(false);
    if (art === 'will') { if (A.will && A.T - A.will < 4) return true; A.will = A.T + .01; sage('Nochmals drücken, wenn du den Dienst hier abbrechen willst.', 4); return false; }
    if (D.TEXT[art] && /ruck|kurve|not/.test(art)) { if (A.T - (A.klagt ?? -99) > 14) { A.klagt = A.T; sagt(nim(D.TEXT[art], A.T | 0), 4, 'Fahrgast'); } return; }
    if (art === 'glocke') { const g = A.gleis; if (g?.zu && !g.geht && g.s - A.f.s < 75) { if (++g.n >= (D.zufall(A.keim + 3) < .5 ? 1 : 2)) { g.geht = .01; sagt(nim(D.TEXT.gleisweg, 5), 4, 'Auf dem Gleis'); } else setze(g.p, [g.p.e[1], g.p.e[2], g.p.e[3]], undefined, 'winken'); } return; }
    if (art === 'zu') { if (A.f.steht) return false; if (A.da < A.zeit) return false; const frueh = A.plan[A.k].ab - A.T; if (frueh > 3 && !A.lauf) { A.druck += .016; if (!A.warn) { A.warn = 1; sagt(D.TEXT.frueh, 4); } if (A.druck < 1.1) return false; } const v = A.vf.find(q => q.k === A.k); if (v?.art === 'gleis') stelleGleis(A.k); return true; }
    if (art === 'halt' || art === 'vorbei') { const k = was.k, d = A.T - A.plan[k].an, ruhe = A.f.ruhe; A.h.push({ wie: art === 'halt' ? was.wie : 'vorbei', d }); if (A.kafi !== undefined) { const gut = A.kafi - ruhe < 7; if (gut) { A.nett++; A.extra = (A.extra || 0) + 300; } sagt(gut ? D.TEXT.kafigut : D.TEXT.kafiweh, 5, 'Fahrgast'); A.kafi = undefined; } else if (art === 'halt') sage(`<b>${was.n}</b>: ${was.wie === 'genau' ? 'genau am Halt' : 'nicht ganz am Halt'}, ${D.planWort(d)}`, 4); else { sage(`<b>${was.n}</b> verpasst. Die Leute winken. Nicht freundlich.`, 5); for (const p of A.rein) p.e[5] = 'winken'; }
      if (art === 'halt') anHalt(k); if (k === A.plan.length - 1) { A.f.steht = true; A.schluss = art === 'halt' ? 2.2 : .5; } } }
  function ende(fertig) { const a = A; A = null; pult.zeige(null, null, 'dienst'); for (const p of vorrat) if (!p.frei && p !== a.lauf) { if (Math.hypot(p.e[1] - pos.x, p.e[3] - pos.z) > 60) fort(p); else { p.clip = p.e[5] = 'warten'; } } if (a.lauf) fort(a.lauf); parkt = a.d.weg; parkT = 0; const r = D.rang(stand.punkte), m = a.h.length ? a.plan[a.h.length].s - a.plan[0].s : 0;
    if (!fertig) { const g = Math.round(a.h.length / (a.plan.length - 1) * D.lohn(a.plan.length - 1, m, 1, r)[0] * .7 / 50) * 50; if (g) { volk.ich.geld?.verdiene(g); sage(`Dienst abgebrochen. Für ${a.h.length === 1 ? 'eine Strecke' : `${a.h.length} Strecken`} gibt es ${franken(g)}. Jemand anders fährt weiter.`, 7); } else sage('Dienst abgebrochen. Jemand anders fährt weiter.', 5); w.stelle(); return; }
    const n = D.note({ halte: a.h, ruhe: a.f.ruhe, nett: a.nett, grob: a.grob }), [fest, zul] = D.lohn(a.plan.length - 1, m, n, r), e = D.verbuche(stand, { id: a.d.id, n, gaeste: a.gaeste, genau: a.h.filter(q => q.wie === 'genau').length, gewartet: a.gewartet || 0 }); stand = e.stand; merke(); volk.ich.geld?.verdiene(fest + zul + (a.extra || 0)); volk.ich.melde?.('dienst'); const spaet = a.h[a.h.length - 1].d;
    w.zeigBlatt(`Feierabend, Linie ${a.d.nr}`, `Note ${D.noteText(n)}`, `${D.urteil(n)[1]} Am Ziel ${D.planWort(spaet)}, Ruhe im Wagen ${Math.round(a.f.ruhe)} von 100, ${a.gaeste} Fahrgäste. Lohn ${franken(fest)}${zul ? `, Zulage ${franken(zul)}` : ''}${a.extra ? `, Trinkgeld ${franken(a.extra)}` : ''}.${e.rekord ? ' Deine beste Note auf dieser Strecke.' : ''}${e.auf ? ` Neue Stufe: ${e.auf}. Neu dabei: ${e.neu.join(' und ') || 'mehr Lohn'}.` : ''}`); letzt = { n, a, e }; w.stelle(); }
  let letzt = null;
  function parkWeg() { const r = routes[parkt]; if (r.eigen && !r.eigen.nur) r.eigen = null; parkt = null; for (const q of routes) q.ruht = false; for (const p of vorrat) if (!p.frei) fort(p); }

  // ---------- Was kann man hier tun?
  const darf = () => !A && !L() && !w.beschaeftigt() && !bahn()?.an && (!w.gast()?.an);
  function punkte() { const l = []; if (!darf()) return l; for (const n of ORTE) { const q = leute[id(n)]; if (q.da && gestellt[n]) l.push({ x: q.x, y: q.y, z: q.z, r: 3, was: 'Tram übernehmen', tun: () => rede(n), wo: q }); } return l; }
  function ziele() { if (!darf()) return []; return ORTE.filter(n => gestellt[n] && leute[id(n)].da && angebote(n).length && weit(leute[id(n)], pos) < 200).map(n => { const q = leute[id(n)]; return { x: q.x, z: q.z, y: q.y + 2.15, neu: true, farbe: '#ffd23a', name: 'Tramdienst' }; }); }
  const da = () => [...ORTE.filter(n => gestellt[n] && !(A && A.d.von === n)).map(id), ...vorrat.filter(p => !p.frei && !p.e.weg).map(p => p.id)];

  // ---------- Je Bild
  let takt = 0;
  function step(dt) {
    if ((takt -= dt) <= 0) { takt = .7; if (routes.length && !A) for (const n of ORTE) { const o = orte()[n], e = Math.hypot(o.x - pos.x, o.z - pos.z); if (e < 260 && !gestellt[n]) { stelleAuf(n); if (gestellt[n]) w.stelle(); } } }
    if (parkt !== null && !A && (parkT += dt) > 1) { const r = routes[parkt], q = r.eigen; if (!q || q.nur) { parkt = null; for (const o of routes) o.ruht = false; } else { const o = auf(parkt, q.s - 20); if (Math.hypot(o[0] - pos.x, o[2] - pos.z) > 95) { parkWeg(); w.stelle(); } } }
    if (!A) return; const f = A.f; if (bahn()?.an?.fahr !== f) return ende(false); const redet = !!w.rede(); if (!redet) A.T += dt; f.griff = 1 - .2 * Math.min(1, w.U.uRegen.value * 1.4 + (w.welt.jahr === 'winter' ? .5 : 0));
    const h = f.halte[f.k]; if (h && !f.tuer && h.s - f.s < 170) warteAuf(f.k); leuteStep(dt); vorfallStep(dt);
    /* steht ein anderes Tram im Weg und kommt nicht fort, rückt es aus */ const q = routes[A.d.weg].eigen; if (!f.tuer && f.v < .1 && (q.frei ?? 99) < 9 && q.vor) { if ((wartet += dt) > 12) { q.vor.ruht = true; wartet = 0; } } else wartet = 0;
    if (A.schluss > 0 && !redet && (A.schluss -= dt) <= 0) { const a = A; ende(true); a.f.ereignis = null; a.f.tuer = true; bahn().will(); return; }
    const rest = h ? h.s - f.s : 0, ab = A.plan[A.k].ab - A.T, sollte = h && !f.tuer ? A.T - D.sollBei(A.plan[f.k - 1], h, f.s) : 0; pult.zeige(f, { n: f.tuer ? A.plan[A.k].n : h ? h.n : 'Endstation', s: A.schluss ? 'Endstation, alle aussteigen' : f.tuer ? A.da < A.zeit ? 'Leute steigen ein und aus' : ab > 3 ? `Abfahrt in ${Math.ceil(ab)} s` : ab > -8 ? 'Abfahren: vorwärts' : `Abfahren, ${D.planWort(-ab)}` : h ? `${pult.weite(rest)}, ${D.planWort(sollte)}` : '' }, 'dienst'); }
  const zeichne = () => { if (A) pult.zeichne(A.f, bahn()); };

  /** Ein Eintrag im Handy unter «Arbeit» */
  function liste() { const r = D.rang(stand.punkte), n = D.STUFEN[r + 1], l = ORTE.filter(k => angebote(k).length).map(k => orte()[k]).sort((a, b) => weit(a, pos) - weit(b, pos))[0], best = Object.values(stand.best); if (!routes.length) return []; return [{ id: 'tramdienst', name: 'Tramdienst', text: A ? `Linie ${A.d.nr} bis ${A.d.bis}: nächster Halt ${A.plan[Math.min(A.f.k, A.plan.length - 1)].n}` : `Ein Tram übernehmen und nach Fahrplan führen. An sieben Halten wartet jemand auf Ablösung. Deine Stufe: ${D.STUFEN[r][1]}${n ? `, noch ${n[0] - stand.punkte} ${n[0] - stand.punkte === 1 ? 'Punkt' : 'Punkte'} bis «${n[1]}»` : ''}.`, zeit: stand.dienste ? `${stand.dienste} ${stand.dienste === 1 ? 'Dienst' : 'Dienste'}, ${stand.gaeste} Fahrgäste, beste Note ${D.noteText(Math.max(...best))}` : '', stand: A ? 'laeuft' : 'neu', ort: l && { x: l.x, z: l.z } }]; }
  function aufgeben() { if (!A) return; const q = routes[A.d.weg].eigen; A.f.steht = A.f.tuer = true; A.f.v = 0; q.hier ||= A.plan[A.k].n; A.will = A.T + .01; if (!bahn().wartet) bahn().will(); /* aussteigen wie am Halt, im nächsten Bild */ }
  return { reihe: [], da, traegt: () => null, punkte, ziele, step, zeichne, beginnt() { }, liste, aufgeben, beginne: k => beginne(D.dienst(k)), get A() { return A; }, get letzt() { return letzt; }, get stand() { return stand; }, set stand(v) { stand = D.lade(v); merke(); }, orte, gestellt, parkWeg };
}
