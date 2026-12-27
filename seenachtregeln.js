// Geschichten aus dem Wollihood: fünf Kapitel bis zur Seenacht. Nur Regeln und Texte, ohne Bild und ohne Zeitgeber, wie auftrag.js.
// Jedes Kapitel öffnet das nächste. Zwei Entscheide wirken bis in den Schluss: was mit Frau Bünzli abgemacht ist, und ob Lia ein Stück Torte bekam.
// Zu zweit gedacht: Zettel und Lampions teilen sich auf, bei der Torte fährt eine Person und die andere hält, beim Aufbau steckt jede einen Stecker.

export const SREIHE = ['ton', 'ruh', 'licht', 'torte', 'nacht'];
export const SNAME = { ton: 'Kei Ton im Wollihood', ruh: 'Zettel am Morgetal', licht: 'Liechter uf em See', torte: 'D Torte vo de Frau Bünzli', nacht: 'D Seenacht' };
export const SUNTER = { ton: 'Bei der Roten Fabrik ist die Bühne stumm', ruh: 'Die Nachbarschaft weiss noch nichts vom Fest', licht: 'Sieben Lampions treiben auf dem See', torte: 'Drei Stockwerke Rahm quer durch Wollishofen', nacht: 'Heute Abend spielt das Wollihood' };
export const SLOHN = { ton: 'Die Bühne bei der Roten Fabrik hat wieder Ton. Momo hat noch mehr für dich.', ruh: 'Das ganze Morgental weiss Bescheid. Was du mit Frau Bünzli abgemacht hast, gilt.', licht: 'Alle Lampions sind an Land. Sie leuchten an der Seenacht wieder.', torte: 'Die Torte steht. Jetzt fehlt nur noch das Fest.', nacht: 'Ab jetzt spielt jeden Abend um halb acht Musik bei der Roten Fabrik.' };
/** Lohn in Rappen */
export const SGELD = { ton: 5000, ruh: 4000, licht: 7000, torte: 5000, nacht: 15000 };
/** Wer das Kapitel vergibt und wo diese Person steht (Karten-Meter) */
export const SSTART = { ton: { x: -331.4, z: 3283.6, wer: 'momo' }, ruh: { x: -331.4, z: 3283.6, wer: 'momo' }, licht: { x: -188.5, z: 3505.2, wer: 'koebi' }, torte: { x: -826.4, z: 3165.6, wer: 'buenzli' }, nacht: { x: -331.4, z: 3283.6, wer: 'momo' } };
/** Briefkästen, die es dort wirklich gibt: [Name, x, y, z, Winkel] */
export const KASTEN = [['Albisstrasse 40', -828.81, 23.25, 3159.57, -1.39], ['Albisstrasse 35', -797.22, 22.01, 3176.28, 1.76], ['Etzelstrasse 6', -792.65, 22.14, 3132.99, -2.95], ['Albisstrasse 28', -743.42, 18.57, 3145.47, -1.39], ['Etzelstrasse 2', -836.90, 25.82, 3134.15, 2.13]];
/** Wo die Lampions treiben. Den letzten hat ein Schwan adoptiert */
export const LAMPION = [[-128, 3486], [-108, 3440], [-138, 3392], [-176, 3344], [-222, 3352], [-246, 3296], [-284, 3258]], SCHWAN = 6;
export const STECKER = { strom: 'Strom', pult: 'Mischpult', kette: 'Lichterkette' };

