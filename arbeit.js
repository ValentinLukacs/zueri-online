// Arbeit in Zürich: Regeln, Löhne und Texte, ohne Bild. Später gehört das auf den Server: Er vergibt Aufträge und zählt den Lohn.
// Vier Arbeiten: Kurier (zu Fuss oder mit dem Velo), Taxi, Limmatputzete mit dem Boot und kleine Gelegenheiten am Weg.
// Entscheiden muss man überall dasselbe: schnell oder sorgfältig. Beides geht nicht immer. Misslingen kostet Trinkgeld, nie den ganzen Lohn.
export const zufall = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, klemm = (a, b, x) => Math.max(a, Math.min(b, x));
const nim = (l, i) => l[Math.floor(zufall(i) * l.length) % l.length];

// ---------- Kurier
/** Was die Läden verschicken. eilt: verliert mit der Zeit, heikel: verliert bei Stössen, robust: nimmt nichts übel, dafür weniger Lohn */
export const WARE = {
  blumen: [['Rosenstrauss', 'eilt'], ['Orchidee', 'heikel']], buch: [['Bücherpaket', 'robust'], ['Atlas', 'robust']], konfi: [['Geburtstagstorte', 'heikel'], ['Schachtel Pralinés', 'eilt']],
  baecker: [['Sack warme Gipfeli', 'eilt'], ['Laib Ruchbrot', 'robust']], apotheke: [['Hustensirup', 'eilt'], ['Tüte aus der Apotheke', 'eilt']], comestibles: [['Znüniplatte', 'heikel'], ['Käse für ein Fondue', 'eilt']],
  wein: [['Kiste Wein', 'heikel'], ['Flasche Räuschling', 'heikel']], optik: [['Brille', 'heikel'], ['Lupe', 'robust']], spiel: [['Modelleisenbahn', 'heikel'], ['Jasskarten', 'robust']], geschenk: [['Geschenk mit Schleife', 'heikel'], ['Paket', 'robust']] };
export const ART = { eilt: ['Es eilt', 'Zustand', 'pressiert'], heikel: ['Zerbrechlich', 'Zustand', 'isch heikel'], robust: ['Hält etwas aus', 'Zustand', 'haltet öppis us'] };
export const STUFEN = [[0, 'Aushilfe', 1], [5, 'Kurier', 1.1], [15, 'Stammkurier', 1.2], [30, 'Stadtlegende', 1.35]];
export const stufe = n => STUFEN.filter(s => n >= s[0]).at(-1);
/** Lohn für m Meter in Rappen: 6 Franken, dazu 1.20 je 100 m */
export const kurierLohn = (m, art, n = 0) => Math.round((600 + m * 1.2) * (art === 'robust' ? .85 : 1) * stufe(n)[2] / 50) * 50;
/** Sekunden, in denen nichts verloren geht: zügig mit dem Velo oder rennend zu schaffen */
export const kurierZeit = m => 25 + m / 3.4;
/** Neuer Zustand 0…1. e: { dt, t bisher, zeit, stoss Wucht in m/s, fall Höhe in m } */
export function zustand(z, art, e) { if (art === 'eilt') return e.t > e.zeit ? Math.max(0, z - e.dt / (e.zeit * 1.1)) : z; if (art === 'heikel') return Math.max(0, z - (e.stoss > 1.5 ? klemm(.06, .5, (e.stoss - 1) * .07) : 0) - (e.fall > 1.2 ? klemm(.1, .5, e.fall * .12) : 0)); return Math.max(.6, z - (e.stoss > 5 ? .1 : 0)); }
/** Serie: Wer innert drei Minuten weiterfährt, bekommt je Lieferung 10 Prozent mehr Trinkgeld, höchstens 50 */
export const SERIE = 180, trinkgeld = (lohn, z, serie = 0) => Math.round(lohn * (z > .95 ? .4 : z > .7 ? .25 : z > .4 ? .1 : 0) * (1 + Math.min(5, serie) * .1) / 10) * 10;
export const abgabe = z => z > .95 ? ['Wow, tipptopp! Das isch ja wie grad ipackt.', 'Wow, tadellos! Wie frisch eingepackt.'] : z > .7 ? ['Merci vilmal, da isch na öppis für dich.', 'Vielen Dank, hier ist noch etwas für dich.'] : z > .4 ? ['Es hät es bitzeli glitte, aber es gaht na.', 'Es hat ein wenig gelitten, aber es geht noch.'] : ['Uiuiui. Isch das über de Üetliberg cho?', 'Oje. Kam das über den Üetliberg?'];
export const mitgeben = (ware, art, wohin, weit) => [[`Chasch du das mitneh? ${ware}, ${ART[art][2]}.`, `Kannst du das mitnehmen? ${ware}. ${{ eilt: 'Es eilt, sonst ist nichts mehr damit anzufangen.', heikel: 'Zerbrechlich, also nirgends anstossen.', robust: 'Das hält etwas aus.' }[art]}`], [`A d ${wohin}, bitte.`, `An die Adresse ${wohin}, ${weit} von hier.`]];

