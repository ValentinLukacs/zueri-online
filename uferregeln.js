// «Links und rächts»: zwei Schwestern an den beiden Ufern der Limmat, in drei Kapiteln. Nur Regeln und Texte, ohne Bild und ohne Zeitgeber, wie uhrregeln.js.
// Wahr daran: Bis ins 19. Jahrhundert hiess das linke Ufer die Mindere Stadt und das rechte die Mehrere Stadt; an der Schipfe arbeiteten Handwerker und Bootsbauer.
// Die Schwestern, das Rezept und der Streit sind erfunden.
// Der Kern ist das Ausrichten: Wer wörtlich bleibt, tut weh. Wer schönredet, hat es leichter und wird dafür später nicht mehr geglaubt.
// Zu zweit gedacht: An jedem Ufer steht eine Person, die Botschaft geht über das Wasser; im Boot steuert die eine, die andere hält die Schwestern bei Laune.

export const REIHE = ['flasche', 'bote', 'mitti'];
export const NAME = { flasche: 'Fläschepost', bote: 'Säg ere', mitti: 'I de Mitti' };
export const UNTER = { flasche: 'An der Schipfe klirrt es jeden Abend im Wasser', bote: 'Zwei Schwestern, 47 Meter Wasser, kein Wort', mitti: 'Keine geht hinüber. Also muss die Mitte herhalten' };
export const LOHN = { flasche: 'Die Schrift gehört Elsi, und Elsi wohnt genau gegenüber. Berti braucht jemanden, der hinübergeht.', bote: 'Sie wollen sich sehen. Nur nicht drüben, sagen beide. Berti wartet an der Schipfe auf dich.', mitti: 'Berti und Elsi backen wieder zusammen: einen Tag links, einen Tag rechts der Limmat, jeden Nachmittag.' };
/** Lohn in Rappen */
export const GELD = { flasche: 4000, bote: 6000, mitti: 11000 };
/** Wo sie stehen (Karten-Meter): Berti an der Schipfe unter der Weide, Elsi am Limmatquai. mitte: Strich auf der Rathausbrücke, bruecke: wo jede stehen bleibt */
export const ORT = { berti: [-7.5, -38], elsi: [47.6, -10.6], steg: [42.6, 25.4], fluss: [20, -17], mitte: [27, 84], bruecke: { berti: [17, 84], elsi: [37, 84] } };
export const WER = ['berti', 'elsi'];
export const START = Object.fromEntries(REIHE.map(k => [k, { x: ORT.berti[0], z: ORT.berti[1], wer: 'berti' }]));
export const FLASCHEN = [[9, -24], [24, -4], [33, -44]], N = FLASCHEN.length;
export const BEGINN = { flasche: { s: 'fisch', d: { offen: [0, 1, 2] } }, bote: { s: 'hin', d: { nett: 0 } }, mitti: { s: 'holen', d: { ort: 'boot', drin: [] } } };
const SIE = { berti: 'Berti', elsi: 'Elsi' };
export const ZIEL = {
  flasche: { fisch: d => d.offen.length === N ? 'Drei Flaschen aus der Limmat holen: schwimmen oder mit dem Boot' : d.offen.length > 1 ? 'Noch zwei Flaschen' : 'Noch eine Flasche', heim: () => 'Die Flaschen zu Berti an die Schipfe bringen' },
  bote: { hin: () => 'Elsi am anderen Ufer ausrichten, was Berti gesagt hat', her: () => 'Elsis Wähe zu Berti bringen', letzt: () => 'Elsi sagen, wie die Wähe war' },
  mitti: { holen: d => d.ort === 'boot' ? d.drin.length ? `Mit dem Boot ${SIE[WER.find(k => !d.drin.includes(k))]} abholen` : 'Mit einem Boot beide Schwestern abholen' : d.drin.length ? `${SIE[WER.find(k => !d.drin.includes(k))]} die letzten Schritte zur Mitte führen` : 'Auf der Rathausbrücke die erste zur Mitte führen', mitte: () => 'In der Mitte der Limmat anhalten', rezept: () => 'Das ganze Rezept lesen' } };

