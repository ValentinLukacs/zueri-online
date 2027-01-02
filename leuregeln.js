// «Em Leu sin Schal»: Jemand strickt nachts den Löwen der Stadt Schals. Nur Regeln und Texte, ohne Bild und ohne Zeitgeber, wie waschregeln.js.
// Nichts davon kann misslingen: Wer beim Nachgehen auffällt, geht den Rest des Wegs zusammen; wer dem Wächter auffällt, ist halt ein Denkmal.
// Zu zweit gedacht: Eine Person steht oben, die andere pfeift, wenn der Wächter kommt.
// Wahr ist die Geschichte von Urs Eggenschwyler (1849 bis 1923), der das Löwendenkmal am Hafen Enge schuf und mit seinen Löwen durch Zürich ging. Alle anderen Personen sind erfunden.
export const REIHE = ['glismet', 'gchnuepft', 'warmi'];
export const NAME = { glismet: 'De Schal am Bahnhof', gchnuepft: 'De gross Leu friert', warmi: 'Wem isch chalt?' };
export const UNTER = { glismet: 'Ein Löwe trägt Schal, und niemand weiss, von wem', gchnuepft: 'Zwei Löwen, zwei Schals und ein Knie, das nicht mehr will', warmi: 'Die Stadt fragt, ob das so gehört' };
export const LOHN = { glismet: 'Er heisst Godi, ist 74 und strickt, weil der Stein kalt ist.', gchnuepft: 'Zwei Löwen haben warm. Von oben sieht man bis zu den Alpen, wenn es hell wäre.', warmi: 'Die Sache mit den Schals ist erledigt. So halb amtlich.' };
/** Lohn in Rappen */
export const GELD = { glismet: 4000, gchnuepft: 7500, warmi: 6000 };
/** Godis Heimweg vom Portal des Hauptbahnhofs zum Löwenplatz, über die Fussgängerstreifen */
export const WEG = [[-151.5, -537.2], [-165, -546.5], [-182.5, -556.5], [-200.5, -563.5], [-237.5, -571.3], [-240, -570], [-266.5, -530.5], [-298.5, -491.5], [-306, -489.5], [-309.5, -480], [-313, -471.5], [-319, -461.5], [-325.5, -449.5], [-333.5, -438.5], [-338, -428.5], [-341.5, -420], [-350, -409], [-362, -387.5]];
/** Nach so vielen Metern dreht er sich um */
export const HALT = [74, 150, 222];
export const SCHAU = { dauer: 2.6, weit: 34, nah: 4.5, tempo: .7, halt: 40 };
export const ORT = { sandra: [-147.6, -537.0], versteck: [-137.6, -534.4], godi: WEG[WEG.length - 1], hafe: [-345.6, 1424.9] };
export const START = { glismet: { x: ORT.sandra[0], z: ORT.sandra[1], wer: 'sandra' }, gchnuepft: { x: ORT.godi[0], z: ORT.godi[1], wer: 'godi' }, warmi: { x: ORT.sandra[0], z: ORT.sandra[1], wer: 'sandra' } };
/** So viele Handgriffe braucht ein Schal. Der Wächter geht weg, pfeift, schaut: Sekunden */
export const GRIFFE = 3, WACHE = { weg: 8.5, pfiff: 1.8, schau: 3.4 }, LEUTE = ['marroni', 'gleis', 'nacht'];
export const dunkel = h => h % 24 >= 21 || h % 24 < 5;
/** Was der Wächter gerade tut, t in Sekunden */
export function wache(t) { const r = ((t % (WACHE.weg + WACHE.pfiff + WACHE.schau)) + 99 * (WACHE.weg + WACHE.pfiff + WACHE.schau)) % (WACHE.weg + WACHE.pfiff + WACHE.schau); return r < WACHE.weg ? ['weg', r / WACHE.weg] : r < WACHE.weg + WACHE.pfiff ? ['pfiff', (r - WACHE.weg) / WACHE.pfiff] : ['schau', (r - WACHE.weg - WACHE.pfiff) / WACHE.schau]; }
/** Fällt man auf? dist: Abstand, vorn: in seinem Blick, tempo der Figur */
export const auffaellig = ({ dist, vorn, tempo, schaut }) => dist < SCHAU.nah || schaut && vorn && dist < SCHAU.weit && tempo > SCHAU.tempo;

