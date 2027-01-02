// Wofür man spart, im Bild: das eigene Velo, das Plätzli mit Kübeln, Bänkli und Lichterkette in jedem Quartier, und dass man dort gegrüsst wird.
// Regeln, Preise und Texte in sparregeln.js. Gekauft wird im Handy (Velo), im Katalog der Wohnung (Möbel) und am gelben Kässeli (Plätzli).
import * as THREE from 'three';
import * as R from './sparregeln.js';
import { MOEBEL } from './waren.js';
import { form } from './arbeiter.js';
import { tagVon } from './heuteregeln.js';
import { spielQuartier, quartierBei, nameVon } from './quartier.js';
import { franken } from './geld.js';
const D2 = Math.hypot, lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, NAH = 130;
const HOLZ = lin('#a8703c'), HOLZD = lin('#8f5d31'), EISEN = lin('#23282c'), GELB = lin('#f0b41e'), WEISS = lin('#f2ede0'), ROT = lin('#c0392f'), MESS = lin('#b9934a');
const wort = q => q === 21 ? 'im Wollihood' : `im Quartier ${nameVon(q)}`;

// ---------- Formen. x nach rechts, z nach vorn (wohin man sitzt)
function kaesseli() { const f = form(); f.rohr([0, 0, 0], [0, .86, 0], .035, EISEN, 10); f.rohr([0, 0, 0], [0, .03, 0], .15, EISEN, 16); f.kasten(-.14, .84, .14, 1.16, .10, GELB, .02); f.kasten(-.16, 1.16, .16, 1.19, .12, EISEN, .008); f.kasten(-.06, 1.188, .06, 1.194, .008, WEISS, .001); return f.netz(); }
function bank() { const f = form(), l = (y, z, d) => f.kasten(-.95, y, .95, y + .034, .043, d % 2 ? HOLZ : HOLZD, .006, 0, z); [.19, .085, -.02, -.125].forEach((z, i) => l(.435, z, i)); for (const [i, y] of [.56, .67, .78].entries()) f.kasten(-.95, y, .95, y + .085, .016, i % 2 ? HOLZ : HOLZD, .005, 0, -.205 - i * .028);
  for (const x of [-.7, .7]) { f.rohr([x, 0, .17], [x, .42, .15], .022, EISEN, 8); f.rohr([x, 0, -.20], [x, .44, -.15], .022, EISEN, 8); f.rohr([x, .44, -.15], [x, .88, -.285], .020, EISEN, 8); f.rohr([x, .42, -.16], [x, .42, .22], .020, EISEN, 8); f.rohr([x * 1.3, .62, -.19], [x * 1.3, .62, .18], .018, EISEN, 8); f.rohr([x * 1.3, .62, .18], [x * 1.3, .42, .16], .018, EISEN, 8); f.rohr([x, .42, .14], [x * 1.3, .42, .16], .018, EISEN, 8); } return f.netz(); }
const MAST = 3.35, BREIT = 2.65, hang = u => 3.2 - .55 * (1 - u * u);
function masten() { const f = form(); for (const s of [-1, 1]) { const x = s * BREIT; f.rohr([x, 0, 0], [x, MAST, 0], .038, EISEN, 10, .026); f.rohr([x, 0, 0], [x, .05, 0], .12, EISEN, 14); f.rohr([x, MAST, 0], [x, MAST + .07, 0], .045, MESS, 10, .012); } for (let i = 0; i < 24; i++) { const a = i / 12 - 1, b = (i + 1) / 12 - 1; f.rohr([a * BREIT, hang(a), 0], [b * BREIT, hang(b), 0], .007, EISEN, 5); } for (let i = 0; i < 12; i++) { const u = (i + .5) / 6 - 1; f.rohr([u * BREIT, hang(u) - .055, 0], [u * BREIT, hang(u) + .005, 0], .016, EISEN, 7); } return f.netz(); }
function lampen() { const l = [], F = ['#ffd08a', '#ffc070', '#ffdca6']; for (let i = 0; i < 12; i++) { const u = (i + .5) / 6 - 1, g = new THREE.SphereGeometry(.045, 12, 9).scale(1, 1.2, 1).translate(u * BREIT, hang(u) - .1, 0).toNonIndexed(), c = lin(F[i % 3]), a = new Float32Array(g.attributes.position.count * 3); for (let k = 0; k < a.length; k += 3) a.set(c, k); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); l.push(g); }
  const o = new THREE.BufferGeometry(); for (const [n, k] of [['position', 3], ['normal', 3], ['color', 3]]) { const a = new Float32Array(l.reduce((s, g) => s + g.attributes[n].array.length, 0)); let i = 0; for (const g of l) { a.set(g.attributes[n].array, i); i += g.attributes[n].array.length; } o.setAttribute(n, new THREE.BufferAttribute(a, k)); } return o; }
