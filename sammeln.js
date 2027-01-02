// Brunnen und Aussichten: trinken, schauen, sammeln. Orte, Rätsel und Regeln in brunnenregeln.js, Brunnen im Bild in brunnen.js, das Sammelbuch ist eine Seite im Handy.
// Hängt wie die Geschichten an auftraege.js (punkte, ziele, step). Kein Zeitdruck, nichts verfällt.
import * as THREE from 'three';
import * as R from './brunnenregeln.js';
import { franken } from './geld.js';
const D2 = Math.hypot, el = (t, k, s) => { const e = document.createElement(t); if (k) e.className = k; if (s !== undefined) e.textContent = s; return e; };
const STIL = `#blick{position:fixed;left:50%;top:22px;transform:translateX(-50%);z-index:3;max-width:min(430px,calc(100vw - 40px));box-sizing:border-box;padding:10px 18px 12px;background:#0b1a2be8;color:#f2f5f7;border-radius:var(--rund,12px);font:600 19px/1.25 "Archivo Narrow",Arial,sans-serif;text-align:center;pointer-events:none}#blick[hidden]{display:none}#blick small{display:block;font-size:15px;font-weight:500;opacity:.8}#blick i{display:inline-block;width:9px;height:9px;margin:8px 4px 0;border-radius:50%;border:1.5px solid #fff9}#blick i.da{background:#ffd23a;border-color:#ffd23a}#blickmitte{position:fixed;left:50%;top:45%;width:74px;height:74px;margin:-37px;border-radius:50%;border:2px solid #fff8;z-index:2;pointer-events:none;transition:transform .25s,border-color .25s}#blickmitte[hidden]{display:none}#blickmitte.nah{transform:scale(.72);border-color:#ffd23a}@media(pointer:coarse){#blick{top:132px;max-width:calc(100vw - 150px)}}@media(pointer:coarse) and (max-height:480px){#blick{top:12px}}`;

