// «Köbis letschti Fahrt»: wer wo steht, das Fahrpult mit Hebel und Anzeige, der Schwan auf dem Gleis, Trudi im Spiegel.
// Regeln, Fahrphysik und Texte stehen in tramregeln.js, das Tram bewegt mitfahren.js (fuehre). Gespräch und Karte kommen aus auftraege.js.
import * as THREE from 'three';
import { REIHE, ORT, WEG, HALTE, LETZTER, REDEN as T, RUF, naechstes, istNacht, wartetAufDich } from './tramregeln.js';
import { topf } from './suedstrasse.js';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, el = (t, k, s) => { const e = document.createElement(t); if (k) e.className = k; if (s !== undefined) e.textContent = s; return e; };
const SCHWAN = 1575, NACHLAUF = 4; // Gleismeter des Schwans, zwischen Rudolf-Brun-Brücke und Rathaus; so weit hinter dem Tram taucht Trudi auf
const STIL = `#pult{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:3;display:grid;grid-template-columns:max-content max-content auto;max-width:calc(100vw - 60px);box-sizing:border-box;align-items:center;gap:4px 22px;padding:12px 22px;background:#0b1a2be8;color:#f2f5f7;border-radius:var(--rund,12px);font-family:"Archivo Narrow",Arial,sans-serif;font-variant-numeric:tabular-nums;pointer-events:none;white-space:nowrap}#pult[hidden]{display:none}#pult .v{font-size:44px;font-weight:700;line-height:1;min-width:2.1ch;text-align:right}#pult .v small{font-size:16px;font-weight:400;margin-left:5px}#pult .g{width:46px;height:46px;border-radius:50%;border:5px solid #d8242f;background:#fff;color:#111;display:grid;place-items:center;font-size:20px;font-weight:700}#pult.schnell .g{background:#ffd23c}#pult .n b{display:block;font-size:20px}#pult .n span{font-size:16px;color:#c4d0da;white-space:normal}#pult .weg{grid-column:1/-1;height:6px;border-radius:3px;background:#2a3b4d;position:relative}#pult .weg i{position:absolute;top:-4px;width:4px;height:14px;border-radius:2px;background:#f2f5f7}#pult .weg u{position:absolute;top:0;height:6px;border-radius:3px;background:#46c08a}#pult .h{position:absolute;right:-26px;top:0;bottom:0;width:14px;border-radius:7px;background:#0b1a2be8;overflow:hidden}#pult .h i{position:absolute;left:0;right:0;top:50%;height:0;background:#46c08a}#pult .h i.b{background:#e06a3f}body:has(#pult:not([hidden])) #tafel,.redet #pult,.schaut #pult{display:none}
@media(pointer:coarse){#pult{bottom:auto;top:14px;padding:8px 16px;gap:3px 14px}#pult .v{font-size:32px}#pult .g{width:38px;height:38px;font-size:17px;border-width:4px}#pult .n b{font-size:17px}#pult .n span{font-size:14px}}@media(pointer:coarse) and (orientation:portrait){#pult{top:128px}}`;

