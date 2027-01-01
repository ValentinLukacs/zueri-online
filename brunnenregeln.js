// Brunnen und Aussichten: Orte, Rätsel, Regeln. Ohne Bild, damit später ein Server dieselben Regeln rechnet.
// Plätze der Brunnen: OpenStreetMap (ODbL), am Luftbild von swisstopo geprüft. Fakten in eigenen Worten nach dem Brunnenguide Kreis 1 der Stadt Zürich.
// Kein Zeitdruck, nichts verfällt, und wer einen Hinweis nimmt, verliert nichts.

/** form: Name in data/brunnen.txt (null: steht schon), raet: Rätsel im Sammelbuch, wo: Hinweis, fakt: nach dem ersten Schluck */
export const HELDEN = [
  { id: 'stuessi', form: 'stuessi', x: 135.2, z: -15.3, name: 'Stüssibrunnen', raet: 'Ich bin der Einzige, der sich schminkt. Rüstung, Fahne, rote Hosen, und das seit über vierhundert Jahren.', wo: 'Ein Platz im Niederdorf, der denselben Namen trägt.', fakt: 'Um 1575 gebaut und der einzige bunt bemalte Brunnen der Altstadt. Gottfried Keller hat ihn in den «Grünen Heinrich» geschrieben.' },
  { id: 'hedwig', form: 'hedwig', x: -126, z: -75, name: 'Hedwigbrunnen', raet: 'Die Männer waren weg, der Feind stand vor der Stadt. Da zogen wir die Rüstungen halt selber an.', wo: 'Auf dem Hügel, wo die Zürcher Schach spielen.', fakt: 'Die gerüstete Frau erinnert an 1292: Die Zürcherinnen sollen sich als Heer verkleidet und die Belagerer erschreckt haben. Der heutige Brunnen ist von 1912.' },
  { id: 'herkules', form: 'herkules', x: -253, z: -177, name: 'Herkulesbrunnen', raet: 'Löwen habe ich besiegt. Gegen die Leute mit Einkaufstaschen komme ich nicht an.', wo: 'Wo der Rennweg in die Bahnhofstrasse läuft.', fakt: '1566 gebaut, aber erst seit 1885 hier. Auch Helden müssen in Zürich manchmal umziehen.' },
  { id: 'hecht', form: 'hecht', x: 210, z: 429, name: 'Hechtbrunnen', raet: 'Mein Fang ist seit 1760 derselbe. Er wird auch nicht frischer.', wo: 'Ein kleiner Platz am Limmatquai, der nach dem Fisch heisst.', fakt: 'Ein Jüngling ringt seit 1760 mit einem Hecht. Der Hecht hat bis heute nicht aufgegeben.' },
  { id: 'napf', form: 'napf', x: 209, z: 127, name: 'Napfbrunnen', raet: 'Ich halte mein Schälchen in die Höhe. Nachschenken tut trotzdem niemand.', wo: 'In einer Gasse im Oberdorf, sie heisst wie ein Schälchen.', fakt: 'Der Brunnen steht seit 1576, der Knabe mit dem Napf erst seit 1937. Das Marmorbecken kam 1876 dazu.' },
  { id: 'klaus', form: 'klaus', x: 265, z: 303, name: 'Klausbrunnen', raet: 'Über mich lachen sie, seit ich die Kappe mit den Zipfeln trage. Ich schaue einfach in den Himmel.', wo: 'Neustadtgasse, hinter dem Grossmünster.', fakt: 'Der Trog ist von 1754, der Narr obendrauf von 1910. Er hat den besten Ausblick und die schlechteste Mütze.' },
  { id: 'frosch', form: 'frosch', x: 250, z: -140, name: 'Froschauerbrunnen', raet: 'Andere reiten auf Pferden. Mein Reittier quakt.', wo: 'Predigerplatz, beim höchsten Kirchturm der Stadt.', fakt: 'Christoph Froschauer druckte hier die Zürcher Bibel. Sein Zeichen war ein Knabe, der auf einem Frosch reitet.' },
  { id: 'augustin', form: 'augustin', x: -183, z: 39, name: 'Augustinerbrunnen', raet: 'Ich mische seit 1761 Wasser in den Wein. Beliebt macht das nicht.', wo: 'Münzplatz, am Ende der Augustinergasse.', fakt: 'Das Becken ist von 1586, die Figur von 1761. Sie steht für das Masshalten, ausgerechnet eine Strasse neben den Banken.' },
  { id: 'amazone', form: 'amazone', x: -119, z: 9, name: 'Amazonenbrunnen', raet: 'Aus meiner Röhre kam das erste Quellwasser für alle. Dafür passe ich mit dem Speer auf.', wo: 'Wo Rennweg und Strehlgasse zusammenkommen.', fakt: '1430 zum ersten Mal erwähnt: der erste öffentliche Brunnen der Stadt mit Wasser aus einer Quelle.' },
  { id: 'nike', form: 'nike', x: 240, z: 23, name: 'Nikebrunnen', raet: 'Vor mir stand hier Jupiter. Den hat es 1987 verjagt, und zwar mit Sprengstoff.', wo: 'Neumarkt, oben an der Spiegelgasse.', fakt: 'Die alte Jupiterstatue wurde 1987 gesprengt. Seither steht hier die Siegesgöttin von Barbara Roth. Gewonnen hat also sie.' },
  { id: 'juno', form: 'juno', x: -201, z: 298, name: 'Junobrunnen', raet: 'Göttin, Zepter, Pfau. Und vor mir warten sie aufs Tram.', wo: 'Am Rand des Paradeplatzes.', fakt: '1872 aufgestellt, 1995 erneuert. Der Pfau gehört zu Juno wie der Aktenkoffer zum Paradeplatz.' },
  { id: 'escher', form: null, x: -156, z: -524, r: 8.5, name: 'Alfred-Escher-Brunnen', raet: 'Ich habe Bahnen, eine Bank und eine Hochschule gegründet. Jetzt schaue ich, ob alle pünktlich sind.', wo: 'Mitten auf dem Bahnhofplatz.', fakt: 'Seit dem 23. Juni 1889 steht Alfred Escher hier, gestaltet von Richard Kissling. Sein Blick geht die Bahnhofstrasse hinunter.' },
  { id: 'wibli', form: 'wibli', x: -302, z: -267, name: 'Brunnenwibli', raet: 'Ein Rock und zwei Stiefel. Wo der Rest ist, fragt man eine Dame nicht.', wo: 'Nahe der Bahnhofstrasse, beim Löwenplatz.', fakt: 'Peter Meister hat das Wibli 1986 gemacht. Trinken kann man oben, wo sonst der Gürtel sitzt.' },
  { id: 'pariser', form: 'pariser', x: -232, z: -325, name: 'Pariserbrunnen', raet: 'Vier Damen in Grün tragen mein Dach. Wir reden nur Französisch.', wo: 'Bahnhofstrasse, bei der Wiese mit dem Pestalozzi.', fakt: 'Ein Modell aus Paris von 1870. Seit 1978 steht eines davon in Zürich.' },
  { id: 'geiser', form: 'geiser', x: -91, z: 635, name: 'Geiserbrunnen', raet: 'Ich halte einen Stier an den Hörnern. Seit 1911. Mir schläft langsam der Arm ein.', wo: 'Am Bürkliplatz, wo die Bahnhofstrasse in den See will.', fakt: 'Am 20. Oktober 1911 eingeweiht, zu Ehren des Stadtbaumeisters Arnold Geiser. Der Stier wartet noch auf eine Gelegenheit.' },
  { id: 'stadelhofen', form: 'stadelhofen', x: 443, z: 691, name: 'Fontäne Stadelhofen', raet: 'Zwei Schalen aus Eisen, oben spritzt es, und alle rennen auf die S-Bahn.', wo: 'Auf dem Platz vor einem Bahnhof, aber nicht vor dem grossen.', fakt: 'Die Fontäne von 1869 ist aus Gusseisen. 1976 wurde sie geflickt, seit 1979 ist sie beleuchtet.' },
  { id: 'manesse', form: 'manesse', x: 368, z: 157, name: 'Manessebrunnen', raet: 'Ich steige seit Jahrzehnten und komme nie oben an. Mein Reiter ist wohl zu Fuss weiter.', wo: 'Am Hirschengraben, wenige Schritte vor dem Kunsthaus.', fakt: 'Das steigende Pferd von 1931 ist aus Tessiner Granit. Der Brunnen erinnert an Rüdiger Manesse, der Liebeslieder sammelte.' },
  { id: 'muenster', form: 'muenster', x: -36, z: 247, name: 'Münsterhofbrunnen', raet: 'Ich bin ein riesiger Suppenteller aus Bronze. Ohne Suppe.', wo: 'Auf dem grossen Platz beim Fraumünster, wo früher Autos parkten.', fakt: 'Einer der jüngsten in der Altstadt. Auf dem Münsterhof standen bis vor wenigen Jahren parkierte Autos, jetzt steht hier Wasser.' },
  { id: 'peter', form: 'peter', x: -100, z: 78, name: 'Brunnen Peterhofstatt', raet: 'Von Weitem bin ich ein Zahn. Von Nahem auch.', wo: 'Unter dem grössten Zifferblatt der Stadt.', fakt: 'Hier gab es schon 1538 einen Brunnen. Die heutige Form stammt von 1974 und von Charlotte Germann-Jahn.' },
  { id: 'waldmann', form: 'waldmann', x: 358, z: 451, name: 'Waldmannbrunnen', raet: 'Zwei Frauen sitzen neben einem Vorhang aus Wasser und warten, dass das Theater beginnt.', wo: 'An der Rämistrasse, unterhalb der Hohen Promenade.', fakt: 'Von Eduard Zimmermann, 1935. Hinter dem Wasservorhang wird bis heute nichts gespielt.' },
  { id: 'moewe', form: 'moewe', x: 219, z: 592, name: 'Möwenbrunnen', raet: 'Der einzige Vogel am See, der dir nichts vom Teller klaut.', wo: 'Bellevue, gleich bei der Quaibrücke.', fakt: 'Die erste Möwe flog 1938 her, um das Jahr 2000 wurde sie ersetzt. Die echten Möwen halten sie für langweilig.' },
  { id: 'berlin', form: 'berlin', x: 11, z: -530, name: 'Berliner Brunnen', raet: 'Ick bin een Jeschenk. Aus Eisen, blau, und «Trinkwasser» steht ooch druff.', wo: 'Am Bahnhofquai, unter den Platanen bei der Brücke.', fakt: 'Ein Geschenk der Stadt Berlin von 1987. Seither sagt er jedem «Na, Durst?», nur sehr leise.' }
];

