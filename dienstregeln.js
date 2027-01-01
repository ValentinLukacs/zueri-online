// Tramdienst: Linien, Fahrplan, Fahrgäste, Zwischenfälle, Note und Lohn. Nur Regeln und Texte, ohne Bild, ohne Zeitgeber und ohne Zufall von aussen (ein Keim genügt).
// Später auf dem Server: Er vergibt die Dienste, damit nie zwei Personen dasselbe Tram führen, und rechnet die Note aus den gemeldeten Halten nach.
// Wahr daran: Abgelöst wird in Zürich an der Haltestelle, mitten im Betrieb. Wer zu früh abfährt, macht es falsch. Linien und Halte stimmen, Dienstpläne und Personen sind erfunden.
// Die Entscheidung bei jedem Halt: pünktlich oder freundlich. Zehn Sekunden für jemanden, der rennt, fehlen nachher, lassen sich aber mit gutem Fahren wieder holen.
import { neu, fahre, tafel } from './tramregeln.js';
export const zufall = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, klemm = (a, b, x) => Math.max(a, Math.min(b, x));

// ---------- Die Dienste
/** weg: Nummer des Gleiswegs (routes). von, bis: Halte; ab: ab diesem Gleismeter gesucht, weil die lange Linie 7 jeden Halt zweimal hat. rang: nötige Stufe */
export const DIENSTE = [
  { id: 'limmat', nr: 15, weg: 10, von: 'Bellevue', bis: 'Central', name: 'Dem Limmatquai nach', was: 'Kurz und übersichtlich, mit vielen Leuten am Gleis', rang: 0 },
  { id: 'oper', nr: 2, weg: 8, von: 'Paradeplatz', bis: 'Opernhaus', name: 'Zum Opernhaus', was: 'Über die Quaibrücke, mit Aussicht', rang: 0 },
  { id: 'hang', nr: 10, weg: 4, von: 'Bahnhofplatz', bis: 'Haldenegg', name: 'Den Hang hinauf', was: 'Steil und kurvig, unten wird es eng', rang: 0 },
  { id: 'hoch', nr: 9, weg: 1, von: 'Kunsthaus', bis: 'Bürkliplatz', name: 'Vom Kunsthaus zum See', was: 'Bergab. Früh bremsen', rang: 1 },
  { id: 'bahnhof', nr: 7, weg: 2, von: 'Bahnhofquai', bis: 'Museum Rietberg', name: 'Die Bahnhofstrasse hinauf', was: 'Schaufenster links, Schaufenster rechts, Leute überall', rang: 1 },
  { id: 'wolli', nr: 7, weg: 2, von: 'Paradeplatz', bis: 'Morgental', name: 'Ab ins Wollihood', was: 'Lang, mit Platz zum Laufenlassen', rang: 2 },
  { id: 'heim', nr: 7, weg: 2, von: 'Wollishoferplatz', bis: 'Museum Rietberg', ab: 6100, name: 'Zurück in die Stadt', was: 'Der lange Weg, die Tasse steht auf dem Pult', rang: 2 },
  { id: 'nacht', nr: 15, weg: 3, von: 'Neumarkt', bis: 'Opernhaus', name: 'Köbis alte Strecke', was: 'Alles, was du kannst, in einem Dienst', rang: 3 } ];
