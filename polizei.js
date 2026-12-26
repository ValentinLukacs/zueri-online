// Polizei, die Regeln ohne Bild: Bussen, was als Verstoss zählt, der Ablauf von Anhalten, Flucht, Suche und Kontrolle, und wie ein Streifenwagen lenkt.
// Ohne Waffen und ohne Kampf (Entscheid Valentin 26.12.2026). Prüfbar mit node. Welt, Wagen und Personen stehen in streife.js.
// Zu mehreren: Der Server führt je Person eine Fahndung; dieselben Zahlen, andere sehen Wagen und Blaulicht.
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), winkel = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Schweizer Ordnungsbussen innerorts (OBV, 40, 120, 250 Franken; Rotlicht 250), im Spiel zehnmal kleiner. Beträge in Rappen, 3 km/h Toleranz */
export const TOLERANZ = 3, ROT = 2500, FAHRVERBOT = 1000, UNFALL = 2000, FLUCHT = 3000, RASER = 25;
export function tempoBusse(v, limit) { const u = Math.floor(v - TOLERANZ) - limit; if (u < 1) return null; return { ueber: u, rappen: u <= 5 ? 400 : u <= 10 ? 1200 : u <= 15 ? 2500 : u <= RASER ? 4000 : 6000 }; }
export const NAME = { tempo: 'Zu schnell gefahren', rot: 'Bei Rot gefahren', verbot: 'Hier dürfen keine Autos fahren', unfall: 'Angefahren und weitergefahren', wagen: 'Streifenwagen ausgeliehen' };
export const STUFEN = [null, { wagen: 1, suche: 13 }, { wagen: 2, suche: 18 }, { wagen: 3, suche: 24 }];
/** Zeiten in Sekunden, Abstände in Metern */
export const Z = { mild: 11, weit: 85, verloren: 2.2, gesehen: .35, stellen: 1.9, nahWagen: 9.5, nahFuss: 1.7, fuss: .55, stufe2: 40, stufe3: 95, ruhe: 14 };

/** Eine Fahndung. phase: ruhe, halt (ein Wagen will dich anhalten), flucht, suche, kontrolle */
export function fahndung() {
  const f = { phase: 'ruhe', stufe: 0, t: 0, akte: [], blind: 0, sah: 0, gestellt: 0, ort: null, rest: 0, schon: 0, weg: 0, dauer: 0 };
  const phase = p => { f.phase = p; f.t = 0; f.blind = f.sah = f.gestellt = 0; };
  /** Verstoss, den jemand gesehen hat. Gibt 'neu' zurück, wenn deswegen eine Fahndung beginnt */
  f.verstoss = (art, rappen, stufe = 1) => { if (f.schon > 0 || f.phase === 'kontrolle') return null; const alt = f.akte.find(a => a.art === art); if (alt) alt.rappen = Math.max(alt.rappen, rappen); else f.akte.push({ art, rappen }); if (f.phase === 'ruhe') { f.stufe = stufe; f.dauer = 0; f.weg = 0; phase(stufe > 1 ? 'flucht' : 'halt'); return 'neu'; } f.stufe = Math.max(f.stufe, stufe); return null; };
  f.summe = () => f.akte.reduce((s, a) => s + a.rappen, 0);
  f.ende = () => { const a = f.akte, d = f.dauer, s = f.stufe; phase('ruhe'); f.akte = []; f.stufe = 0; f.schon = Z.ruhe; f.ort = null; return { akte: a, dauer: d, stufe: s }; };
  /** e: { sicht, wagen (Abstand), fuss (Abstand der Person zu Fuss), v, faehrt, x, z }. Gibt ein Ereignis zurück: flucht, verstaerkung, suche, entdeckt, entwischt, gestellt */
  f.step = (dt, e) => {
    if (f.schon > 0) f.schon -= dt; if (f.phase === 'ruhe' || f.phase === 'kontrolle') return null; f.t += dt; f.dauer += dt; if (e.sicht || !f.ort || f.phase !== 'suche' && f.blind < Z.verloren) f.ort = { x: e.x, z: e.z };
    // Gestellt: neben dem Wagen angehalten oder zu Fuss eingeholt. Geht in jeder Phase, in der man gesehen wird
    const still = e.sicht && e.v < 1.3 && e.wagen < Z.nahWagen, hand = !e.faehrt && e.fuss < Z.nahFuss; f.gestellt = still || hand ? f.gestellt + dt : Math.max(0, f.gestellt - dt * 2); if (f.gestellt > (hand ? Z.fuss : Z.stellen)) { phase('kontrolle'); return 'gestellt'; }
    if (f.phase === 'halt') { if (e.wagen < 32) f.weg += e.v * dt; if (f.weg > Z.weit && f.t > 5 || f.weg > 30 && f.t > Z.mild * 2) { f.akte.push({ art: 'flucht', rappen: FLUCHT }); phase('flucht'); return 'flucht'; } if (!e.sicht) { f.blind += dt; if (f.blind > 6) { f.rest = STUFEN[1].suche * .7; phase('suche'); return 'suche'; } } else f.blind = 0; return null; }
    const stufe = f.dauer > Z.stufe3 ? 3 : f.dauer > Z.stufe2 ? 2 : 1; let was = null; if (f.phase === 'flucht' && stufe > f.stufe) { f.stufe = stufe; was = 'verstaerkung'; }
    if (f.phase === 'flucht') { f.blind = e.sicht ? 0 : f.blind + dt; if (f.blind > Z.verloren) { f.rest = STUFEN[f.stufe].suche; phase('suche'); return 'suche'; } return was; }
    f.sah = e.sicht ? f.sah + dt : 0; if (f.sah > Z.gesehen) { phase('flucht'); return 'entdeckt'; } f.rest -= dt; if (f.rest <= 0) return 'entwischt'; return null; };
  return f; }