/** Was man ans Velo schrauben kann. Der Korb dreht mit dem Lenker: Ursprung wie bei fahren.js (Lenkkopf) */
export function veloteile() {
  const korb = form(), c = lin('#9a7448'), x0 = .17, x1 = .43, b = .17, yu = .06, yo = .27; korb.kasten(x0 + .02, yu, x1 - .02, yu + .012, b - .02, c, .004); for (let i = 0; i < 5; i++) { const y = yu + (yo - yu) * i / 4, k = .02 * (1 - i / 4); for (const s of [-1, 1]) korb.rohr([x0 + k, y, s * (b - k)], [x1 - k, y, s * (b - k)], i === 4 ? .010 : .006, c, 6); for (const x of [x0 + k, x1 - k]) korb.rohr([x, y, -b + k], [x, y, b - k], i === 4 ? .010 : .006, c, 6); } for (let i = 0; i < 7; i++) { const u = i / 6; for (const s of [-1, 1]) korb.rohr([x0 + .02 + (x1 - x0 - .04) * u, yu, s * (b - .02)], [x0 + (x1 - x0) * u, yo, s * b], .0045, c, 5); for (const [k, x] of [[.02, x0], [-.02, x1]]) korb.rohr([x + k, yu, (-b + .02) + (2 * b - .04) * u], [x, yo, -b + 2 * b * u], .0045, c, 5); }
  const licht = form(); licht.rohr([.10, .015, 0], [.19, .015, 0], .036, EISEN, 14, .048); licht.rohr([.19, .015, 0], [.196, .015, 0], .045, WEISS, 14, .045, 3); licht.rohr([.02, .015, 0], [.10, .015, 0], .008, EISEN, 6);
  const luet = form(), m = MESS; luet.rohr([-.02, .255, .15], [-.02, .275, .15], .046, m, 16, .044, 16); luet.rohr([-.02, .275, .15], [-.02, .295, .15], .044, m, 16, .026, 16); luet.rohr([-.02, .295, .15], [-.02, .303, .15], .026, m, 16, .004, 16);
  const brems = form(); brems.rohr([.195, -.355, .055], [.195, -.355, .058], .082, lin('#b9bec2'), 22, .082, 16); brems.kasten(.10, -.345, .135, -.285, .014, EISEN, .004, 0, .057);
  return { korb: korb.netz(), licht: licht.netz(), luet: luet.netz(), brems: brems.netz() }; }