/** Halbmesser der grossen Becken: Leute gehen aussen herum */
const BECKEN = { stuessi: 1.5, hedwig: 2, herkules: 1.9, hecht: 1.8, napf: 1.6, klaus: 1.9, frosch: 1.7, augustin: 1.9, amazone: 1.9, nike: 1.5, juno: 1.5, wibli: .5, pariser: .5, geiser: 3.3, stadelhofen: 3.4, manesse: 3.2, muenster: 3.4, peter: .7, waldmann: 2.8, moewe: .6, berlin: .3, escher: 8.4 }, KREISE = HELDEN.map(h => [h.x, h.z, (BECKEN[h.form || h.id] ?? 1.5) + .55]);
/** Gehweg [x, z, x, z, …], der durch ein Becken führt, als Bogen aussen herum */
export function umBrunnen(l) {
  for (const [cx, cz, r] of KREISE) { let n = null; for (let i = 0; i + 3 < l.length; i += 2) { const ax = l[i], az = l[i + 1], dx = l[i + 2] - ax, dz = l[i + 3] - az, L = Math.hypot(dx, dz) || 1e-6, ux = dx / L, uz = dz / L, t0 = (cx - ax) * ux + (cz - az) * uz, q = (ax + ux * t0 - cx) * -uz + (az + uz * t0 - cz) * ux; if (Math.abs(q) < r && t0 > -r && t0 < L + r) { n ||= l.slice(0, i); const s = q < 0 ? -1 : 1, m = Math.max(1, Math.ceil(L / .6)); for (let k = 0; k < m; k++) { const t = L * k / m, a = t - t0, w = Math.sqrt(Math.max(0, r * r - a * a)), v = Math.abs(q) < w ? s * w : q; n.push(ax + ux * t - uz * v + uz * q, az + uz * t + ux * v - ux * q); } } else n?.push(ax, az); } if (n) { const e = l.slice(-2), d = Math.hypot(e[0] - cx, e[1] - cz); if (d < r) { const k = r / (d || 1); e[0] = cx + (e[0] - cx) * k; e[1] = cz + (e[1] - cz) * k; } l = [...n, ...e]; } }
  return l;
}
/** In geschlossenen Höfen ohne Zugang zu Fuss (Prüfskript p86b.mjs): dort steht keiner */
export const HOEFE = [[-279, -436], [449, 224], [190, 250]];