/** Radius der Suche: beginnt eng und wächst, denn die Streife weiss immer weniger */
export const kreis = f => f.phase === 'suche' ? 45 + (STUFEN[f.stufe || 1].suche - f.rest) * 3.2 : 0;

// ---------- Fahren: probiert elf Lenkwinkel, rechnet jeden gut eine Sekunde voraus und nimmt den besten freien Weg
const LENK = [0, -.12, .12, -.28, .28, -.5, .5, -.75, .75, -1, 1];
/** c: { x, z, dx, dz, v, lenk }, ziel: { x, z } Punkt vor dem Wagen, soll: Tempo, zu(x,z,r): Hindernis? */
export function lenke(c, ziel, soll, dt, zu) {
  /* Eingeklemmt zwischen Randstein und Topf: im Schritttempo dem freien Wegfeld nach, bis wieder Platz ist */
  if (c.fest > 1.6 && c.pfad?.length > 4) c.befreit = 7; if (c.befreit > 0 && c.pfad) { const q = voraus(c.pfad, c.x, c.z, 2.2), a = Math.atan2(c.dz, c.dx), b = winkel(Math.atan2(q.z - c.z, q.x - c.x) - a), l = Math.hypot(q.x - c.x, q.z - c.z) || 1, w = a + klemm(-1.3 * dt, 1.3 * dt, b), v = Math.abs(b) > 1 ? .7 : 2.6; c.v = v; c.fest = c.zurueck = c.wende = 0; c.lenk = klemm(-1, 1, b); c.dx = Math.cos(w); c.dz = Math.sin(w); c.x += (q.x - c.x) / l * v * dt; c.z += (q.z - c.z) / l * v * dt; c.befreit -= v * dt; return c; }
  const qx = ziel.x - c.x, qz = ziel.z - c.z, hinter = Math.abs(winkel(Math.atan2(qz, qx) - Math.atan2(c.dz, c.dx))) > 1.75 && qx * qx + qz * qz > 9; if (hinter) soll = Math.min(soll, 3.4); /* wenden in mehreren Zügen */ c.fest = Math.abs(c.v) < .3 && soll > 2 ? (c.fest || 0) + dt : 0;
  if (c.zurueck > 0) { c.zurueck -= dt; const hinten = zu(c.x - c.dx * 3.1, c.z - c.dz * 3.1); c.v += klemm(-6 * dt, 6 * dt, (hinten ? 0 : -3) - c.v); if (hinten && Math.abs(c.v) < .1) c.zurueck = 0; return fahr(c, dt, -(c.wende || Math.sign(c.dx * qz - c.dz * qx))); }
  if (!hinter) c.wende = 0; else if (c.v < 4.2) { const arm = s => { let x = c.x, z = c.z, a = Math.atan2(c.dz, c.dx), n = 0; for (; n < 8; n++) { a += s * .55 / 5.2; x += Math.cos(a) * .55; z += Math.sin(a) * .55; if (zu(x + Math.cos(a) * 1.45, z + Math.sin(a) * 1.45)) break; } return n; }; if (!c.wende) { const l = arm(1), r = arm(-1); c.wende = l === r ? Math.sign(c.dx * qz - c.dz * qx) || 1 : l > r ? 1 : -1; } const n = arm(c.wende); if (n < 2) { c.zurueck = 1.6; c.v = Math.min(c.v, .5); } else c.v += klemm(-8 * dt, 4 * dt, Math.min(3.4, .8 + n * .6) - c.v); return fahr(c, dt, c.wende); }
  const v = Math.max(2.5, c.v), kmax = Math.min(1 / 5.2, 8.5 / (v * v)), T = klemm(.75, 1.5, 7 / v), N = 7; let best = null, bw = 1e9, frei = 0;
  for (const s of LENK) { let x = c.x, z = c.z, a = Math.atan2(c.dz, c.dx), n = 0; const k = s * kmax, l = v * T / N; for (; n < N; n++) { a += k * l; const dx = Math.cos(a), dz = Math.sin(a); x += dx * l; z += dz * l; if (zu(x + dx * 1.45, z + dz * 1.45) || zu(x - dx * 1.2, z - dz * 1.2)) break; }
    const zx = ziel.x - x, zz = ziel.z - z, d = Math.hypot(zx, zz), dreh = Math.abs(winkel(Math.atan2(zz, zx) - a)), w = d + dreh * 3.2 + (N - n) * 5.5 + Math.abs(s - (c.lenk || 0)) * .7; if (w < bw) { bw = w; best = s; frei = n; } }
  const brems = frei >= N ? 99 : Math.max(0, frei - (hinter ? .5 : 1)) * v * T / N, vs = Math.min(soll, Math.sqrt(2 * 6 * brems), Math.sqrt(8.5 / Math.max(.004, Math.abs(best) * kmax)) + 1); c.v += klemm(-8 * dt, 4.6 * dt, vs - c.v); if (c.v < 0) c.v = Math.min(0, c.v + 6 * dt);
  c.klemmt = frei < 3 && c.v < .8 && soll > 2 ? (c.klemmt || 0) + dt : 0; if (c.klemmt > .45) { c.zurueck = 1.5; c.klemmt = 0; } return fahr(c, dt, best); }
