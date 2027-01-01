// Heute in Zürich: jeden Tag drei kleine Aufgaben, dazu sechs in der Woche. Regeln ohne Bild, prüfbar mit node (pakete/pruefung/p84-regeln.mjs).
// Alle haben am gleichen Tag dieselben Aufgaben: Sie folgen allein aus dem Datum, ein Server muss nichts verteilen. Gezählt wird nach Ereignissen (melde), die später der Server bestätigt.
// Nichts verfällt, nichts wird bestraft: Das Wochenziel zählt Aufgaben, nicht Tage. Wer zweimal in der Woche spielt, erreicht es auch.

/** Der Tag beginnt um 4 Uhr früh, damit eine späte Runde nicht mittendrin neue Aufgaben bekommt. Zahl der Tage seit 1970 */
export const tagVon = d => { const e = new Date(d.getTime() - 4 * 36e5); return Math.round(Date.UTC(e.getFullYear(), e.getMonth(), e.getDate()) / 864e5); };
export const wocheVon = n => n - (n + 3) % 7, WOCHENZIEL = 6, WOCHENLOHN = 6000; // Montag der Woche

const ort = (id, x, z, name, t, s) => ({ id: 'ort_' + id, art: 'ort', t, s, was: 'ort', bei: id, n: 1, lohn: 800, x, z, name, r: 26 });
const foto = (id, name, s) => ({ id: 'foto_' + id, art: 'foto', t: `${name} fotografieren`, s: s + ' Die Kamera ist im Handy.', was: 'foto', bei: id, n: 1, lohn: 900, motiv: id });
const bank = (id, x, z, r, name, s) => ({ id: 'bank_' + id, art: 'bank', t: `Absitzen: ${name}`, s, was: 'sitzen', bei: id, n: 20, ein: 's', lohn: 800, x, z, name, r });
const rundi = (id, name, s) => ({ id: 'rundi_' + id, art: 'rundi', t: `${name} fahren`, s, was: 'rundi', bei: id, n: 1, lohn: 1500, wo: 'rundi:' + id });
const gruss = (id, x, z, r, name, n, s) => ({ id: 'gruss_' + id, art: 'gruss', t: `Grüezi säge: ${name}`, s, was: 'gruezi', bei: id, n, lohn: 900, x, z, name, r });