export const offen = (z, id) => { const i = REIHE.indexOf(id); return i === 0 || i > 0 && !!z.fertig[REIHE[i - 1]]; };
export const naechstes = z => REIHE.find(id => !z.fertig[id] && offen(z, id));
const teil = (l, aus, n) => Array.isArray(l) && l.length <= n && new Set(l).size === l.length && l.every(k => aus.includes(k));
export function gueltig({ id, s, d }) {
  if (id === 'flasche') return teil(d.offen, [0, 1, 2], 3) && (s === 'heim' ? d.offen.length === 0 : d.offen.length > 0);
  if (id === 'bote') return Number.isInteger(d.nett) && d.nett >= 0 && d.nett <= (s === 'hin' ? 0 : 1);
  return ['boot', 'brugg'].includes(d.ort) && teil(d.drin, WER, 2) && (s === 'holen' ? d.drin.length < 2 : d.drin.length === 2) && !(s === 'mitte' && d.ort === 'brugg');
}
/** l: laufender Auftrag, e: Ereignis. Gibt { s, d }, { fertig } oder null, wenn das Ereignis nichts bewirkt */
export function schritt(l, e) {
  const d = l.d;
  switch (l.id + ' ' + l.s + ' ' + e.art) {
    case 'flasche fisch nimm': { if (!d.offen.includes(e.k)) return null; const o = d.offen.filter(k => k !== e.k); return { s: o.length ? 'fisch' : 'heim', d: { offen: o } }; }
    case 'flasche heim gib': return { fertig: {} };
    case 'bote hin sag': return ['wort', 'nett'].includes(e.wie) ? { s: 'her', d: { nett: e.wie === 'nett' ? 1 : 0 } } : null;
    case 'bote her gib': return { s: 'letzt', d: {} };
    case 'bote letzt sag': return ['wort', 'nett'].includes(e.wie) ? { fertig: { nett: d.nett + (e.wie === 'nett' ? 1 : 0) } } : null;
    case 'mitti holen wahl': return ['boot', 'brugg'].includes(e.ort) && !d.drin.length ? { s: 'holen', d: { ort: e.ort } } : null;
    case 'mitti holen ein': { if (!WER.includes(e.wer) || d.drin.includes(e.wer)) return null; const r = [...d.drin, e.wer]; return { s: r.length < 2 ? 'holen' : d.ort === 'boot' ? 'mitte' : 'rezept', d: { drin: r } }; }
    case 'mitti mitte da': return { s: 'rezept', d: {} };
    // Wer aussteigt, bevor fertig geredet ist, hat leere Bänke: Beide gehen heim und warten wieder
    case 'mitti holen raus': case 'mitti mitte raus': case 'mitti rezept raus': return d.ort === 'boot' && d.drin.length ? { s: 'holen', d: { drin: [] } } : null;
    case 'mitti rezept lies': return ['salz', 'safran', 'nued'].includes(e.wort) ? { fertig: { ort: d.ort, wort: e.wort, erst: d.drin[0] } } : null;
  }
  return null;
}
/** Nach der Geschichte: gerade Tage links, ungerade rechts, von eins bis halb sieben. Davor und danach steht jede daheim */
export const zusammen = (z, h) => { if (!z.fertig.mitti || REIHE.includes(z.laufend?.id)) return null; const u = h % 24; return u >= 13 && u < 18.5 ? Math.floor(h / 24) % 2 ? 'elsi' : 'berti' : null; };

// Gespräche: [wer, Züritüütsch, Hochdeutsch, Antworten?]
const B = (zh, hd, aw) => ['Berti', zh, hd, ...(aw ? [aw] : [])], E = (zh, hd, aw) => ['Elsi', zh, hd, ...(aw ? [aw] : [])];
/** Was in den Flaschen steht, in der Reihenfolge, in der man sie findet */
export const ZETTEL = [
  ['«Din Öpfelwähe schmöckt bis zu mir übere. Z vill Zimt. Wie immer.»', '«Deine Apfelwähe riecht bis zu mir herüber. Zu viel Zimt. Wie immer.»'],
  ['«Bi dir hät wider bis am eis s Liecht brännt. Nöd dass ich luege würd.»', '«Bei dir hat wieder bis um eins das Licht gebrannt. Nicht dass ich schauen würde.»'],
  ['«Wänn du emal gstorbe bisch, säg mer s.»', '«Falls du einmal gestorben bist, sag es mir.»']];