const ALLE5 = [0, 1, 2, 3, 4], ALLE7 = [0, 1, 2, 3, 4, 5, 6], zahl = ['Null', 'Ein', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben'];
export const SBEGINN = { ton: { s: 'holen', d: {} }, ruh: { s: 'zettel', d: { offen: ALLE5 } }, licht: { s: 'sammeln', d: { offen: ALLE7 } }, torte: { s: 'bringen', d: { heil: 100, kind: 0 } }, nacht: { s: 'aufbau', d: { offen: Object.keys(STECKER) } } };
export const SZIEL = {
  ton: { holen: () => 'Mischpult im Fundbüro am Hauptbahnhof abholen', heim: () => 'Den Koffer zur Roten Fabrik bringen' },
  ruh: { zettel: d => d.offen.length === 5 ? 'Fünf Zettel in die Briefkästen am Morgental' : d.offen.length > 1 ? `Noch ${zahl[d.offen.length].toLowerCase()} Zettel` : `Der letzte Zettel: ${KASTEN[d.offen[0]][0]}`, nachbarin: () => 'Mit der Frau reden, die dir zuschaut' },
  licht: { sammeln: d => d.offen.length === 7 ? 'Mit einem Boot die sieben Lampions auffischen, langsam' : d.offen.length === 1 && d.offen[0] === SCHWAN ? 'Der letzte Lampion, neben dem Schwan' : `Noch ${d.offen.length === 1 ? 'ein Lampion' : zahl[d.offen.length].toLowerCase() + ' Lampions'}`, heim: () => 'Die Lampions zu Köbi in den Hafen bringen' },
  torte: { bringen: () => 'Die Torte zur Roten Fabrik bringen, ohne Rucke' },
  nacht: { aufbau: d => d.offen.length === 3 ? 'Strom, Mischpult und Lichterkette anschliessen' : `Noch anschliessen: ${d.offen.map(k => STECKER[k]).join(' und ')}`, warten: () => 'Auf acht Uhr warten', konzert: () => 'Tanzen und klatschen, bis alle mitmachen' } };

/** Offen ist ein Kapitel, wenn das vorige geschafft ist */
export const soffen = (z, id) => { const i = SREIHE.indexOf(id); return i === 0 || i > 0 && !!z.fertig[SREIHE[i - 1]]; };
export const snaechstes = z => SREIHE.find(id => !z.fertig[id] && soffen(z, id));

/** Prüft einen gespeicherten laufenden Auftrag */
export function sgueltig({ id, s, d }) {
  const aus = (l, alle) => Array.isArray(l) && l.length && new Set(l).size === l.length && l.every(k => alle.includes(k));
  if (id === 'ruh' && s === 'zettel') return aus(d.offen, ALLE5); if (id === 'licht' && s === 'sammeln') return aus(d.offen, ALLE7); if (id === 'nacht' && s === 'aufbau') return aus(d.offen, Object.keys(STECKER));
  if (id === 'torte') return Number.isFinite(d.heil) && d.heil >= 0 && d.heil <= 100; return true;
}
/** l: laufender Auftrag, e: Ereignis. Gibt { s, d } für den nächsten Stand, { fertig } mit dem, was bleibt, oder null, wenn das Ereignis nichts bewirkt */
export function sschritt(l, e, alt = {}) {
  const ohne = k => l.d.offen.filter(q => q !== k);
  switch (l.id + ' ' + l.s + ' ' + e.art) {
    case 'ton holen nimm': return { s: 'heim', d: {} };
    case 'ton heim gib': return { fertig: {} };
    case 'ruh zettel wirf': if (!l.d.offen.includes(e.k)) return null; return l.d.offen.length > 1 ? { s: 'zettel', d: { offen: ohne(e.k) } } : { s: 'nachbarin', d: { offen: [] } };
    case 'ruh nachbarin wahl': return ['zehn', 'gast'].includes(e.wahl) ? { fertig: { wahl: e.wahl } } : null;
    case 'licht sammeln nimm': if (!l.d.offen.includes(e.k)) return null; return l.d.offen.length > 1 ? { s: 'sammeln', d: { offen: ohne(e.k) } } : { s: 'heim', d: { offen: [] } };
    case 'licht heim gib': return { fertig: {} };
    case 'torte bringen ruck': return l.d.heil > 0 ? { s: 'bringen', d: { heil: Math.max(0, l.d.heil - Math.max(1, Math.min(20, Math.round(e.wie || 5)))) } } : null;
    case 'torte bringen kind': return l.d.kind ? null : { s: 'bringen', d: { kind: e.ja ? 1 : -1, heil: e.ja ? Math.max(0, l.d.heil - 10) : l.d.heil } };
    case 'torte bringen gib': return { fertig: { heil: l.d.heil, best: Math.max(l.d.heil, alt.best || 0), kind: l.d.kind === 1 || alt.kind ? 1 : 0 } };
    case 'nacht aufbau steck': if (!l.d.offen.includes(e.k)) return null; return l.d.offen.length > 1 ? { s: 'aufbau', d: { offen: ohne(e.k) } } : { s: 'warten', d: { offen: [] } };
    case 'nacht warten beginnt': return { s: 'konzert', d: {} };
    case 'nacht konzert aus': return { fertig: {} };
  }
  return null;
}
/** Konzert von halb acht bis Schluss. Mit «um zehn ist Schluss» endet es um zehn, sonst um halb zwölf */
export const SPIELT = { von: 19.5, zehn: 22, gast: 23.5 }, spielzeit = (h, wahl) => h % 24 >= SPIELT.von && h % 24 < (SPIELT[wahl] || SPIELT.gast);
export const note = heil => heil >= 95 ? 'Kein einziger Rosenzacken fehlt' : heil >= 75 ? 'Fast wie aus dem Schaufenster' : heil >= 45 ? 'Schief, aber stolz' : 'Eher ein Dessert zum Löffeln';

// Gespräche: [wer, Züritüütsch, Hochdeutsch, Antworten?]. Antworten: [[Züritüütsch, Schlüssel, Hochdeutsch], …]
export const SREDEN = {
  ton: {
    anfang: [['Momo', 'Los emal. … Ghörsch öppis? Äbe. Ich au nöd.', 'Hör mal. … Hörst du etwas? Eben. Ich auch nicht.'], ['Momo', 'Mis Mischpult isch i de S-Bahn blibe. Schwarze Koffer, gäle Chläber mit eme Schwan druf.', 'Mein Mischpult ist in der S-Bahn geblieben. Schwarzer Koffer, gelber Kleber mit einem Schwan drauf.'], ['Momo', 'Es liit im Fundbüro am HB. Am gschnällschte bisch mit de S-Bahn ab Wollishofe.', 'Es liegt im Fundbüro am Hauptbahnhof. Am schnellsten bist du mit der S-Bahn ab Wollishofen.']],
    frage: [['Herr Rutz', 'En schwarze Koffer? Davo han ich hüt drü. Was chläbt uf Ihrem?', 'Ein schwarzer Koffer? Davon habe ich heute drei. Was klebt auf Ihrem?', [['En gäle Chläber mit eme Schwan', 'schwan', 'Ein gelber Kleber mit einem Schwan'], ['En rote Chläber mit eme Leu', 'leu', 'Ein roter Kleber mit einem Löwen'], ['Kei Ahnig, er isch halt schwarz', 'nüt', 'Keine Ahnung, er ist halt schwarz']]]],
    leu: [['Herr Rutz', 'De mit em Leu isch voll Chuchischälle. De Bsitzer isch scho unterwägs. Namal?', 'Der mit dem Löwen ist voller Kuhglocken. Der Besitzer ist schon unterwegs. Noch einmal?']],
    'nüt': [['Herr Rutz', 'Schwarz sind s alli. Drum heissts ja Fundbüro und nöd Findbüro. Namal?', 'Schwarz sind alle. Darum heisst es ja Fundbüro und nicht Findbüro. Noch einmal?']],
    schwan: [['Herr Rutz', 'Schwan stimmt. Uf em Formular staht: «Bitte nicht schütteln, da ist Bass drin.»', 'Schwan stimmt. Auf dem Formular steht: «Bitte nicht schütteln, da ist Bass drin.»']],
    gib: [['Momo', 'Du bisch en Held. Moment … eis, zwei …', 'Du bist ein Held. Moment … eins, zwei …'], ['Momo', 'Da isch er wieder, de Bass! Jetz chömmer öppis Grosses plane: e Seenacht.', 'Da ist er wieder, der Bass! Jetzt können wir etwas Grosses planen: eine Seenacht.']] },
  ruh: {
    anfang: [['Momo', 'E Seenacht im Wollihood: Musig, Liechter ufem Wasser, alli da. Nur d Nachbere müends na wüsse.', 'Eine Seenacht im Wollihood: Musik, Lichter auf dem Wasser, alle da. Nur die Nachbarn müssen es noch erfahren.'], ['Momo', 'Da sind feuf Zettel für s Morgetal. Und falls öppis reklamiert: fründlich blibe.', 'Hier sind fünf Zettel für das Morgental. Und falls jemand reklamiert: freundlich bleiben.']],
    nachbarin: [['Frau Bünzli', 'Sie! Uf mim Briefchaschte staht «Kei Reklame». Bünzli, dritte Stock.', 'Sie! Auf meinem Briefkasten steht «Keine Reklame». Bünzli, dritter Stock.'], ['Frau Bünzli', 'Es Fescht am See. Und wer schlaft dänn? Säged Sie s mir.', 'Ein Fest am See. Und wer schläft dann? Sagen Sie es mir.', [['Am zähni isch Schluss, versproche', 'zehn', 'Um zehn ist Schluss, versprochen'], ['Chömed Sie doch als Ehregascht', 'gast', 'Kommen Sie doch als Ehrengast']]]],
    zehn: [['Frau Bünzli', 'Am zähni. Ich ha en Wecker. … Das isch aaständig vo Ihne.', 'Um zehn. Ich habe einen Wecker. … Das ist anständig von Ihnen.'], ['Frau Bünzli', 'Dänn bach ich öppis. Vom Balkon us ghört mer s ja au.', 'Dann backe ich etwas. Vom Balkon aus hört man es ja auch.']],
    gast: [['Frau Bünzli', 'Ich? Ehregascht? S letscht Mal han ich im Volkshuus tanzet, nünzähesibezg.', 'Ich? Ehrengast? Zuletzt habe ich 1970 im Volkshaus getanzt.'], ['Frau Bünzli', 'Also guet. Aber dänn bach ich e Torte. Mit leere Händ gaht mer nöd as Fescht.', 'Also gut. Aber dann backe ich eine Torte. Mit leeren Händen geht man nicht an ein Fest.']] },
  licht: {
    anfang: [['Köbi', 'Sibe Lampion han ich parat gmacht. Dänn isch de Föhn cho, und weg sind s.', 'Sieben Lampions habe ich bereit gemacht. Dann kam der Föhn, und weg sind sie.'], ['Köbi', 'Vierzg Jahr han ich s Siebni gfahre und nie eis verlore. Und jetz das.', 'Vierzig Jahre habe ich den Siebner gefahren und nie einen verloren. Und jetzt das.'], ['Köbi', 'Nimm eis vo de Boot. Aber süüferli: Vor de Bugwälle haued s ab.', 'Nimm eines der Boote. Aber sachte: Vor der Bugwelle hauen sie ab.']],
    schwan: [['Schwan', 'Chhhhhh!', 'Er hält den Lampion für sein Junges. Hupe ihn weg, oder warte ganz still, bis er sich beruhigt.']],
    gib: [['Köbi', 'Alli sibe! Und keine nass. De eint schmöckt echli nach Schwan.', 'Alle sieben! Und keiner nass. Der eine riecht ein bisschen nach Schwan.'], ['Köbi', 'Ich setz si a de Seenacht sälber us. Pünktlich, wie s sich ghört.', 'Ich setze sie an der Seenacht selber aus. Pünktlich, wie es sich gehört.']] },
  torte: {
    anfang: w => [['Frau Bünzli', w === 'zehn' ? 'Da isch si. Für die, wo am zähni ufhöred.' : 'Da isch si. Ich chume dänn z Fuess, mit de guete Schue.', w === 'zehn' ? 'Da ist sie. Für die, die um zehn aufhören.' : 'Da ist sie. Ich komme dann zu Fuss, mit den guten Schuhen.'], ['Frau Bünzli', 'Drü Stöck, Rahm und Chriesi. Bi jedem Ruck chunnt si is Rütsche.', 'Drei Stockwerke, Rahm und Kirschen. Bei jedem Ruck kommt sie ins Rutschen.'], ['Frau Bünzli', 'Wie Sie si abebringed, isch mir gliich. Nur ganz muess si si.', 'Wie Sie sie hinunterbringen, ist mir gleich. Nur ganz muss sie sein.']],
    kind: [['Lia', 'Wow, isch die gross! Chan ich es Stückli ha? Es chliises? Bitte?', 'Wow, ist die gross! Kann ich ein Stücklein haben? Ein kleines? Bitte?', [['Es chliises, ja', 'ja', 'Ein kleines, ja'], ['Erscht am Fescht', 'nei', 'Erst am Fest']]]],
    ja: [['Lia', 'Mmmh! Ich säg s niemertem. Usser mine Fründe. Die chömed dänn alli!', 'Mmmh! Ich sage es niemandem. Ausser meinen Freunden. Die kommen dann alle!']],
    nei: [['Lia', 'Okay. Ich zähl d Stund. Es sind na zimli vill.', 'Okay. Ich zähle die Stunden. Es sind noch ziemlich viele.']],
    gib: (heil, kind) => [['Momo', heil >= 95 ? 'Die isch ja perfekt! Bisch du gfloge?' : heil >= 75 ? 'Sauber! Die paar Chratzer sind Dekoration.' : heil >= 45 ? 'Si lehnt. Wie de Turm z Pisa, aber mit Rahm.' : 'Das isch jetz … es Dessert zum Löffle. Schmöckt aber super!', heil >= 95 ? 'Die ist ja perfekt! Bist du geflogen?' : heil >= 75 ? 'Sauber! Die paar Kratzer sind Dekoration.' : heil >= 45 ? 'Sie lehnt. Wie der Turm von Pisa, aber mit Rahm.' : 'Das ist jetzt … ein Dessert zum Löffeln. Schmeckt aber super!'], ...(kind > 0 ? [['Momo', 'Und wer hät da scho gnaschet? Egal, guet verteilt.', 'Und wer hat da schon genascht? Egal, gut verteilt.']] : []), ['Momo', 'Alles parat. Hüt Zaabig isch Seenacht!', 'Alles bereit. Heute Abend ist Seenacht!']] },
  nacht: {
    anfang: [['Momo', 'Hüt isch es sowiit. Strom, Mischpult, Liechterchette: Alles muess na iigsteckt werde.', 'Heute ist es so weit. Strom, Mischpult, Lichterkette: Alles muss noch eingesteckt werden.'], ['Momo', 'D Mira bringt d Giige, am achti gaht s los. Und du bisch hüt nöd Bote. Du bisch Gascht.', 'Mira bringt die Geige, um acht geht es los. Und du bist heute kein Bote. Du bist Gast.']],
    los: [['Momo', 'Guete Abig, Wollihood! … Ich ha gseit: GUETE ABIG!', 'Guten Abend, Wollihood! … Ich habe gesagt: GUTEN ABEND!']],
    ende: (w, kind) => [['Köbi', 'So. Jetz sind s dusse, ali vierzg. Pünktlich uf d Sekunde.', 'So. Jetzt sind sie draussen, alle vierzig. Pünktlich auf die Sekunde.'], ['Frau Bünzli', w === 'gast' ? 'Nünzähesibezg isch s au schön gsi. Aber nöd eso.' : 'Ich ghöre si bis uf de Balkon. … Vo mir us chönd si bis am zähni und feuf Minute mache.', w === 'gast' ? '1970 war es auch schön. Aber nicht so.' : 'Ich höre euch bis auf den Balkon. … Von mir aus könnt ihr bis fünf nach zehn machen.'], ...(kind ? [['Lia', 'Ich ha ali mini Fründe mitbracht. Isch na Torte da?', 'Ich habe alle meine Freunde mitgebracht. Ist noch Torte da?']] : []), ['Momo', 'Weisch was? Das mached mer jetz jede Abig.', 'Weisst du was? Das machen wir jetzt jeden Abend.']] },
  plausch: {
    momo: [['Momo', 'Wänn de Bass stimmt, stimmt de Räscht vo sälber.', 'Wenn der Bass stimmt, stimmt der Rest von selbst.']],
    koebi: [['Köbi', 'S Boot isch wie s Tram, nur ohni Schine. Muesch halt sälber dänke.', 'Das Boot ist wie das Tram, nur ohne Schienen. Man muss halt selber denken.']],
    buenzli: [['Frau Bünzli', 'Wänd Sie na es Stuck? Nei säged Sie nöd, das ghört sich nöd.', 'Wollen Sie noch ein Stück? Nein sagen Sie nicht, das gehört sich nicht.']],
    lia: [['Lia', 'Ich ha hüt scho drü Schwän zellt. Eine hät mich aagfaucht.', 'Ich habe heute schon drei Schwäne gezählt. Einer hat mich angefaucht.']] } };
/** Nachrichten aufs Handy, wenn ein Kapitel fertig ist: [von, Text] */
export const SPOST = {
  lockruf: ['momo', 'Hoi, da isch de Momo vo de Rote Fabrik. Ich ha ghört, du bringsch Sache dure, wo anderi stah lönd. Bi eus im Wollihood fählt öppis Wichtigs. Hesch Ziit?'],
  ton: ['momo', 'De Bass tönt bis uf Rüschlike! Für d Seenacht bruch ich dich namal. Chum doch verbii.'],
  ruh: ['koebi', 'Do isch de Köbi, pensionierte Trämler. De Momo seit, du chönsch Boot fahre. Ich ha es Problem im Hafe.'],
  licht: ['buenzli', 'Grüezi. Hier Bünzli, dritter Stock. Die Torte wäre so weit. Bitte pünktlich und mit beiden Händen.'],
  torte: ['momo', 'S isch alles da. Chum zu de Bühni, wänn du parat bisch. Hüt isch Seenacht!'],
  nacht: ['buenzli', 'Es war sehr schön. Sagen Sie es niemandem weiter. Freundliche Grüsse, E. Bünzli'] };