// ---------- Taxi
/** Fahrgäste: [wer, Art, Satz beim Einsteigen, Satz unterwegs]. eilig: Zeit zählt, ruhig: Stösse und hartes Bremsen zählen, schauen: will über einen schönen Ort */
export const GAESTE = [
  ['Frau Aeschbacher', 'ruhig', ['Grüezi. Aber gmüetlich, gälled Si.', 'Guten Tag. Aber gemütlich, bitte.'], ['Früener isch da na es Rössli-Tram gfahre.', 'Früher fuhr hier noch ein Rösslitram.'], 'hanna'],
  ['Herr Wyss', 'eilig', ['I mues i zwei Minute det si!', 'Ich muss in zwei Minuten dort sein!'], ['Ja, ich bi scho fascht da. Nei, würkli.', 'Ja, ich bin schon fast da. Nein, wirklich.'], 'beat'],
  ['Selin', 'eilig', ['Mini Prüefig fangt grad a, bitte Gas gäh.', 'Meine Prüfung fängt gleich an, bitte Gas geben.'], ['Wer hät das Integral erfunde? Ebe.', 'Wer hat das Integral erfunden? Eben.'], 'selin'],
  ['Herr Okafor', 'ruhig', ['Ich ha e Torte uf de Chnü. Süferli, bitte.', 'Ich habe eine Torte auf den Knien. Behutsam, bitte.'], ['D Torte seit merci.', 'Die Torte bedankt sich.'], 'kofi'],
  ['Mirjam', 'ruhig', ['Hoi. Ich bi geschter lang im Uusgang gsi.', 'Hoi. Ich war gestern lange im Ausgang.'], ['Bitte kei Kurve meh.', 'Bitte keine Kurven mehr.'], 'mira'],
  ['Frau Tanaka', 'eilig', ['Ich bin sieben Minuten zu früh. Das ist zu spät!', ''], ['In der Schweiz ist sogar der Stau pünktlich.', ''], 'jin'],
  ['Lea', 'eilig', ['Ich ha em Gspänli gseit, ich sig scho da.', 'Ich habe meinem Freund gesagt, ich sei schon da.'], ['Säg nüt, ich schrieb grad «Stau».', 'Sag nichts, ich schreibe gerade «Stau».'], 'lea'],
  ['Herr Bodmer', 'ruhig', ['Fahred Si, wie wenn s Ihres eigete Auto wär.', 'Fahren Sie, als wäre es Ihr eigenes Auto.'], ['Füfzg isch au schnäll, wämer häreluegt.', 'Fünfzig ist auch schnell, wenn man hinschaut.'], 'fredy']];
/** Zürcher Tarif: 8 Franken Grundtaxe, 5 Franken je Kilometer. Kurze Fahrten kosten mindestens 10 */
export const taxe = m => Math.max(1000, Math.round((800 + m * .5) / 50) * 50), taxiZeit = m => 30 + m / 6.5;
/** Laune 0…1. e: { dt, t, zeit, stoss, bes (m/s²), quer (m/s) } */
export function laune(z, art, e) { const st = e.stoss > 1.2 ? klemm(.05, .5, e.stoss * .06) : 0; if (art === 'eilig') return Math.max(0, z - (e.t > e.zeit ? e.dt / (e.zeit * .9) : 0) - st * .5); return Math.max(0, z - st - (e.bes < -7.5 ? e.dt * .22 : 0) - (e.quer > 2 ? e.dt * .18 : 0)); }
export const taxiTrinkgeld = (f, z) => Math.round(f * (z > .95 ? .5 : z > .7 ? .3 : z > .4 ? .12 : 0) / 10) * 10;
export const abschied = (z, art) => z > .95 ? art === 'eilig' ? ['Rekordziit! Stimmt so.', 'Rekordzeit! Stimmt so.'] : ['So möcht ich immer gfahre werde.', 'So möchte ich immer gefahren werden.'] : z > .7 ? ['Merci und en schöne Tag.', 'Danke und einen schönen Tag.'] : z > .4 ? ['Isch guet. S nächschtmal nimm ich s Tram.', 'Ist gut. Das nächste Mal nehme ich das Tram.'] : art === 'eilig' ? ['S Tram wär scho lang da gsi.', 'Das Tram wäre schon lange da gewesen.'] : ['Ich lauf s nächscht Mal. Oder ich flüg.', 'Ich gehe das nächste Mal zu Fuss. Oder ich fliege.'];