/** Drei Gruppen, aus jeder kommt eine Aufgabe. was: Ereignis, bei: genau dieses, n: wie viel, wo: Ort, den das Spiel sucht */
export const GRUPPEN = [
  { name: 'Unterwegs', schluss: 'rundi', liste: [
    { id: 'kurier', art: 'arbeit', t: 'Etwas ausliefern', s: 'Hol in einem Laden eine Bestellung ab und bring sie an die Tür.', was: 'kurier', n: 1, lohn: 1000, wo: 'kurier' },
    { id: 'taxi', art: 'arbeit', t: 'Jemanden heimfahren', s: 'Setz dich in ein Taxi und nimm jemanden mit, der winkt.', was: 'taxi', n: 1, lohn: 1200, wo: 'taxi' },
    { id: 'putzen', art: 'arbeit', t: 'Limmat putzen', s: 'Fisch drei Sachen aus dem Wasser. Brigitte am Ufer gibt dir das Netz.', was: 'putzen', n: 3, lohn: 1200, wo: 'putzen' },
    { id: 'dienst', art: 'arbeit', t: 'Einen Tramdienst fahren', s: 'Löse an einer Haltestelle jemanden ab und bring das Tram ans Ziel.', was: 'dienst', n: 1, lohn: 1500, wo: 'tramdienst' },
    { id: 'tram', art: 'fahrt', t: 'Tram fahren, nur so', s: 'Steig ein und fahr drei Haltestellen mit, auch mit Umsteigen. Fenster gibt es auf beiden Seiten.', was: 'halte', n: 3, lohn: 800, wo: 'tram' },
    { id: 'zug', art: 'fahrt', t: 'Mit der S-Bahn hinaus', s: 'Fahr einen Kilometer mit dem Zug. Zwischen Hauptbahnhof und Wollishofen siehst du den See.', was: 'zug', n: 1000, ein: 'm', lohn: 1000, wo: 'hb' },
    { id: 'velo', art: 'eigen', t: 'Velotour', s: 'Anderthalb Kilometer auf dem Velo, wohin du willst.', was: 'velo', n: 1500, ein: 'm', lohn: 800, wo: 'velo' },
    { id: 'boot', art: 'eigen', t: 'Aufs Wasser', s: 'Nimm ein Boot und fahr 800 Meter hinaus. Die Schwäne haben Vortritt.', was: 'boot', n: 800, ein: 'm', lohn: 900, wo: 'boot' },
    { id: 'fuss', art: 'eigen', t: 'Eine Runde zu Fuss', s: 'Geh einen Kilometer durch die Stadt. Gassen zählen gleich viel wie Strassen.', was: 'fuss', n: 1000, ein: 'm', lohn: 900 },
    { id: 'sprung', art: 'wasser', t: 'Ein Sprung in die Limmat', s: 'Steig auf ein Brückengeländer und spring. Wer sich im Flug zusammenzieht, spritzt höher.', was: 'bruecke', n: 1, lohn: 900, wo: 'schwumm' },
    { id: 'enten', art: 'wasser', t: 'Fünf Badeenten finden', s: 'Walti auf der Münsterbrücke vermisst zwölf. Fünf genügen für heute.', was: 'ente', n: 5, lohn: 1200, wo: 'schwumm' },
    rundi('chopf', 'Chopfstei-Klassiker', 'Mit dem Velo durchs Niederdorf. Die Zeit ist heute egal, ankommen zählt.'),
    rundi('quai', 'Quai-Rundi', 'Mit dem Auto der Sihl entlang und über die Quaibrücke. Ankommen zählt.'),
    rundi('toeffli', 'Töffli-Rundi', 'Eine Runde durchs Wollihood. Ankommen zählt, auch mit Rückenwind.'),
    rundi('see', 'See-Rundi', 'Mit dem Motorboot um die Tore vor der Roten Fabrik. Ankommen zählt.')] },
  { name: 'Hinschauen', schluss: 'ort', liste: [
    { id: 'aussicht', art: 'blick', t: 'Eine Aussicht geniessen', s: 'Geh zu einem Aussichtspunkt und such mit dem Blick, was es zu sehen gibt.', was: 'aussicht', n: 1, lohn: 900, wo: 'aussicht' },
    foto('gross', 'Das Grossmünster', 'Zwei Türme, und jeder in Zürich hat eine Meinung, von wo sie am besten aussehen.'), foto('frau', 'Das Fraumünster', 'Der schlanke grüne Helm gehört in jedes Album.'), foto('peter', 'St. Peter', 'Sein Zifferblatt ist das grösste an einem Kirchturm in Europa.'),
    foto('prediger', 'Die Predigerkirche', 'Der höchste Kirchturm der Altstadt steht im Niederdorf, und kaum jemand weiss es.'), foto('landes', 'Das Landesmuseum', 'Ein Schloss, das nie eines war.'), foto('hb', 'Den Hauptbahnhof', 'Am besten mit der grossen Uhr.'), foto('oper', 'Das Opernhaus', 'Vom Sechseläutenplatz aus passt es ganz ins Bild.'),
    foto('urania', 'Die Sternwarte Urania', 'Der Turm mit der Kuppel, mitten in der Stadt.'), foto('egg', 'Die Kirche auf der Egg', 'Sie schaut von der Anhöhe über ganz Wollishofen.'), foto('fabrik', 'Die Rote Fabrik', 'Rot ist sie wirklich.'),
    ort('lindenhof', -60, -81, 'Lindenhof', 'Auf den Lindenhof', 'Steig hinauf. Hier stand schon ein römisches Kastell, heute spielen Leute Schach mit grossen Figuren.'), ort('poly', 384, -276, 'Polyterrasse', 'Auf die Polyterrasse', 'Vor der ETH liegt dir die halbe Stadt zu Füssen.'), ort('rathaus', 42, 62, 'Rathausbrücke', 'Auf die Gmüesbrugg', 'So heisst die Rathausbrücke bei denen, die hier wohnen. Früher war hier Gemüsemarkt.'),
    ort('muenster', -103, 274, 'Münsterhof', 'Auf den Münsterhof', 'Lange ein Parkplatz, seit 2016 gehört er den Leuten.'), ort('zwing', 142, 262, 'Terrasse beim Grossmünster', 'Zum Grossmünster hinauf', 'Von der Terrasse schaust du über die Limmat zu den anderen Kirchen.'), ort('sechse', 312, 644, 'Sechseläutenplatz', 'Auf den Sechseläutenplatz', 'Der Boden ist Valser Quarzit. Im Frühling brennt hier der Böögg.'),
    ort('landi', -470, 2290, 'Landiwiese', 'Auf die Landiwiese', 'Benannt nach der Landesausstellung von 1939. Viel Wiese, viel See.'), ort('hafen', -190, 3790, 'Hafen Wollishofen', 'Zum Hafen Wollishofen', 'Masten, Möwen, und abends das beste Licht am See.'),
    bank('lindenhof', -60, -81, 70, 'Lindenhof', 'Setz dich auf dem Lindenhof auf eine Bank und bleib einen Moment sitzen.'), bank('buerkli', -18, 629, 130, 'Bürkliplatz', 'Setz dich am Bürkliplatz hin und schau auf den See.'), bank('sechse', 312, 644, 110, 'Sechseläutenplatz', 'Setz dich auf dem Sechseläutenplatz hin. Die Stühle darf man verrücken, die Aussicht nicht.'),
    bank('landi', -470, 2290, 220, 'Landiwiese', 'Setz dich am See auf eine Bank. Zwanzig Sekunden nichts tun zählt als Leistung.'), bank('hafen', -190, 3790, 220, 'Hafen Wollishofen', 'Setz dich beim Hafen hin und hör den Masten zu.')] },
  { name: 'Leute', schluss: 'tier', liste: [
    gruss('hb', -106, -504, 190, 'beim Hauptbahnhof', 3, 'Grüss drei Leute rund um den Bahnhofplatz. Ja, auch die Eiligen.'), gruss('dorf', 150, -196, 190, 'im Niederdorf', 4, 'Grüss vier Leute in den Gassen des Niederdorfs.'), gruss('bahnhofstr', -215, 60, 240, 'an der Bahnhofstrasse', 4, 'Grüss vier Leute an der Bahnhofstrasse. Die Uhren schauen nicht zurück, die Leute schon.'), gruss('quai', 87, 200, 200, 'am Limmatquai', 3, 'Grüss drei Leute am Limmatquai.'),
    { id: 'winken', art: 'geste', t: 'Winken, bis jemand winkt', s: 'Wink Leuten zu, bis drei zurückwinken oder nicken. Winken ist bei den Aktionen.', was: 'zurueck', n: 3, lohn: 900 },
    { id: 'petanque', art: 'spiel', t: 'Eine Partie Pétanque', s: 'Auf dem Platzspitz, in der Stadthausanlage oder auf dem Lindenhof. Gewinnen ist nicht nötig.', was: 'petanque', n: 1, lohn: 1100, wo: 'petanque' },
    { id: 'brunnen', art: 'wasser', t: 'Drei Brunnen probieren', s: 'Trink aus drei verschiedenen Brunnen. Das Wasser ist überall gratis und überall das beste der Stadt.', was: 'schluck', n: 3, lohn: 900, wo: 'brunnen' },
    { id: 'applaus', art: 'geste', t: 'Applaus auf der Strasse', s: 'Klatsche bei jemandem, der auf der Strasse Musik macht. Bei Regen machen sie Pause.', was: 'applaus', n: 1, lohn: 900, wo: 'stand:musik' },
    { id: 'tier', art: 'tier', t: 'Zwei Tiere streicheln', s: 'Hund oder Katze, Hauptsache, sie mögen es. Gassigänger gibt es überall.', was: 'tier', n: 2, lohn: 900 }, { id: 'tier1', art: 'tier', t: 'Jemandem den Kopf kraulen', s: 'Streichle einen Hund oder eine Katze. Zuerst langsam hingehen.', was: 'tier', n: 1, lohn: 700 },
    { id: 'marroni', art: 'zahl', t: 'Heissi Marroni', s: 'Kauf eine Tüte Marroni an einem der Häuschen. Kostet Fr. 8.–, dafür gibt es warme Hände.', was: 'stand', bei: 'marroni', n: 1, lohn: 1700, wo: 'stand:marroni' }, { id: 'wurst', art: 'zahl', t: 'Bratwurst mit Bürli', s: 'Am Stand beim Bellevue, Fr. 9.50. Senf ist Verhandlungssache, in Zürich eher nicht.', was: 'stand', bei: 'wurst', n: 1, lohn: 1850, wo: 'stand:wurst' },
    { id: 'kafi', art: 'zahl', t: 'Kafipause', s: 'Bestell im Café etwas an der Theke. Dario weiss immer etwas.', was: 'kafi', n: 1, lohn: 1400, wo: 'cafe' }, { id: 'blasen', art: 'zahl', t: 'Seifenblasen bestellen', s: 'Gib dem Künstler zwei Franken, dann werden es mehr. Bei Regen macht er Pause.', was: 'stand', bei: 'blasen', n: 1, lohn: 1100, wo: 'stand:blasen' }] }];

