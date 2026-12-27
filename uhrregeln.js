// «D verloreni Minute»: drei Kapitel um die Uhr von St. Peter. Nur Regeln und Texte, ohne Bild und ohne Zeitgeber, wie seenachtregeln.js.
// Wahr daran: Das Zifferblatt misst 8,7 m und ist das grösste an einer Kirche in Europa; der Minutenzeiger ist 5,5 m lang und ruckt mit Absicht;
// die Uhr gab bis ins 20. Jahrhundert die Stadtzeit an; auf dem Turm sass bis 1911 die Brandwache. Alle Personen sind erfunden.
// Zwei Entscheide bleiben in der Stadt: wo sich zwei Menschen nach fünfzig Jahren treffen, und ob die Uhr auf die Minute genau geht.
// Zu zweit gedacht: Die Spuren teilen sich auf, beim Vergleichen schaut jede Person auf eine Uhr.

export const REIHE = ['spaat', 'spur', 'minute'];
export const NAME = { spaat: 'Zürich isch z spaat', spur: 'Wer hät a de Uhr dräit?', minute: 'D verloreni Minute' };
export const UNTER = { spaat: 'Mit der grössten Turmuhr der Stadt stimmt etwas nicht', spur: 'Fünf Spuren, drei Verdächtige, ein Schlüssel', minute: 'Jemand hat fünfzig Jahre auf diese sieben Minuten gewartet' };
export const LOHN = { spaat: 'Du hast recht gehabt: Es war die Uhr, nicht die Stadt. Vreni braucht deine Augen noch einmal.', spur: 'Der Fall ist gelöst. Warum sie es getan hat, weisst du noch nicht.', minute: 'Die Zeiger von St. Peter stehen so, wie du sie gestellt hast. Die ganze Stadt richtet sich danach.' };
/** Lohn in Rappen */
export const GELD = { spaat: 3000, spur: 6000, minute: 12000 };
/** Wo die Personen stehen (Karten-Meter) */
export const ORT = { vreni: [-84.5, 119.5], ott: [-96, 126], tuer: [-66, 147], keller: [-55.4, -55.2], walti: [-168.2, -617.6], sicht: [27.5, 92.4], paarHb: [-167.2, -616.6], paarLinde: [-56.4, -55.2] };
export const START = Object.fromEntries(REIHE.map(k => [k, { x: ORT.vreni[0], z: ORT.vreni[1], wer: 'vreni' }]));
export const SPUR = { tuer: 'Turmtüre', ott: 'Sigrist Ott', rosmarie: 'Rosmarie', blume: 'Blumen Schwan', buch: 'Buchhandlung Möwe' }, SPUREN = Object.keys(SPUR);
export const NACH = 7;

const zahl = ['null', 'eine', 'zwei', 'drei', 'vier', 'fünf'];
export const BEGINN = { spaat: { s: 'peter', d: {} }, spur: { s: 'suchen', d: { offen: SPUREN } }, minute: { s: 'keller', d: {} } };
export const ZIEL = {
  spaat: { peter: () => 'Die Zeit am Turm von St. Peter ablesen', beide: () => 'Beide Türme vergleichen, von der anderen Seite der Limmat' },
  spur: { suchen: d => d.offen.length === 5 ? 'Fünf Spuren rund um St. Peter und im Dörfli' : d.offen.length > 1 ? `Noch ${zahl[d.offen.length]} Spuren` : `Die letzte Spur: ${SPUR[d.offen[0]]}`, wer: () => 'Vreni sagen, wer es war' },
  minute: { keller: () => 'Frau Keller auf dem Lindenhof suchen', walti: () => 'Die Rose zur Uhr in der Bahnhofshalle bringen', stellen: () => 'Mit Vreni die Zeiger stellen', kurbel: d => d.n < NACH - 1 ? `Kurbeln: Die Uhr geht ${NACH - d.n} Minuten nach` : 'Die letzte Minute: entscheiden' } };

