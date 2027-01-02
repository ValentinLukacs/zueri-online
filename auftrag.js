// Aufträge: nur Regeln und Texte, ohne Bild und ohne Zeitgeber. Ein Zustand und ein Ereignis ergeben den nächsten Zustand.
// Dieselbe Datei kann später auf dem Server laufen: Er bekommt die Ereignisse aller Mitspielenden und verteilt den neuen Zustand.
// Zustand: { fertig: { id: { mal, … } }, laufend: null | { id, s, d } }. Ereignis: { art, … }. schritt() ändert nichts am alten Zustand.
import { SREIHE, SNAME, SUNTER, SLOHN, SGELD, SSTART, SBEGINN, SZIEL, soffen, sgueltig, sschritt } from './seenachtregeln.js';
import * as UHR from './uhrregeln.js';
import * as ZIMMER from './zimmerregeln.js';
import * as TRAM from './tramregeln.js';
import * as UFER from './uferregeln.js';
import * as FUND from './fundregeln.js';
import * as WASCH from './waschregeln.js';
import * as LEU from './leuregeln.js';
import * as ZAEME from './zaemeregeln.js';

/** Zusammenhängende Geschichten in Kapiteln. Jede bringt Texte, Lohn und Regeln selbst mit; Reihenfolge wie in der Auftragsliste */
export const GESCHICHTEN = [ZIMMER, UFER, FUND, WASCH, LEU, TRAM, UHR, { REIHE: SREIHE, NAME: SNAME, UNTER: SUNTER, LOHN: SLOHN, GELD: SGELD, START: SSTART, BEGINN: SBEGINN, ZIEL: SZIEL, offen: soffen, gueltig: sgueltig, schritt: sschritt }, ZAEME];
/** Zu welcher Geschichte ein Kapitel gehört, undefined bei den drei Aufträgen der Innenstadt */
export const geschichte = id => GESCHICHTEN.find(g => g.REIHE.includes(id));
const alle = k => Object.assign({}, ...GESCHICHTEN.map(g => g[k]));

/** Orte in Karten-Metern (x Ost, z Süd). Wer dort steht, legt auftraege.js fest */
export const LADEN = {
  buch: { name: 'Buchhandlung Möwe', x: 177.2, z: 203.2, a: 2.6, wer: 'Fredy' },
  blume: { name: 'Blumen Schwan', x: 183.4, z: 146.6, a: 1.9, wer: 'Kofi' },
  cafe: { name: 'Café Igel', x: 122.6, z: 59.2, a: 4.2, wer: 'Carla' } };
export const START = { znueni: { x: 153.4, z: 272.6 }, boeoegg: { x: 288.6, z: 716.4 }, giige: { x: -42.3, z: 268.2 }, ...alle('START') };
export const LINDENHOF = { x: -51.6, z: -58.6 };
/** Die drei Aufträge der Innenstadt, danach die Kapitel der Geschichten */
export const REIHE = ['znueni', 'boeoegg', 'giige'], ALLE = [...REIHE, ...GESCHICHTEN.flatMap(g => g.REIHE)];
export const NAME = { znueni: 'Znüni für alli', boeoegg: 'De Böögg isch furt', giige: 'D Giige im Tram', ...alle('NAME') };
export const UNTER = { znueni: 'Mit dem Velo Gipfeli durch die Altstadt bringen', boeoegg: 'Dem Zürcher Schneemann fehlt der Kopf', giige: 'Ein Tram fährt mit einer Geige davon', ...alle('UNTER') };
export const LOHN = { znueni: 'Das gelbe Kuriervelo gehört jetzt dir. Es steht beim Start am Limmatquai.', boeoegg: 'Ab jetzt brennt der Böögg jeden Abend um sechs auf dem Sechseläutenplatz.', giige: 'Mira und Ravi spielen jetzt jeden Tag zu zweit auf dem Münsterhof.', ...alle('LOHN') };
/** Lohn in Rappen */
export const GELD = { znueni: 4000, boeoegg: 8000, giige: 6000, ...alle('GELD') };
export const offen = (z, id) => { const g = geschichte(id); return !g || g.offen(z, id); };
export const KNALL_MAX = 3;