/** w: Werkzeuge aus auftraege.js, dazu welt_(): brunnenwelt, zeigBlatt, schreibt(von, text, tun, id) */
export function sammeln(w) {
  const { volk, pos, ctl, fig, sage, ton, groundAt, cam } = w, ich = volk.ich, s = R.lade(), merke = () => R.merke(s), v = new THREE.Vector3(); let A = null, folgt = false, trinkt = 0, was = null, wort = Math.random() * 6 | 0, post = 0;
  document.head.append(el('style', '', STIL)); const tafel = el('div'), tk = el('small'), tt = el('span'), tp = el('div'), mitte = el('div'); tafel.id = 'blick'; mitte.id = 'blickmitte'; tafel.hidden = mitte.hidden = true; tafel.setAttribute('role', 'status'); tafel.append(tk, tt, tp); document.body.append(tafel, mitte);
  const nB = R.HELDEN.length, nA = R.AUSSICHTEN.length;

  // ---------- Trinken
  function trink(q) { if (trinkt > 0) return; was = q; const W = w.welt_(), hr = w.hr, y = pos.y - 1.7, ziel = W?.schoepf?.(q, pos.x, pos.z, y), laut = () => w.ton_()?.tier?.('schluck', pos.x, pos.y - .3, pos.z);
    if (ziel && hr && hr.folge([ziel.o[0], ziel.o[2]], () => { const p = W.schoepf(q, pos.x, pos.z, pos.y - 1.7); if (!p || Math.hypot(p.o[0] - pos.x, p.o[2] - pos.z) > .95) return null; return [{ o: v => v.set(...p.o), t: .45, h: .32 }, { o: v => hr.mund(v), t: .42, h: .6, bk: .2, knie: .02, dann: () => { laut(); if (was) geschluckt(); } }]; }, { D: .42, sonst: () => { laut(); if (was) geschluckt(); } })) { trinkt = .4; folgt = true; w.knopf?.(); return; }
    trinkt = 2.6; const dx = q.vorn[0] - pos.x, dz = q.vorn[1] - pos.z, zx = q.x - pos.x, zz = q.z - pos.z, [X, Z] = D2(dx, dz) > .5 ? [dx, dz] : [zx, zz]; fig.s.a = Math.atan2(-Z, X); fig.s.akt = { c: 'greif', t: 0, w: 0 }; w.ton_()?.tier?.('schluck', pos.x, pos.y - .3, pos.z); w.knopf?.(); }
  function geschluckt() { const q = was, h = q.held; was = null; const e = R.trinke(s, h?.id, `${Math.round(q.x)}_${Math.round(q.z)}`); merke(); ich.melde?.('schluck', h?.id, 1, q);
    if (!h) { sage(e.neu ? `<b>${s.andere.length === 1 ? 'Dein erster Brunnen' : `Brunnen Nummer ${s.andere.length + R.anzahl(s.b)}`}.</b> ${R.SCHLUCK[wort++ % R.SCHLUCK.length]}` : R.SCHLUCK[wort++ % R.SCHLUCK.length], 4); erste(); return; }
    if (!e.neu) { sage(`<b>${h.name}.</b> ${h.fakt}`, 7); return; } if (e.lohn) ich.geld?.verdiene(e.lohn); w.zeigBlatt(`Sammelbuch, Brunnen ${R.anzahl(s.b)} von ${nB}`, h.name, h.fakt + (e.voll ? ` Das waren alle ${nB}. Der Brunnenmeister legt ${franken(R.LOHN.seite)} drauf und zieht den Hut.` : ''), ); w.ton_()?.tier?.('stempel', pos.x, pos.y, pos.z); erste(); }
  /** Erst nach dem ersten Schluck erklärt eine Nachricht, worum es geht */
  const erste = () => { if (!s.post) post = 9; };

  // ---------- Aussicht
  const ort = q => { q.y ??= groundAt(q.x, q.z) ?? undefined; return q.y; };
  function schaue(q) { A = { q, i: 0, t: 0, T: 0, ego: fig.s.ego, pause: 0 }; fig.s.ego = true; document.body.classList.add('aussicht'); zeig(); w.knopf?.(); }
  function zeig() { const z = R.ZIELE[A.q.such[A.i]]; tafel.hidden = mitte.hidden = false; tk.textContent = A.pause > 0 ? z.name : 'Such mit dem Blick'; tt.textContent = A.pause > 0 ? z.da : z.such; tp.replaceChildren(...A.q.such.map((_, i) => el('i', i < A.i || i === A.i && A.pause > 0 ? 'da' : ''))); }
  function weg() { if (!A) return; fig.s.ego = A.ego; A = null; document.body.classList.remove('aussicht'); tafel.hidden = mitte.hidden = true; w.knopf?.(); }
  function schauStep(dt) { A.T += dt; if (D2(pos.x - A.q.x, pos.z - A.q.z) > 9 || w.beschaeftigt()) { weg(); sage('Die Aussicht bleibt hier. Komm einfach wieder.', 4); return; }
    if (A.pause > 0) { if ((A.pause -= dt) <= 0) { if (++A.i >= A.q.such.length) fertig(); else zeig(); } return; }
    const z = R.ZIELE[A.q.such[A.i]]; cam.updateMatrixWorld(); v.set(z.x, z.y - 5, z.z).project(cam); const drauf = v.z < 1 && R.getroffen(v.x, v.y, cam.aspect); mitte.classList.toggle('nah', drauf); A.t = drauf ? A.t + dt : Math.max(0, A.t - dt * 2); if (A.t > .55) { A.t = 0; A.pause = 3.4; mitte.classList.remove('nah'); w.ton_()?.tier?.('klack', pos.x, pos.y, pos.z); navigator.vibrate?.(18); zeig(); } }
  function fertig() { const q = A.q; weg(); const e = R.geschaut(s, q.id); merke(); ich.melde?.('aussicht', q.id); if (!e.neu) { sage(`<b>${q.name}.</b> Immer noch schön.`, 4); return; } ich.geld?.verdiene(e.lohn); w.ton_()?.tier?.('stempel', pos.x, pos.y, pos.z); w.zeigBlatt(`Sammelbuch, Aussicht ${R.anzahl(s.a)} von ${nA}`, q.name, `Alles gefunden, was man von hier sehen muss.${e.voll ? ` Und das war die letzte: ${franken(R.LOHN.seite)} vom Verkehrsverein, der dich jetzt am liebsten anstellen würde.` : ''}`); erste(); }

  // ---------- Anschluss an auftraege.js
  const darf = () => !trinkt && !w.hr?.an && !w.L() && !w.beschaeftigt() && !w.bahn()?.an && !w.bad()?.an && !fig.s.sitz && !w.gast()?.an;
  function punkte() { if (A) return [{ x: pos.x, y: pos.y - 1.7, z: pos.z, r: 3, was: 'Genug gesehen', tun: weg }]; const l = []; if (!darf()) return l; const q = w.welt_()?.nahe(pos.x, pos.z, 1.5); if (q) l.push({ x: q.x, y: pos.y - 1.7, z: q.z, r: q.r + 1.5, was: q.held && !s.b[q.held.id] ? 'Trinken' : 'Schluck Wasser', tun: () => trink(q) });
    for (const a of R.AUSSICHTEN) if (D2(a.x - pos.x, a.z - pos.z) < 5.5 && Math.abs((ort(a) ?? pos.y - 1.7) + 1.7 - pos.y) < 2) l.push({ x: a.x, y: pos.y - 1.7, z: a.z, r: 5.5, was: 'Aussicht geniessen', tun: () => schaue(a) }); return l; }
  function step(dt) { if (folgt) { if (w.hr.an?.S) trinkt = .4; else { folgt = false; was = null; } } if (trinkt > 0 && (trinkt -= dt) <= .9 && was && !folgt) geschluckt(); if (trinkt < 0) trinkt = 0; if (A) schauStep(dt); if (post > 0 && !A && !w.rede() && (post -= dt) <= 0) { s.post = 1; merke(); w.schreibt?.('brunnen', `Grüezi! Heiri, Brunnemeister. Ich ha gseh, wie Si trunke händ. Sehr guet! ${nB} berüemti Brünne und ${nA} schöni Ussichte hät d Stadt, alli Rätsel stönd im Sammelbuech.`, [['Sammelbuch öffnen', 'app', 'Sammelbuch']], 'brunnen_neu', `Guten Tag! Heiri, Brunnenmeister. Ich habe gesehen, wie Sie getrunken haben. Sehr gut! ${nB} berühmte Brunnen und ${nA} schöne Aussichten hat die Stadt, alle Rätsel stehen im Sammelbuch.`); } }
  /** Alles für die Seite im Handy */
  const buch = () => ({ brunnen: R.HELDEN.map((h, i) => ({ id: h.id, nr: i + 1, da: !!s.b[h.id], name: h.name, text: s.b[h.id] ? h.fakt : h.raet, wo: h.wo, hilfe: !!s.h[h.id], x: h.x, z: h.z })), aussicht: R.AUSSICHTEN.map((a, i) => ({ id: a.id, nr: i + 1, da: !!s.a[a.id], name: a.name, text: s.a[a.id] ? 'Gesehen: ' + a.such.map(k => R.ZIELE[k].name).join(', ') + '.' : a.wo, wo: null, hilfe: true, x: a.x, z: a.z })), andere: s.andere.length, lohn: R.LOHN, hilf(id) { s.h[id] = 1; merke(); } });
  const naechste = l => l.reduce((a, b) => D2(a.x - pos.x, a.z - pos.z) <= D2(b.x - pos.x, b.z - pos.z) ? a : b);
  const wohin = k => { if (k === 'brunnen') { const l = (w.welt_()?.alle || []).filter(q => !q.held && !s.andere.includes(`${Math.round(q.x)}_${Math.round(q.z)}`)); if (!l.length) return null; const q = naechste(l); return { x: q.vorn[0], z: q.vorn[1], name: 'Brunnen' }; } const o = R.AUSSICHTEN.filter(a => !s.a[a.id]), a = naechste(o.length ? o : R.AUSSICHTEN); return { x: a.x, z: a.z, name: a.name }; };
  return { reihe: [], da: () => [], traegt: () => null, punkte, ziele: () => [], step, zeichne() { }, beginnt() { }, liste: () => [], aufgeben: weg, get an() { return A; }, get s() { return s; }, buch, wohin, trink, schaue, weg, R };
}