function fahr(c, dt, s) { c.lenk = (c.lenk || 0) + (s - (c.lenk || 0)) * Math.min(1, dt * 7); const k = c.lenk * Math.min(1 / 5.2, 8.5 / Math.max(6, c.v * c.v)), a = Math.atan2(c.dz, c.dx) + k * c.v * dt; c.dx = Math.cos(a); c.dz = Math.sin(a); c.x += c.dx * c.v * dt; c.z += c.dz * c.v * dt; return c; }
/** Punkt auf einem Weg, m Meter vor der Stelle, die am nächsten liegt; dazu die Biegung auf den nächsten 30 m */
export function voraus(l, x, z, m) { let b = 0, bd = 1e9; for (let i = 0; i < Math.min(l.length, 40); i++) { const d = (l[i][0] - x) ** 2 + (l[i][1] - z) ** 2; if (d < bd) { bd = d; b = i; } } let i = b, s = 0; while (i + 1 < l.length && s < m) { s += Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]); i++; } let bieg = 0, w = null, r = 0; for (let j = b; j + 2 < l.length && r < 30; j += 2) { const a = Math.atan2(l[j + 2][1] - l[j][1], l[j + 2][0] - l[j][0]); if (w !== null) bieg = Math.max(bieg, Math.abs(winkel(a - w)) / (1 + r / 14)); w = a; r += Math.hypot(l[j + 2][0] - l[j][0], l[j + 2][1] - l[j][1]); } return { x: l[i][0], z: l[i][1], bieg }; }