/** w: { scene, U, volk, pos, ctl, fig, geld, groundAt, frei, fest, abseits, baenke, auf(), fz(), raum(), tel(), ton(), neuesBild() } */
export function sparen(w) {
  const { scene, U, volk, pos, ctl, fig, geld } = w, ich = volk.ich; let s = R.leer(); try { s = R.lade(JSON.parse(localStorage.getItem('sparen'))); } catch { }
  const merke = () => { try { localStorage.setItem('sparen', JSON.stringify(s)); } catch { } }, sage = (t, d = 6) => w.auf().sage(t, d), tag = () => tagVon(new Date()), hier = () => { const o = w.raum()?.ort || pos; return spielQuartier(quartierBei(o.x, o.z)); };

  // ---------- Ruf: hört mit, was geschieht
  const schon = new WeakMap(), melden = []; let ruhe = 0;
  function erlebt(was, wer) { if (wer && typeof wer === 'object') { const k = was + tag(); if (schon.get(wer) === k) return; schon.set(wer, k); } const q = hier(), [n, auf] = R.erlebt(s, was, q, tag()); if (n === s) return; s = n; merke(); if (auf) melden.push([q, auf]); }
  { const alt = ich.melde; ich.melde = (was, bei, m, wer) => { alt?.(was, bei, m, wer); erlebt(was, wer); }; const b = ich.begegnung?.ich; if (b) { const z = b.zurueck; b.zurueck = m => { z?.(m); erlebt('zurueck', m); }; } }
  const stufeIn = q => R.stufe(s.ruf[q] || 0); ich.rabatt = p => R.rabatt(p, stufeIn(hier())); ich.mehrlohn = l => stufeIn(hier()) >= 3 ? Math.round(l * R.MEHRLOHN / 10) * 10 : 0;

  // ---------- Das eigene Velo
  let velo = null, heim = false; const mein = { get hat() { return s.hat; } };
  function einrichten() { if (!velo) return; velo.mein = mein; velo.nr = R.fahrwerte(s.hat); velo[4] = s.farbe; const a = w.fz()?.an; if (a?.q === velo) { a.nr = velo.nr; a.farbe = volk.F.velo[s.farbe]; } volk.neuZeichnen(); }
  function stelleBei(x, z, a, ab, bis, abseits = true) { const f = w.fz(); for (let d = ab; d < bis; d += 1) for (let i = 0; i < 14; i++) { const u = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .45, X = x + Math.cos(u) * d, Z = z - Math.sin(u) * d; if (!w.frei(X, Z) || abseits && !w.abseits(X, Z) || Math.abs((w.groundAt(X, Z) ?? 99) - (w.groundAt(x, z) ?? 0)) > 1.2) continue; const q = f.stelle('velo', X, Z, u + 1.3, [s.farbe]); if (q) return q; } return null; }
  /** Das Velo kommt zu einem: steht danach ein paar Schritte vor der Figur. Gibt zurück, was dagegen spricht */
  function hole() { const f = w.fz(); if (!s.hat.includes('velo')) return 'Du hast noch kein eigenes Velo.'; if (!f?.teile) return 'Einen Moment noch, die Stadt wird gerade fertig.'; if (f.an?.q === velo && velo) return 'Du sitzt schon drauf.'; if (f.an || !w.zuFuss() || w.raum()?.drin) return 'Dafür musst du zu Fuss und draussen sein.'; if (velo && D2(velo[0] - pos.x, velo[2] - pos.z) < 12) return 'Es steht gleich neben dir.';
    const a = Math.atan2(Math.cos(ctl.yaw), -Math.sin(ctl.yaw)), q = stelleBei(pos.x, pos.z, a, 2.5, 16) || stelleBei(pos.x, pos.z, a, 2.5, 16, false); if (!q) return 'Hier ist kein Platz für ein Velo. Geh ein paar Schritte weiter.'; if (velo) f.entferne('velo', velo); velo = q; einrichten(); w.ton()?.klingel?.({ x: q[0], y: q[1] + 1, z: q[2] }); return null; }
  /** Nach dem Laden steht es vor der Haustür */
  function nachHause() { heim = true; if (!s.hat.includes('velo') || velo) return; const t = w.raum().tueren.find(t => t.n === 'wohnung'); if (!t) return; velo = stelleBei(t.x + t.c * 2, t.z + t.s * 2, t.a, 1, 14) || stelleBei(t.x + t.c * 2, t.z + t.s * 2, t.a, 1, 20, false); einrichten(); }
  function kaufeTeil(id) { const t = R.VELO.find(t => t.id === id), nein = R.veloNein(s, id); if (nein) return nein; if (!geld.zahle(t.preis)) return 'Dafür reicht dein Geld noch nicht.'; s = R.mitTeil(s, id); if (s.ziel === 'velo:' + id) s.ziel = null; merke(); w.ton()?.stempel?.(); if (id === 'velo') { const weg = hole(); if (weg) nachHause(); } einrichten(); return null; }
  function faerbe(i) { if (!R.FARBEN[i]) return; s = { ...s, farbe: i }; merke(); einrichten(); }

  // ---------- Plätzli
  const G = {}, M = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62 }), LM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, emissive: 0xffc27a, emissiveIntensity: 0 }), P = R.PLAETZLI.map(([q, x, z, a]) => ({ q, x, z, a, da: false, teile: {} }));
  const netz = (n, f) => G[n] ||= f(), ort = (p, u, v) => [p.x + Math.cos(p.a) * u + Math.sin(p.a) * v, p.z - Math.sin(p.a) * u + Math.cos(p.a) * v], KAS = [2.15, .55];
  /** Ein Stück hinstellen: lokaler Platz u (rechts), v (vorn) */
  function setz(p, name, g, m, u = 0, v = 0) { const o = new THREE.Mesh(g, m), [x, z] = ort(p, u, v); o.position.set(x, (w.groundAt(x, z) ?? p.y) - .01, z); o.rotation.y = p.a; o.castShadow = m !== LM; o.receiveShadow = true; o.name = 'Plätzli ' + name; scene.add(o); o.updateMatrix(); o.matrixAutoUpdate = false; return o; }
  const zu = (p, u0, u1, v0, v1) => { for (let u = u0; u <= u1 + .01; u += .12) for (let v = v0; v <= v1 + .01; v += .12) w.fest(...ort(p, u, v)); };
  function tafelnetz(p) { const c = document.createElement('canvas'), W = 512, H = 160; c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#b08d45'; x.fillRect(0, 0, W, H); x.strokeStyle = '#4a3714'; x.lineWidth = 4; x.strokeRect(9, 9, W - 18, H - 18); x.fillStyle = '#2c1f08'; x.textAlign = 'center'; x.textBaseline = 'middle'; const l = ['']; x.font = '600 40px "Archivo Narrow",Arial'; for (const t of R.TAFEL[p.q].split(' ')) { const n = l.at(-1) ? l.at(-1) + ' ' + t : t; if (x.measureText(n).width > W - 56) l.push(t); else l[l.length - 1] = n; } l.forEach((t, i) => x.fillText(t, W / 2, H / 2 + (i - (l.length - 1) / 2) * 46, W - 40)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, roughness: .38, metalness: .25 }); }
  function bau(p, id) { if (p.teile[id]) return; p.teile[id] = true;
    if (id === 'blumen') { for (const [i, u] of [-1.5, 1.5].entries()) { const [x, z] = ort(p, u, -.05); volk.D.kuebel.push([x, (w.groundAt(x, z) ?? p.y) - .01, z, p.a + i * 2, (p.q + i) % 3, 1.12]); zu(p, u - .28, u + .28, -.33, .23); } volk.neuZeichnen(); }
    if (id === 'bank') { setz(p, 'Bänkli', netz('bank', bank), M); const g = netz('tafel', () => new THREE.PlaneGeometry(.34, .106)), o = setz(p, 'Tafel', g, tafelnetz(p)); o.position.y += .715; const [x, z] = ort(p, 0, -.2125 + .003); o.position.x = x; o.position.z = z; o.rotation.set(0, p.a, 0); o.updateMatrix(); const [X, Z] = ort(p, 0, 0); w.baenke.push([X, w.groundAt(X, Z) ?? p.y, Z, p.a - Math.PI / 2]); zu(p, -.92, .92, -.22, .1); }
    if (id === 'licht') { setz(p, 'Masten', netz('masten', masten), M, 0, -.45); setz(p, 'Lampen', netz('lampen', lampen), LM, 0, -.45); for (const s of [-1, 1]) zu(p, s * BREIT - .06, s * BREIT + .06, -.51, -.39); }
    w.neuesBild?.(); }
  function stelle() { for (const p of P) { if (p.da || D2(p.x - pos.x, p.z - pos.z) > NAH) continue; const y = w.groundAt(p.x, p.z); if (y === null) continue; p.y = y; p.da = true; setz(p, 'Kässeli', netz('kas', kaesseli), M, ...KAS); zu(p, KAS[0] - .06, KAS[0] + .06, KAS[1] - .06, KAS[1] + .06); for (const id of s.bau[p.q] || []) bau(p, id); } }
  function stifte(p, t) { const nein = R.stiftNein(s, p.q, t.id); if (nein) { if (nein.startsWith('Ab')) sage(`Dafür kennt man dich hier noch zu wenig. Liefere, grüss, trink einen Kafi ${wort(p.q)}.`, 6); return; } if (!geld.zahle(t.preis)) { sage('Dafür reicht dein Geld noch nicht. Das Kässeli bleibt stehen.', 4); return; }
    s = R.mitStift(s, p.q, t.id); if (s.ziel === `platz:${p.q}:${t.id}`) s.ziel = null; merke(); erlebt('stifte'); w.raum().schliesse(); { const [x, z] = ort(p, ...KAS); w.auf().hr?.druck([x, p.y + 1.19, z], null, { D: .5 }); } bau(p, t.id); w.ton()?.stempel?.(); const n = Object.values(s.bau).reduce((a, l) => a + l.length, 0), alle = R.STIFTEN.length * P.length;
    w.auf().zeigBlatt(`Plätzli ${wort(p.q).replace('im Quartier ', '').replace('im ', '')}`, t.name, t.id === 'bank' ? `Auf der Tafel steht: «${R.TAFEL[p.q]}» Das Bänkli bleibt.` : t.id === 'licht' ? 'Heute Abend geht sie zum ersten Mal an. Und dann jeden Abend.' : `Gepflanzt und gegossen. ${n} von ${alle} Sachen hast du der Stadt schon geschenkt.`); }
  let vor = null;
  function nah() { vor = null; if (ctl.fly || ctl.menu || w.fz()?.an || fig.s.sitz || w.raum()?.drin) return null; for (const p of P) if (p.da && (s.bau[p.q] || []).length < R.STIFTEN.length) { const [x, z] = ort(p, ...KAS); if (D2(x - pos.x, z - pos.z) < 1.5 && Math.abs(p.y + 1.7 - pos.y) < 1) { vor = p; return { was: 'Fürs Plätzli stiften', vor: p }; } } return null; }
  function tun() { if (!nah()) return false; const p = vor, [x, z] = ort(p, ...KAS); fig.s.dahin = Math.atan2(-(z - pos.z), x - pos.x); const st = stufeIn(p.q); w.raum().zeige(`Plätzli, ${R.STUFEN[st][1]}`, () => R.STIFTEN.map(t => { const n = R.stiftNein(s, p.q, t.id); return { name: t.name, text: t.text, preis: n || franken(t.preis), tun: () => stifte(p, t) }; })); return true; }

  // ---------- Bekannte grüssen zuerst
  let hoiT = 12, hoi = Math.random() * 3 | 0; function gruesst() { const q = hier(), st = stufeIn(q); if (!st || !w.zuFuss() || w.raum()?.drin || w.auf().rede || U.uRegen.value > .5) { hoiT = 4; return; } const v = ich.ansprechbar?.({ x: -Math.sin(ctl.yaw), z: -Math.cos(ctl.yaw) }); if (!v || v[5]?.plan || !v[0] || v[0].sitzt || v[0].wut > .2) { hoiT = .5; return; } const l = R.HOI[st], m = v[0], t = l[hoi++ % l.length]; hoiT = 34 - st * 5 + Math.random() * 14; m.schau = 3; ich.begegnung?.geste(m, 'winken'); ich.sagt?.(m, /Plätzli/.test(t[0]) && !s.bau[q] ? l[0] : t); }

  // ---------- Je Bild
  let T = 0, langt = false;
  function step(dt) { LM.emissiveIntensity = U.uNight.value * 2.6; if (ctl.menu) return; if ((T += dt) < .25) return; const d = T; T = 0; if (!heim && w.fz()?.teile && w.raum()?.tueren) nachHause(); stelle(); if (ruhe > 0) ruhe -= d; if ((hoiT -= d) < 0) gruesst();
    if (melden.length && ruhe <= 0 && !w.auf().rede && document.getElementById('fertig').hidden && !w.tel()?.offen) { const [q, st] = melden.shift(); ruhe = 9; sage(`<b>${nameVon(q)}: ${R.STUFEN[st][1]}.</b> ${R.STUFEN[st][2]}`, 9); w.tel()?.schreibt?.('verein', `Grüezi! Mer redet über dich, und zwar guet. I jedem Quartier staht es Plätzli mit eme gälbe Kässeli. Wer bekannt isch, darf öppis stifte.`, [['Quartiere ansehen', 'app', 'Sparen']], 'platz_neu', 'Guten Tag! Man redet über dich, und zwar gut. In jedem Quartier steht ein Plätzli mit einem gelben Kässeli. Wer bekannt ist, darf etwas stiften.'); }
    const z = zielJetzt(); if (!z) langt = false; else if (geld.stand >= z.preis) { if (!langt && !w.auf().rede) { langt = true; sage(`<b>Es langt!</b> ${z.name}, ${franken(z.preis)}. Du hast es zusammen.`, 7); } } else langt = false; }
  const zielJetzt = () => R.ziel(s.ziel, MOEBEL, nameVon);
  /** Alles für die Seite im Handy */
  const buch = () => ({ geld: geld.stand, ziel: zielJetzt() && { id: s.ziel, ...zielJetzt() }, velo: R.VELO.map(t => ({ ...t, nein: R.veloNein(s, t.id) })), hat: s.hat, farbe: s.farbe, farben: R.FARBEN.map((n, i) => [n, '#' + volk.F.velo[i].getHexString()]), moebel: MOEBEL.map(([id, name, preis, text]) => ({ id, name, preis, text, da: !!w.raum()?.besitz.hat(id) })),
    plaetze: P.map(p => { const n = s.ruf[p.q] || 0, st = R.stufe(n), nx = R.STUFEN[st + 1], [x, z] = ort(p, KAS[0], KAS[1] + .8); return { q: p.q, name: nameVon(p.q), x, z, n, st, stufe: R.STUFEN[st][1], text: R.STUFEN[st][2], noch: nx ? [n - R.STUFEN[st][0], nx[0] - R.STUFEN[st][0], nx[1]] : null, teile: R.STIFTEN.map(t => ({ ...t, da: !!s.bau[p.q]?.includes(t.id), nein: R.stiftNein(s, p.q, t.id) })) }; }).sort((a, b) => b.n - a.n || D2(a.x - pos.x, a.z - pos.z) - D2(b.x - pos.x, b.z - pos.z)) });
  function setzeZiel(id) { s = { ...s, ziel: s.ziel === id ? null : id }; langt = false; merke(); }
  const karte = (x, k) => { for (const p of P) { if (!p.da) continue; const [X, Z] = ort(p, 0, 0); x.fillStyle = '#f0b41e'; x.strokeStyle = '#0a0d16'; x.lineWidth = 2 / k; x.beginPath(); x.arc(X, Z, 4 / k, 0, 7); x.fill(); x.stroke(); } };
  return { step, nah, tun, buch, hole, kaufeTeil, faerbe, setzeZiel, karte, erlebt, get s() { return s; }, set s(v) { s = v; merke(); }, get velo() { return velo; }, P, R, ort, stelle, stifte };
}