export const BEGINN = { glismet: { s: 'lueg', d: { gseh: false } }, gchnuepft: { s: 'hb', d: { n: 0, leu: false } }, warmi: { s: 'wahl', d: { n: 0 } } };
export const ZIEL = {
  glismet: { lueg: () => 'Den Schal am Löwen anschauen', wart: () => 'Am Abend hinter dem Sonnenschirm warten, wer kommt', folg: d => d.gseh ? 'Mit Godi zum Löwenplatz gehen' : 'Nachgehen, ohne aufzufallen: Wenn er sich umdreht, still stehen', red: () => 'Am Löwenplatz mit ihm reden' },
  gchnuepft: { hb: d => d.n ? `Am Bahnhof den Schal binden, ${d.n} von ${GRIFFE} Griffen` : 'Nachts am Bahnhof auf den rechten Löwen klettern', hafe: d => d.n ? `Den Schal binden, ${d.n} von ${GRIFFE} Griffen` : 'Zum Löwendenkmal am Hafen Enge. Dort wartet Godi mit der Leiter', red: () => 'Am Hafen mit Godi reden' },
  warmi: { wahl: () => 'Mit Sandra beim Löwen reden', schild: d => `Die Schildchen am Sockel anbringen, ${d.n} von 2`, gib: d => `Schals verschenken, ${d.n} von ${LEUTE.length}`, schluss: () => 'Mit Sandra reden' } };
export const offen = (z, id) => { const i = REIHE.indexOf(id); return i === 0 || i > 0 && !!z.fertig[REIHE[i - 1]]; };
export const naechstes = z => REIHE.find(id => !z.fertig[id] && offen(z, id));
const ganz = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
export function gueltig({ id, s, d }) {
  if (id === 'glismet') return typeof d.gseh === 'boolean';
  if (id === 'gchnuepft') return typeof d.leu === 'boolean' && ganz(d.n, 0, s === 'red' ? GRIFFE : GRIFFE - 1);
  return s === 'gib' ? Array.isArray(d.da) && d.da.length === d.n && d.n < LEUTE.length && new Set(d.da).size === d.n && d.da.every(k => LEUTE.includes(k)) : s === 'schild' ? ganz(d.n, 0, 1) : s === 'schluss' ? ['bliibe', 'schenke'].includes(d.wie) : d.n === 0;
}
/** l: laufender Auftrag, e: Ereignis. Gibt { s, d }, { fertig } oder null, wenn das Ereignis nichts bewirkt */
export function schritt(l, e) { const d = l.d;
  switch (l.id + ' ' + l.s + ' ' + e.art) {
    case 'glismet lueg lueg': return { s: 'wart', d };
    case 'glismet wart nacht': return dunkel(e.h) ? { s: 'folg', d: { gseh: false } } : null;
    case 'glismet folg gseh': return d.gseh ? null : { s: 'folg', d: { gseh: true } };
    case 'glismet folg da': return { s: 'red', d };
    case 'glismet red gib': return { fertig: { still: !d.gseh } };
    case 'gchnuepft hb gseh': return d.leu ? null : { s: 'hb', d: { ...d, leu: true } };
    case 'gchnuepft hb griff': { const n = d.n + 1; return n === GRIFFE ? { s: 'hafe', d: { ...d, n: 0 } } : { s: 'hb', d: { ...d, n } }; }
    case 'gchnuepft hafe griff': { const n = d.n + 1; return n === GRIFFE ? { s: 'red', d: { ...d, n } } : { s: 'hafe', d: { ...d, n } }; }
    case 'gchnuepft red gib': return { fertig: { leu: d.leu } };
    case 'warmi wahl wahl': return e.wie === 'bliibe' ? { s: 'schild', d: { n: 0, wie: 'bliibe' } } : e.wie === 'schenke' ? { s: 'gib', d: { n: 0, da: [], wie: 'schenke' } } : null;
    case 'warmi schild schild': { const n = d.n + 1; return { s: n === 2 ? 'schluss' : 'schild', d: { ...d, n } }; }
    case 'warmi gib schal': { if (!LEUTE.includes(e.k) || d.da.includes(e.k)) return null; const da = [...d.da, e.k]; return { s: da.length === LEUTE.length ? 'schluss' : 'gib', d: { ...d, n: da.length, da } }; }
    case 'warmi schluss gib': return { fertig: { wie: d.wie } };
  }
  return null;
}
/** Welche Löwen tragen gerade einen Schal, und wie weit ist er gebunden (0 bis 1)? */
export function schals(z) { const f = z.fertig, l = REIHE.includes(z.laufend?.id) ? z.laufend : null, r = { links: 0, rechts: 0, hafe: 0 };
  if (f.warmi) { if (f.warmi.wie === 'bliibe') r.links = r.rechts = r.hafe = 1; return r; }
  if (l?.id === 'warmi') { if (l.s === 'wahl' || l.d.wie === 'bliibe') r.links = r.rechts = r.hafe = 1; else r.hafe = 1; return r; }
  if (f.gchnuepft) { r.links = r.rechts = r.hafe = 1; return r; }
  r.links = 1; if (l?.id === 'gchnuepft') { r.rechts = l.s === 'hb' ? l.d.n / GRIFFE : 1; r.hafe = l.s === 'hb' ? 0 : l.d.n / GRIFFE; } return r; }

