// Heute in Zürich: schaut zu, was man tut, zählt es den drei Aufgaben des Tages zu und meldet, was geschafft ist. Regeln in heuteregeln.js
import * as H from './heuteregeln.js';
import { MOTIVE } from './fotos.js';
const klemm = (v, a, b) => Math.min(b, Math.max(a, v)), D = Math.hypot;

/** w: { volk, pos, ctl, fig, geld, franken, auf(), fz(), bahn(), rundi(), ziele, tel(), frei, neu(): Einstieg läuft, jetzt(): Date } */
export function heute(w) {
  const { volk, pos, ctl, fig } = w, ich = volk.ich, jetzt = w.jetzt || (() => new Date());
  let s = H.leer(); try { s = H.lade(JSON.parse(localStorage.getItem('heute'))); } catch { }
  const merke = () => { try { localStorage.setItem('heute', JSON.stringify(s)); } catch { } }; s = H.aufTag(s, H.tagVon(jetzt()));
  let T = 0, prueft = 0, sichert = 0, vx = pos.x, vz = pos.z, war = '', halt = null, ruhe = 0, begruesst = false, klatscht = 0, schon = new WeakMap(); const melden = [];

  /** Ein Ereignis aus dem Spiel. was: siehe GRUPPEN, bei: was genau, m: wie viel, wer: Mensch oder Tier, zählt am selben Tag nur einmal */
  function melde(was, bei, m = 1, wer) {
    if (wer) { const k = was + s.tag; if (schon.get(wer) === k) return; schon.set(wer, k); }
    if (bei === undefined && (was === 'gruezi')) bei = H.heute(s).filter(a => a.was === was && D(a.x - pos.x, a.z - pos.z) < a.r).map(a => a.bei);
    const vor = s, [o, da] = H.zaehle(s, was, bei, m); s = o; if (!da.length) return; sichert = Math.max(sichert, 1);
    for (const e of da) { if (e.fertig) { w.geld.verdiene(e.a.lohn + (e.woche ? H.WOCHENLOHN : 0)); melden.push(e); ruhe = Math.max(ruhe, 1.4); sichert = 9; }
      else if (!e.a.ein && e.a.n > 1) melden.push(e); else if (e.a.ein === 'm' && vor.hat[e.g] < e.a.n / 2 && e.hat >= e.a.n / 2) melden.push({ ...e, halb: true }); }
    while (melden.length > 1 && !melden[0].fertig) melden.shift(); } // überholte Zwischenstände weglassen

  /** Erst reden, wenn sonst niemand redet: nach dem Gespräch, nach der Schlusstafel, nicht im Handy */
  function zeig() { const A = w.auf(); if (!melden.length || ruhe > 0 || A.rede || !document.getElementById('fertig').hidden || w.tel()?.offen || ich.polizei?.F?.phase && ich.polizei.F.phase !== 'ruhe') return; const e = melden.shift();
    if (e.fertig && (e.tag || e.woche)) { A.zeigBlatt(e.woche ? 'Diese Woche' : 'Heute in Zürich', e.woche ? 'Sechs Sachen geschafft' : 'Drei von drei', e.woche ? `Dafür gibt es Fr. ${w.franken(H.WOCHENLOHN)} obendrauf. Ab Montag zählt es neu, und bis dahin darfst du trotzdem weitermachen.` : H.LOB[s.tag % H.LOB.length]); ruhe = 9; }
    else if (e.fertig) { A.sage(`Heute erledigt: <b>${e.a.t}</b>, Fr. ${w.franken(e.a.lohn)}`, 5); ruhe = 5; } else { A.sage(`<b>${e.a.t}</b>, ${H.einheit(e.a, e.hat)}`, 2.6); ruhe = 1.2; } }

  function beobachte(dt) {
    const b = w.bahn()?.an, f = w.fz()?.an, weg = D(pos.x - vx, pos.z - vz), art = b ? b.f ? 'zug' : b.fahr ? 'dienst' : 'tram' : f ? f.art : ctl.fly || ich.raum?.drin || fig.s.sitz ? '' : 'fuss';
    if (art === war && weg > .02 && weg < 45 * dt + 1) { if (art === 'zug' || art === 'velo' || art === 'boot' || art === 'fuss') melde(art, undefined, weg); } vx = pos.x; vz = pos.z;
    if (art !== war) halt = null; if (art === 'tram') { const h = b.halt || ''; if (h && h !== halt && halt !== null) melde('halte'); if (h || halt === null) halt = h; } war = art;
    for (const a of H.heute(s)) { if (a.was === 'ort' && art === 'fuss' && D(a.x - pos.x, a.z - pos.z) < a.r) melde('ort', a.bei); else if (a.was === 'sitzen' && fig.s.sitz?.ph === 'da' && D(a.x - pos.x, a.z - pos.z) < a.r) melde('sitzen', a.bei, dt); else if (a.was === 'applaus') { const h = naechster(volk.ich.platz?.W?.handel?.filter(q => q[0] === 'musik').map(q => ({ x: q[1], z: q[2] }))); klatscht = h && D(h.x - pos.x, h.z - pos.z) < 9 && /klatsch|jubeln/.test(fig.s.akt?.c || '') ? klatscht + dt : 0; if (klatscht > 1.2) melde('applaus'); } } }

  const naechster = l => l?.length ? l.reduce((a, b) => D(a.x - pos.x, a.z - pos.z) <= D(b.x - pos.x, b.z - pos.z) ? a : b) : null;
  /** Nächster Stand dieser Art, lieber einer, der gerade offen hat */
  const stand = k => { const P = ich.platz, l = (P?.W?.handel || []).filter(q => q[0] === k), o = l.filter(q => P.offen(q)); return naechster((o.length ? o : l).map(q => ({ x: q[1], z: q[2] }))); };
  /** Ist der Stand gerade zu, sagt die Seite, warum und bis wann */
  const uhr = h => h % 1 ? `${Math.floor(h)}.${String(Math.round(h % 1 * 60)).padStart(2, '0')}` : String(h);
  function hinweis(a) { if (!a.wo?.startsWith('stand:')) return ''; const P = ich.platz, l = (P?.W?.handel || []).filter(q => q[0] === a.wo.slice(6) && q.wer), h = ich.stunde % 24, z = l.find(q => q.wer.zeit)?.wer.zeit; if (!l.length || l.some(q => (!q.wer.zeit || h > q.wer.zeit[0] && h < q.wer.zeit[1]) && P.offen({ wer: { ...q.wer, da: undefined, weg: undefined, 9: q.wer[9] } }))) return ''; return z && !(h > z[0] && h < z[1]) ? `Jetzt zu. Offen von ${uhr(z[0])} bis ${uhr(z[1])} Uhr.` : 'Jetzt regnet es. Danach geht es weiter.'; }
  /** Wohin für diese Aufgabe? null, wenn es überall geht */
  function wohin(a) {
    const A = w.auf(), mit = (q, n) => q && { x: q.x, z: q.z, name: n || a.name || a.t }, art = a.wo || '';
    if (a.motiv) { const m = MOTIVE.find(q => q[0] === a.motiv); return m && w.frei({ x: m[2] + (m[2] > pos.x ? -1 : 1) * 2, z: m[4], name: m[1] }); }
    if (a.x !== undefined) return w.frei(mit(a)); if (!art) return null;
    if (art.startsWith('rundi:')) return mit(w.rundi()?.liste().find(r => r.id === art.slice(6))?.ort);
    if (art.startsWith('stand:')) return mit(stand(art.slice(6)));
    if (art === 'brunnen' || art === 'aussicht') return A.sammel?.wohin(art) || null; if (art === 'velo') return w.ziele.velo(); if (art === 'cafe') return w.ziele.cafe(); if (art === 'hb') return { x: -112.3, z: -600.1, name: 'Hauptbahnhof' };
    if (art === 'boot') return mit(naechster(volk.D.boot.filter(q => !q.weg).map(q => ({ x: q[0], z: q[2] }))), 'Boote'); if (art === 'tram') return mit(naechster(w.halte()), 'Haltestelle');
    return mit(A.jobs.flatMap(j => j.liste()).find(q => q.id === art)?.ort); }

  function step(dt) {
    if (ctl.menu) { vx = pos.x; vz = pos.z; return; } T += dt; if (ruhe > 0) ruhe -= dt;
    if ((prueft += dt) >= .25) { beobachte(prueft); prueft = 0; if (T > 6 && !w.neu()) { zeig(); gruss(); } }
    if (sichert > 0 && (sichert > 8 || (sichert += dt) > 6)) { sichert = 0; merke(); } }
  /** Neuer Tag: einmal kurz sagen, was es Neues gibt. Beim ersten Mal erklärt es eine Nachricht */
  function gruss() { const n = H.tagVon(jetzt()), A = w.auf(); if (n > s.tag) { s = H.aufTag(s, n); merke(); begruesst = false; melden.length = 0; } if (begruesst || T < 20 || w.lose?.() || A.rede || A.z.laufend || A.jobs.some(j => j.an) || w.rundi()?.an || w.tel()?.offen || melden.length || !document.getElementById('fertig').hidden) return; begruesst = true; if (ruhe > 0) return;
    if (w.tel()?.schreibt('stadt', 'Neu jeden Tag: drei kleine Sachen in der Stadt, für alle dieselben. Mach sie, wenn du Lust hast. Was liegen bleibt, ist nicht schlimm.', [['Heute ansehen', 'app', 'Heute']], 'heute_neu')) return;
    if (!s.hat.some(v => v > 0) && s.gruesst !== s.tag) { s = { ...s, gruesst: s.tag }; A.sage(`<b>${H.DATUM(s.tag)}.</b> ${H.spruch(s.tag)}`, 6); ruhe = 6; } }
  ich.melde = melde; if (ich.begegnung) ich.begegnung.ich.zurueck = m => melde('zurueck', undefined, 1, m);
  return { melde, step, wohin, get s() { return s; }, set s(v) { s = v; merke(); }, get l() { return H.heute(s).map((a, g) => ({ ...a, g, hat: s.hat[g], da: s.hat[g] >= a.n, noch: H.einheit(a, s.hat[g]), hinweis: s.hat[g] >= a.n ? '' : hinweis(a), getauscht: !!s.statt[g], teil: klemm(s.hat[g] / a.n, 0, 1) })); }, tausche(g) { s = H.tausche(s, g); merke(); }, datum: () => H.DATUM(s.tag), spruch: () => H.spruch(s.tag), woche: () => ({ n: s.n, ziel: H.WOCHENZIEL, voll: !!s.voll, lohn: H.WOCHENLOHN, wochen: s.wochen }), melden };
}