/** Gleichmässig verteilter Wert von 0 bis 1 aus ganzen Zahlen */
const wurf = (a, b, c) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b + 1 | 0, 668265263) ^ Math.imul(c + 7 | 0, 1274126177); h = Math.imul(h ^ h >>> 13, 1103515245); h = Math.imul(h ^ h >>> 16, 2246822519); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
/** Reihenfolge einer Runde durch alle Aufgaben einer Gruppe: nie zweimal hintereinander dieselbe Art. Jede Runde hört mit schluss auf und fängt mit etwas anderem an, darum stimmt es auch beim Übergang */
const fertig = new Map();
export function reihe(g, runde) {
  const k = g * 1e6 + runde; if (fertig.has(k)) return fertig.get(k); const G = GRUPPEN[g];
  for (let v = 0; v < 2000; v++) { const rest = G.liste.slice(), l = []; let letzte = G.schluss;
    while (rest.length) { const je = {}; for (const a of rest) je[a.art] = (je[a.art] || 0) + 1; const muss = Object.keys(je).find(a => a !== letzte && je[a] * 2 > rest.length + 1), wahl = rest.filter(a => a.art !== letzte && (!muss || a.art === muss)); if (!wahl.length) break; const a = wahl[Math.floor(wurf(runde * 31 + g, l.length, v) * wahl.length)]; l.push(a); rest.splice(rest.indexOf(a), 1); letzte = a.art; }
    if (!rest.length && letzte === G.schluss) { if (fertig.size > 40) fertig.clear(); fertig.set(k, l); return l; } }
  throw new Error('keine Reihenfolge für Gruppe ' + g);
}
const an = (g, n) => { const L = GRUPPEN[g].liste.length, r = Math.floor((n + g * 5) / L); return [reihe(g, r), (n + g * 5) - r * L]; };
/** Die drei Aufgaben eines Tages */
export const aufgaben = n => GRUPPEN.map((_, g) => { const [l, i] = an(g, n); return l[i]; });
/** «Lieber etwas anderes»: für alle dieselbe Ausweichaufgabe, von anderer Art als heute und gestern, wenn möglich auch als morgen */
export function statt(g, n) { const [l, i] = an(g, n), [v, h, m] = [-1, 0, 1].map(d => { const [q, j] = an(g, n + d); return q[j]; }), L = l.length, such = f => { for (let k = 0; k < L; k++) { const a = l[(i + (L >> 1) + k) % L]; if (a.id !== m.id && a.art !== h.art && f(a)) return a; } return null; }; return such(a => a.art !== v.art && a.art !== m.art) || such(a => a.art !== v.art) || such(() => true); }