const S = (zh, hd, a) => ['Sandra', zh, hd, ...(a ? [a] : [])], G = (zh, hd, a) => ['Godi', zh, hd, ...(a ? [a] : [])], X = (zh, hd) => ['Mann mit Wolle', zh, hd], N = (zh, hd) => ['Herr Zbinden', zh, hd], DU = (zh, hd) => ['Du', zh, hd];
// Gespräche: [wer, Züritüütsch, Hochdeutsch, Antworten?]
export const REDEN = {
  glismet: {
    anfang: [S('Nöd aalange! Also. Doch. Sie törfed. Aber nu luege.', 'Nicht anfassen! Also. Doch. Sie dürfen. Aber nur schauen.'), S('Sandra, Stadtreinigung. De Leu da hät en Schal aa. De dritt i dere Wuche.', 'Sandra, Stadtreinigung. Der Löwe hier trägt einen Schal. Der dritte diese Woche.'), S('Ich mues das abnee. «Fremdkörper an Denkmal.» Es git es Formular.', 'Ich muss das entfernen. «Fremdkörper an Denkmal.» Es gibt ein Formular.'), S('Aber lueged Sie emal das Muschter aa. Das wirft doch niemert fort.', 'Aber schauen Sie sich einmal das Muster an. Das wirft doch niemand weg.')],
    lueg: [DU('Zwei rächts, zwei links. Kei einzigi Masche verlore.', 'Zwei rechts, zwei links. Keine einzige Masche verloren.'), DU('Ume Hals gmässe, nöd gschätzt. Öpper känned de Leu guet.', 'Am Hals gemessen, nicht geschätzt. Jemand kennt den Löwen gut.'), DU('Es Etikett, vo Hand gneiht: «Bi 30 Grad. De Leu nöd.»', 'Ein Etikett, von Hand genäht: «Bei 30 Grad. Den Löwen nicht.»'), S('Er chunnt immer znacht. Ich ha um vieri Fiiraabig. Sie händ kei Fiiraabig, das gseht mer.', 'Er kommt immer nachts. Ich habe um vier Feierabend. Sie haben keinen Feierabend, das sieht man.')],
    nochmal: [S('Znacht. Hinder em Sunneschirm staat mer guet. Han ich ghört.', 'Nachts. Hinter dem Sonnenschirm steht man gut. Habe ich gehört.')],
    kommt: [X('So, mis Büsi. Hät er no warm? … Ja. Er hät no warm.', 'So, mein Kätzchen. Hat er noch warm? … Ja. Er hat noch warm.')],
    murmel: ['Zwei rächts, zwei links … nei. Das sind Bei, nöd Masche.', 'De Hafeleu bruucht meh Wulle. De hät en Hals wie en Gmeindraat.', 'Löwestrass. Und kein einzige Leu. Das isch doch Betrug.'], murmelD: ['Zwei rechts, zwei links … nein. Das sind Beine, keine Maschen.', 'Der Hafenlöwe braucht mehr Wolle. Der hat einen Hals wie ein Gemeinderat.', 'Löwenstrasse. Und kein einziger Löwe. Das ist doch Betrug.'],
    gseh: [X('Ha! Sie schliiched wie en Tramwage.', 'Ha! Sie schleichen wie ein Tramwagen.'), X('Chömed Sie. Z zweite isch mer weniger verdächtig. Ich bi de Godi.', 'Kommen Sie. Zu zweit ist man weniger verdächtig. Ich bin Godi.')],
    red: still => [...(still ? [G('Sie chönd jetzt fürecho. Ich ha Sie scho am Bahnhof gseh.', 'Sie können jetzt hervorkommen. Ich habe Sie schon am Bahnhof gesehen.'), DU('Wieso händ Sie nüt gseit?', 'Warum haben Sie nichts gesagt?'), G('Sie händ sich so Müeh gää.', 'Sie haben sich solche Mühe gegeben.')] : [G('So. Löweplatz. Da sitz ich immer. Wo sött mer suscht lisme?', 'So. Löwenplatz. Hier sitze ich immer. Wo sollte man sonst stricken?')]), G('Vierzg Jahr Tierpfleger im Zoo. D Leue sind pensioniert, ich bi pensioniert. Die us Stei schaffed na.', 'Vierzig Jahre Tierpfleger im Zoo. Die Löwen sind pensioniert, ich bin pensioniert. Die aus Stein arbeiten noch.'), G('Jede Nacht duss. Kein Mantel, kei Zuelag. Das isch doch kei Aart.', 'Jede Nacht draussen. Kein Mantel, keine Zulage. Das ist doch keine Art.', [['Ich verrate Sie nöd', 'still', 'Ich verrate Sie nicht'], ['Chan ich hälfe?', 'hilf', 'Kann ich helfen?']])],
    still: [G('Das wär schad gsi. Ich ha drum na zwei offe.', 'Das wäre schade gewesen. Ich habe nämlich noch zwei offen.')], hilf: [G('Chönd Sie chlättere? … Ich frage für es Chnü.', 'Können Sie klettern? … Ich frage für ein Knie.')] },
  gchnuepft: {
    anfang: [G('Zwei Schäl sind parat. Aber s Chnü seit nei.', 'Zwei Schals sind bereit. Aber das Knie sagt nein.'), G('De zweit am Bahnhof, rächts vom Portal. Und dänn de gross, am Hafe Enge.', 'Der zweite am Bahnhof, rechts vom Portal. Und dann der grosse, am Hafen Enge.'), G('Am Bahnhof hät s en Nachtwächter. De Herr Zbinden. Er pfiift, bevor er luegt. Das isch aaständig vo ihm.', 'Am Bahnhof gibt es einen Nachtwächter. Herr Zbinden. Er pfeift, bevor er schaut. Das ist anständig von ihm.'), G('Wänn er luegt: nüt mache. Eifach Stei sii.', 'Wenn er schaut: nichts tun. Einfach Stein sein.')],
    unterwegs: [G('Erscht de Bahnhof. De Hafeleu isch sich s Warte gwöhnt.', 'Zuerst der Bahnhof. Der Hafenlöwe ist das Warten gewohnt.')],
    ertappt: [N('Sie da obe. Sind Sie Teil vom Denkmal?', 'Sie da oben. Sind Sie Teil des Denkmals?'), DU('… Ja.', '… Ja.'), N('Und de Schal?', 'Und der Schal?'), DU('Au.', 'Auch.'), N('Guet. Dänn isch das i de Ornig. Ich ha nu d Lüüt ufem Plan, nöd d Statue.', 'Gut. Dann ist das in Ordnung. Ich habe nur die Leute auf dem Plan, nicht die Statuen.'), N('Übrigens, rächts hanget er es bitzli tüüfer.', 'Übrigens, rechts hängt er ein bisschen tiefer.')],
    hbfertig: 'Der Schal sitzt. Godi fährt schon voraus: Er wartet mit der Leiter am <b>Hafen Enge</b>.',
    hafe: [G('Da isch er. 1929 isch de ganz See zuegfroore gsi, und er hocket da. Ohni Schal.', 'Da ist er. 1929 war der ganze See zugefroren, und er sitzt da. Ohne Schal.'), G('De Eggeschwyler hät en gmacht. Urs. De hät sälber Leue gha, bim Milchbuck obe.', 'Eggenschwyler hat ihn gemacht. Urs. Der hatte selber Löwen, oben beim Milchbuck.'), G('Mit eim isch er znacht dur d Stadt spaziert. Wänn öpper gfröget hät, hät er gseit, er heig halt en grosse Hund.', 'Mit einem ist er nachts durch die Stadt spaziert. Wenn jemand gefragt hat, hat er gesagt, er habe halt einen grossen Hund.'), G('D Leitere staat. Ich heb si. S Heebe chan s Chnü na.', 'Die Leiter steht. Ich halte sie. Halten kann das Knie noch.')],
    hafenoch: [G('Ufe. Ich lueg, dass niemert luegt.', 'Hinauf. Ich schaue, dass niemand schaut.')],
    oben: 'Halb Zürich liegt unter dir, und der Löwe riecht nach Regen.',
    schluss: leu => [G('Lueg en aa. Er hät grad e bitzli weniger streng drii gluegt.', 'Schau ihn an. Er hat gerade ein bisschen weniger streng dreingeschaut.'), ...(leu ? [G('De Zbinden hät aaglüüte. Er sueched en neue Chopf für d Denkmalliste.', 'Zbinden hat angerufen. Er sucht einen neuen Kopf für die Denkmalliste.')] : [G('De Zbinden hät nüt gmerkt. Oder er isch besser im Nüt-Merke als Sie im Stei-Sii.', 'Zbinden hat nichts gemerkt. Oder er ist besser im Nichtmerken als Sie im Steinsein.')]), G('Jetzt gömmer hei. Und morn tüemer, als wär nüt gsi.', 'Jetzt gehen wir heim. Und morgen tun wir, als wäre nichts gewesen.')] },
  warmi: {
    anfang: [S('Drü Schäl. DRÜ. De am Hafe isch nöd emal uf mim Formular.', 'Drei Schals. DREI. Der am Hafen ist nicht einmal auf meinem Formular.'), S('D Chefin fröget, ob das so ghört oder ob das fort mues. Und ich säge: Ich frage d Denkmalpfleg.', 'Die Chefin fragt, ob das so gehört oder ob das weg muss. Und ich sage: Ich frage die Denkmalpflege.')],
    wahl: [S('Sie sind jetzt d Denkmalpfleg. Also?', 'Sie sind jetzt die Denkmalpflege. Also?', [['Die bliibed. Das ghört so', 'bliibe', 'Die bleiben. Das gehört so'], ['Die am Bahnhof bruuched ander Lüüt meh', 'schenke', 'Die am Bahnhof brauchen andere Leute mehr']])],
    bliibe: [S('Dänn mues es aber aagschribe sii. Ich ha zwei Schildli. «Das ghört so.» Meh staat nöd druf. Meh bruucht s nöd.', 'Dann muss es aber angeschrieben sein. Ich habe zwei Schildchen. «Das gehört so.» Mehr steht nicht darauf. Mehr braucht es nicht.')],
    schenke: [S('… Ja. Vor em Bahnhof frürt immer öpper. Ich ha na en dritte im Wage. Da, nämed Sie.', '… Ja. Vor dem Bahnhof friert immer jemand. Ich habe noch einen dritten im Wagen. Hier, nehmen Sie.')],
    nochmal: { schild: [S('Eis Schildli pro Leu. Gredi. Susch rüeft öpper aa.', 'Ein Schildchen pro Löwe. Gerade. Sonst ruft jemand an.')], gib: [S('Es staat ne aa. Mer gseht, wer chalt hät.', 'Es steht ihnen an. Man sieht, wer friert.')] },
    marroni: [['Marronifrau', 'Für mich? Ich staa de ganz Tag am Füür. Vorne warm, hine Dezämber.', 'Für mich? Ich stehe den ganzen Tag am Feuer. Vorne warm, hinten Dezember.'], ['Marronifrau', 'De gib ich nüme her. Da, säged Sie em Leu en Gruess.', 'Den gebe ich nicht mehr her. Hier, sagen Sie dem Löwen einen Gruss.']],
    gleis: [['Tourist', 'This is for me? In Zurich? For free? … Where is the catch?', 'Der ist für mich? In Zürich? Gratis? … Wo ist der Haken?'], DU('S Muschter isch zwei rächts, zwei links.', 'Das Muster ist zwei rechts, zwei links.')],
    nacht: [['Pflegerin', 'Vierzäh Stund Schicht, und mis Halstuech isch im Spind. … Woher händ Sie das gwüsst?', 'Vierzehn Stunden Schicht, und mein Halstuch ist im Spind. … Woher haben Sie das gewusst?'], ['Pflegerin', 'Wär hät dä gmacht? Säged Sie ihm, er chan s Nähe aafange. Bi eus bruuchts immer öpper.', 'Wer hat den gemacht? Sagen Sie ihm, er kann mit Nähen anfangen. Bei uns braucht es immer jemanden.']],
    schluss: wie => wie === 'bliibe' ? [S('Ich ha s is Formular gschribe. «Wollschmuck, historisch, sit geschter.»', 'Ich habe es ins Formular geschrieben. «Wollschmuck, historisch, seit gestern.»'), S('D Chefin hät gseit: Endlich öppis, wo nüt choschtet.', 'Die Chefin hat gesagt: Endlich etwas, das nichts kostet.')] : [S('Jetzt laufed drü Lüüt mit eme Leueschal dur Züri. Und wüssed s nöd.', 'Jetzt gehen drei Leute mit einem Löwenschal durch Zürich. Und wissen es nicht.'), S('De am Hafe han ich nöd gfunde. Komisch, gäll. Ich ha au nöd fescht gsuecht.', 'Den am Hafen habe ich nicht gefunden. Komisch, nicht wahr. Ich habe auch nicht fest gesucht.')] },
  plausch: {
    sandra: f => f.warmi ? [S('Am Mäntig hät s uf em Formular es neus Chäschtli gha: «Gstrickt». Ich säge nüt.', 'Am Montag hatte das Formular ein neues Kästchen: «Gestrickt». Ich sage nichts.')] : f.glismet ? [S('Und? Wüssed Sie, wer s isch? … Säged Sie s mir nöd. Suscht mues ich s ufschriibe.', 'Und? Wissen Sie, wer es ist? … Sagen Sie es mir nicht. Sonst muss ich es aufschreiben.')] : [S('Nöd aalange.', 'Nicht anfassen.')],
    godi: f => f.warmi ? [G('Ich ha jetzt aagfange mit Chappe. D Schwän am Bürkliplatz lueged scho komisch.', 'Ich habe jetzt mit Mützen angefangen. Die Schwäne am Bürkliplatz schauen schon komisch.')] : f.gchnuepft ? [G('Pscht. Ich zelle.', 'Pst. Ich zähle.'), G('… Jetzt mues ich vo vorne aafange. Macht nüt. Ich ha Ziit.', '… Jetzt muss ich von vorn anfangen. Macht nichts. Ich habe Zeit.')] : [G('Zwei rächts, zwei links. S Lääbe isch eigentli eifach.', 'Zwei rechts, zwei links. Das Leben ist eigentlich einfach.')] } };