export const REDEN = {
  flasche: {
    anfang: [B('Pscht. Ghörsch s? Chling. Chling. Jede Abig schwümmt öppis a mim Huus verbii.', 'Pst. Hörst du es? Kling. Kling. Jeden Abend schwimmt etwas an meinem Haus vorbei.'), B('Fläsche. Mit Zettel drin! Ich bi z alt zum Gumpe und z gwundrig zum Ligge laa.', 'Flaschen. Mit Zetteln darin! Ich bin zu alt zum Springen und zu neugierig, um sie liegen zu lassen.'), B('S Wasser hät zwänzg Grad. Oder du nimmsch es Boot, wänn d us Zucker bisch.', 'Das Wasser hat zwanzig Grad. Oder du nimmst ein Boot, wenn du aus Zucker bist.')],
    gib: [B('Zeig. … «Z vill Zimt.» … Die Schrift. Das «Z» wie en Gartehag.', 'Zeig. … «Zu viel Zimt.» … Diese Schrift. Das «Z» wie ein Gartenzaun.'), B('Das isch s Elsi. Mini Schwöschter. Si wohnt det äne, genau gägenüber.', 'Das ist Elsi. Meine Schwester. Sie wohnt dort drüben, genau gegenüber.'), B('Mir redet nöd. Sit eimedrissg Jahr. … Was heisst da «säg mer s»?!', 'Wir reden nicht. Seit einunddreissig Jahren. … Was heisst da «sag es mir»?!')] },
  bote: {
    anfang: [B('D Mueter hät es Räzäpt für Öpfelwähe gha. Beidi händ s welle. Beidi händ zoge.', 'Die Mutter hatte ein Rezept für Apfelwähe. Beide wollten es. Beide haben gezogen.'), B('Jetz han ich linggs und si hät rächts. Passt ja. Ich wohn i de Mindere Stadt und si i de Mehrere. So hät das früehner gheisse, würkli.', 'Jetzt habe ich die linke Hälfte und sie die rechte. Passt ja. Ich wohne in der Minderen Stadt und sie in der Mehreren. So hiess das früher, wirklich.'), B('Gang übere und säg ere: Si söll ufhöre mit dene Fläsche. D Änte händ Angscht. Und mini Wähe isch perfäkt.', 'Geh hinüber und sag ihr: Sie soll aufhören mit diesen Flaschen. Die Enten haben Angst. Und meine Wähe ist perfekt.')],
    hin: [E('D Berti schickt dich? D Berti?! … Was hät si gseit?', 'Berti schickt dich? Berti?! … Was hat sie gesagt?', [['«Hör uf. D Änte händ Angscht.»', 'wort', 'Wörtlich: «Hör auf. Die Enten haben Angst.»'], ['Si hät sich gfreut über d Poscht', 'nett', 'Schöner: Sie hat sich über die Post gefreut']])],
    wort: [E('D Änte! Typisch. Nöd «mich störed s», nei, d Änte.', 'Die Enten! Typisch. Nicht «mich stören sie», nein, die Enten.'), E('… Aber si hät s gläse. Ali drü? … Guet.', '… Aber sie hat sie gelesen. Alle drei? … Gut.')],
    nett: [E('Gfreut? … Das Wort hät d Berti sit 1994 nöd i s Muul gnaa.', 'Gefreut? … Dieses Wort hat Berti seit 1994 nicht in den Mund genommen.'), E('Du redsch schön. Ich merk mer das.', 'Du redest schön. Ich merke mir das.')],
    wahe: [E('Da. Bring ere das. Das isch e Wähe. Nöd das, wo si macht. Und heb si grad!', 'Da. Bring ihr das. Das ist eine Wähe. Nicht das, was sie macht. Und halt sie gerade!')],
    her: [B('Vo ere? … Isch si vergiftet? … Gib.', 'Von ihr? … Ist sie vergiftet? … Gib.'), B('Hmm. … Z wenig Zucker. Sie hät ja s Blatt mit de Mängene nöd. Die arm Frau bacht sit eimedrissg Jahr nach Gfühl!', 'Hmm. … Zu wenig Zucker. Sie hat ja das Blatt mit den Mengen nicht. Die arme Frau backt seit einunddreissig Jahren nach Gefühl!'), B('Aber de Bode … De Bode isch wie bi de Mueter.', 'Aber der Boden … Der Boden ist wie bei der Mutter.'), B('Säg ere: Z wenig Zucker. S ander säg ere nöd. … Oder säg s ere. Mach, was d wotsch.', 'Sag ihr: Zu wenig Zucker. Das andere sag ihr nicht. … Oder sag es ihr. Mach, was du willst.')],
    letzt: [E('Und? Hät si si ggässe oder de Änte ggää?', 'Und? Hat sie sie gegessen oder den Enten gegeben?', [['Z wenig Zucker. Aber de Bode isch wie bi de Mueter', 'wort', 'Wörtlich: Zu wenig Zucker. Aber der Boden ist wie bei der Mutter'], ['Si seit, si isch perfäkt gsi', 'nett', 'Schöner: Sie sagt, sie sei perfekt gewesen']])],
    letztWort: [E('Wie bi de Mueter. … Das hät si gseit?', 'Wie bei der Mutter. … Das hat sie gesagt?'), E('Ich ha nur de Bode. Uf mim Blatt staht: «Teig dünn, heiss, nöd luege.» Meh nöd.', 'Ich habe nur den Boden. Auf meinem Blatt steht: «Teig dünn, heiss, nicht schauen.» Mehr nicht.')],
    letztNett: [E('Perfäkt. Soso. D Berti hät nöd emal ihri Hochziit perfäkt gfunde.', 'Perfekt. Soso. Berti fand nicht einmal ihre Hochzeit perfekt.'), E('Aber si hät ufgässe. Das gaht nöd mit Lüge.', 'Aber sie hat aufgegessen. Das geht nicht mit Lügen.')],
    schluss: [E('Guet. Ich bring mini Hälfti. Aber ich gahn nöd übere. Nöd i die Minder Stadt.', 'Gut. Ich bringe meine Hälfte. Aber ich gehe nicht hinüber. Nicht in die Mindere Stadt.')] },
  mitti: {
    anfang: [B('Si chunnt nöd übere? Guet. Ich au nöd. Dänn träffed mer eus halt i de Mitti.', 'Sie kommt nicht herüber? Gut. Ich auch nicht. Dann treffen wir uns halt in der Mitte.'), B('Ich ha s uusgmässe. Driezwänzg Meter und en halbe. Nur staht me det im Wasser.', 'Ich habe es ausgemessen. Dreiundzwanzigeinhalb Meter. Nur steht man dort im Wasser.'), B('Also: Häsch du es Boot? Oder nämed mer d Rathuusbrugg, wie anständigi Lüüt?', 'Also: Hast du ein Boot? Oder nehmen wir die Rathausbrücke, wie anständige Leute?', [['Mit em Boot, z mitzt uf de Limmat', 'boot', 'Mit dem Boot, mitten auf die Limmat'], ['Uf de Rathuusbrugg', 'brugg', 'Auf der Rathausbrücke']])],
    boot: [B('Es Boot! Det cha mindeschtens niemert devolaufe.', 'Ein Boot! Dort kann wenigstens niemand davonlaufen.')], brugg: [B('D Brugg. Guet. Ich gahn vorus. Aber kei Zentimeter über d Mitti!', 'Die Brücke. Gut. Ich gehe voraus. Aber keinen Zentimeter über die Mitte!')],
    ein: { berti: [B('Obacht, s waggelet! … Ich sitz linggs. Ich bi immer linggs gsässe.', 'Achtung, es wackelt! … Ich sitze links. Ich sass immer links.')], elsi: [E('Nöd so schnäll. … Rächts isch mini Siite, das weisst si.', 'Nicht so schnell. … Rechts ist meine Seite, das weiss sie.')] },
    arm: { berti: [B('Bis zum Strich. Nöd wiiter. Gib mer de Arm, aber säg nüt.', 'Bis zum Strich. Nicht weiter. Gib mir den Arm, aber sag nichts.')], elsi: [E('Ich chönt das älei. Ich ha nur nöd welle aafange.', 'Ich könnte das allein. Ich wollte nur nicht anfangen.')] },
    /** Beide zusammen, still auf dem Wasser oder am Strich. erst: wer zuerst da war */
    treff: erst => [erst === 'berti' ? E('Du bisch alt worde.', 'Du bist alt geworden.') : B('Du bisch alt worde.', 'Du bist alt geworden.'), erst === 'berti' ? B('Du au. Aber di hät s meh gstört.', 'Du auch. Aber dich hat es mehr gestört.') : E('Du au. Aber di hät s meh gstört.', 'Du auch. Aber dich hat es mehr gestört.'),
      B('Häsch s debii? … Ich ha s au debii. Immer. Im Portemonnaie, hinder de Halbtax.', 'Hast du es dabei? … Ich habe es auch dabei. Immer. Im Portemonnaie, hinter dem Halbtax.'), E('S passt na zäme. Eimedrissg Jahr, und s passt.', 'Es passt noch zusammen. Einunddreissig Jahre, und es passt.')],
    lies: nett => [...(nett ? [E(nett > 1 ? 'Übrigens: Du redsch ere alles schön. Ich ha s gmerkt.' : 'Übrigens: Eimal häsch schön gredt. Ich ha s gmerkt.', nett > 1 ? 'Übrigens: Du hast alles schöngeredet. Ich habe es gemerkt.' : 'Übrigens: Einmal hast du schöngeredet. Ich habe es gemerkt.')] : []), B('Aber da, lueg: De Riss gaht z mitzt dur es Wort. «Zum Schluss e Prise Sa…» Ich ha eimedrissg Jahr Salz gnaa.', 'Aber da, schau: Der Riss geht mitten durch ein Wort. «Zum Schluss eine Prise Sa…» Ich habe einunddreissig Jahre lang Salz genommen.'), E('Safran! Es isch doch Safran. D Mueter isch vo Basel gsi!', 'Safran! Es ist doch Safran. Die Mutter war aus Basel!'), ['Du', 'Uf em Papier staht ganz chlii, aber tüütlich: «Salz».', 'Auf dem Papier steht ganz klein, aber deutlich: «Salz».'], B('Du häsch jungi Auge. Was staht da?', 'Du hast junge Augen. Was steht da?', [['Salz. Es staht Salz', 'salz', 'Die Wahrheit: Salz'], ['Safran', 'safran', 'Für Elsi: Safran'], ['Me cha s nüme läse', 'nued', 'Man kann es nicht mehr lesen']])],
    salz: nett => [B('Ha! … Ha. … Eimedrissg Jahr Rächt gha, und niemert hät s gwüsst.', 'Ha! … Ha. … Einunddreissig Jahre recht gehabt, und niemand wusste es.'), nett ? E('Dir glaub ich s nur, will s mir nöd passt.', 'Dir glaube ich es nur, weil es mir nicht passt.') : E('Wänn du s seisch, stimmt s. Du häsch mir au d Änte uusgrichtet.', 'Wenn du es sagst, stimmt es. Du hast mir auch die Enten ausgerichtet.'), E('Eimedrissg Jahr Safran! Weisch, was das koschtet?!', 'Einunddreissig Jahre Safran! Weisst du, was das kostet?!')],
    safran: nett => nett ? [E('Safran. … Du redsch wider schön. Zeig emal. … Da staht Salz.', 'Safran. … Du redest wieder schön. Zeig einmal. … Da steht Salz.'), B('Salz! … Aber e schöni Lugi isch es gsi. Die hät em Elsi gfalle.', 'Salz! … Aber eine schöne Lüge war es. Die hat Elsi gefallen.'), E('Mir nämed beides. E Prise und es Fädeli. Und d Mueter cha vo obe schimpfe.', 'Wir nehmen beides. Eine Prise und einen Faden. Und die Mutter kann von oben schimpfen.')] : [E('Gsehsch! Safran! … Was luegsch so, Berti?', 'Siehst du! Safran! … Was schaust du so, Berti?'), B('Nüt. Ich freu mich. Für dich. … Ich nime dänn eifach na e chli Salz derzue.', 'Nichts. Ich freue mich. Für dich. … Ich nehme dann einfach noch ein wenig Salz dazu.')],
    nued: () => [B('Nüme läse?! Dänn blibt s Salz.', 'Nicht mehr lesen?! Dann bleibt es Salz.'), E('Dänn blibt s Safran.', 'Dann bleibt es Safran.'), B('Guet. Dänn bached mer s beidi Mal. Und strited wiiter. Aber am gliiche Tisch.', 'Gut. Dann backen wir es beide Male. Und streiten weiter. Aber am gleichen Tisch.')],
    schluss: [B('Ein Tag bi mir, ein Tag bi dir?', 'Einen Tag bei mir, einen Tag bei dir?'), E('Und wer fangt aa?', 'Und wer fängt an?'), ['Beide', 'Ich.', 'Ich.']] },
  plausch: {
    berti: (f, l) => f.mitti ? [B(f.mitti.wort === 'safran' ? 'Ich tue Salz dri, wänn si wägluegt. Si meint, das sig de Safran.' : f.mitti.wort === 'salz' ? 'Si nimmt jetz Salz. Aber si seufzget derzue.' : 'Hüt gwünnt s Salz. Morn dörf si.', f.mitti.wort === 'safran' ? 'Ich gebe Salz hinein, wenn sie wegschaut. Sie meint, das sei der Safran.' : f.mitti.wort === 'salz' ? 'Sie nimmt jetzt Salz. Aber sie seufzt dazu.' : 'Heute gewinnt das Salz. Morgen darf sie.')] : l ? [B('Si luegt übere. Lueg nöd zrugg! … Luegt si na?', 'Sie schaut herüber. Schau nicht zurück! … Schaut sie noch?')] : [B('Schöni Schipfe, gäll. Früehner händ s da Boot bbout. Hüt boued s Luftschlösser.', 'Schöne Schipfe, nicht wahr. Früher baute man hier Boote. Heute baut man Luftschlösser.')],
    elsi: (f, l) => f.mitti ? [E(f.mitti.wort === 'salz' ? 'Ich ha na für zäh Jahr Safran dihei. Bruuchsch?' : f.mitti.wort === 'safran' ? 'Si schmöckt jetz besser dänn je. Das isch de Safran. Oder?' : 'Mir striited jede Tag. Es isch herrlich. Ich ha s so vermisst.', f.mitti.wort === 'salz' ? 'Ich habe noch für zehn Jahre Safran zu Hause. Brauchst du welchen?' : f.mitti.wort === 'safran' ? 'Sie schmeckt jetzt besser denn je. Das ist der Safran. Oder?' : 'Wir streiten jeden Tag. Es ist herrlich. Ich habe es so vermisst.')] : f.flasche ? [E('Ich lueg nöd übere. Ich lueg eifach grad us, und det äne isch zuefällig si.', 'Ich schaue nicht hinüber. Ich schaue einfach geradeaus, und dort drüben ist zufällig sie.')] : [E('Ich füettere kei Änte. Ich schick nur Poscht.', 'Ich füttere keine Enten. Ich verschicke nur Post.')],
    zusammen: w => [B('Sitz zue. Aber säg nüt zum Zimt.', 'Setz dich dazu. Aber sag nichts zum Zimt.'), E('Z vill. Wie immer.', 'Zu viel. Wie immer.'), ...(w === 'nued' ? [B('Das isch de Safran, wo d schmöcksch.', 'Das ist der Safran, den du schmeckst.')] : [])] } };