// ---------- Stand
export const leer = () => ({ tag: 0, hat: [0, 0, 0], statt: [0, 0, 0], woche: 0, n: 0, voll: 0, alle: 0, wochen: 0 });
const ganz = (v, max = 1e6) => Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0;
export function lade(v) { const s = leer(); if (!v || typeof v !== 'object') return s; for (const k of ['tag', 'woche', 'n', 'alle', 'wochen']) s[k] = ganz(v[k]); s.voll = v.voll ? 1 : 0; for (const k of ['hat', 'statt']) if (Array.isArray(v[k])) s[k] = [0, 1, 2].map(i => ganz(v[k][i])); return s; }
/** Auf den heutigen Tag bringen. Wer die Uhr zurückstellt, bekommt den alten Tag nicht nochmals */
export function aufTag(s, n) { if (n <= s.tag) return s; const w = wocheVon(n), o = { ...s, tag: n, hat: [0, 0, 0], statt: [0, 0, 0] }; return w === s.woche ? o : { ...o, woche: w, n: 0, voll: 0 }; }
export const heute = s => aufgaben(s.tag).map((a, g) => s.statt[g] ? statt(g, s.tag) : a);
export const getan = (s, g) => s.hat[g] >= heute(s)[g].n;
export const tausche = (s, g) => s.statt[g] || getan(s, g) ? s : { ...s, statt: s.statt.map((v, i) => i === g ? 1 : v), hat: s.hat.map((v, i) => i === g ? 0 : v) };
/** Ein Ereignis zählen. bei: was genau, m: wie viel. Gibt den neuen Stand und was dabei geschah: { g, a, hat, fertig, tag, woche } */
export function zaehle(s, was, bei, m = 1) {
  const l = heute(s), da = []; let o = s;
  l.forEach((a, g) => { if (a.was !== was || a.bei !== undefined && !(Array.isArray(bei) ? bei : [bei]).includes(a.bei) || o.hat[g] >= a.n || !(m > 0)) return; const hat = Math.min(a.n, o.hat[g] + m), fertig = hat >= a.n; o = { ...o, hat: o.hat.map((v, i) => i === g ? hat : v) };
    const e = { g, a, hat, fertig, tag: false, woche: false }; if (fertig) { o = { ...o, n: o.n + 1, alle: o.alle + 1 }; e.tag = l.every((b, i) => o.hat[i] >= b.n); if (o.n >= WOCHENZIEL && !o.voll) { o = { ...o, voll: 1, wochen: o.wochen + 1 }; e.woche = true; } } da.push(e); });
  return [o, da];
}
export const einheit = (a, v) => a.ein === 'm' ? a.n >= 1000 ? `${(v / 1000).toFixed(1)} von ${(a.n / 1000).toFixed(1).replace('.0', '')} km` : `${Math.floor(v / 10) * 10} von ${a.n} m` : a.ein === 's' ? `${Math.floor(v)} von ${a.n} Sekunden` : a.n > 1 ? `${v} von ${a.n}` : '';

