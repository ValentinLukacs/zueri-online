// «Köbis letschti Fahrt»: das Tram selber führen, in zwei Kapiteln. Nur Regeln, Fahrphysik und Texte, ohne Bild und ohne Zeitgeber, wie uhrregeln.js.
// Wahr daran: Die Linie 15 fährt vom Neumarkt über Central und Limmatquai zum Bellevue; das Fahrpult hat einen Hebel für Fahren und Bremsen, und wer ihn loslässt, rollt nur noch. Alle Personen sind erfunden.
// Ein Entscheid bleibt in der Stadt: ob ein Tram wartet, wenn jemand rennt.
// Zu zweit gedacht: Eine Person fährt, die andere schaut in den Spiegel und bedient Türen und Glocke.

export const REIHE = ['probe', 'letschti'];
export const NAME = { probe: 'Vierzg Tonne und en Finger', letschti: 'Köbis letschti Fahrt' };
export const UNTER = { probe: 'Ein pensionierter Trämler sucht zwei gute Augen', letschti: 'Das letzte Fünfzehni nach Mitternacht, und du führst es' };
export const LOHN = { probe: 'Du kannst ein Tram anhalten, ohne dass der Kaffee überschwappt. Köbi hat noch etwas vor.', letschti: 'Einundvierzig Jahre, eine letzte Fahrt. Bei Köbi am Neumarkt darfst du jederzeit wieder ans Fahrpult.' };
/** Lohn in Rappen */
export const GELD = { probe: 4000, letschti: 15000 };
/** Gleisweg der Linie 15 (Nummer in routes) und die Halte, die man anfährt, in Fahrtrichtung */
export const WEG = 3, HALTE = ['Neumarkt', 'Central', 'Rudolf-Brun-Brücke', 'Rathaus', 'Helmhaus', 'Bellevue', 'Opernhaus'], LETZTER = HALTE.length - 1;
/** Wo die Personen stehen (Karten-Meter) */
export const ORT = { koebi: [432.9, -15.2], ende: [406.3, 741.4] };
export const START = Object.fromEntries(REIHE.map(k => [k, { x: ORT.koebi[0], z: ORT.koebi[1], wer: 'tkoebi' }]));
export const NACHT = [23, 4.5], istNacht = h => h >= NACHT[0] || h < NACHT[1];