export const dienst = id => DIENSTE.find(q => q.id === id);
/** Stufen: nötige Punkte, Name, Lohnfaktor. Ein Dienst gibt einen Punkt, ab Note 5 zwei */
export const STUFEN = [[0, 'Probezeit', 1], [3, 'Liniendienst', 1.1], [9, 'Alle Linien', 1.2], [20, 'Tramlegende', 1.35]];
export const rang = p => STUFEN.reduce((k, s, i) => p >= s[0] ? i : k, 0);
export const offen = (d, punkte) => rang(punkte) >= d.rang;
/** Wer an welchem Halt auf Ablösung wartet: Halt → [Name, Figur, Gruss] */
export const LEUTE = { Bellevue: ['Ursina', 'selin', ['Ablösig? Du bisch en Schatz. Ich ha sit de sächsi kei Kafi gha.', 'Ablösung? Du bist ein Schatz. Ich hatte seit sechs Uhr keinen Kaffee.']], Paradeplatz: ['Reto', 'marc', ['Ändli. Min Rugge isch au nüme vierzgi.', 'Endlich. Mein Rücken ist auch nicht mehr vierzig.']], Bahnhofplatz: ['Nives', 'olivia', ['Super, du chunsch grad rächt. Da hinde drucked s scho.', 'Super, du kommst gerade recht. Dahinten drängen sie schon.']], Kunsthaus: ['Beni', 'tim', ['Hoi. Obacht, es gaht abe. Aber sowas vo abe.', 'Hoi. Achtung, es geht bergab. Aber so richtig.']], Bahnhofquai: ['Frau Salis', 'esther', ['Grüezi. Händ Si Ihri Uhr gricht? Guet.', 'Guten Tag. Haben Sie Ihre Uhr gerichtet? Gut.']], Wollishoferplatz: ['Zoran', 'ravi', ['Da usse isch d Wält na i de Ornig. I d Stadt fahrsch du.', 'Hier draussen ist die Welt noch in Ordnung. In die Stadt fährst du.']], Neumarkt: ['Priska', 'nora', ['De Köbi hät gseit, du chasch das. Also zeig.', 'Köbi hat gesagt, du kannst das. Also zeig.']] };

// ---------- Fahrplan
const bremsV = (v, rest) => Math.min(v, Math.sqrt(Math.max(0, 1.7 * (rest - .3))));
/** Fährt ein Stück so, wie es eine geübte Person täte, und gibt die Sekunden zurück. ort(s) → [x, y, z] */
export function fahrzeit(ort, von, bis, dt = .1, lauf = null) { const t = neu(von); let T = 0, taf = 30, n = 0; while (t.s < bis - .6 && T < 400) { if (n++ % 4 === 0) taf = tafel(ort, t.s, t.v); const soll = bremsV(taf / 3.6 * .96, bis - t.s), hebel = t.v < soll - .4 ? 1 : t.v > soll + .1 ? -klemm(.25, 1, (t.v - soll) * .9) : 0; fahre(t, { hebel: t.v < .5 && bis - t.s > .6 ? Math.max(.3, hebel) : hebel, sperre: 99, vorne: 99 }, dt); T += dt; if (lauf && n % 20 === 0) lauf.push([t.s, T]); } lauf?.push([bis, T]); return T; }
/** Wann man nach Plan an der Stelle s wäre: q ist der Halt, auf den man zufährt, vor der davor */
export function sollBei(vor, q, s) { const l = q.lauf; let a = [vor.s, 0]; for (const b of l) { if (b[0] >= s) { const f = (s - a[0]) / (b[0] - a[0] || 1); return vor.ab + (a[1] + (b[1] - a[1]) * f) / l.at(-1)[1] * (q.an - vor.ab); } a = b; } return q.an; }
export const LUFT = 1.12, HALT = 13, WARTE = 6; // Luft im Fahrplan, Sekunden am Halt, so lange wartet höchstens jemand auf eine zu frühe Abfahrt
/** Halte mit Soll-Ankunft und Soll-Abfahrt in Sekunden ab Dienstbeginn. ab: [{ hier, s }] aus tram.js */
export function fahrplan(d, ab, ort) { const l = ab.filter(q => q.hier && q.s >= (d.ab || 0)), i = l.findIndex(q => q.hier === d.von), j = l.findIndex((q, n) => n > i && q.hier === d.bis); if (i < 0 || j < 0) return null; let t = HALT; return l.slice(i, j + 1).map((q, n, a) => { if (!n) return { n: q.hier, s: q.s, an: 0, ab: t }; const lauf = [], an = t + fahrzeit(ort, a[n - 1].s, q.s, .1, lauf) * LUFT + 2; t = an + HALT; return { n: q.hier, s: q.s, an, ab: t, lauf }; }); }
/** Ankunft gegen Plan in Worten: + ist zu spät */
export const planWort = d => d > 12 ? `${Math.round(d / 5) * 5} s zu spät` : d < -12 ? `${Math.round(-d / 5) * 5} s zu früh` : 'pünktlich';

