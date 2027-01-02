// Wie man zu einem Auftrag kommt. Regeln ohne Bild, prüfbar mit node (pakete/pruefung/p104-regeln.mjs).
// Acht Geschichten findet man beim Gehen: Über der Person steht ein Zeichen. Vier melden sich über das Handy, weil die Leute weit weg, drinnen oder alte Bekannte sind.
import { SREIHE } from './seenachtregeln.js';
import { REIHE as UHR } from './uhrregeln.js';
import { REIHE as ZIMMER } from './zimmerregeln.js';
import { REIHE as TRAM } from './tramregeln.js';
import { REIHE as UFER } from './uferregeln.js';
import { REIHE as WASCH } from './waschregeln.js';
import { REIHE as LEU } from './leuregeln.js';
import { REIHE as FUND } from './fundregeln.js';
import { offen as alleOffen } from './zaemeregeln.js';

/** reihe: Kapitel, post: Kennung der Nachricht am Handy, ort: wo es beginnt, ruf: was die Person einem zuruft, tipp: was Nadja davon gehört hat */
export const WEGE = {
  znueni: { art: 'stadt', reihe: ['znueni'], ort: 'Limmatquai', ruf: ['Du da! Häsch zwei gsundi Bei?', 'Du da! Hast du zwei gesunde Beine?'], tipp: ['Bim Grossmünschter staht e Frau mit eme Sack Gipfeli und rüeft jedem.', 'Beim Grossmünster steht eine Frau mit einem Sack Gipfeli und ruft jedem zu.'] },
  boeoegg: { art: 'stadt', reihe: ['boeoegg'], ort: 'Utoquai', ruf: ['Psst! Chasch schwiige und Boot fahre?', 'Pst! Kannst du schweigen und Boot fahren?'], tipp: ['Am Utoquai rännt en Maa umenand und rüeft nach eme Chopf.', 'Am Utoquai rennt ein Mann umher und ruft nach einem Kopf.'] },
  giige: { art: 'stadt', reihe: ['giige'], ort: 'Münsterhof', ruf: ['Entschuldigung! Häsch du e Giige gseh?', 'Entschuldigung! Hast du eine Geige gesehen?'], tipp: ['Uf em Münschterhof staht e Musikerin. Ohni Instrumänt.', 'Auf dem Münsterhof steht eine Musikerin. Ohne Instrument.'] },
  flasche: { art: 'stadt', reihe: UFER, post: 'schipfe', ort: 'Schipfe', ruf: ['Losed Sie! Ghöred Sie das au, im Wasser?', 'Hören Sie! Hören Sie das auch, im Wasser?'], tipp: ['A de Schipfe chlingelet s im Wasser, seit mini Coiffeuse.', 'An der Schipfe klimpert es im Wasser, sagt meine Coiffeuse.'] },
  spaat: { art: 'stadt', reihe: UHR, post: 'uhr', ort: 'Peterhofstatt', ruf: ['Sie! Was isch jetz für Ziit? Gnau!', 'Sie! Wie spät ist es jetzt? Genau!'], tipp: ['Bim Peter staht eini und vergliicht Uhre. Sit Stunde.', 'Bei St. Peter steht eine Frau und vergleicht Uhren. Seit Stunden.'] },
  probe: { art: 'stadt', reihe: TRAM, post: 'trampult', ort: 'Neumarkt', ruf: ['Du! Zeig emal dini Händ. Zittered die?', 'Du! Zeig einmal deine Hände. Zittern die?'], tipp: ['Bim Neumärt luegt en alte Trämler jedem uf d Händ.', 'Beim Neumarkt schaut ein alter Trämler allen auf die Hände.'] },
  hosesack: { art: 'stadt', reihe: WASCH, post: 'woschchuchi', ort: 'Löwenstrasse', ruf: ['Halt! Händ SIE de Schlüssel?', 'Halt! Haben SIE den Schlüssel?'], tipp: ['A de Löwestrass hät eini de ganz Huusiigang mit Zettel vollklebt.', 'An der Löwenstrasse hat eine Frau den ganzen Hauseingang mit Zetteln vollgeklebt.'] },
  glismet: { art: 'stadt', reihe: LEU, post: 'leuschal', ort: 'Hauptbahnhof', ruf: ['Hallo! Isch das Ihre Schal? Dä am Leu?', 'Hallo! Ist das Ihr Schal? Der am Löwen?'], tipp: ['Am Bahnhof treit en Leu en Schal. Ich ha s zweimal aagluegt.', 'Am Bahnhof trägt ein Löwe einen Schal. Ich habe zweimal hingeschaut.'] },
  ton: { art: 'handy', reihe: SREIHE, post: 'seenacht', ort: 'Wollishofen', ruf: ['Hoi! Verstahsch öppis vo Kabel?', 'Hallo! Verstehst du etwas von Kabeln?'] },
  durre: { art: 'handy', reihe: ZIMMER, post: 'zimmer', ort: 'Limmatquai', ruf: ['Du! Ich bruch öppert mit Geduld.', 'Du! Ich brauche jemanden mit Geduld.'] },
  gebiss: { art: 'handy', reihe: FUND, post: 'fundbuero', ort: 'Hauptbahnhof', ruf: ['Sie! Vermissed Sie öppis? Im Gsicht?', 'Sie! Vermissen Sie etwas? Im Gesicht?'] },
  tafel: { art: 'handy', reihe: ['tafel'], post: 'tafel', ort: 'Limmatquai', ruf: ['Chum da ane! Ich han en Idee.', 'Komm hierher! Ich habe eine Idee.'] },
};
export const ALLE = Object.keys(WEGE), STADT = ALLE.filter(k => WEGE[k].art === 'stadt'), HANDY = ALLE.filter(k => WEGE[k].art === 'handy');
const VON = Object.fromEntries(ALLE.flatMap(k => WEGE[k].reihe.map(id => [id, k])));
/** Zu welcher Geschichte ein Kapitel gehört */
export const weg = id => VON[id];
export const ZAHL = { sicht: 150, entdeckt: 40, ruf: 15, pause: 360, tipp: 720, blatt: 120 };