// ---------- Fahrphysik
/** Beschleunigung und Bremse in m/s², Höchsttempo, Fenster am Halt in m, seitliche Kraft, die Stehende noch gern haben */
export const F = { an: 1.15, brems: 1.7, not: 2.9, v: 13.4, roll: .035, genau: 2.6, noch: 9, quer: 1.0, ruck: 2.6 };
export const neu = s => ({ s, v: 0, h: 0, a: 0, ruhe: 100, tuer: false, ruckT: 0 });
/** Ein Schritt. e: { hebel: −1 … 1, steig, grenze (m/s), sperre: Abstand zum Hindernis, vorne: Abstand zum Verkehr }. Gibt Ereignisse zurück: 'ruck', 'kurve', 'not' */
export function fahre(t, e, dt) {
  const ev = []; let ziel = t.tuer ? Math.min(0, e.hebel) : e.hebel; ziel = Math.max(-1, Math.min(1, ziel)); t.h += Math.max(-dt * 2.6, Math.min(dt * 1.7, ziel - t.h)); if (Math.abs(ziel) < .02 && Math.abs(t.h) < .02) t.h = 0;
  const not = e.sperre < 2 + t.v * t.v / (2 * F.not); const gr = e.griff ?? 1; let a = t.h > 0 ? F.an * gr * t.h * Math.max(0, 1 - (t.v / F.v) ** 3) : F.brems * gr * t.h; if (t.h < -.96) a = -F.brems * 1.15 * gr; if (not && t.v > .05) a = -F.not; else a -= F.roll + (e.steig || 0) * 2.2;
  if (e.vorne < 5 + t.v * t.v / 2.4) a = Math.min(a, t.v > .1 ? -Math.min(1.5, t.v * t.v / (2 * Math.max(.5, e.vorne - 3.5))) : 0); /* Verkehr auf dem Gleis: das Tram hält von selbst Abstand, ohne dass es ruckt */
  if (e.sperre < 2.4) { a = Math.min(a, -F.brems); } if (t.tuer && t.v < .05) a = 0; const v0 = t.v; t.v = Math.max(0, t.v + a * dt); if (t.v === 0 && (t.h <= 0 || t.tuer)) a = 0; const wahr = (t.v - v0) / dt, ruck = Math.abs(wahr - t.a); t.a += (wahr - t.a) * Math.min(1, dt * 6); t.s += (v0 + t.v) / 2 * dt; t.ruckT -= dt;
  // Wer bis zum Stillstand voll bremst, lässt alle nicken: das gleiche Gefühl wie im echten Tram
  if (v0 > .02 && t.v === 0 && -((t.v - v0) / dt) > .9 && t.aVor > 1.05 && t.ruckT <= 0) { t.ruhe = Math.max(0, t.ruhe - 7 * Math.min(2, t.aVor - .6)); t.ruckT = 1.2; ev.push('ruck'); } t.aVor = Math.max(0, -t.a);
  if (not && !t.not && v0 > 1.5) { t.ruhe = Math.max(0, t.ruhe - 18); ev.push('not'); } t.not = not && t.v > .05;
  const zu = t.v - (e.grenze ?? 99); if (zu > .6) { t.ruhe = Math.max(0, t.ruhe - dt * Math.min(14, zu * zu * 2.2)); t.kurveT = (t.kurveT || 0) + dt; if (t.kurveT > .5 && !t.kurve) { t.kurve = true; ev.push('kurve'); } } else { t.kurveT = 0; if (zu < 0) t.kurve = false; }
  if (ruck > F.ruck * 3 && t.ruckT <= 0) { t.ruhe = Math.max(0, t.ruhe - 3); t.ruckT = 1; } return ev;
}
/** Erlaubtes Tempo an der Stelle s aus der Krümmung; ort(s) gibt [x, y, z] */
export function grenzeBei(ort, s) { const a = ort(s - 7), b = ort(s), c = ort(s + 7), u = Math.atan2(b[2] - a[2], b[0] - a[0]), v = Math.atan2(c[2] - b[2], c[0] - b[0]), d = Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u))) / 7; return Math.max(3.6, Math.min(F.v, Math.sqrt(F.quer / Math.max(d, 1e-4)))); }
/** Tempotafel: das Kleinste auf dem Stück, das man zum Bremsen noch braucht, in ganzen 5 km/h */
export function tafel(ort, s, v) { let g = F.v; for (let u = 0; u <= 8 + v * v / 1.6; u += 3) { const k = grenzeBei(ort, s + u); if (u < 6 || k < v) g = Math.min(g, Math.sqrt(k * k + 2 * .8 * Math.max(0, u - 6))); } return Math.max(15, Math.floor(g * 3.6 / 5) * 5); }
export const amHalt = (t, halt) => t.v < .08 && Math.abs(t.s - halt) <= F.noch ? Math.abs(t.s - halt) <= F.genau ? 'genau' : 'noch' : null;

// ---------- Verlauf
export const BEGINN = { probe: { s: 'pult', d: {} }, letschti: { s: 'pult', d: {} } };
export const ZIEL = {
  probe: { pult: () => 'Mit Köbi ans Fahrpult', fahr: () => 'Bis zum Central fahren und an der Tafel halten', reden: () => 'Köbi fragen, wie es war' },
  letschti: { pult: () => 'Nach 23 Uhr mit Köbi ans Fahrpult', fahr: d => d.k > LETZTER ? 'Alle aussteigen lassen' : d.k === 3 && !d.schwan ? 'Auf dem Gleis sitzt jemand: anhalten und läuten' : `Nächster Halt: ${HALTE[d.k]}`, reden: () => 'Mit Köbi und Trudi reden' } };