/** Nachrichten danach: [von, Text, Übersetzung] */
export const POST = {
  glismet: ['godi', 'Hoi, da isch de Godi vom Löweplatz. S Chnü und ich händ zwei Schäl, wo nöd sälber ufechlättered.', 'Hallo, hier ist Godi vom Löwenplatz. Das Knie und ich haben zwei Schals, die nicht selber hinaufklettern.'],
  gchnuepft: ['sandra', 'Da Sandra, Stadtreinigung. Es sind jetzt DRÜ. Chönd Sie bitte zum Bahnhof cho? Ich bi nöd bös. Ich bi verwirrt.', 'Hier Sandra, Stadtreinigung. Es sind jetzt DREI. Können Sie bitte zum Bahnhof kommen? Ich bin nicht böse. Ich bin verwirrt.'],
  warmi: ['godi', 'Öpper hät am Hafe es Foti gmacht. De Leu lächlet. Ich schwör s. Lueg sälber, aber lueg langsam.', 'Jemand hat am Hafen ein Foto gemacht. Der Löwe lächelt. Ich schwöre es. Schau selber, aber schau langsam.'],
  lockruf: ['sandra', 'Grüezi, Stadtreinigung. Händ Sie am Hauptbahnhof en Leu mit eme Schal gseh? Ich frage amtlich.', 'Grüezi, Stadtreinigung. Haben Sie am Hauptbahnhof einen Löwen mit einem Schal gesehen? Ich frage amtlich.'] };