// ---------- Fahrgäste und Zwischenfälle
/** Je Halt: wie viele aus- und einsteigen. Morgens in die Stadt, abends hinaus, nachts wenige */
export function andrang(k, letzter, h, keim) { const voll = h > 6.5 && h < 9 || h > 16.5 && h < 19 ? 1.5 : h > 22.5 || h < 5.5 ? .5 : 1, r = n => zufall(keim * 7.1 + k * 3.3 + n); return { ein: k === letzter ? 0 : Math.max(1, Math.round((1.5 + r(1) * 4.5) * voll)), aus: k === 0 ? 0 : k === letzter ? 6 : Math.round((.5 + r(2) * 3.5) * voll) }; }
export const TUERZEIT = .85, tuerzeit = a => 1.6 + Math.max(a.ein, a.aus) * TUERZEIT;
/** Was unterwegs geschieht, aus dem Keim: höchstens eines je Halt oder Strecke, nie zweimal dasselbe hintereinander, auf der ersten Strecke nie etwas im Gleis.
    rennt: jemand kommt noch. frag: jemand fragt nach dem Weg. gleis: jemand steht auf dem Gleis. kafi: jemand mit vollem Becher fährt ein Stück mit */
export function vorfaelle(n, keim, erst = false) { const l = [], arten = ['rennt', 'gleis', 'frag', 'kafi'], start = Math.floor(zufall(keim + .7) * 4); let vor = null, m = 0; for (let k = 0; k < n; k++) { if (erst && k === 0) continue; if (zufall(keim * 1.7 + k * 5.9) < (n > 4 ? .25 : .1)) continue; let a = arten[(start + m) % 4]; if (a === 'gleis' && (k === 0 || n < 2)) a = 'rennt'; if (a === vor) a = arten[(start + m + 1) % 4] === 'gleis' && k === 0 ? 'frag' : arten[(start + m + 1) % 4]; l.push({ k, art: a }); vor = a; m++; } return l; }
/** Frage nach dem Weg: [Ziel, stimmt es] aus den kommenden Halten oder aus den übrigen der Stadt */
export function frage(kommt, alle, keim) { const ja = zufall(keim + 2.2) < .5 && kommt.length > 0, l = ja ? kommt : alle.filter(n => !kommt.includes(n)); return [l[Math.floor(zufall(keim + 4.1) * l.length) % l.length], ja]; }
export const FRAGT = [[z => [`Exgüsi, fahrt das da uf ${z}?`, `Entschuldigung, fährt das nach ${z}?`]], [z => [`Hello! ${z}, this tram, yes?`, `Hallo! ${z}, ist das dieses Tram?`]], [z => [`Säged Si, chumi da zum Halt ${z}?`, `Sagen Sie, komme ich hier zum Halt ${z}?`]]].map(q => q[0]);
export const TEXT = {
  rennt: ['Da rännt na öpper!', 'Da rennt noch jemand! Warten oder abfahren?'], drin: [['Merci! Sie händ mir de Tag grettet.', 'Danke! Sie haben mir den Tag gerettet.'], ['Uff. Merci vilmal. Ich lad Sie i.', 'Uff. Vielen Dank. Ich lade Sie ein.'], ['Merci! Mini Schwiegermuetter isch pünktlich.', 'Danke! Meine Schwiegermutter ist pünktlich.']], weg: [['Nei! … Ja guet, dänn halt z Fuess.', 'Nein! … Na gut, dann eben zu Fuss.'], ['S nächscht chunnt i sibe Minute. Ich zell.', 'Das nächste kommt in sieben Minuten. Ich zähle.']],
  gleis: ['Uf em Gleis staht öpper und macht es Foti.', 'Auf dem Gleis steht jemand und fotografiert. Läuten hilft.'], gleisweg: [['Oh! Sorry! Nice tram!', 'Oh! Entschuldigung! Schönes Tram!'], ['Ich ha gmeint, da sig Fuessgängerzone.', 'Ich dachte, hier sei Fussgängerzone.']],
  kafi: ['Ich ha en randvolle Kafi. Und es wiisses Hemp.', 'Ich habe einen randvollen Kaffee. Und ein weisses Hemd. Bis zum nächsten Halt bitte sanft.'], kafigut: ['Kein Tropfe! Das isch Kunscht.', 'Kein Tropfen! Das ist Kunst. Hier, für dich.'], kafiweh: ['S Hemp isch jetzt halt bruun. Lueg, en Löi!', 'Das Hemd ist jetzt eben braun. Schau, ein Löwe!'],
  fragja: [['Perfekt, merci!', 'Perfekt, danke!']], fragnei: [['Aha! Dänn wart ich. Merci für d Ehrlichkeit.', 'Aha! Dann warte ich. Danke für die Ehrlichkeit.']], fragfalsch: [['Mir sind da nöd richtig, oder?', 'Wir sind hier nicht richtig, oder?']],
  ruck: [['Hoppla! Das isch kei Achterbahn.', 'Hoppla! Das ist keine Achterbahn. Vor dem Stillstand die Bremse lösen.'], ['Mini Zytig! Süferli, bitte.', 'Meine Zeitung! Sanft, bitte. Vor dem Stillstand die Bremse lösen.']], kurve: [['Uiii, d Kurve!', 'Uiii, die Kurve! Auf die rote Tafel achten.']], not: [['Jesses! Was isch gsi?', 'Herrje! Was war das? Früher läuten, dann braucht es keine Notbremse.']],
  frueh: ['Stopp, mir sind z früeh. Z früeh isch au nöd pünktlich.', 'Halt, wir sind zu früh. Zu früh ist auch nicht pünktlich.'] };