export const offen = (z, id) => id === 'probe' || !!z.fertig.probe;
export const naechstes = z => REIHE.find(id => !z.fertig[id] && offen(z, id));
export function gueltig({ id, s, d }) {
  if (!ZIEL[id]?.[s]) return false; if (s === 'pult') return true; const zahl = (v, m) => Number.isInteger(v) && v >= 0 && v <= m; if (id === 'probe') return zahl(d.ruhe ?? 0, 100);
  return s === 'fahr' ? Number.isInteger(d.k) && d.k >= 1 && d.k <= LETZTER && zahl(d.genau, LETZTER) && typeof d.schwan === 'boolean' && (d.k <= 4 ? d.gwartet === null : typeof d.gwartet === 'boolean') : typeof d.gwartet === 'boolean' && zahl(d.genau, LETZTER) && zahl(d.ruhe, 100);
}
/** l: laufender Auftrag, e: Ereignis. Gibt { s, d }, { fertig } oder null, wenn das Ereignis nichts bewirkt */
export function schritt(l, e) {
  const d = l.d; switch (l.id + ' ' + l.s + ' ' + e.art) {
    case 'probe pult los': return { s: 'fahr', d: {} };
    case 'probe fahr halt': return e.k === 1 ? { s: 'reden', d: { ruhe: Math.round(Math.max(0, Math.min(100, e.ruhe))), genau: e.wie === 'genau' } } : null;
    case 'probe fahr ab': case 'letschti fahr ab': return { s: 'pult', d: {} }; // ausgestiegen oder neu geladen: von vorne, Köbi steht wieder am Neumarkt
    case 'probe reden gib': return { fertig: { ruhe: d.ruhe } };
    case 'letschti pult los': return istNacht(e.h) ? { s: 'fahr', d: { k: 1, genau: 0, schwan: false, gwartet: null } } : null;
    case 'letschti fahr weg': return d.k === 3 && !d.schwan ? { s: 'fahr', d: { ...d, schwan: true } } : null; // der Schwan ist vom Gleis
    case 'letschti fahr warten': return d.k === 5 || d.gwartet !== null || d.k !== 4 ? null : { s: 'fahr', d: { ...d, k: 5, genau: d.genau + (e.wie === 'genau' ? 1 : 0), gwartet: !!e.ja } };
    case 'letschti fahr halt': if (e.k !== d.k || d.k === 4 || d.k === 3 && !d.schwan) return null; { const genau = d.genau + (e.wie === 'genau' ? 1 : 0); return d.k === LETZTER ? { s: 'reden', d: { gwartet: d.gwartet, genau, ruhe: Math.round(Math.max(0, Math.min(100, e.ruhe))) } } : { s: 'fahr', d: { ...d, k: d.k + 1, genau } }; }
    case 'letschti reden gib': return { fertig: { gwartet: d.gwartet, genau: d.genau, ruhe: d.ruhe } };
  } return null;
}
/** Wartet ein Tram auf jemanden, der darauf zu rennt? Folgt aus dem Entscheid am Helmhaus */
export const wartetAufDich = z => !!z.fertig.letschti?.gwartet;