// ---------- Was heute für ein Tag ist
const ostern = j => { const a = j % 19, b = Math.floor(j / 100), c = j % 100, d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - c % 4) % 7, f = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114; return Date.UTC(j, Math.floor(f / 31) - 1, f % 31 + 1) / 864e5; };
const FEST = { '1-1': 'Es guets Neus! Die Stadt schläft noch ein wenig.', '1-2': 'Bächtelistag. Zürich hat nochmals frei.', '5-1': 'Tag der Arbeit. Heute ist auch Nichtstun in Ordnung.', '8-1': '1. August. Wer heute Abend hinaufschaut, sieht mehr als Sterne.', '12-6': 'De Samichlaus chunnt. Nüssli und Mandarine bereithalten.', '12-24': 'Heiligabend. Um vier schliessen die Läden, dann wird es still.', '12-25': 'Schöni Wiehnacht! Leere Strassen, volle Stuben.', '12-26': 'Stephanstag. Spazieren hilft gegen die Guetzli.', '12-31': 'Silvester. Heute Nacht läuten alle Glocken zusammen.' };
const BEWEGLICH = [[-2, 'Karfreitag. Die Trams fahren wie am Sonntag.'], [0, 'Ostersonntag. Jemand hat Eier im Park versteckt.'], [1, 'Ostermontag. Noch ein freier Tag für die Stadt.'], [39, 'Auffahrt. Halb Zürich ist im Tessin, die andere Hälfte hat Platz.'], [49, 'Pfingsten. Am See wird es voll.'], [50, 'Pfingstmontag. Lang schlafen ist erlaubt.']];
const WTAG = [['Montag. Die Stadt tut so, als wäre sie wach.', 'Neue Woche. Drei kleine Sachen, mehr muss nicht.'], ['Dienstag. Am Bürkliplatz ist Gemüsemarkt.', 'Dienstag. Marktfrauen wissen mehr als das Radio.'], ['Mittwoch. Am Nachmittag gehört die Stadt den Kindern.', 'Halbe Woche geschafft.'], ['Donnerstag. Fast schon Feierabend.', 'Donnerstag, der kleine Freitag.'], ['Freitag. Gemüse am Bürkliplatz, und dann Wochenende.', 'Freitag. Ab vier sind die Quais voll.'], ['Samstag. Alle sind im Niederdorf, und niemand weiss, warum.', 'Samstag. Ausschlafen, dann hinaus.'], ['Sonntag. Die Läden sind zu, der See ist offen.', 'Sonntag. Langsam gehen ist heute Pflicht.']];
export function spruch(n) { const d = new Date(n * 864e5), j = d.getUTCFullYear(), m = d.getUTCMonth() + 1, t = d.getUTCDate(), w = (n + 3) % 7; if (FEST[`${m}-${t}`]) return FEST[`${m}-${t}`]; const b = BEWEGLICH.find(([v]) => ostern(j) + v === n); if (b) return b[1]; return WTAG[w][Math.floor((n + 3) / 7) % 2]; }
export const DATUM = n => { const d = new Date(n * 864e5); return `${['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'][(n + 3) % 7]}, ${d.getUTCDate()}. ${['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'][d.getUTCMonth()]}`; };
export const LOB = ['Das war s für hüt. Morn git s Neus.', 'Alles gmacht. D Stadt isch zfride.', 'Drü vo drü. Jetzt dörfsch absitze.', 'Fertig für hüt. Suber!'];