/** Was man auf den Aussichten sucht: Lage und Höhe der Spitze, Rätsel, Antwort */
export const ZIELE = {
  gross: { name: 'Grossmünster', x: 147, y: 62, z: 236, such: 'Zwillinge mit runden Hauben', da: 'Die zwei Türme heissen bei bösen Zungen Pfefferstreuer.' },
  frau: { name: 'Fraumünster', x: -35, y: 80, z: 288, such: 'die spitze Dame in Grün', da: 'Drinnen leuchten die Fenster von Marc Chagall.' },
  peter: { name: 'St. Peter', x: -70, y: 62, z: 141, such: 'die Uhr, die man nicht übersehen kann', da: 'Zifferblatt 8,7 Meter. Zu spät kommen gilt hier nicht.' },
  prediger: { name: 'Predigerkirche', x: 237, y: 85, z: -174, such: 'die Nadel, die alle anderen überragt', da: 'Der höchste Kirchturm der Stadt steht im Niederdorf.' },
  eth: { name: 'ETH', x: 456, y: 88, z: -457, such: 'eine Kuppel, unter der gerechnet wird', da: 'Die Kuppel ist von Gustav Gull. Gerechnet wird darunter.' },
  landes: { name: 'Landesmuseum', x: -118, y: 54, z: -738, such: 'ein Märchenschloss, in dem nie jemand König war', da: '1898 als Museum gebaut und sieht aus wie ein Schloss.' },
  oper: { name: 'Opernhaus', x: 382, y: 38, z: 832, such: 'das Haus, in dem man singt, statt zu reden', da: '1891 eröffnet, nach kaum sechzehn Monaten Bauzeit.' },
  urania: { name: 'Sternwarte Urania', x: -195, y: 56, z: -212, such: 'ein Turm, der nachts mehr sieht als du', da: 'Oben steht ein Fernrohr, unten eine Bar.' },
  hafen: { name: 'Hafen Wollishofen', x: -120, y: 16, z: 3610, such: 'den Parkplatz für Schiffe', da: 'Im Winter ruhen hier die Dampfer.' },
  see: { name: 'Zürichsee', x: 375, y: 11, z: 1917, such: 'die grösste Badewanne der Stadt', da: 'Gut vierzig Kilometer lang, und das Wasser darf man trinken.' }
};
export const AUSSICHTEN = [
  { id: 'lindenhof', name: 'Lindenhof', x: -52, z: -74, such: ['gross', 'prediger'], wo: 'An der Mauer über der Limmat.' },
  { id: 'poly', name: 'Polyterrasse', x: 385, z: -410, such: ['prediger', 'frau', 'gross'], wo: 'Vor der ETH, wo das Polybähnli ankommt.' },
  { id: 'muensterbr', name: 'Münsterbrücke', x: 2, z: 258.7, such: ['gross', 'prediger'], wo: 'Mitten auf der Brücke zwischen den zwei grossen Kirchen.' },
  { id: 'quai', name: 'Quaibrücke', x: 133, z: 618, such: ['oper', 'gross', 'peter'], wo: 'Auf der Brücke, wo der See zur Limmat wird.' },
  { id: 'buerkli', name: 'Bürkliterrasse', x: -92, z: 702, such: ['oper', 'frau'], wo: 'Am Ende der Bahnhofstrasse, bei den Schiffen.' },
  { id: 'utoquai', name: 'Utoquai', x: 286, z: 860, such: ['oper', 'frau'], wo: 'Am Seeufer beim Opernhaus.' },
  { id: 'rudolf', name: 'Rudolf-Brun-Brücke', x: -5, z: -290, such: ['urania', 'prediger', 'gross'], wo: 'Auf der Brücke bei der Polizei.' },
  { id: 'walche', name: 'Walchebrücke', x: 21.6, z: -744, such: ['landes', 'prediger', 'gross'], wo: 'Hinter dem Bahnhof über die Limmat.' },
  { id: 'zwingli', name: 'Terrasse am Grossmünster', x: 87, z: 224, such: ['peter', 'frau', 'gross'], wo: 'Auf der Terrasse zu Füssen der zwei Türme.' },
  { id: 'rathaus', name: 'Gemüsebrücke', x: 14, z: 94.7, such: ['peter', 'gross', 'frau'], wo: 'Auf der breiten Brücke beim Rathaus.' },
  { id: 'bauschaenzli', name: 'Bauschänzli', x: 22, z: 514, such: ['oper', 'prediger', 'frau'], wo: 'Auf der kleinen Insel in der Limmat, kurz vor dem See.' },
  { id: 'drahtschmidli', name: 'Drahtschmidli', x: -58.5, z: -952, such: ['landes', 'gross'], wo: 'Am Ufer gegenüber dem Platzspitz, wo Sihl und Limmat sich treffen.' },
  { id: 'egg', name: 'Auf der Egg', x: -655, z: 3392, such: ['see'], wo: 'Bei der Kirche hoch über Wollishofen.' },
  { id: 'hafen', name: 'Hafen Wollishofen', x: -181, z: 3590, such: ['hafen', 'see'], wo: 'Am See, wo die Schiffe schlafen.' }
];
export const LOHN = { brunnen: 400, aussicht: 800, seite: 5000 };
const SCHLUESSEL = 'brunnen', sauber = (o, l) => { const r = {}; if (o && typeof o === 'object') for (const k of l) if (o[k]) r[k] = 1; return r; };
/** Spielstand: gefundene Brunnen und Aussichten, genommene Hinweise, Anzahl verschiedener gewöhnlicher Brunnen */
export function stand(v) { const b = HELDEN.map(h => h.id), a = AUSSICHTEN.map(q => q.id); return { b: sauber(v?.b, b), a: sauber(v?.a, a), h: sauber(v?.h, [...b, ...a]), andere: Array.isArray(v?.andere) ? v.andere.filter(q => typeof q === 'string').slice(0, 400) : [], post: v?.post ? 1 : 0 }; }
export const lade = () => { let v = null; try { v = JSON.parse(localStorage.getItem(SCHLUESSEL)); } catch { } return stand(v); };
export const merke = s => { try { localStorage.setItem(SCHLUESSEL, JSON.stringify(s)); } catch { } };
export const anzahl = o => Object.keys(o).length;
/** Ein Schluck. Gibt { neu, lohn, voll } zurück; id leer: ein gewöhnlicher Brunnen am Ort ort */
export function trinke(s, id, ort) { if (!id) { const neu = !s.andere.includes(ort); if (neu) s.andere.push(ort); return { neu, lohn: 0, voll: false }; } if (s.b[id]) return { neu: false, lohn: 0, voll: false }; s.b[id] = 1; const voll = anzahl(s.b) === HELDEN.length; return { neu: true, lohn: LOHN.brunnen + (voll ? LOHN.seite : 0), voll }; }
export function geschaut(s, id) { if (s.a[id]) return { neu: false, lohn: 0, voll: false }; s.a[id] = 1; const voll = anzahl(s.a) === AUSSICHTEN.length; return { neu: true, lohn: LOHN.aussicht + (voll ? LOHN.seite : 0), voll }; }
/** Liegt das Ziel in der Bildmitte? sx, sy: −1 bis 1, breit: Seitenverhältnis */
export const getroffen = (sx, sy, breit) => Math.abs(sx) * Math.min(1, breit) < .13 && sy > -.75 && sy < .85;
/** Was man nach einem Schluck aus einem gewöhnlichen Brunnen denkt, selten und nie zweimal hintereinander */
export const SCHLUCK = ['Kalt. Gratis. Bestes Angebot der Stadt.', 'Schmeckt nach nichts. Genau so muss es sein.', 'Zürich hat rund 1280 Brunnen. Verdursten gilt als Faulheit.', 'Fünf Franken gespart gegenüber dem Mineralwasser im Café.', 'Ein Hund wartet hinter dir. Nein, doch nicht.', 'Seewasser, Quellwasser, Grundwasser. Du schmeckst keinen Unterschied und nickst trotzdem.'];