// Gespräche: [wer, Züritüütsch, Hochdeutsch, Antworten?]
export const REDEN = {
  probe: {
    anfang: [['Köbi', 'Sie! Händ Sie gueti Auge?', 'Sie! Haben Sie gute Augen?'], ['Köbi', 'Ich nämli nüme. De Tokter seit, ich gsech es Tram erscht, wänn s mich überfahrt. Nach einevierzg Jahr im Füerstand!', 'Ich nämlich nicht mehr. Der Arzt sagt, ich sehe ein Tram erst, wenn es mich überfährt. Nach einundvierzig Jahren im Führerstand!'], ['Köbi', 'D VBZ schänkt mir e letschti Fahrt. Aber am Hebel mues öpper anders sitze. Chömed Sie, mir probiered s.', 'Die VBZ schenkt mir eine letzte Fahrt. Aber am Hebel muss jemand anders sitzen. Kommen Sie, wir probieren es.']],
    pult: [['Köbi', 'Vierzg Tonne, ei Hebel. Füre fahrt s, hindere bremst s, loslah heisst rolle.', 'Vierzig Tonnen, ein Hebel. Nach vorne fährt es, nach hinten bremst es, loslassen heisst rollen.'], ['Köbi', 'S Gheimnis isch s Aahalte. Ganz am Schluss de Hebel wider echli lugg lah. Dänn merkt s niemert.', 'Das Geheimnis ist das Anhalten. Ganz am Schluss den Hebel wieder etwas lockern. Dann merkt es niemand.']],
    gut: [['Köbi', 'Mm. Kei Schluck Kafi verschüttet. Das hät bi mir drü Jahr gange.', 'Mm. Kein Schluck Kaffee verschüttet. Das hat bei mir drei Jahre gedauert.'], ['Köbi', 'Chömed Sie z Nacht, nach de elfe. S letscht Füfzäni. Und legged Sie öppis Rächts aa.', 'Kommen Sie in der Nacht, nach elf. Das letzte Fünfzehnertram. Und ziehen Sie etwas Anständiges an.']],
    grob: [['Köbi', 'Also. Ali läbed na. Mini Bandschiibe mit Uusnahm.', 'Also. Alle leben noch. Mit Ausnahme meiner Bandscheibe.'], ['Köbi', 'Chömed Sie z Nacht, nach de elfe, s letscht Füfzäni. Z Nacht hät s weniger Lüüt, wo umgheied.', 'Kommen Sie in der Nacht, nach elf, das letzte Fünfzehnertram. Nachts hat es weniger Leute, die umfallen.']] },
  letschti: {
    anfang: [['Köbi', 'Mini Uniform passt na. Also, de Chnopf obe. De une nöd.', 'Meine Uniform passt noch. Also, der Knopf oben. Der unten nicht.'], ['Köbi', 'Einevierzg Jahr bin ich nie z spaat gsi. Kei Minute. Im Depot säged s mir «d Atomuhr».', 'Einundvierzig Jahre war ich nie zu spät. Keine Minute. Im Depot nennen sie mich «die Atomuhr».']],
    tag: [['Köbi', 'S letscht Füfzäni fahrt nach de elfe. Vorher isch es kei letschti Fahrt, vorher isch es Verchehr.', 'Das letzte Fünfzehnertram fährt nach elf. Vorher ist es keine letzte Fahrt, vorher ist es Verkehr.', [['Mir warted da, bis es Nacht isch', 'warte', 'Wir warten hier, bis es Nacht ist'], ['Ich chume später', 'spaeter', 'Ich komme später']]]],
    pult: [['Köbi', 'Neumärt bis Opere. Sächs Halt. Ich han d Strecki im Chopf, Sie händ si vor de Nase.', 'Neumarkt bis Oper. Sechs Halte. Ich habe die Strecke im Kopf, Sie haben sie vor der Nase.'], ['Köbi', 'Türe zue. Und dänn … dänn fahred mer halt.', 'Türen zu. Und dann … dann fahren wir halt.']],
    spiegel: [['Köbi', 'Türe zue. Zwölf Sekunde vor em Fahrplan. Abfahrt!', 'Türen zu. Zwölf Sekunden vor dem Fahrplan. Abfahrt!'], ['Du', 'Im Spiegel rännt öpper. En alti Frau, mit ere Thermoschanne.', 'Im Spiegel rennt jemand. Eine alte Frau, mit einer Thermoskanne.'], ['Köbi', 'Ich gseh nüt. Einevierzg Jahr nie z spaat, dänked Sie dra. Und?', 'Ich sehe nichts. Einundvierzig Jahre nie zu spät, denken Sie daran. Und?', [['Türe uuf. Mir warted', 'ja', 'Türen auf. Wir warten'], ['Abfahre. Uf d Sekunde', 'nei', 'Abfahren. Auf die Sekunde']]]],
    wartet: [['Köbi', 'Vierzg Sekunde! Wüssed Sie, was Sie mir da aatüend? … Wer isch es dänn?', 'Vierzig Sekunden! Wissen Sie, was Sie mir da antun? … Wer ist es denn?'], ['Trudi', 'Ich, du Löli. Einevierzg Jahr han ich am Fänschter gwartet. Hüt fahr ich emal mit.', 'Ich, du Dummkopf. Einundvierzig Jahre habe ich am Fenster gewartet. Heute fahre ich einmal mit.'], ['Köbi', '… Fahred Sie. Aber lueged Sie nöd zu mir. Mir isch öppis is Aug cho.', '… Fahren Sie. Aber schauen Sie nicht zu mir. Mir ist etwas ins Auge gekommen.']],
    ab: [['Köbi', 'Guet so. D Lüüt müend halt früener loslaufe. Han ich amigs gseit. … Es isch chalt da ine, oder?', 'Gut so. Die Leute müssen halt früher loslaufen. Habe ich jeweils gesagt. … Es ist kalt hier drin, oder?']],
    endeJa: [['Köbi', 'Opere. Endstation. Vierzg Sekunde z spaat. S erscht Mal i mim Läbe.', 'Oper. Endstation. Vierzig Sekunden zu spät. Das erste Mal in meinem Leben.'], ['Trudi', 'Und? Staht d Wält na?', 'Und? Steht die Welt noch?'], ['Köbi', 'Si staht na. … Hetti das gwüsst, hett ich früener emal gwartet.', 'Sie steht noch. … Hätte ich das gewusst, hätte ich früher einmal gewartet.'], ['Trudi', 'Chumm, es git Suppe. Für alli drü.', 'Komm, es gibt Suppe. Für alle drei.']],
    endeNei: [['Köbi', 'Opere. Endstation. Uf d Sekunde. Einevierzg Jahr und ei Fahrt.', 'Oper. Endstation. Auf die Sekunde. Einundvierzig Jahre und eine Fahrt.'], ['Trudi', 'Jakob Frischknecht! Du bisch mir vor de Nase abgfahre! Mit mim eigete Maa am Fänschter!', 'Jakob Frischknecht! Du bist mir vor der Nase abgefahren! Mit meinem eigenen Mann am Fenster!'], ['Köbi', 'Trudi? Du bisch … gränt?', 'Trudi? Du bist … gerannt?'], ['Trudi', 'Mit de Suppe! Drü Halt! … Aber ich mues säge: Pünktlich bisch gsi.', 'Mit der Suppe! Drei Haltestellen! … Aber ich muss sagen: Pünktlich warst du.']],
    schluss: [['Köbi', 'Merci. S Fahrpult am Neumärt isch offe für Sie. Ich säge im Depot, Sie seged vo mir.', 'Danke. Das Fahrpult am Neumarkt ist offen für Sie. Ich sage im Depot, Sie seien von mir.']] },
  frei: [['Köbi', 'Na e Rundi? D Schine liged na da.', 'Noch eine Runde? Die Schienen liegen noch da.', [['Ich fahre', 'fahr', 'Ich fahre'], ['En anders Mal', 'nei', 'Ein andermal']]]],
};
/** Kurze Sätze während der Fahrt, je Anlass abwechselnd */
export const RUF = {
  ruck: [['Hoppla. Hinde hät jetz eine de Gipfel im Gsicht.', 'Hoppla. Hinten hat jetzt jemand das Gipfeli im Gesicht.'], ['Am Schluss lugg lah! Lugg!', 'Am Schluss lockern! Locker!'], ['Das isch es Tram und kei Rasemäher.', 'Das ist ein Tram und kein Rasenmäher.']],
  kurve: [['Z schnäll i d Kurve. S Tram cha das, d Lüüt nöd.', 'Zu schnell in die Kurve. Das Tram kann das, die Leute nicht.'], ['Kurve! Was quietscht, isch z schnäll.', 'Kurve! Was quietscht, ist zu schnell.']],
  not: [['HALT! … Guet. Mis Herz lauft au wider.', 'HALT! … Gut. Mein Herz läuft auch wieder.'], ['Uiuiui. Das hät mer bis Örlike ghört.', 'Uiuiui. Das hat man bis Oerlikon gehört.']],
  genau: [['Uf de Zentimeter. Schön.', 'Auf den Zentimeter. Schön.'], ['D Türe staht, wo d Lüüt stönd. So ghört sich das.', 'Die Türe steht, wo die Leute stehen. So gehört sich das.'], ['Ich hett s nöd besser chöne. Also, fascht nöd.', 'Ich hätte es nicht besser gekonnt. Also, fast nicht.']],
  noch: [['Es bitzeli laufe hät na niemertem gschadet.', 'Ein bisschen laufen hat noch niemandem geschadet.'], ['D Tafel isch det, mir sind da. Au guet.', 'Die Tafel ist dort, wir sind hier. Auch gut.']],
  vorbei: [['Verbii. Rückwärts gaht nöd, also: nöchschte Halt.', 'Vorbei. Rückwärts geht nicht, also: nächster Halt.']],
  schwan: [['En Schwan. Ufem Gleis. Um die Ziit. Halt und lüüte!', 'Ein Schwan. Auf dem Gleis. Um diese Zeit. Anhalten und läuten!']],
  weg: [['Er hät Vortritt. Er meint s ämel.', 'Er hat Vortritt. Er glaubt es jedenfalls.']],
  geduld: [['Mängisch mues mer dreimal lüüte. Er isch en Zürcher.', 'Manchmal muss man dreimal läuten. Er ist ein Zürcher.']],
  Central: [['Central. Da hät mir eine emal es Klavier welle iilade.', 'Central. Da wollte mir einmal einer ein Klavier einladen.']], Rathaus: [['S Rathuus. Da stiiged amigs die ii, wo sich verspätet händ.', 'Das Rathaus. Da steigen jeweils die ein, die sich verspätet haben.']], Bellevue: [['Bellevue. Um die Ziit schmöckt s na Bratwurscht und schlächte Entscheid.', 'Bellevue. Um diese Zeit riecht es nach Bratwurst und schlechten Entscheiden.']],
};
/** Nachrichten aufs Handy */
export const POST = {
  lockruf: ['koebi', 'Do isch de Köbi, pensionierte Trämler. Ich stah am Neumärt und sueche zwei gueti Auge und e rüehigi Hand. Es pressiert nöd. Also, scho es bitzeli.'],
  probe: ['koebi', 'De Kafi isch na im Becher. Ich ha s nachegluegt. Hüt z Nacht, nach de elfe, am Neumärt. S letscht Füfzäni.'],
  letschti: { ja: ['trudi', 'Er hät am Zmorge drümal gseit «vierzg Sekunde». Und jedes Mal glachet. Merci, dass Sie gwartet händ.'], nei: ['trudi', 'D Chnüü tüend mer weh, aber d Suppe isch guet gsi. Er verzellt allne, er sig pünktlich gsi. Er verzellt nöd, wer gränt isch.'] } };
