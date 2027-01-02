// «D verloreni Minute»: wer wo steht, was man in der Hand hat, der Blick auf die Zifferblätter und die Kurbel.
// Regeln und Texte stehen in uhrregeln.js. Gespräch, Karte und Wegweiser kommen aus auftraege.js, das diese Datei als Zusatz einhängt.
import * as THREE from 'three';
import { REIHE, ORT, START, SPUR, REDEN as F, NACH, naechstes, versatz } from './uhrregeln.js';
import { topf } from './suedstrasse.js';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), V3 = THREE.Vector3, lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };

/** w: Werkzeuge aus auftraege.js */
export function uhrgeschichte(w) {
  const { scene, U, fig, welt, pos, ctl, person, leute, ist, L, d, melde, sprich, sage, ton, setz, groundAt } = w, z = () => w.z(), fz = () => w.fz(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4();
  const fern = (q, r) => (q[0] - pos.x) ** 2 + (q[1] - pos.z) ** 2 > r * r;

  // ---------- Leute
  /* eigene Farben: Oberteil, Hose, Schuhe, Haar */ const FARBE = { v: ['#7a4a2a', '#2a2c33', '#3a2418', '#8a8078'], k: ['#8d9aa8', '#3a4454', '#4a3026', '#e4e0d8'], w: ['#7d6a4c', '#4a4640', '#4a3026', '#dcd8d0'] }, stell = (id, name, f, [x, zz], a, clip) => { const p = person(id, name, f, x, zz, a, clip), k = FARBE[id[0]]; if (k) p.e[7] = k.map(h => new THREE.Color(h)); return p; };
  stell('vreni', 'Vreni', 'sofie', ORT.vreni, 2.2, 'schauen'); stell('ott', 'Herr Ott', 'ivo', ORT.ott, .4, 'warten2'); stell('keller', 'Frau Keller', 'selin', ORT.keller, -.6, 'warten'); stell('walti', 'Walti', 'beat', ORT.walti, -.7, 'ungeduld');
  const treff = () => ist('minute') ? d().treff : z().fertig.minute?.treff; let paarT = null;
  for (const [k, a] of [['Hb', -.7], ['Linde', -.6]]) { const [x, zz] = ORT['paar' + k]; stell('keller' + k, 'Frau Keller', 'selin', [x, zz], a, 'red2'); stell('walti' + k, 'Walti', 'beat', [x + .5, zz + 1.1], a + .9, 'lachen'); }
  /** Wer da ist, folgt aus dem Stand. Die beiden stehen erst zusammen, wenn man eine Weile weg war */
  function da() { const l = ['vreni', 'ott'], t = treff(); if (t && paarT === t) l.push(...(t === 'hb' ? ['kellerHb', 'waltiHb'] : ['kellerLinde', 'waltiLinde'])); else { if (ist('minute') && (d().treff !== 'linde')) l.push('keller'); if (ist('minute', 'walti') || t) l.push('walti'); } return l; }

  // ---------- Eigene Formen: Rose, Blütenblätter, Stock
  const stoff = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: THREE.DoubleSide }), GRUEN = lin('#3c6b35'), WEISS = lin('#f4efe4'), CREME = lin('#e6dcc4'), HOLZ = lin('#5a3822'), GUMMI = lin('#1b1b1d');
  const form = f => { const T = topf(); f(T, (x, y, z) => [x, y, z]); const o = T.netz(stoff); o.visible = false; o.matrixAutoUpdate = false; o.frustumCulled = false; o.receiveShadow = true; scene.add(o); return o; };
  const blatt = (T, m, a, r, h, neig, f) => { const c = Math.cos(a), s = Math.sin(a), p = (u, v, e) => [m[0] + c * (r + e) - s * u, m[1] + v, m[2] + s * (r + e) + c * u], b = r * 1.05; T.vier(p(-b * .55, 0, 0), p(-b, h * .6, neig * .5), p(b, h * .6, neig * .5), p(b * .55, 0, 0), f); T.vier(p(-b, h * .6, neig * .5), p(-b * .45, h, neig), p(b * .45, h, neig), p(b, h * .6, neig * .5), f); };
  const rose = form((T, o) => { T.stab([0, -.20, 0], [0, .20, 0], .004, GRUEN, 6); for (const [y, a] of [[-.02, .6], [.07, 3.4], [.12, 1.9]]) { const c = Math.cos(a), s = Math.sin(a); T.vier([0, y, 0], [c * .035 - s * .016, y + .022, s * .035 + c * .016], [c * .075, y + .030, s * .075], [c * .035 + s * .016, y + .022, s * .035 - c * .016], GRUEN); } T.stab([0, .195, 0], [0, .212, 0], .011, GRUEN, 7);
    for (let i = 0; i < 3; i++) blatt(T, [0, .212, 0], i * 2.09, .008, .036, .002, CREME); for (let i = 0; i < 5; i++) blatt(T, [0, .206, 0], .4 + i * 1.257, .015, .040, .008, WEISS); for (let i = 0; i < 6; i++) blatt(T, [0, .203, 0], i * 1.047, .022, .034, .020, i % 2 ? WEISS : CREME); });
  const spur = form((T, o) => { for (const [x, zz, a] of [[0, 0, .4], [.16, .10, 2], [-.12, .19, 4.1]]) { const c = Math.cos(a) * .034, s = Math.sin(a) * .034; T.vier([x - c, .012, zz - s], [x - s * .8, .030, zz + c * .8], [x + c, .016, zz + s], [x + s * .8, .022, zz - c * .8], WEISS); } });
  // Turmtüre: Eiche mit Eisenbändern in einem Bogen aus Sandstein, an der Südwand des Turms
  { const T = topf(), Y = 19.3, u0 = [-65.9, 145.60], o = (u, h, v) => [u0[0] + u * .9875 + v * .158, Y + h, u0[1] - u * .158 + v * .9875], r = .56, k = 1.62, STEIN = lin('#b3a686'), STEIN2 = lin('#a39674'), EICHE = lin('#6d4526'), EICHE2 = lin('#5e3a1f'), EISEN = lin('#26262a'), hoch = u => k + Math.sqrt(Math.max(0, r * r - u * u));
    for (let i = 0; i < 8; i++) { const a = -r + i * r / 4, b = a + r / 4 - .012, f = i % 3 ? EICHE : EICHE2; T.vier(o(a, 0, .05), o(b, 0, .05), o(b, hoch(b), .05), o(a, hoch(a), .05), f); } T.quader(o, 0, .95, .035, r, .95, .008, EISEN);
    for (const h of [.38, 1.42]) { T.quader(o, -.06, h, .062, .46, .032, .012, EISEN); for (let i = 0; i < 5; i++) T.stab(o(-.46 + i * .2, h, .07), o(-.46 + i * .2, h, .088), .016, EISEN, 6); } T.quader(o, .40, 1.0, .06, .05, .11, .012, EISEN); T.stab(o(.40, 1.05, .07), o(.40, 1.05, .12), .012, EISEN, 6); T.stab(o(.40, 1.05, .12), o(.29, 1.04, .12), .011, EISEN, 6);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) T.quader(o, s * (r + .11), .2 + i * .405, .04, .11 + (i % 2) * .03, .198, .09, i % 2 ? STEIN : STEIN2); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI + .012, b = (i + 1) / 9 * Math.PI - .012, p = (w, R, v) => o(Math.cos(w) * R, k + Math.sin(w) * R, v), R = r + .23 + (i === 4 ? .05 : 0), f = i % 2 ? STEIN2 : STEIN; T.vier(p(a, r, .13), p(b, r, .13), p(b, R, .13), p(a, R, .13), f); T.vier(p(a, R, .13), p(b, R, .13), p(b, R, -.1), p(a, R, -.1), f); T.vier(p(a, r, -.0), p(b, r, -.0), p(b, r, .13), p(a, r, .13), f); }
    T.quader(o, 0, -.35, .22, r + .22, .36, .26, STEIN2); const n = T.netz(stoff); n.receiveShadow = n.castShadow = true; scene.add(n); }
  const stoecke = ['keller', 'kellerHb', 'kellerLinde'].map(id => { const o = form((T, o) => { T.stab([0, .03, 0], [0, .86, 0], .011, HOLZ, 7); T.stab([0, 0, 0], [0, .035, 0], .015, GUMMI, 7); let v = [0, .86, 0]; for (let i = 1; i <= 7; i++) { const a = i / 7 * 2.9, p = [.045 - Math.cos(a) * .045, .86 + Math.sin(a) * .045, 0]; T.stab(v, p, .011, HOLZ, 6); v = p; } }); return [id, o]; });

  // ---------- Blick auf ein Zifferblatt. Nur das gezeichnete Bild schaut weg, die Figur bleibt, wo sie ist
  const S = { an: 0, p: new V3(), q: new THREE.Quaternion(), f: 60, ziel: null }, K = new THREE.PerspectiveCamera(), alt = { p: new V3(), q: new THREE.Quaternion(), f: 60 }; let lese = null, folge = null, halt = null, dt_ = 0, entschieden = null, kurbelT = 0;
  /** Zifferblatt an Turm k, das zu diesem Punkt schaut; davor die Kamera im Abstand r */
  function vorUhr(k, [ex, ez], r, f, tief = .22) { let b = null, g = -2; for (const u of w.uhren()) if (u.k === k) { const dx = ex - u.p[0], dz = ez - u.p[2], l = Math.hypot(dx, dz), c = (Math.sin(u.r) * dx + Math.cos(u.r) * dz) / l; if (c > g) { g = c; b = { u, dx: dx / l, dz: dz / l }; } } if (!b) return null; const { u } = b, nx = Math.sin(u.r) * .65 + b.dx * .35, nz = Math.cos(u.r) * .65 + b.dz * .35, l = Math.hypot(nx, nz); return { p: [u.p[0] + nx / l * r, u.p[1] - r * tief, u.p[2] + nz / l * r], z: [u.p[0], u.p[1] - r * Math.tan(f * Math.PI / 360) * .42, u.p[2]], f }; }
  function blickZiel(t) { const r = w.rede(); if (r && r.zeilen === lese) return typeof folge === 'function' ? folge(r.i, t) : folge; if (ist('minute', 'kurbel') && !fern([leute.vreni.x, leute.vreni.z], 5) && !fz()?.an) return vorUhr('peter', [leute.vreni.x, leute.vreni.z], 17, 58, .16); return null; }
  /** Vor dem Zeichnen: Kamera übersteuern. Gibt zurück, was danach alles wieder an seinen Platz stellt */
  function schau(cam) { if (!S.ziel && S.an <= 0) return null; alt.p.copy(cam.position); alt.q.copy(cam.quaternion); alt.f = cam.fov; if (S.an <= 0) { S.p.copy(cam.position); S.q.copy(cam.quaternion); S.f = cam.fov; }
    if (S.ziel) { S.an = Math.min(1, S.an + dt_ * 1.4); const k = 1 - Math.exp(-dt_ * 4.2); K.position.set(...S.ziel.p); K.lookAt(...S.ziel.z); S.p.lerp(K.position, k); S.q.slerp(K.quaternion, k); const fov = S.ziel.f * (cam.aspect < 1 ? Math.min(1.7, 1.15 / cam.aspect) : 1); S.f += (fov - S.f) * k; } else { const vor = S.an; S.an = Math.max(0, S.an - dt_ * 1.5); const k = 1 - S.an / vor * .92; if (S.an <= 0) return null; S.p.lerp(cam.position, k); S.q.slerp(cam.quaternion, k); S.f += (cam.fov - S.f) * k; }
    dt_ = 0; cam.position.copy(S.p); cam.quaternion.copy(S.q); cam.fov = S.f; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return () => { cam.position.copy(alt.p); cam.quaternion.copy(alt.q); cam.fov = alt.f; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }; }

  // ---------- Ablesen. Die Uhr wartet so lange und springt vorher höchstens fünf Minuten weiter, damit die Zeiger auf einem Strich stehen
  const rund = nach => { const m = welt.h * 60 - nach, n = Math.ceil(m / 5 - 1e-6) * 5; welt.h = (n + nach) / 60; halt = welt.h; return ((n % 1440) + 1440) % 1440; }, liest = (zeilen, f, dann, wo, aw) => { lese = zeilen; folge = f; sprich(zeilen, dann, wo, aw); };
  function lesen() { const v = leute.vreni, m = rund(NACH), b = vorUhr('peter', [v.x, v.z], 25, 43); liest(F.spaat.lies(m), b, null, v, k => k === 'recht' ? sprich(F.spaat.recht, () => melde({ art: 'gelesen' }), v) : sprich(F.spaat[k], lesen, v)); }
  function vergleichen(von = 0) { rund(0); const p = vorUhr('peter', ORT.sicht, 34, 33, .1), f = vorUhr('frau', ORT.sicht, 34, 33, .1); let t0 = null; const alle = F.spaat.beide, zeilen = von ? alle.slice(2) : alle.slice(); liest(zeilen, (i, t) => { const n = i + von; if (n === 0) return p; if (n === 1) return f; t0 ??= t; return Math.floor((t - t0) / 3.6) % 2 ? f : p; }, null, null, k => k === 'recht' ? sprich(F.spaat.gib, () => melde({ art: 'gelesen' })) : sprich(F.spaat[k], () => vergleichen(2))); }

  // ---------- Kurbel
  function dreh() { if (kurbelT > 0) return; kurbelT = .42; const n = d().n; ton('ausloeser', { g: .5 }); w.ton_()?.tick?.(1 + n * .03); fig.greifen(); melde({ art: 'dreh' }); if (d()?.n === NACH - 1) entscheid(); }
  function entscheid() { liest(F.minute.halt, () => vorUhr('peter', [leute.vreni.x, leute.vreni.z], 17, 58, .16), null, leute.vreni, k => { entschieden = k; if (k === 'genau') { w.ton_()?.tick?.(1.25); } sprich(F.minute[k], () => { melde({ art: 'aus', uhr: k }); entschieden = null; w.ton_()?.glocke?.('peter', 'as0', .7); }, leute.vreni); }); }

  // ---------- Was kann man hier tun?
  function punkte() { const l = [], bei = (id, was, tun, r = 3.2) => { const q = leute[id]; if (q?.da) l.push({ x: q.x, y: q.y, z: q.z, r, was, tun, wo: q }); }, r = (id, zeilen, dann, aw) => () => sprich(zeilen, dann, leute[id], aw), P = F.plausch, f = z().fertig;
    if (!L() && !w.gast()?.an) { const n = naechstes(z()); if (n) bei('vreni', 'Ansprechen', r('vreni', F[n].anfang, () => { w.beginne(n); if (n === 'spaat') lesen(); })); else bei('vreni', 'Reden', r('vreni', P.vreni(f.minute, null))); if (f.spur) bei('ott', 'Reden', r('ott', P.ott)); }
    if (!L() || ist('minute')) for (const k of ['Hb', 'Linde']) for (const q of ['keller', 'walti']) bei(q + k, 'Reden', r(q + k, P.keller(k.toLowerCase())), 2.6);
    if (ist('spaat', 'peter')) bei('vreni', 'Uhr ablesen', lesen, 6);
    if (ist('spaat', 'beide')) { const [x, zz] = ORT.sicht; l.push({ x, y: groundAt(x, zz) ?? 8, z: zz, r: 7, was: 'Uhren vergleichen', tun: () => vergleichen() }); bei('vreni', 'Reden', r('vreni', F.spaat.recht.slice(1))); }
    if (ist('spur', 'suchen')) { for (const k of d().offen) { const dann = () => { melde({ art: 'spur', k }); if (ist('spur', 'wer')) sage('Fünf Spuren. Jetzt passt alles zusammen. Zurück zu Vreni.', 6); }; if (k === 'tuer') { const [x, zz] = ORT.tuer; l.push({ x, y: groundAt(x, zz) ?? 19.6, z: zz, r: 2.6, was: 'Spur ansehen', tun: () => { fig.s.akt || fig.greifen(); sprich(F.spur.tuer, dann); } }); } else bei(k, 'Ausfragen', r(k, F.spur[k], dann)); } bei('vreni', 'Reden', r('vreni', F.spur.anfang.slice(1, 2))); }
    if (ist('spur', 'wer')) { const frag = () => sprich(F.spur.wer, null, leute.vreni, k => k === 'keller' ? sprich(F.spur.keller, () => melde({ art: 'richtig' }), leute.vreni) : (melde({ art: 'falsch' }), sprich(F.spur[k === 'ott' ? 'ottNein' : k], frag, leute.vreni))); bei('vreni', 'Den Fall lösen', frag); }
    if (ist('minute', 'keller')) { bei('keller', 'Ansprechen', r('keller', F.minute.keller, () => w.hr.nimm('rose', leute.keller.e, () => melde({ art: 'rose' })))); bei('vreni', 'Reden', r('vreni', F.minute.anfang)); }
    if (ist('minute', 'walti')) { bei('walti', 'Rose übergeben', () => w.hr.gib('rose', leute.walti.e, () => sprich(F.minute.walti, null, leute.walti, k => sprich(F.minute[k], () => melde({ art: 'gib', treff: k }), leute.walti)))); bei('keller', 'Reden', r('keller', F.minute.keller.slice(-1))); }
    if (ist('minute', 'stellen')) bei('vreni', 'Zeiger stellen', r('vreni', F.minute.stellen(d().treff), () => melde({ art: 'los' })));
    if (ist('minute', 'kurbel')) { if (d().n >= NACH - 1) bei('vreni', 'Entscheiden', entscheid, 5); else if (!fern([leute.vreni.x, leute.vreni.z], 5)) l.push({ x: pos.x, y: pos.y - 1.7, z: pos.z, r: 3, was: 'Kurbeln', tun: dreh }); }
    return l; }
  function ziele() { const p = (id, q = {}) => ({ x: leute[id].x, z: leute[id].z, y: leute[id].y + 2.15, ...q }), o = ([x, zz], q) => ({ x, z: zz, y: (groundAt(x, zz) ?? 8) + 1.9, ...q }); if (!L()) { const n = naechstes(z()); return n ? [p('vreni', { id: n, neu: true })] : []; }
    if (ist('spaat', 'beide')) return [o(ORT.sicht, { name: 'Limmatquai' })]; if (ist('spur', 'suchen')) return d().offen.map(k => k === 'tuer' ? o(ORT.tuer, { name: SPUR.tuer }) : p(k, { name: SPUR[k] })); if (ist('minute', 'keller')) return [p('keller')]; if (ist('minute', 'walti')) return [p('walti', { name: 'Treffpunkt' })]; if (ist('minute', 'kurbel')) return [p('vreni', { still: true })]; return [p('vreni')]; }

  // ---------- Je Bild
  let zeig = versatz(z());
  function step(dt, t) { dt_ += dt; kurbelT -= dt; const r = w.rede(), an = r && r.zeilen === lese; if (an && halt !== null) { if (Math.abs(welt.h - halt) < 1) welt.h = halt; else halt = null; } else if (!an) halt = null; S.ziel = blickZiel(t); document.body.classList.toggle('schaut', !!S.ziel);
    const soll = entschieden === 'genau' ? 0 : versatz(z()); zeig += (soll - zeig) * Math.min(1, dt * 11); if (Math.abs(soll - zeig) < .004) zeig = soll;
    const tr = treff() || null; if (tr !== paarT) { if (!tr || paarT === null && fern(leute.walti.da ? [leute.walti.x, leute.walti.z] : ORT.walti, 45) && fern(ORT.paarLinde, 45)) { paarT = tr; w.stelle(); } else if (paarT) { paarT = null; w.stelle(); } } }
  function zeichne(c) { rose.visible = spur.visible = false; const s = fig.s, q = fz()?.an;
    const Rn = ist('minute', 'keller') && (!w.hr.an || w.hr.an.ph === 'hin') && leute.keller.da && Math.hypot(c.x - leute.keller.x, c.z - leute.keller.z) < 60 ? leute.keller.e : !ist('minute', 'walti') && leute.walti.e.hat === 'rose' && leute.walti.da ? leute.walti.e : null; if (Rn) { Rn.merk = true; rose.matrix.copy(w.hr.von(M, Rn).multiply(setz(M2, .01, .05, .02, 0, -.35, .1))); rose.visible = true; }
    else if ((ist('minute', 'walti') || w.hr.an?.was === 'rose') && !q && !w.bahn()?.an && s.sichtbar && s.cb && s.pose) { w.inHand(M); rose.matrix.copy(M.multiply(setz(M2, .01, .05, .02, 0, -.35, .1))); rose.visible = true; }
    if (ist('spur', 'suchen') && d().offen.includes('tuer')) { const [x, zz] = ORT.tuer; spur.matrix.copy(setz(M, x, (groundAt(x, zz) ?? 19.6) + .01, zz)); spur.visible = true; }
    for (const [id, o] of stoecke) { const p = leute[id]; o.visible = p.da && (p.x - c.x) ** 2 + (p.z - c.z) ** 2 < 3600; if (o.visible) { setz(M, p.e[1], p.e[2], p.e[3], p.e[4]); o.matrix.copy(M.multiply(setz(M2, .06, 0, .27, 0, -.05))); } } }
  return { reihe: REIHE, da, traegt: () => null, punkte, ziele, balken: () => ist('minute', 'kurbel') ? [Math.round(d().n / NACH * 100), 'Zeiger'] : null, step, zeichne, beginnt() { }, schau, S, vorUhr, /** Minuten, um die St. Peter gerade falsch geht */ get peter() { return zeig; } };
}