// ---------- Limmatputzete
export const TREIBGUT = [['ring', 'Schwimmring', 350], ['ball', 'Wasserball', 250], ['ente', 'Badeente', 500], ['flasche', 'Flasche', 150], ['hut', 'Sonnenhut', 300], ['paddel', 'Paddel', 450]];
export const PUTZEN = 8, PUTZLOHN = 1500;
export const BRIGITTE = { anfang: [['Bisch du scho mal Boot gfahre? D Limmat isch wieder es Fundbüro.', 'Bist du schon mal Boot gefahren? Die Limmat ist wieder ein Fundbüro.'], [`${PUTZEN} Sache schwümmed umenand. Langsam zuefahre, suscht gönds under.`, `${PUTZEN} Dinge schwimmen herum. Langsam heranfahren, sonst gehen sie unter. Finderlohn pro Stück, und 15 Franken, wenn alles draussen ist.`]], ende: [['Suuber! Jetzt chamer wieder i d Limmat gumpe.', 'Sauber! Jetzt kann man wieder in die Limmat springen.']], dank: [['Morn schwümmt sicher wieder öppis.', 'Morgen schwimmt sicher wieder etwas.']] };

// ---------- Gelegenheiten
/** Orte, nach denen Gäste fragen: [Name, x, z] */
export const ZIELE = [['Grossmünster', 131, 250], ['Bahnhof', -150, -640], ['Lindenhof', -60, -86], ['Opernhaus', 372, 700], ['See', 20, 700], ['Bahnhofstrasse', -210, 130], ['Universität', 420, -250], ['Paradeplatz', -200, 330], ['Central', 100, -470]];
/** Zeigt man richtig? w: Winkel daneben in Radiant */
export const gezeigt = w => Math.abs(w) < .38 ? 2 : Math.abs(w) < .75 ? 1 : 0;
export const FRAGE = z => [[`Excuse me, ${z}? Wo ist das?`, 'Dreh dich in die Richtung und zeig hin.']];
export const ANTWORT = [['Oh. Hm. Sure? Okay …', 'Sie glauben dir kein Wort. Oder doch, und laufen in den See.'], ['Aha, ungefähr dort. Danke!', 'Ungefähr reicht auch.'], ['Perfekt! Sie sind von hier, das merkt man.', 'Genau die richtige Richtung.']];
export const NAMEN = ['R. Hürlimann', 'S. Ammann', 'U. Keller', 'D. Bachmann', 'N. Gerber', 'A. Suter', 'L. Meili', 'M. Zollinger'];
export const FUND = { dank: [['Mis Portemonnaie! Und s Gäld isch na dine. Ich glaub s nöd.', 'Mein Portemonnaie! Und das Geld ist noch drin. Ich glaub es nicht.'], ['Da, das isch für dich. Und en Kafi zguet.', 'Hier, das ist für dich.']] };

// ---------- Angebote: Wer gerade etwas braucht, folgt aus Ort und Zeitfenster. So sehen später alle Spieler dieselben
export const FENSTER = 420;
export const offen = (i, zeit, anteil, salz) => zufall(i * 3.7 + Math.floor(zeit / FENSTER + zufall(i + salz)) * 17.3 + salz) < anteil;
/** Ziel in passender Entfernung. adr: Liste, ort: Funktion Eintrag → [x, z] */
export function zielWahl(adr, ort, von, min, max, keim) { let b = null, g = 1e9; const soll = min + (max - min) * zufall(keim); for (let n = 0; n < 150; n++) { const r = adr[Math.floor(zufall(keim + n * 1.31) * adr.length)], o = ort(r); if (!o) continue; const e = Math.hypot(o[0] - von.x, o[1] - von.z), f = Math.abs(e - soll) + (e < min || e > max ? 400 : 0); if (f < g) { g = f; b = r; } } return b; }

// ---------- Was man geleistet hat
export const LEER = { kurier: 0, taxi: 0, putzen: 0, fund: 0, wege: 0, verdient: 0, best: 0 };
export const ladeStand = s => { const o = { ...LEER }; if (s && typeof s === 'object') for (const k in o) if (Number.isInteger(s[k]) && s[k] >= 0) o[k] = s[k]; return o; };
export const PREISE = { marroni: 800, wurst: 950, blasen: 200, musik: 200, bild: 0 };