export const leer = () => ({ fertig: {}, laufend: null });
/** Gespeichertes prüfen. Unbrauchbares wird verworfen statt übernommen */
export function lade(o) {
  const z = leer(); if (!o || typeof o !== 'object') return z; for (const id of ALLE) { const f = o.fertig?.[id]; if (f && Number.isFinite(f.mal) && f.mal > 0) z.fertig[id] = { ...f }; }
  const l = o.laufend; if (l && ALLE.includes(l.id) && typeof l.s === 'string' && Object.hasOwn(ZIEL[l.id], l.s) && l.d && typeof l.d === 'object') { if (l.id === 'znueni' && !(Array.isArray(l.d.offen) && l.d.offen.length && l.d.offen.every(k => LADEN[k]))) return z; if (l.id === 'giige' && l.s === 'halt' && typeof l.d.halt !== 'string') return z; const g = geschichte(l.id); if (g && !g.gueltig(l)) return z; z.laufend = { id: l.id, s: l.s, d: { ...l.d } }; if (l.id === 'boeoegg' && l.s === 'feuer') z.laufend.s = 'warten'; if (l.id === 'nacht' && l.s === 'konzert') z.laufend.s = 'warten'; }
  return z;
}
/** Was gerade zu tun ist, als kurzer Satz */
export const ZIEL = {
  znueni: { bringen: d => d.offen.length === 3 ? 'Bring die drei Säcke, die Reihenfolge ist frei' : d.offen.length === 2 ? 'Noch zwei Säcke' : `Der letzte Sack: ${LADEN[d.offen[0]].name}`, linde: d => `${LADEN[d.offen[0]].wer} auf dem Lindenhof finden` },
  boeoegg: { suchen: () => 'Mit dem Boot den Kopf aus der Limmat holen', heim: () => 'Den Kopf zum Holzstoss bringen, ohne Fahrtwind', warten: () => 'Auf den sechsten Glockenschlag warten', feuer: () => 'Zuschauen, wie lange er brennt' },
  giige: { tram: () => 'Das Tram mit der Geige am Halt erwischen', halt: d => `Am Halt ${d.halt} aussteigen und die Finderin suchen`, heim: () => 'Die Geige auf den Münsterhof bringen' }, ...alle('ZIEL') };

export function schritt(z, e) {
  const l = z.laufend, neu = (s, d) => ({ ...z, laufend: { id: l.id, s, d: { ...l.d, ...d } } }), fertig = (mehr = {}) => ({ fertig: { ...z.fertig, [l.id]: { ...z.fertig[l.id], ...mehr, mal: (z.fertig[l.id]?.mal || 0) + 1 } }, laufend: null });
  if (e.art === 'beginn') { if (!ALLE.includes(e.id)) return z; const b = geschichte(e.id)?.BEGINN[e.id]; if (b) return { ...z, laufend: { id: e.id, s: b.s, d: { ...b.d } } }; return { ...z, laufend: { id: e.id, ...{ znueni: { s: 'bringen', d: { offen: ['buch', 'blume', 'cafe'] } }, boeoegg: { s: 'suchen', d: { knall: 0 } }, giige: { s: 'tram', d: { tram: e.tram ?? -1 } } }[e.id] } }; }
  if (e.art === 'abbruch') return { ...z, laufend: null };
  if (!l) return z; const g = geschichte(l.id); if (g) { const q = g.schritt(l, e, z.fertig[l.id]); return !q ? z : q.fertig ? fertig(q.fertig) : neu(q.s, q.d); }
  switch (l.id + ' ' + l.s + ' ' + e.art) {
    // Kurier: Wer als Letzter an der Reihe wäre, ist schon weg. So gibt es die Wendung bei jeder Reihenfolge
    case 'znueni bringen gib': if (!l.d.offen.includes(e.wer)) return z; return l.d.offen.length > 1 ? neu('bringen', { offen: l.d.offen.filter(k => k !== e.wer) }) : neu('linde');
    case 'znueni linde gib': return e.wer === 'linde' ? fertig() : z;
    case 'boeoegg suchen kopf': return neu('heim');
    case 'boeoegg heim knall': return neu('heim', { knall: Math.min(KNALL_MAX, l.d.knall + 1) });
    case 'boeoegg heim gib': return neu('warten');
    case 'boeoegg warten feuer': return neu('feuer', { sek: e.sek });
    case 'boeoegg feuer aus': return fertig({ sek: Math.min(l.d.sek, z.fertig.boeoegg?.sek ?? 1e9), letzte: l.d.sek });
    case 'giige tram verpasst': return neu('tram', { tram: e.tram });
    case 'giige tram ein': return e.tram === l.d.tram && e.halt ? neu('halt', { halt: e.halt }) : z;
    case 'giige halt gib': return neu('heim');
    case 'giige heim gib': return fertig();
  }
  return z;
}
/** Brenndauer in Sekunden der Spielwelt: Jeder Knallkörper, der unterwegs losgeht, fehlt am Schluss */
export const brenndauer = (knall, tag) => 412 + knall * 205 + Math.floor((Math.sin(tag * 78.233 + 12.9) * 43758.5453 % 1 + 1) % 1 * 95);
export const prognose = sek => sek < 520 ? 'Das gibt einen prächtigen Sommer.' : sek < 730 ? 'Der Sommer wird ganz anständig.' : 'Nimm für den Sommer besser einen Schirm mit.';
export const minuten = sek => `${Math.floor(sek / 60)}:${String(Math.floor(sek % 60)).padStart(2, '0')}`;
/** Zustand des Bööggs zu einer Uhrzeit (Stunden seit Beginn). Er brennt am Abend ab und steht am nächsten Morgen wieder da */
export const ZUEND = 18 + 12.6 / 180; // sechster Schlag von St. Peter, eine Spielstunde dauert 180 s
export function boeoeggUm(h, sek) { const t = (h % 24 - ZUEND) * 3600; if (h % 24 < 6) return { phase: 'glut', t: t + 86400 }; return t < 0 ? { phase: 'steht', t } : t < sek ? { phase: 'brennt', t } : { phase: t < sek + 1100 ? 'knall' : 'glut', t: t - sek }; }

