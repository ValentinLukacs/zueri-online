// Wofür man spart: das eigene Velo, das Plätzli in jedem Quartier und der Ruf, den man sich dort macht. Regeln ohne Bild, prüfbar mit node (pakete/pruefung/p87-regeln.mjs).
// Später entscheidet der Server dasselbe: Er kennt Preise, Stufen und was wem gehört. Nichts verfällt, niemand verliert Ansehen, weil er eine Weile weg war.
export const klemm = (a, b, x) => Math.max(a, Math.min(b, x));

// ---------- Das eigene Velo. Stufen der Gänge und Bremsen entsprechen den Werten 11 bis 16 im Spielkern (kern/src/fahren.rs)
export const VELO = [
  { id: 'velo', name: 'Dein eigenes Velo', preis: 4900, text: 'Occasion, frisch geputzt. Gehört dir, wartet vor deiner Haustür und kommt, wenn du rufst.' },
  { id: 'gang1', name: 'Dreigangnabe', preis: 2400, braucht: 'velo', text: 'Der dritte ist für die Ebene. Spitze 40 statt 36 km/h.' },
  { id: 'gang2', name: 'Kettenschaltung', preis: 4600, braucht: 'gang1', text: 'Dreissig Gänge, zwei davon brauchst du. Spitze 44 km/h, und sie zieht besser an.' },
  { id: 'brems', name: 'Scheibenbremsen', preis: 2200, braucht: 'velo', text: 'Steht deutlich früher, auch wenn es nass ist.' },
  { id: 'licht', name: 'Heller Scheinwerfer', preis: 1800, braucht: 'velo', text: 'Leuchtet nachts fast doppelt so weit. Du siehst die Tramschiene, bevor sie dich sieht.' },
  { id: 'korb', name: 'Korb am Lenker', preis: 2600, braucht: 'velo', text: 'Gut gepolstert: Zerbrechliche Lieferungen leiden unterwegs nur halb so viel.' },
  { id: 'luet', name: 'Grosse Glocke', preis: 1400, braucht: 'velo', text: 'Man hört sie eine ganze Gasse weit, und die Leute machen früher Platz.' }];
export const FARBEN = ['Rot', 'Blau', 'Schwarz', 'Grün', 'Gelb', 'Crème', 'Grau', 'Violett'];
/** Nummer der Fahrwerte im Kern */
export const fahrwerte = h => 11 + 2 * (h.includes('gang2') ? 2 : h.includes('gang1') ? 1 : 0) + (h.includes('brems') ? 1 : 0);
/** Wie stark ein Stoss die Ware trifft, wenn sie im Korb liegt */
export const KORB = .5;

// ---------- Ruf im Quartier
export const STUFEN = [[0, 'Fremd', ''], [8, 'Bekannt', 'Man grüsst dich zuerst. Für das Plätzli darfst du Blumen und ein Bänkli stiften.'], [25, 'Stammgast', 'An Ständen und in den Läden hier zahlst du 15 Prozent weniger. Fürs Plätzli gibt es jetzt auch Licht.'], [60, 'Original', 'Ohne dich wäre es nicht dasselbe. Kundschaft im Quartier gibt dir einen Fünftel mehr Lohn.']];
/** Was im Quartier geschieht, zählt dort: [Punkte, höchstens je Tag]. Grüssen allein macht niemanden zum Original */
export const PUNKTE = { gruezi: [1, 6], zurueck: [1, 3], tier: [1, 4], schluck: [1, 3], stand: [2, 6], kafi: [2, 6], putzen: [1, 8], bruecke: [1, 2], ente: [1, 6], schwumm: [2, 4], aussicht: [3, 6], foto: [3, 6], rundi: [2, 6], petanque: [4, 8], dienst: [4, 12], kurier: [4, 20], taxi: [4, 20], stifte: [5, 15] };
export const RABATT = .15, MEHRLOHN = .2;
export const stufe = n => { let s = 0; for (let i = 0; i < STUFEN.length; i++) if (n >= STUFEN[i][0]) s = i; return s; };
export const rabatt = (preis, st) => st >= 2 ? Math.round(preis * (1 - RABATT) / 5) * 5 : preis;

// ---------- Plätzli: in jedem Quartier eine Ecke, die schöner wird, wenn jemand etwas stiftet. Bleibt für immer
export const STIFTEN = [
  { id: 'blumen', name: 'Zwei Blumenkübel', preis: 1500, ab: 1, text: 'Bepflanzt und gegossen vom Quartierverein.' },
  { id: 'bank', name: 'Bänkli mit Tafel', preis: 2500, ab: 1, text: 'Zum Absitzen. Auf der Tafel steht ein Satz aus dem Quartier.' },
  { id: 'licht', name: 'Lichterkette', preis: 4000, ab: 2, text: 'Zwei Masten, zwölf Lampen. Geht an, wenn es dunkel wird.' }];
/** Was auf dem Bänkli steht, je Quartier */
export const TAFEL = {
  11: 'Für alle, die nur kurz ins Dörfli wollten.', 12: 'Hier darf man auch ohne Abschluss sitzen.', 13: 'Die Römer hatten noch kein Bänkli.', 14: 'Sitzen kostet hier nichts. Ausnahmsweise.',
  21: 'Wollihood forever, aber erst nach dem Znüni.', 24: 'Aussicht inbegriffen, Nebel auch.', 42: 'Für die, die erst um sechs heimgehen.', 51: 'Früher Fabrik, heute Feierabend.',
  61: 'Ab hier geht es nur noch bergauf.', 63: 'Gut gemacht. Den Rest schaffst du auch.', 71: 'Für James. Er hätte nie aufgehört zu reden.', 72: 'Hier sass schon jemand und schrieb. Es wurde nichts.',
  81: 'Der See war zuerst da.', 82: 'Kein Bach, keine Mühle, aber ein Bänkli.' };