/** Nachrichten aufs Handy: [von, Text, Übersetzung] */
export const POST = {
  lockruf: ['berti', 'Grüezi. Da isch d Berti vo de Schipfe. Im Wasser vor mim Huus chlingelet s jede Abig. Cha öpper schwümme?', 'Guten Tag. Hier ist Berti von der Schipfe. Im Wasser vor meinem Haus klimpert es jeden Abend. Kann jemand schwimmen?'],
  flasche: ['berti', 'Ich ha d Zettel uf em Chuchitisch. Alli drü. Ich muess ere öppis uusrichte laa. Chunsch verbii?', 'Die Zettel liegen auf dem Küchentisch. Alle drei. Ich muss ihr etwas ausrichten lassen. Kommst du vorbei?'],
  bote: ['berti', 'Ich ha gseh, wie si di Hand gschüttlet hät. Si schüttlet niemertem d Hand! Chum zue mer.', 'Ich habe gesehen, wie sie dir die Hand geschüttelt hat. Sie schüttelt niemandem die Hand! Komm zu mir.'],
  mitti: ['elsi', 'Ich bin die, wo nöd hät welle übere. Jetz bin ich jede zweite Tag äne. D Wähe wartet. Elsi', 'Ich bin die, die nicht hinüber wollte. Jetzt bin ich jeden zweiten Tag drüben. Die Wähe wartet. Elsi'] };
