// Aufträge beim Gehen finden: Zeichen über der Person, Zuruf, Fund mit Ton, Kreise auf der Karte. Regeln: entdeckenregeln.js
import * as THREE from 'three';
import { WEGE, ALLE, ZAHL, weg, lade, bekannt, unentdeckt, kreis } from './entdeckenregeln.js';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), D2 = Math.hypot;

/** Das Zeichen: runde Marke mit Ausrufezeichen und Spitze nach unten. voll: schon bekannt */
function bild(voll) { const c = document.createElement('canvas'); c.width = 128; c.height = 160; const x = c.getContext('2d');
  const form = r => { x.beginPath(); x.arc(64, 64, r, .72 * Math.PI, .28 * Math.PI); x.lineTo(64, 64 + r * 1.5); x.closePath(); };
  form(58); x.fillStyle = '#0b1a2b'; x.fill(); form(48); x.fillStyle = voll ? '#ffe2b8' : '#ffb454'; x.fill();
  x.fillStyle = '#0b1a2b'; x.beginPath(); x.moveTo(53, 30); x.lineTo(75, 30); x.lineTo(70, 72); x.lineTo(58, 72); x.closePath(); x.fill(); x.beginPath(); x.arc(64, 86, 9, 0, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

/** w: Werkzeuge aus auftraege.js, offen(): [{ id, x, y, z, wo }] aller Kapitel, die man jetzt beginnen könnte */
export function entdecken(w) {
  const { scene, pos, cam, ctl, block, W, H, volk, name, unter, sage, ton } = w;
  let s = lade(null); try { s = lade(JSON.parse(localStorage.getItem('entdeckt') || 'null')); } catch { }
  const merke = () => { try { localStorage.setItem('entdeckt', JSON.stringify(s)); } catch { } }, post = id => !!w.post?.(id), z = () => w.z();
  const bilder = [bild(false), bild(true)], Z = new Map(), P = new THREE.Vector3();
  const marke = k => { let q = Z.get(k); if (q) return q; const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: bilder[0], transparent: true, depthWrite: false, fog: false, toneMapped: false })); o.center.set(.5, 0); o.visible = false; o.renderOrder = 4; scene.add(o); q = { o, k: 0, rufT: 0, blasT: 0, gruss: 0 }; Z.set(k, q); return q; };
  let liste = [], T = 0, neuT = 0, sichtT = 0;
  const weiss = k => bekannt(s, z(), k, post);
  /** Steht kein Haus dazwischen? Im Süden gibt es dieses Raster nicht, dort zählt nur der Abstand */
  function frei(x, zz) { const n = Math.ceil(D2(x - pos.x, zz - pos.z)); for (let i = 1; i < n; i++) { const X = pos.x + (x - pos.x) * i / n, Y = pos.z + (zz - pos.z) * i / n; if (Math.abs(X) >= W / 2 - 1 || Math.abs(Y) >= H / 2 - 1) continue; if (block[Math.floor((H / 2 - Y) * 2) * W * 2 + Math.floor((X + W / 2) * 2)] > 230) return false; } return true; }
  function gefunden(k, id, q) { if (s.gseh[k]) return; const neu = !weiss(k); s.gseh[k] = 1; merke(); neuT = 0; if (!neu) return; ton('stempel', { g: .25 }); sage(`<b>${q.wo?.name ? `${q.wo.name} braucht Hilfe.` : 'Hier braucht jemand Hilfe.'}</b> ${unter[id]}. Der Ort steht jetzt auf deiner Karte.`, 6); }
  /** Die Person schaut, winkt und ruft. Einmal je Begegnung */
  function zuruf(k, q, m) { m.rufT = 75; m.blasT = 4.2; /* die Blase ersetzt das Zeichen so lange */ const p = q.wo; if (!p?.e) return; m.blase ??= { get X() { return p.e[1]; }, get Z() { return p.e[3]; }, get y() { return p.e[2]; } }; volk.ich.sagt?.(m.blase, WEGE[k].ruf); if (!/^sitz|geige|trag/.test(p.clip) && volk.V_.clips.winken) { p.e[5] = 'winken'; m.gruss = 2.4; m.p = p; } }
  /** still: gerade soll nichts stören (Gespräch, Auftrag, Menü) */
  function step(dt, still) { T += dt; neuT += dt; const an = new Set(), rollt = w.rollt(), tief = (sichtT -= dt) <= 0; if (tief) sichtT = .3;
    for (const m of Z.values()) { m.rufT -= dt; m.blasT -= dt; if (m.gruss > 0 && ((m.gruss -= dt) <= 0 || w.rede())) { m.gruss = 0; if (m.p.e[5] === 'winken') m.p.e[5] = m.p.clip; } }
    if (!still) for (const q of liste) { const k = weg(q.id); if (!k) continue; const m = marke(k), e = D2(q.x - pos.x, q.z - pos.z), d = D2(q.x - cam.position.x, q.z - cam.position.z), voll = weiss(k); if (d > ZAHL.sicht + 20 || !voll && WEGE[k].art === 'handy' /* meldet sich noch */) continue; an.add(k);
      m.o.position.set(q.x, q.y + .12 + Math.sin(T * 2.2 + q.x) * .05, q.z); const g = klemm(.62, 11, d * (w.mobil ? .078 : .062)); m.o.scale.set(g * .8, g, 1); m.o.updateMatrix(); /* ruhen() schaltet die Automatik ab */ m.ziel = m.blasT > 0 ? 0 : klemm(0, 1, (ZAHL.sicht - d) / 20); const b = bilder[voll ? 1 : 0]; if (m.o.material.map !== b) m.o.material.map = b;
      if (!tief || Math.abs(pos.y - 1.7 - q.y + 2.15) > 9) continue; P.set(q.x, q.y, q.z).project(cam); const siehtMan = P.z < 1 && Math.abs(P.x) < .95 && Math.abs(P.y) < 1.1;
      if (e < ZAHL.entdeckt && !s.gseh[k] && siehtMan && frei(q.x, q.z)) gefunden(k, q.id, q); if (e < ZAHL.ruf && m.rufT <= 0 && !rollt && siehtMan && frei(q.x, q.z)) zuruf(k, q, m); }
    for (const [k, m] of Z) { m.k += ((an.has(k) ? m.ziel : 0) - m.k) * Math.min(1, dt * 6); m.o.visible = m.k > .02; m.o.material.opacity = m.k; } }
  /** Grosse Karte: ein Kreis, in dem jemand wartet. Genauer weiss man es erst, wenn man dort war */
  function aufKarte(x, sk) { if (z().laufend) return; for (const q of w.orte()) { const k = weg(q.id); if (!k || WEGE[k].art !== 'stadt' || weiss(k)) continue; const [X, Y, r] = kreis(k, q.x, q.z); x.beginPath(); x.arc(X, Y, r, 0, 7); x.fillStyle = '#ffb4543a'; x.fill(); x.setLineDash([10 / sk, 8 / sk]); x.lineWidth = 3 / sk; x.strokeStyle = '#ffb454'; x.stroke(); x.setLineDash([]); x.font = `900 ${30 / sk}px Archivo,Arial`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 6 / sk; x.strokeStyle = '#0b1a2b'; x.strokeText('!', X, Y); x.fillStyle = '#ffb454'; x.fillText('!', X, Y); x.textBaseline = 'alphabetic'; } }
  return { step, aufKarte, weiss: id => !weg(id) || weiss(weg(id)), set liste(l) { liste = l; }, get liste() { return liste; }, get s() { return s; }, get neuT() { return neuT; }, set post(f) { w.post = f; }, /** Alte Spielstände: Wer sich schon gemeldet hat, bleibt bekannt */ uebernimm() { for (const k of ALLE) if (weiss(k)) s.gseh[k] = 1; merke(); }, rest: () => unentdeckt(s, z(), post), merkeGesehen(k) { s.gseh[k] = 1; merke(); }, Z };
}