/** [Quartier, x, z, Richtung, in die man sitzt]. Im Spiel ausgesucht und angeschaut (p87-platz.mjs) */
export const PLAETZLI = [[11, 128.5, -193, 1.57], [12, 387, -262.5, 5.5], [13, -39, -114, 4.71], [14, -290.65, -150.15, 2.36], [21, -330.7, 3165.3, 1.57], [24, -383, 848.5, 5.5], [42, -706.23, -558.24, 5.5], [51, -605.5, -972, 3.93], [61, 14.5, -998, 3.93], [63, 364.5, -875.5, 0], [71, 713, -417.5, 5.5], [72, 638.23, 307.24, 5.5], [81, 478.08, 979.09, 5.5], [82, 591.03, 884.98, 3.93]];

// ---------- Was die Leute sagen, wenn man sie kennt
export const HOI = { 1: [['Hoi, au wieder da?', 'Hoi, auch wieder da?'], ['Ah, grüezi! Mer känned eus doch.', 'Ah, grüezi! Wir kennen uns doch.'], ['Sali! Schöne Tag no.', 'Hallo! Schönen Tag noch.']],
  2: [['Hoi zäme! Wie immer underwägs?', 'Hoi! Wie immer unterwegs?'], ['Da isch ja eusi gueti Seel!', 'Da ist ja unsere gute Seele!'], ['Grüezi! S Plätzli isch schön worde.', 'Grüezi! Das Plätzli ist schön geworden.']],
  3: [['Lueg, da chunnt s Original!', 'Schau, da kommt das Original!'], ['Ohni dich wär s hie halb so luschtig.', 'Ohne dich wäre es hier halb so lustig.'], ['Hoi! Du ghörsch langsam zum Inventar.', 'Hoi! Du gehörst langsam zum Inventar.']] };

// ---------- Stand
export const leer = () => ({ hat: [], farbe: 0, ruf: {}, bau: {}, tag: 0, heute: {}, ziel: null });
export function lade(o) {
  const s = leer(); if (!o || typeof o !== 'object') return s; const zahl = v => Number.isFinite(v) && v >= 0;
  if (Array.isArray(o.hat)) for (const t of VELO) if (o.hat.includes(t.id) && (!t.braucht || s.hat.includes(t.braucht))) s.hat.push(t.id);
  if (Number.isInteger(o.farbe) && FARBEN[o.farbe]) s.farbe = o.farbe;
  for (const q in TAFEL) { if (zahl(o.ruf?.[q])) s.ruf[q] = Math.min(9999, Math.floor(o.ruf[q])); const b = o.bau?.[q]; if (Array.isArray(b)) { const l = STIFTEN.map(t => t.id).filter(id => b.includes(id)); if (l.length) s.bau[q] = l; } }
  if (zahl(o.tag)) { s.tag = o.tag; if (o.heute && typeof o.heute === 'object') for (const k in o.heute) if (zahl(o.heute[k])) s.heute[k] = o.heute[k]; }
  if (typeof o.ziel === 'string') s.ziel = o.ziel; return s; }
/** Etwas ist im Quartier q geschehen. Gibt [neuer Stand, erreichte Stufe oder 0] zurück */
export function erlebt(s, was, q, tag, m = 1) {
  const p = PUNKTE[was]; if (!p || !TAFEL[q] || !(m > 0)) return [s, 0]; const heute = s.tag === tag ? s.heute : {}, k = q + was, da = heute[k] || 0, dazu = Math.min(p[0], p[1] - da); if (dazu <= 0) return [s.tag === tag ? s : { ...s, tag, heute }, 0];
  const alt = s.ruf[q] || 0, neu = alt + dazu; return [{ ...s, tag, heute: { ...heute, [k]: da + dazu }, ruf: { ...s.ruf, [q]: neu } }, stufe(neu) > stufe(alt) ? stufe(neu) : 0]; }
/** Kann man das Teil jetzt kaufen? null: ja, sonst der Grund */
export const veloNein = (s, id) => { const t = VELO.find(t => t.id === id); return !t ? 'Gibt es nicht' : s.hat.includes(id) ? 'Gehört dir' : t.braucht && !s.hat.includes(t.braucht) ? `Zuerst: ${VELO.find(q => q.id === t.braucht).name}` : null; };
export const stiftNein = (s, q, id) => { const t = STIFTEN.find(t => t.id === id); return !t || !TAFEL[q] ? 'Gibt es nicht' : s.bau[q]?.includes(id) ? 'Steht schon' : stufe(s.ruf[q] || 0) < t.ab ? `Ab «${STUFEN[t.ab][1]}»` : null; };
export const mitTeil = (s, id) => veloNein(s, id) ? s : { ...s, hat: [...s.hat, id] };
export const mitStift = (s, q, id) => stiftNein(s, q, id) ? s : { ...s, bau: { ...s.bau, [q]: [...(s.bau[q] || []), id] } };
/** Ein Sparziel: 'velo:gang1', 'moebel:sofa' oder 'platz:14:bank' → { name, preis } */
export function ziel(id, moebel, name) { const [a, b, c] = (id || '').split(':'); if (a === 'velo') { const t = VELO.find(t => t.id === b); return t && { name: t.name, preis: t.preis, app: 'Velo' }; } if (a === 'moebel') { const t = moebel.find(t => t[0] === b); return t && { name: t[1], preis: t[2], app: 'Wohnung' }; } if (a === 'platz') { const t = STIFTEN.find(t => t.id === c); return t && TAFEL[b] && { name: `${t.name}, ${name(+b)}`, preis: t.preis, app: 'Quartier' }; } return null; }