// ---------- Abrechnung
/** halte: [{ wie: 'genau' | 'noch' | 'vorbei', d: Sekunden gegen Plan }] ohne den ersten. Schulnote 1 bis 6 auf Viertel, 6 ist das Beste */
export function note({ halte, ruhe, nett = 0, grob = 0 }) { if (!halte.length) return 1; const n = halte.length, g = halte.reduce((s, h) => s + ({ genau: 1, noch: .6 }[h.wie] || 0), 0) / n, p = halte.reduce((s, h) => s + klemm(0, 1, 1 - (Math.abs(h.d) - 12) / 48), 0) / n; return klemm(1, 6, Math.round((1 + 5 * (.35 * klemm(0, 1, ruhe / 92) + .33 * p + .32 * g) + Math.min(2, nett) * .12 - grob * .15) * 4) / 4); }
export const noteText = n => String(n).replace('.', ',');
/** Lohn in Rappen: [fest, Zulage]. m: gefahrene Meter */
export function lohn(fahrten, m, n, r) { const fest = Math.round((500 + fahrten * 450 + m * .45) * STUFEN[r][2] / 50) * 50; return [fest, Math.round(fest * (n >= 5.5 ? .5 : n >= 5 ? .3 : n >= 4 ? .1 : 0) / 50) * 50]; }
export const urteil = n => n >= 6 ? ['Sächsi! So fahrt me Tram.', 'Eine Sechs! So fährt man Tram.'] : n >= 5 ? ['Sehr guet. D Lüüt händ nüt gmerkt, und das isch s Beschte.', 'Sehr gut. Die Leute haben nichts gemerkt, und das ist das Beste.'] : n >= 4 ? ['Gnüegend. Gnüegend isch au en Note.', 'Genügend. Genügend ist auch eine Note.'] : ['Ungnüegend. Aber s Tram isch na ganz, das zellt au.', 'Ungenügend. Aber das Tram ist noch ganz, das zählt auch.'];

// ---------- Was bleibt
export const LEER = { punkte: 0, dienste: 0, gaeste: 0, genau: 0, gewartet: 0, best: {} };
export function lade(s) { const o = { ...LEER, best: {} }, z = v => Number.isInteger(v) && v >= 0 && v < 1e7; if (!s || typeof s !== 'object') return o; for (const k in LEER) if (k !== 'best' && z(s[k])) o[k] = s[k]; for (const d of DIENSTE) { const n = s.best?.[d.id]; if (typeof n === 'number' && n >= 1 && n <= 6) o.best[d.id] = n; } return o; }
/** Nach dem Dienst: neuer Stand und was sich geändert hat */
export function verbuche(s, { id, n, gaeste, genau, gewartet }) { const vor = rang(s.punkte), o = { ...s, punkte: s.punkte + (n >= 5 ? 2 : 1), dienste: s.dienste + 1, gaeste: s.gaeste + gaeste, genau: s.genau + genau, gewartet: s.gewartet + gewartet, best: { ...s.best, [id]: Math.max(n, s.best[id] || 0) } }, nach = rang(o.punkte); return { stand: o, auf: nach > vor ? STUFEN[nach][1] : null, neu: nach > vor ? DIENSTE.filter(d => d.rang > vor && d.rang <= nach).map(d => d.name) : [], rekord: n > (s.best[id] || 0) && s.best[id] > 0 }; }