/** w: Werkzeuge aus auftraege.js */
export function tramgeschichte(w) {
  const { scene, volk, fig, welt, pos, cam, person, leute, ist, L, d, melde, sprich, sage, ton, setz, groundAt, blocked, routes } = w, z = () => w.z(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), V = new THREE.Vector3(), bahn = () => w.bahn(), R = () => routes[WEG];
  const farben = l => l.map(h => new THREE.Color(h)), neu = (id, name, f, x, zz, a, clip, k) => { const p = person(id, name, f, x, zz, a, clip); if (k) p.e[7] = farben(k); return p; };
  /* Uniform: dunkelblau, wie sie Trämler früher trugen */ const UNI = ['#22304a', '#22304a', '#16181c', '#c9c4ba'], TRUDI = ['#8a5a6e', '#4a4640', '#4a3026', '#e4e0d8'];
  neu('tkoebi', 'Köbi', 'fredy', ORT.koebi[0], ORT.koebi[1], 2.6, 'warten', UNI); neu('ekoebi', 'Köbi', 'fredy', ORT.ende[0], ORT.ende[1], 1.2, 'red2', UNI); neu('trudi', 'Trudi', 'hanna', ORT.ende[0] + 1.0, ORT.ende[1] - .5, 3.6, 'warten2', TRUDI); neu('rtrudi', 'Trudi', 'hanna', 0, 0, 0, 'geh1', TRUDI); leute.rtrudi.e[1] = 1e5;
  const lauf = { an: false, x: 0, z: 0, drin: false }; let faehrt = null, parkt = false, frei = false, zweimal = {}, blickT = 0, spiegel = false, laeuten = 0, schwanT = -1, vorBei = 0, nachher = null, bezug = 0;
  function da() { const l = []; if (faehrt) { if (lauf.an) l.push('rtrudi'); return l; } if (ist('letschti', 'reden')) return ['ekoebi', 'trudi']; if (parkt && z().fertig.letschti && !L()) return ['ekoebi', 'trudi']; l.push('tkoebi'); return l; }
  const ruf = (k, dauer = 4.5) => { const l = RUF[k]; if (!l) return; const i = zweimal[k] = ((zweimal[k] ?? -1) + 1) % l.length; sage(`<b>Köbi</b> ${l[i][0]}<br><small>${l[i][1]}</small>`, dauer); };

  // ---------- Halte: Tramspitze je Name, aus dem Fahrplan
  const halte = () => HALTE.map(n => { const q = R().plan.ab.find(q => q.hier === n); return { n, s: q.s }; });

  // ---------- Fahrpult: Tisch, Hebel, Notknopf. Nur sichtbar, solange man fährt
  const stoff = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, side: THREE.DoubleSide }), GRAU = lin('#2c3036'), HELL = lin('#4a5058'), ROT = lin('#c0202a'), SCHWARZ = lin('#111316'), gelenk = [3.44, 1.42, .50];
  const form = (f, m = stoff) => { const t = topf(); f(t, (x, y, z_) => [x, y, z_]); const o = t.netz(m); o.visible = false; o.matrixAutoUpdate = false; o.frustumCulled = false; o.castShadow = false; scene.add(o); return o; };
  const tisch = form((t, o) => { for (let i = 0; i < 9; i++) { const a = -1 + i * .25 - .125, b = a + .25, k = u => 3.70 - u * u * .22, h = 1.36; t.vier([k(a) - .46, h, a], [k(a), h + .08, a], [k(b), h + .08, b], [k(b) - .46, h, b], i % 2 ? GRAU : GRAU.map(v => v * 1.08)); t.vier([k(a) - .46, .55, a], [k(a) - .46, h, a], [k(b) - .46, h, b], [k(b) - .46, .55, b], HELL); } t.stab([3.36, 1.38, -.52], [3.36, 1.43, -.52], .035, ROT, 12); t.quader(o, 3.44, 1.415, .50, .10, .012, .045, SCHWARZ); for (let i = 0; i < 4; i++) t.quader(o, 3.46, 1.42, -.32 + i * .075, .022, .012, .022, i === 1 ? lin('#d9a21b') : HELL); });
  const hebel = form(t => { t.stab([0, 0, 0], [0, .15, 0], .011, HELL, 8); t.stab([0, .14, -.045], [0, .14, .045], .022, SCHWARZ, 10); });
  // Tempo und nächster Halt stehen am Bildrand, dort liest man sie auch auf dem Handy

  // ---------- Anzeige am Bildrand
  document.head.append(el('style', '', STIL)); const tafel = el('div'); tafel.id = 'pult'; tafel.hidden = true; const v_ = el('div', 'v'), g_ = el('div', 'g'), n_ = el('div', 'n'), nb = el('b'), ns = el('span'), weg_ = el('div', 'weg'), fenster = el('u'), zeiger = el('i'), hb = el('div', 'h'), hi = el('i'); n_.append(nb, ns); weg_.append(fenster, zeiger); hb.append(hi); tafel.append(v_, g_, n_, weg_, hb); document.body.append(tafel);
  let tuerV = null; function zeigePult() { const f = faehrt; if (tuerV !== (f && f.tuer)) { tuerV = f && f.tuer; w.knopfNeu?.(); } if (!f) { tafel.hidden = true; return; } tafel.hidden = false; const h = f.halte[f.k], rest = h ? h.s - f.s : 0, kmh = Math.round(f.v * 3.6); v_.innerHTML = `${kmh}<small>km/h</small>`; g_.textContent = f.tafel || ''; tafel.classList.toggle('schnell', kmh > (f.tafel || 99) * 1.12); nb.textContent = f.tuer ? f.halte[f.k - 1].n : h ? h.n : 'Endstation'; ns.textContent = f.tuer ? h ? 'Türen offen, vorwärts zum Abfahren' : 'Türen offen' : !h ? '' : rest > 0 ? `noch ${rest > 60 ? Math.round(rest / 10) * 10 : Math.round(rest)} m` : `${Math.round(-rest)} m zu weit`;
    const nah = h && !f.tuer && rest < 60; weg_.style.visibility = nah ? 'visible' : 'hidden'; if (nah) { zeiger.style.left = klemm(0, 98, (60 - rest) / 70 * 100) + '%'; fenster.style.left = (60 - 2.6) / 70 * 100 + '%'; fenster.style.width = 5.2 / 70 * 100 + '%'; } const p = Math.abs(f.h) * 50; hi.className = f.h < 0 ? 'b' : ''; hi.style.height = p + '%'; hi.style.top = f.h > 0 ? 50 - p + '%' : '50%'; }

  // ---------- Fahren
  const schwanAn = () => ist('letschti', 'fahr') && d().k <= 3 && !d().schwan, schwan = [1e6, 6, 1e6, 0]; let schwanDrin = false;
  function losFahren(alsFrei) { frei = alsFrei; const h = halte(), s0 = h[0].s; w.blende?.(() => { }); lauf.an = false; laeuten = 0; schwanT = -1; spiegel = false; nachher = null; parkt = false;
    const v = bahn().fuehre?.({ i: WEG, s: s0, halte: ist('probe') ? h.slice(0, 2) : h, sperre: () => schwanAn() && schwanT < 0 ? SCHWAN - faehrt.s : 99, ereignis }); if (!v) return false; faehrt = v.fahr; faehrt.blick = spiegelBlick; w.stelle(); sage(w.mobil ? '<b>Linker Daumen</b> nach oben: fahren, nach unten: bremsen, loslassen: rollen' : '<b>W</b> fahren, <b>S</b> bremsen, loslassen: rollen, <b>H</b> läuten, <b>V</b> Blick von aussen', 9); return true; }
  function ereignis(art, was) {
    if (art === 'aus') { const war = faehrt; faehrt = null; lauf.an = false; schwanWeg(); if (L() && (ist('probe', 'fahr') || ist('letschti', 'fahr'))) { melde({ art: 'ab' }); sage('Du bist ausgestiegen. Köbi wartet am Neumarkt auf dich.', 6); } if (frei && war) sage(`Ruhe im Wagen: ${Math.round(war.ruhe)} von 100.`, 6); parkt = true; bezug = 0; w.stelle(); return; }
    if (art === 'glocke') { if (schwanAn() && faehrt.v < .3 && SCHWAN - faehrt.s < 32) { laeuten++; if (laeuten === 1) ruf('geduld', 4); if (laeuten >= 3) { schwanT = 0; melde({ art: 'weg' }); ruf('weg'); w.ton_()?.einmal?.('zischen', { x: schwan[0], y: schwan[1] + .5, z: schwan[2], ref: 8, g: .7 }); } } return; }
    if (art === 'zu') { if (ist('letschti', 'fahr') && d().k === 4 && faehrt.k === 5 && !spiegel) { spiegel = true; imSpiegel(); return false; } return !faehrt.steht; }
    if (art === 'ruck' || art === 'kurve' || art === 'not') { ruf(art); return; }
    if (art === 'halt') { const letzter = was.k === faehrt.halte.length - 1; if (ist('probe', 'fahr')) { const ruhe = faehrt.ruhe; faehrt.steht = true; melde({ art: 'halt', k: 1, wie: was.wie, ruhe }); nachher = [.9, () => sprich(ruhe >= 82 ? T.probe.gut : T.probe.grob, () => { melde({ art: 'gib' }); steigAus(); })]; return; }
      if (letzter) { faehrt.steht = true; if (ist('letschti', 'fahr')) melde({ art: 'halt', k: LETZTER, wie: was.wie, ruhe: faehrt.ruhe }); nachher = [1.2, steigAus]; return; }
      if (ist('letschti', 'fahr') && was.k !== 4) { while (d().k < was.k && d().k !== 4 && melde_(was)); melde({ art: 'halt', k: was.k, wie: was.wie, ruhe: faehrt.ruhe }); } if (ist('letschti', 'fahr') && was.k === 4) vorBei = was.wie; ruf(RUF[was.n] && was.wie === 'genau' ? was.n : was.wie); return; }
    if (art === 'vorbei') { ruf('vorbei'); if (ist('letschti', 'fahr')) { if (was.k === 4) { melde({ art: 'warten', ja: false, wie: 'vorbei' }); } else if (was.k < LETZTER) melde({ art: 'halt', k: was.k, wie: 'vorbei', ruhe: faehrt.ruhe }); } } }
  const melde_ = was => { const k = d().k; melde({ art: 'halt', k, wie: 'vorbei', ruhe: faehrt.ruhe }); return d()?.k !== k; };
  function steigAus() { if (!bahn()?.an?.fahr) return; bahn().an.fahr.tuer = true; bahn().will(); }

  // ---------- Trudi im Spiegel
  const neben = (s, quer) => { const a = bahn().ort(s - 1), b = bahn().ort(s + 1), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, dx = (b[0] - a[0]) / l, dz = (b[2] - a[2]) / l, p = bahn().ort(s); return [p[0] - dz * quer, p[2] + dx * quer, dx, dz]; };
  function trudiHin(s, quer = 2.6) { const e = leute.rtrudi.e; let p = neben(s, quer); for (const q of [quer, 3.2, 3.9, 2.1]) { p = neben(s, q); if (!blocked(p[0], p[1])) break; } e[1] = p[0]; e[3] = p[1]; e[2] = groundAt(p[0], p[1]) ?? e[2]; e[4] = Math.atan2(-p[3], p[2]); return p; }
  function imSpiegel() { faehrt.steht = true; lauf.an = true; lauf.s = faehrt.s - 42.8 - NACHLAUF; lauf.rennt = false; trudiHin(lauf.s); w.stelle(); blickT = 1; sprich(T.letschti.spiegel, null, null, k => { const ja = k === 'ja', s = z().laufend; if (!s) return; melde({ art: 'warten', ja, wie: vorBei === 'genau' ? 'genau' : 'noch' });
    if (ja) { lauf.rennt = true; lauf.ein = faehrt.s - 1.5; } else { blickT = 0; faehrt.steht = false; const q = T.letschti.ab[0]; sage(`<b>Köbi</b> ${q[1]}<br><small>${q[2]}</small>`, 7); lauf.rennt = true; lauf.ein = 1e9; nachher = [9, () => { lauf.an = false; w.stelle(); }]; } }); }
  function trudiStep(dt) { if (!lauf.an) return; const e = leute.rtrudi.e; e[5] = lauf.rennt ? 'geh1' : 'geh1'; lauf.s += dt * (lauf.rennt ? 3.1 : w.rede() ? .55 : 1.6); if (!lauf.rennt) lauf.s = Math.min(lauf.s, faehrt.s - 43); trudiHin(lauf.s); if (lauf.s >= lauf.ein) { lauf.an = false; lauf.ein = 1e9; blickT = 0; w.stelle(); sprich(T.letschti.wartet, () => { faehrt && (faehrt.steht = false); }); } }

  // ---------- Schwan
  function schwanWeg() { if (schwanDrin) { schwanDrin = false; schwan[0] = schwan[2] = 1e6; } }
  function schwanStep(dt) { const an = faehrt && (schwanAn() || schwanT >= 0 && schwanT < 14); if (!an) { schwanWeg(); return; } const D = volk.D.schwan; if (!D) return; if (!schwanDrin) { schwanDrin = true; if (!D.includes(schwan)) D.push(schwan); } if (schwanT >= 0) schwanT += dt; const q = neben(SCHWAN, -Math.max(0, schwanT) * .9); schwan[0] = q[0]; schwan[2] = q[1]; schwan[1] = (groundAt(q[0], q[1]) ?? 7.6) + .16; schwan[4] = true; // steht, statt zu kreisen
    if (schwanT < 0 && !zweimal.sah && SCHWAN - faehrt.s < 115) { zweimal.sah = 1; ruf('schwan', 6); } }

  // ---------- Was kann man hier tun?
  function punkte() { const l = [], bei = (id, was, tun, r = 3.2) => { const q = leute[id]; if (q?.da) l.push({ x: q.x, y: q.y, z: q.z, r, was, tun, wo: q }); }, k = leute.tkoebi; if (faehrt) return l; const f = z().fertig;
    if (!L() && !w.gast()?.an) { const n = naechstes(z()); if (n) bei('tkoebi', 'Ansprechen', () => sprich(T[n].anfang, () => { w.beginne(n); }, k)); else { bei('tkoebi', 'Reden', () => sprich(T.frei, null, k, a => { if (a === 'fahr') sprich(T.probe.pult.slice(1), () => losFahren(true), k); })); bei('ekoebi', 'Reden', () => sprich(T.letschti.schluss, null, leute.ekoebi)); } }
    if (ist('probe', 'pult')) bei('tkoebi', 'Ans Fahrpult', () => sprich(T.probe.pult, () => { if (losFahren(false)) melde({ art: 'los' }); }, k));
    if (ist('letschti', 'pult')) { const los = () => sprich(T.letschti.pult, () => { zweimal.sah = 0; if (istNacht(welt.h % 24) && losFahren(false)) melde({ art: 'los', h: welt.h % 24 }); }, k); bei('tkoebi', istNacht(welt.h % 24) ? 'Ans Fahrpult' : 'Reden', () => istNacht(welt.h % 24) ? los() : sprich(T.letschti.tag, null, k, a => { if (a === 'warte') { welt.h += ((.4 - welt.h % 24) + 24) % 24; w.stelle(); los(); } })); }
    if (ist('letschti', 'reden')) { const g = d().gwartet; for (const id of ['ekoebi', 'trudi']) bei(id, 'Reden', () => sprich([...(g ? T.letschti.endeJa : T.letschti.endeNei), ...T.letschti.schluss], () => melde({ art: 'gib' }), leute.ekoebi)); }
    return l; }
  function ziele() { const p = (id, q = {}) => ({ x: leute[id].x, z: leute[id].z, y: leute[id].y + 2.15, ...q }); if (!L()) { const n = naechstes(z()); return n ? [p('tkoebi', { id: n, neu: true })] : []; } if (faehrt || !L()) return []; if (ist('letschti', 'reden')) return [p('ekoebi')]; return [p('tkoebi')]; }

  // ---------- Je Bild
  function step(dt) { if (!faehrt && L() && (ist('probe', 'fahr') || ist('letschti', 'fahr'))) melde({ art: 'ab' }); if (!faehrt && ist('probe', 'reden')) melde({ art: 'gib' });
    if (faehrt && bahn()?.an?.fahr !== faehrt) { faehrt = null; parkt = true; bezug = 0; w.stelle(); }
    if (nachher && (nachher[0] -= dt) <= 0 && !w.rede()) { const f = nachher[1]; nachher = null; f(); }
    if (faehrt) { trudiStep(dt); if (faehrt) { schwanStep(dt); if (ist('letschti', 'fahr') || frei) { const u = welt.h % 24; if (ist('letschti', 'fahr') && u > 3 && u < 23) welt.h -= dt / 60; } } } else schwanStep(dt);
    // Das leere Tram bleibt stehen, bis man weg ist; dann übernimmt wieder der Fahrplan
    if (parkt && !faehrt && R().eigen && (bezug += dt) > 1) { const q = bahn().ort ? R().eigen : null, o = q && at(q.s - 20); if (!ist('letschti', 'reden') && o && Math.hypot(o[0] - pos.x, o[2] - pos.z) > 95) { R().eigen = null; parkt = false; w.stelle(); } }
    zeigePult(); }
  const at = s => { const r = R(), l = r.l; let i = 0; while (i + 2 < r.d.length && r.d[i + 1] < s) i++; return [l[i * 3], l[i * 3 + 1], l[i * 3 + 2]]; };
  function zeichne() { const m = faehrt && !bahn().an?.aussen && bahn().matrix?.(), an = !!m; tisch.visible = hebel.visible = an; if (!an) return; tisch.matrix.copy(m); hebel.matrix.copy(M.copy(m).multiply(setz(M2, gelenk[0], gelenk[1], gelenk[2]))).multiply(M2.makeRotationZ(-faehrt.h * .55)); }
  /** Blick nach hinten, solange Trudi kommt: wie im Aussenspiegel rechts */
  function spiegelBlick() { if (!faehrt || !blickT || !lauf.an) return null; const [x, zz] = neben(lauf.s + 8.5, 1.95), e = leute.rtrudi.e; return { p: [x, (groundAt(x, zz) ?? 8) + 2.35, zz], z: [e[1], e[2] + 1.15, e[3]] }; }
  return { reihe: REIHE, da, traegt: () => null, punkte, ziele, balken: () => faehrt && L() ? [Math.round(faehrt.ruhe), 'Ruhe im Wagen'] : null, step, zeichne, beginnt() { }, spiegelBlick, S: { ziel: null }, get faehrt() { return faehrt; }, wartetAufDich: () => wartetAufDich(z()), losFahren };
}