export const leer = () => ({ gseh: {} });
export const lade = o => { const s = leer(); for (const k of ALLE) if (o?.gseh?.[k] === 1) s.gseh[k] = 1; return s; };
const angefangen = (z, k) => z.laufend && VON[z.laufend.id] === k || WEGE[k].reihe.some(id => z.fertig[id]);
const fertig = z => ALLE.filter(k => z.fertig[WEGE[k].reihe.at(-1)]).length;
/** Steht es auf der Karte? Nur, was man gesehen hat, wer sich gemeldet hat oder was schon läuft */
export const bekannt = (s, z, k, post = () => false) => !!s.gseh[k] || angefangen(z, k) || !!WEGE[k].post && post(WEGE[k].post);
/** Geschichten in der Stadt, von denen man noch nichts weiss */
export const unentdeckt = (s, z, post) => STADT.filter(k => !bekannt(s, z, k, post));

const reif = { ton: (z, t) => fertig(z) >= 1 || t > 720, durre: (z, t) => !!z.fertig.znueni || t > 1800, gebiss: (z, t) => fertig(z) >= 2 || t > 1500, tafel: z => alleOffen(z) };
/** Wer ruft jetzt an? t: gespielte Sekunden, seit: Sekunden seit dem letzten Anruf oder Tipp. Nie während eines Auftrags, nie zwei kurz nacheinander */
export const anruf = (s, z, post, t, seit) => z.laufend || seit < ZAHL.pause ? null : HANDY.find(k => !bekannt(s, z, k, post) && reif[k](z, t)) ?? null;
/** Nadja gibt einen Tipp, wenn lange nichts Neues kam. ort: k → Entfernung. Der nächste Ort zuerst */
export const tipp = (s, z, post, seitNeu, seit, ort) => { if (z.laufend || seitNeu < ZAHL.tipp || seit < ZAHL.pause) return null; const l = unentdeckt(s, z, post).filter(k => !post('tipp_' + k)); return l.sort((a, b) => ort(a) - ort(b))[0] ?? null; };
/** Verschobener Mittelpunkt für den Kreis auf der Karte: die Person ist darin, aber nicht in der Mitte */
export const kreis = (k, x, z) => { const a = ALLE.indexOf(k) * 2.4 + .7, r = ZAHL.blatt * .5; return [x + Math.cos(a) * r, z + Math.sin(a) * r, ZAHL.blatt]; };