// Gespräche: [wer, Züritüütsch, Hochdeutsch]
export const REDEN = {
  znueni: {
    anfang: [['Rosmarie', 'Du chunsch grad rächt! Min Kurier isch chrank, und s halb Dörfli wartet uf s Znüni.', 'Du kommst gerade recht! Mein Kurier ist krank, und das halbe Quartier wartet auf den Znüni.'], ['Rosmarie', 'Drü Seck: Buechlade, Bluemelade, s Café Igel. S gälb Velo staht da äne.', 'Drei Säcke: Buchhandlung, Blumenladen, Café Igel. Das gelbe Velo steht da drüben.'], ['Rosmarie', 'Pressiere muesch nöd. Aber warm sind s halt am beschte.', 'Du musst dich nicht beeilen. Aber warm sind sie am besten.']],
    buch: [['Fredy', 'Ah, d Gipfeli! Leg s uf d Krimi, det fallt s Fett nöd uuf.', 'Ah, die Gipfeli! Leg sie auf die Krimis, dort fällt das Fett nicht auf.']],
    blume: [['Kofi', 'Merci vilmal. Schmöcksch? Hüt gwünned d Gipfeli gäge d Rose.', 'Vielen Dank. Riechst du es? Heute gewinnen die Gipfeli gegen die Rosen.']],
    cafe: [['Carla', 'Endli! Kafi han ich, aber ohni Gipfeli isch das nur heisses Wasser.', 'Endlich! Kaffee habe ich, aber ohne Gipfeli ist das nur heisses Wasser.']],
    weg: k => [['Dario', `Suechsch de ${LADEN[k].wer}? Zue. Schach uf em Lindehof, wie jede Tag.`.replace('de Carla', 'd Carla'), `Suchst du ${LADEN[k].wer}? Geschlossen. Schach auf dem Lindenhof, wie jeden Tag.`], ['Dario', 'Über d Rathuusbrugg und dänn obsi. De Räscht vo de Gipfeli isch e Belohnig.', 'Über die Rathausbrücke und dann hinauf. Der Rest der Gipfeli ist die Belohnung.']],
    linde: k => [[LADEN[k].wer, 'Pscht. Ich ha grad en Turm verlore. … Oh! S Znüni!', 'Pst. Ich habe gerade einen Turm verloren. … Oh! Der Znüni!'], [LADEN[k].wer, 'Eine isch für dich. D Rosmarie packt für de letscht Halt immer eis z vill ii.', 'Eines ist für dich. Rosmarie packt für den letzten Halt immer eines zu viel ein.'], [LADEN[k].wer, 'Sitz here, lueg: Da une hesch hüt alli scho kännegleert.', 'Setz dich, schau: Dort unten hast du heute schon alle kennengelernt.']],
    dank: [['Rosmarie', 'Mis neue Lieblingskurier! S Velo chasch bhalte, es staht bi dir am Limmatquai.', 'Mein neuer Lieblingskurier! Das Velo kannst du behalten, es steht am Limmatquai.']] },
  boeoegg: {
    anfang: [['Ruedi', 'Säg nüüt. Ich gseh s sälber: De Böögg hät kei Chopf.', 'Sag nichts. Ich sehe es selber: Der Böögg hat keinen Kopf.'], ['Ruedi', 'En Windstoss, und er isch d Limmat ab. Am sächsi söll er bränne!', 'Ein Windstoss, und er trieb die Limmat hinunter. Um sechs soll er brennen!'], ['Ruedi', 'Eusers Boot lit äne am Quai. Under de Quaibrugg dure, und dänn süüferli ane, er schwümmt gern devo.', 'Unser Boot liegt drüben am Quai. Unter der Quaibrücke durch, und dann sachte heran, er schwimmt gern davon.']],
    kopf: [['Böögg', 'Pffffssss …', 'In der Pfeife glimmt noch etwas. Im Kopf steckt das ganze Feuerwerk.'], ['Du', 'Oha. Nöd z schnäll, susch facht de Fahrtwind d Gluet aa.', 'Oha. Nicht zu schnell, sonst facht der Fahrtwind die Glut an.']],
    gib: n => [['Ruedi', n ? `Er rauchnet scho! ${['', 'Eine', 'Zwee', 'Drü'][n]} Chlöpfer ${n > 1 ? 'fähled' : 'fählt'}, das merkt mer.` : 'Ganz! Kein einzige Chlöpfer fählt. Du häsch es Händli.', n ? `Er raucht schon! ${['', 'Ein', 'Zwei', 'Drei'][n]} Knallkörper ${n > 1 ? 'fehlen' : 'fehlt'}, das merkt man.` : 'Ganz! Kein einziger Knallkörper fehlt. Du hast ein Händchen dafür.'], ['Ruedi', 'Hoch mit em Chopf! Bim sächste Schlag vom Peter zünded mer aa.', 'Hoch mit dem Kopf! Beim sechsten Schlag von St. Peter zünden wir an.']],
    ende: sek => [['Ruedi', `${minuten(sek)} Minute! ${sek < 520 ? 'Das git en Prachtssummer.' : sek < 730 ? 'Das git en aaständige Summer.' : 'Pack de Schirm ii.'}`, `${minuten(sek)} Minuten! ${prognose(sek)}`]],
    dank: [['Ruedi', 'Am sächsi brännt er wider. Chum cho luege!', 'Um sechs brennt er wieder. Komm schauen!']] },
  giige: {
    anfang: [['Mira', 'Mini Giige! Ich ha si im Tram ligge laa. Es isch grad abgfahre.', 'Meine Geige! Ich habe sie im Tram liegen lassen. Es ist gerade abgefahren.'], ['Ravi', 'Ich spil afig wiiter, susch merkt s Publikum öppis.', 'Ich spiele einstweilen weiter, sonst merkt das Publikum etwas.'], ['Mira', 'Im Chaschte isch en Sänder, du gsehsch s Tram uf de Charte. Stiig am nächschte Halt ii!', 'Im Kasten ist ein Sender, du siehst das Tram auf der Karte. Steig am nächsten Halt ein!']],
    tram: (n, hier) => [['Fahrgast', 'En schwarze Chaschte mit blauem Band? De hät e Frau mitgnoo.', 'Ein schwarzer Kasten mit blauem Band? Den hat eine Frau mitgenommen.'], ['Fahrgast', hier ? 'Da isch si usgstige! Schnäll, si staht no a de Haltestell.' : `Si isch vorusgfahre bis ${n} und wartet det. Verlange de Halt!`, hier ? 'Hier ist sie ausgestiegen! Schnell, sie steht noch an der Haltestelle.' : `Sie ist bis ${n} vorausgefahren und wartet dort. Verlange den Halt!`]],
    halt: [['Esther', 'Isch das dini? Ich ha dänkt, wer so öppis vergisst, chunt grännt.', 'Ist das deine? Ich dachte, wer so etwas vergisst, kommt gerannt.'], ['Esther', 'Uf em Band staht «Münsterhof, jede Tag». Säg ere, ich chume cho lose.', 'Auf dem Band steht «Münsterhof, jeden Tag». Sag ihr, ich komme zuhören.']],
    gib: [['Mira', 'Du häsch si! Los, das isch jetz für dich.', 'Du hast sie! Hör zu, das ist jetzt für dich.']],
    dank: [['Mira', 'Zum Glück fahrt i dere Stadt alles im Takt. Sogar s Glück.', 'Zum Glück fährt in dieser Stadt alles im Takt. Sogar das Glück.']] } };