/** Wohin und wie schnell: dem Wegfeld nach, bei Sicht aus der Nähe direkt, mit Abstand zum Ziel. von(c): Weg als Punkte oder null */
export function jage(c, p, ort, phase, dt, von) { const dO = Math.hypot(c.x - ort.x, c.z - ort.z); if ((c.pfadT = (c.pfadT || 0) - dt) < 0) { c.pfadT = .3 + (c.k || 0) % 3 * .07; const n = von?.(c), l = c.pfad?.[c.pfad.length - 1]; if (n) c.pfad = n; else if (l && Math.hypot(l[0] - c.x, l[1] - c.z) < 6) c.pfad = null; }
  const z = c.sieht && dO < 14 || !c.pfad ? { x: ort.x, z: ort.z, bieg: 0 } : voraus(c.pfad, c.x, c.z, 4.5 + c.v * .55); let soll = Math.min(dO > 60 ? 20.5 : 18.5, 6 + 15 * Math.max(0, 1 - z.bieg * .9)); const vp = p.art ? p.v : p.v * .8; if (dO < 42 && c.sieht) soll = Math.min(soll, Math.max(0, vp + (dO - (p.art === 'auto' ? 7.2 : 5.5)) * .75)); const ax = z.x - c.x, az = z.z - c.z, al = Math.hypot(ax, az) || 1, sn = c.dx * ax + c.dz * az > 0 ? Math.abs(c.dx * az - c.dz * ax) / al : 1; soll = Math.min(soll, Math.sqrt(8.5 * al / 2 / Math.max(.03, sn)) + .5); /* so schnell, wie die Kurve bis dort erlaubt */ if (phase === 'kontrolle') soll = Math.min(soll, dO > 8 ? 4 : 0); return [z, soll]; }

// ---------- Texte: Züritüütsch und Hochdeutsch. Höflich, trocken, nie grob
const nim = (l, k) => l[Math.floor(Math.abs(Math.sin(k * 12.9898 + 4.1) * 43758.5453) % 1 * l.length) % l.length];
export const GRUSS = k => nim([['Grüezi. Stadtpolizei Züri. Pressiert’s?', 'Grüezi. Stadtpolizei Zürich. Haben Sie es eilig?'], ['Grüezi mitenand. Wüssed Sie, wieso ich Sie aahalte?', 'Grüezi. Wissen Sie, warum ich Sie anhalte?'], ['Soo, guete Tag. Usswiis und Uusred, bitte.', 'So, guten Tag. Ausweis und Ausrede, bitte.']], k);
export const NACH = k => nim([['Das isch jetz aber e chlini Stadtrundfahrt gsi.', 'Das war jetzt aber eine kleine Stadtrundfahrt.'], ['Rüefed Sie s nächscht Mal aa, dänn mached mer en Termin.', 'Rufen Sie nächstes Mal an, dann machen wir einen Termin.'], ['Ich han extra min Kafi la stah.', 'Ich habe extra meinen Kaffee stehen lassen.']], k);
export const ZU_FUSS = k => nim([['Uff. Sie sind aber guet z Fuess.', 'Uff. Sie sind aber gut zu Fuss.'], ['Halt! Ich han d Schueh nöd für das aa.', 'Halt! Ich habe nicht die Schuhe dafür an.']], k);
export const MUEDE = k => nim(['Ich mag nüme …', 'Das isch mer z steil!', 'Ich han Fyrabig!'], k);
export const ABSCHIED = (k, offen) => offen ? ['Dä Räscht chömed mer überall ii. En schöne Tag.', 'Den Rest ziehen wir später ein. Einen schönen Tag.'] : nim([['Merci. En schöne Tag no, und langsam.', 'Danke. Einen schönen Tag noch, und langsam.'], ['Quittig isch im Handschuehfach. Ade.', 'Die Quittung liegt im Handschuhfach. Adieu.'], ['Bis zum nächschte Mal. Oder lieber nöd.', 'Bis zum nächsten Mal. Oder lieber nicht.']], k);
export const FUNK = { flucht: ['Dä haut ab!', 'Der haut ab!'], verstaerkung: ['Mir bruuched no öpper.', 'Wir brauchen noch jemanden.'], suche: ['Wo isch er ane?', 'Wo ist er hin?'], entdeckt: ['Da vorne!', 'Da vorne!'], entwischt: ['Also guet. Kafipause.', 'Also gut. Kaffeepause.'] };