export const offen = (z, id) => { const i = REIHE.indexOf(id); return i === 0 || i > 0 && !!z.fertig[REIHE[i - 1]]; };
export const naechstes = z => REIHE.find(id => !z.fertig[id] && offen(z, id));
export function gueltig({ id, s, d }) {
  if (id === 'spur' && s === 'suchen') return Array.isArray(d.offen) && d.offen.length > 0 && new Set(d.offen).size === d.offen.length && d.offen.every(k => SPUREN.includes(k));
  if (id === 'minute' && (s === 'stellen' || s === 'kurbel') && !['hb', 'linde'].includes(d.treff)) return false; if (s === 'kurbel') return Number.isInteger(d.n) && d.n >= 0 && d.n < NACH; return true;
}
/** l: laufender Auftrag, e: Ereignis. Gibt { s, d }, { fertig } oder null, wenn das Ereignis nichts bewirkt */
export function schritt(l, e) {
  switch (l.id + ' ' + l.s + ' ' + e.art) {
    case 'spaat peter gelesen': return { s: 'beide', d: {} };
    case 'spaat beide gelesen': return { fertig: {} };
    case 'spur suchen spur': if (!l.d.offen.includes(e.k)) return null; return l.d.offen.length > 1 ? { s: 'suchen', d: { offen: l.d.offen.filter(k => k !== e.k) } } : { s: 'wer', d: { offen: [], falsch: 0 } };
    case 'spur wer falsch': return { s: 'wer', d: { falsch: Math.min(9, l.d.falsch + 1) } };
    case 'spur wer richtig': return { fertig: { falsch: l.d.falsch } };
    case 'minute keller rose': return { s: 'walti', d: {} };
    case 'minute walti gib': return ['hb', 'linde'].includes(e.treff) ? { s: 'stellen', d: { treff: e.treff } } : null;
    case 'minute stellen los': return { s: 'kurbel', d: { n: 0 } };
    case 'minute kurbel dreh': return l.d.n < NACH - 1 ? { s: 'kurbel', d: { n: l.d.n + 1 } } : null;
    case 'minute kurbel aus': return l.d.n === NACH - 1 && ['genau', 'minute'].includes(e.uhr) ? { fertig: { treff: l.d.treff, uhr: e.uhr } } : null;
  }
  return null;
}
/** Um wie viele Minuten die Zeiger von St. Peter falsch stehen. Es gilt für die ganze Stadt, auch bevor jemand davon erzählt hat */
export function versatz(z) { const l = z.laufend; if (l?.id === 'minute' && l.s === 'kurbel') return l.d.n - NACH; if (REIHE.includes(l?.id) || !z.fertig.minute) return -NACH; return z.fertig.minute.uhr === 'minute' ? -1 : 0; }

// ---------- Die Uhrzeit, wie man sie in Zürich sagt. m: Minuten seit Mitternacht, auf fünf gerundet
const STUND = ['zwölfi', 'eis', 'zwei', 'drü', 'vieri', 'feufi', 'sächsi', 'sibni', 'achti', 'nüni', 'zähni', 'elfi'], TEIL = { 0: '', 5: 'feuf ab ', 10: 'zäh ab ', 15: 'Viertel ab ', 20: 'zwänzg ab ', 25: 'feuf vor halbi ', 30: 'halbi ', 35: 'feuf ab halbi ', 40: 'zwänzg vor ', 45: 'Viertel vor ', 50: 'zäh vor ', 55: 'feuf vor ' };
export function zeitwort(m) { m = ((Math.round(m / 5) * 5) % 1440 + 1440) % 1440; const q = m % 60, h = Math.floor(m / 60) + (q >= 25 ? 1 : 0), t = TEIL[q] + STUND[h % 12]; return t[0].toUpperCase() + t.slice(1); }
export const zeitziffer = m => { m = ((Math.round(m / 5) * 5) % 1440 + 1440) % 1440; return `${Math.floor(m / 60)}.${String(m % 60).padStart(2, '0')} Uhr`; };
/** Drei Antworten: was am Turm steht, was auf dem Handy steht, und was herauskommt, wenn man die Zeiger verwechselt */
export function zeitwahl(m) { const l = [[m, 'recht'], [m + 5, 'handy'], [m + 35, 'zeiger']], k = Math.floor(m / 5) % 3; return [0, 1, 2].map(i => l[(i + k) % 3]).map(([q, s]) => [zeitwort(q), s, zeitziffer(q)]); }

// Gespräche: [wer, Züritüütsch, Hochdeutsch, Antworten?]
export const REDEN = {
  spaat: {
    anfang: [['Vreni', 'Grüezi. Zeller, Uhremacherin. Säged Sie, sind Sie hüt au scho z spaat cho?', 'Guten Tag. Zeller, Uhrmacherin. Sagen Sie, sind Sie heute auch schon zu spät gekommen?'], ['Vreni', 'Hüt chunnt nämlich die ganz Stadt z spaat. En Zürcher! Z spaat! Da isch öppis fuul.', 'Heute kommt nämlich die ganze Stadt zu spät. Ein Zürcher! Zu spät! Da ist etwas faul.'], ['Vreni', 'Ich ha mini Brülle dihei. Lueged Sie emal ufe: Wie spaat isch es uf em Peter?', 'Ich habe meine Brille zu Hause. Schauen Sie einmal hinauf: Wie spät ist es am St. Peter?']],
    lies: m => [['Vreni', 'Also? De chlii Zeiger isch d Stund, de gross d Minute.', 'Also? Der kleine Zeiger ist die Stunde, der grosse die Minute.', zeitwahl(m)]],
    handy: [['Vreni', 'Das staht uf Ihrem Handy. Ich ha gfrögt, was am Turm staht!', 'Das steht auf Ihrem Handy. Ich habe gefragt, was am Turm steht!']],
    zeiger: [['Vreni', 'Jetz händ Sie d Zeiger verwächslet. Passiert de Beschte. Namal, ganz rüehig.', 'Jetzt haben Sie die Zeiger verwechselt. Das passiert den Besten. Noch einmal, ganz ruhig.']],
    recht: [['Vreni', 'Gnau. Und jetz lueged Sie uf Ihres Handy. … Äbe.', 'Genau. Und jetzt schauen Sie auf Ihr Handy. … Eben.'], ['Vreni', 'Aber wer hät rächt? Gönd Sie übere as Limmatquai. Vo det gsehnd Sie beidi Türm: de Peter und s Fraumünschter.', 'Aber wer hat recht? Gehen Sie hinüber ans Limmatquai. Von dort sehen Sie beide Türme: St. Peter und Fraumünster.']],
    beide: [['Du', 'Das isch de Peter …', 'Das ist St. Peter …'], ['Du', '… und das isch s Fraumünschter.', '… und das ist das Fraumünster.'], ['Vreni (am Telefon)', 'Und? Um wie vill gaat de Peter nah?', 'Und? Um wie viel geht St. Peter nach?', [['Drü Minute', 'drei', 'Drei Minuten'], ['Sibe Minute', 'recht', 'Sieben Minuten'], ['E halb Stund', 'halb', 'Eine halbe Stunde']]]],
    drei: [['Vreni (am Telefon)', 'Drü wär normal, das macht de Föhn. Lueged Sie namal gnau ane.', 'Drei wären normal, das macht der Föhn. Schauen Sie noch einmal genau hin.']],
    halb: [['Vreni (am Telefon)', 'E halb Stund? Dänn wär hüt Bern. Namal, bitte.', 'Eine halbe Stunde? Dann wäre heute Bern. Noch einmal, bitte.']],
    gib: [['Vreni (am Telefon)', 'Sibe Minute! Das isch kei Rost. Das isch Absicht.', 'Sieben Minuten! Das ist kein Rost. Das ist Absicht.'], ['Vreni (am Telefon)', 'Jede Minutesprung sind det obe feufevierzg Zentimeter. Öpper hät hüt Nacht drü Meter Ziit gstohle.', 'Jeder Minutensprung ist dort oben 45 Zentimeter lang. Jemand hat heute Nacht drei Meter Zeit gestohlen.']] },
  spur: {
    anfang: [['Vreni', 'S Schloss vom Turm isch ganz. Also hät öpper en Schlüssel gha.', 'Das Schloss am Turm ist unversehrt. Also hatte jemand einen Schlüssel.'], ['Vreni', 'Lueged Sie bi de Türe, fröged Sie de Sigrischt, und dänn übere is Dörfli. Det isch z Nacht immer öpper wach.', 'Schauen Sie bei der Türe, fragen Sie den Sigristen, und dann hinüber ins Dörfli. Dort ist nachts immer jemand wach.'], ['Vreni', 'Ich würd ja sälber. Aber ich ghöre au zu de Verdächtige.', 'Ich würde es ja selber tun. Aber ich gehöre auch zu den Verdächtigen.']],
    tuer: [['Du', 'Es wiisses Roseblatt. Und im Chies chliini rundi Löchli, immer eis näbed em Schue.', 'Ein weisses Rosenblatt. Und im Kies kleine runde Löcher, immer eines neben dem Schuh.']],
    ott: [['Herr Ott', 'En Schlüssel händ nur drü: d Vreni, ich, und d Frau Keller. Ihre Grossvatter isch da obe Füürwächter gsi.', 'Einen Schlüssel haben nur drei: Vreni, ich und Frau Keller. Ihr Grossvater war dort oben Feuerwächter.'], ['Herr Ott', 'Ich? Ich bin die ganz Nacht am Schach gsässe. Fröged Sie de Fredy. Aber nöd, wer gwunne hät.', 'Ich? Ich sass die ganze Nacht am Schach. Fragen Sie Fredy. Aber nicht, wer gewonnen hat.']],
    rosmarie: [['Rosmarie', 'Am drü han ich de Ofe aagmacht. Und äne im Turm hät s Liecht brännt!', 'Um drei habe ich den Ofen eingeheizt. Und drüben im Turm brannte Licht!'], ['Rosmarie', 'Dänn Schritt uf de Brugg, ganz langsam: tock … tock … tock. Wie en Uhr, wo müed isch.', 'Dann Schritte auf der Brücke, ganz langsam: tock … tock … tock. Wie eine Uhr, die müde ist.']],
    blume: [['Kofi', 'En einzigi wiissi Rose han ich verchauft, geschter churz vor em Zuemache.', 'Eine einzige weisse Rose habe ich verkauft, gestern kurz vor Ladenschluss.'], ['Kofi', '«Für es Date, wo füfzg Jahr z spaat isch», hät si gseit. Si hät de Peter aaglueget und nöd de Priis.', '«Für ein Date, das fünfzig Jahre zu spät ist», hat sie gesagt. Sie hat St. Peter angeschaut und nicht den Preis.']],
    buch: [['Fredy', 'De Ott? De isch bis am vieri da gsässe. Er hät nur eimal zoge.', 'Der Ott? Der sass bis um vier hier. Er hat nur einmal gezogen.'], ['Fredy', 'Verlore hät er trotzdäm. Aber säged Sie s ihm nöd, er meint, es sig unentschide.', 'Verloren hat er trotzdem. Aber sagen Sie es ihm nicht, er meint, es sei unentschieden.']],
    wer: [['Vreni', 'Also: en Schlüssel, en Stock, e wiissi Rose, und am drü z Nacht wach. Wer isch es gsi?', 'Also: ein Schlüssel, ein Stock, eine weisse Rose, und um drei Uhr nachts wach. Wer war es?', [['De Sigrischt Ott', 'ott', 'Der Sigrist Ott'], ['Sie sälber, Frau Zeller', 'vreni', 'Sie selber, Frau Zeller'], ['D Frau Keller', 'keller', 'Frau Keller']]]],
    ottNein: [['Vreni', 'De Ott? De isch bis am vieri bim Fredy gsässe. Und Rose chauft de nöd emal am Muettertag.', 'Der Ott? Der sass bis um vier bei Fredy. Und Rosen kauft der nicht einmal am Muttertag.']],
    vreni: [['Vreni', 'Ich?! Mit mine Chnüü? Ich ha en Lift verlangt, sit nünzähenünzg! Und en Stock han ich au kei.', 'Ich?! Mit meinen Knien? Ich verlange seit 1999 einen Lift! Und einen Stock habe ich auch nicht.']],
    keller: [['Vreni', 'D Frau Keller. … Alli die Stägetritt, mit em Stock, am drü z Nacht. Respäkt.', 'Frau Keller. … All diese Treppenstufen, mit dem Stock, um drei Uhr nachts. Respekt.'], ['Vreni', 'Rüefed mer nöd d Polizei. Fröged mer si zerscht, wieso.', 'Rufen wir nicht die Polizei. Fragen wir sie zuerst, warum.']] },
  minute: {
    anfang: [['Vreni', 'D Frau Keller sitzt am Namittag amigs uf em Lindehof. Gönd Sie. Sie händ es liebs Gsicht.', 'Frau Keller ist am Nachmittag meistens auf dem Lindenhof. Gehen Sie. Sie haben ein liebes Gesicht.']],
    keller: [['Frau Keller', 'Sie chömed wäg de Uhr. Ich ha dänkt, es merkt s niemert. I dere Stadt!', 'Sie kommen wegen der Uhr. Ich dachte, es merkt niemand. In dieser Stadt!'], ['Frau Keller', 'Vor füfzg Jahr hät de Walti am Bahnhof uf mich gwartet. Under de Uhr. Er hät es Billet uf Genua gha. Und eis für mich.', 'Vor fünfzig Jahren hat Walti am Bahnhof auf mich gewartet. Unter der Uhr. Er hatte eine Fahrkarte nach Genua. Und eine für mich.'], ['Frau Keller', 'S Tram isch gstande. Sibe Minute bin ich z spaat gsi. Sibe! De Zug isch pünktlich gfahre. Natürli.', 'Das Tram stand still. Sieben Minuten war ich zu spät. Sieben! Der Zug fuhr pünktlich. Natürlich.'], ['Frau Keller', 'Hüt chunnt er zrugg. Und ich ha dänkt: Eimal söll d Stadt uf mich warte, und nöd ich uf d Stadt.', 'Heute kommt er zurück. Und ich dachte: Einmal soll die Stadt auf mich warten, und nicht ich auf die Stadt.'], ['Frau Keller', 'Aber jetz trau ich mich nöd. Bringed Sie ihm d Rose? Er staht under de Uhr. Er isch immer pünktlich gsi, de Löli.', 'Aber jetzt traue ich mich nicht. Bringen Sie ihm die Rose? Er steht unter der Uhr. Er war immer pünktlich, der Dummkopf.']],
    walti: [['Walti', 'E wiissi Rose. … Dänn läbt si na. Und si isch na immer z spaat.', 'Eine weisse Rose. … Dann lebt sie noch. Und sie ist immer noch zu spät.'], ['Walti', 'Ich bin z Genua uusgstige und mit em nächschte Zug zrugg. Sie isch nüme da gstande. Und dänn isch s Läbe cho.', 'Ich bin in Genua ausgestiegen und mit dem nächsten Zug zurück. Sie stand nicht mehr da. Und dann kam das Leben.'], ['Walti', 'Chunnt si? Oder söll ich zu ihre?', 'Kommt sie? Oder soll ich zu ihr?', [['Wartid Sie. Si chunnt, eifach langsam', 'hb', 'Warten Sie. Sie kommt, einfach langsam'], ['Gönd Sie. Si isch uf em Lindehof', 'linde', 'Gehen Sie. Sie ist auf dem Lindenhof']]]],
    hb: [['Walti', 'Dänn wart ich. Uf sibe Minute meh oder weniger chunnt s jetz au nüme aa.', 'Dann warte ich. Auf sieben Minuten mehr oder weniger kommt es jetzt auch nicht mehr an.'], ['Du', 'Ich lüüt ere aa. Si söll s Tram näh.', 'Ich rufe sie an. Sie soll das Tram nehmen.']],
    linde: [['Walti', 'De Lindehof! Det händ mer eus s erscht Mal gseh. Ich ha dänn scho verlore, bim Schach.', 'Der Lindenhof! Dort haben wir uns zum ersten Mal gesehen. Ich habe schon damals verloren, beim Schach.'], ['Walti', 'Under dere Uhr han ich lang gnueg gwartet. Merci.', 'Unter dieser Uhr habe ich lange genug gewartet. Danke.']],
    stellen: t => [['Vreni', t === 'hb' ? 'Si isch uf em Wäg is HB. Grännt isch si, mit em Stock! Ich ha s vo da obe gseh.' : 'Er isch d Stäge uf de Lindehof ufe, zwei Tritt ufs Mal. Mit achtesibezgi!', t === 'hb' ? 'Sie ist auf dem Weg zum Hauptbahnhof. Gerannt ist sie, mit dem Stock! Ich habe es von oben gesehen.' : 'Er ist die Treppe zum Lindenhof hinauf, zwei Stufen aufs Mal. Mit achtundsiebzig!'], ['Vreni', 'So. Und mir händ na sibe Minute zum Ufrume. Suscht macht das de Computer, aber hüt nämed mer d Churble.', 'So. Und wir haben noch sieben Minuten aufzuräumen. Sonst macht das der Computer, aber heute nehmen wir die Kurbel.'], ['Vreni', 'Ei Umdrähig, ei Minute. De Ruck ghört dezue, de wänd d Zürcher eso.', 'Eine Umdrehung, eine Minute. Der Ruck gehört dazu, den wollen die Zürcher so.']],
    halt: [['Vreni', 'Halt! Na ei Minute, dänn stimmt s.', 'Halt! Noch eine Minute, dann stimmt es.'], ['Vreni', 'Oder … mir lönd si. Ei Minute für all die, wo grad am Ränne sind. Merke tät s niemert. Fascht niemert.', 'Oder … wir lassen sie. Eine Minute für alle, die gerade rennen. Merken würde es niemand. Fast niemand.', [['Uf d Minute gnau', 'genau', 'Auf die Minute genau'], ['E Minute für ali', 'minute', 'Eine Minute für alle']]]],
    genau: [['Vreni', 'Tock. Uf d Sekunde. Jetz cha sich d Schwiiz wider druf verlah.', 'Tock. Auf die Sekunde. Jetzt kann sich die Schweiz wieder darauf verlassen.'], ['Vreni', 'Und wer z spaat chunnt, dörf jetz wieder sälber tschuld sii.', 'Und wer zu spät kommt, darf jetzt wieder selber schuld sein.']],
    minute: [['Vreni', 'Guet. Ich schriib is Protokoll: «Wind.»', 'Gut. Ich schreibe ins Protokoll: «Wind.»'], ['Vreni', 'Wänn Sie s nächscht Mal es Tram grad na verwütsched: Das isch si gsi, eusi Minute.', 'Wenn Sie das nächste Mal ein Tram gerade noch erwischen: Das war sie, unsere Minute.']] },
  plausch: {
    vreni: (f, l) => l && !f ? [['Vreni', 'Ich lueg zu de Uhr. Wänigschtens vo une.', 'Ich passe auf die Uhr auf. Wenigstens von unten.']] : f?.uhr === 'minute' ? [['Vreni', 'Sit euse Minute sind d Lüüt fründlicher. Oder ich bild mer s ii.', 'Seit unserer Minute sind die Leute freundlicher. Oder ich bilde es mir ein.']] : [['Vreni', 'Uf d Sekunde. Ich chönt de ganz Tag ufeluege.', 'Auf die Sekunde. Ich könnte den ganzen Tag hinaufschauen.']],
    ott: [['Herr Ott', 'Bim nächschte Mal zieh ich zweimal. Dänn hät er kei Chance.', 'Beim nächsten Mal ziehe ich zweimal. Dann hat er keine Chance.']],
    keller: t => t === 'hb' ? [['Frau Keller', 'Er hät gseit, ich heig mich nöd veränderet. Lüge chan er also na immer.', 'Er sagte, ich hätte mich nicht verändert. Lügen kann er also immer noch.'], ['Walti', 'Mir lueged nur echli de Züüg nah. Iistiige müend mer nüme.', 'Wir schauen nur ein wenig den Zügen nach. Einsteigen müssen wir nicht mehr.']] : [['Frau Keller', 'Er isch cho. Z Fuess. Und usser Aatem. Ich ha gseit: Du bisch z spaat.', 'Er ist gekommen. Zu Fuss. Und ausser Atem. Ich habe gesagt: Du bist zu spät.'], ['Walti', 'Mir spiled jetz jede Namittag. Si gwünnt. Es isch wunderbar.', 'Wir spielen jetzt jeden Nachmittag. Sie gewinnt. Es ist wunderbar.']] } };
/** Nachrichten aufs Handy: [von, Text] */
export const POST = {
  lockruf: ['vreni', 'Grüezi, Zeller, Uhremacherin. Entschuldiged Sie d Störig: Händ Sie hüt scho emal uf de Peter ufegluegt? Lueged Sie namal. Ich bi uf de Peterhofstatt.'],
  spaat: ['vreni', 'Ich han en Verdacht. Aber zum Umelaufe bruch ich jüngeri Bei. Chömed Sie zrugg uf d Peterhofstatt?'],
  spur: ['vreni', 'Ich ha hüt Nacht nöd gschlafe. Sibe Minute, warum grad sibe? Chömed Sie namal verbii.'],
  minute: { hb: ['keller', 'Er hat gewartet. Ich war sieben Minuten zu spät. Wir haben beide gelacht. Danke. R. Keller'], linde: ['keller', 'Er ist gekommen! Ausser Atem und ohne Gepäck. Wir spielen jetzt Schach. Danke. R. Keller'] } };
