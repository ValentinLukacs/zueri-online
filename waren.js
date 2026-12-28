// Was man kaufen kann, und was die Leute im Laden sagen. Ohne Bild, damit später der Server dieselben Preise kennt. Beträge in Rappen.
export const KAFI = [['kafi', 'Kafi crème', 490, 'Dazu ein Tipp, wo es blitzt'], ['schale', 'Schale', 520, 'Dazu ein Tipp, wo es blitzt'], ['schoggi', 'Heissi Schoggi', 550, 'Dazu ein Tipp, wo es blitzt'], ['gipfeli', 'Gipfeli', 180, 'Dazu ein Gerücht aus der Stadt'], ['nuss', 'Nussgipfel', 340, 'Dazu ein Gerücht aus der Stadt']];
export const LADEN = [['zopf', 'Zopf', 680, 'Liegt danach bei dir auf dem Tisch'], ['oepfel', 'Öpfel vom Pfannenstiel', 420, 'Für die Schale in der Küche'], ['blumen', 'Tulpen', 950, 'Für die Vase auf dem Tisch'], ['schoggi', 'Drei Tafeln Schoggi', 780, 'Für das Küchenregal'], ['karten', 'Postkarten aus Züri', 540, 'Hängen danach an deiner Wand']];
export const HUETE = [['dach', 'Dächlikappe', 1800, 'hut'], ['wolle', 'Wollmütze', 1600, 'hut'], ['stroh', 'Strohhut', 2200, 'hut'], ['beret', 'Béret', 2000, 'hut'], ['sonne', 'Sonnenbrille', 1400, 'brille'], ['nickel', 'Nickelbrille', 1200, 'brille']];
export const MOEBEL = [['foto', 'Dein Blitzerfoto, gerahmt', 900, 'Das letzte Bild aus dem Kasten'], ['pflanze', 'Grosse Zimmerpflanze', 1900, 'Steht zwischen den Fenstern'], ['lampe', 'Stehlampe', 2400, 'Neben dem Sofa'], ['teppich', 'Teppich', 3200, 'Mitten im Zimmer'], ['buecher', 'Büchergestell', 4500, 'Samt Büchern'], ['sofa', 'Sofa', 6900, 'Zum Hinsetzen']];
export const SCHLAF = [[7, 'Bis am Morgen', 'Um 7 Uhr'], [12, 'Bis am Mittag', 'Um 12 Uhr'], [20.6, 'Bis am Abend', 'Um halb neun'], [23, 'Bis in die Nacht', 'Um 23 Uhr']];
export const GERUECHTE = [['Bi de Urania stönd zwei Streifewäge. De Schlüssel steckt.', 'Bei der Urania stehen zwei Streifenwagen. Der Schlüssel steckt.'], ['Im Niederdorf isch d Polizei z breit für d Gässli.', 'Im Niederdorf ist die Polizei zu breit für die Gassen.'], ['Under em Bahnhof hät’s no e ganzi Stadt.', 'Unter dem Bahnhof liegt noch eine ganze Stadt.'], ['Wer am Lindehof lang gnueg luegt, wird zumene Schach yglade.', 'Wer auf dem Lindenhof lange genug zuschaut, wird zum Schach eingeladen.'], ['D Marroni am Bahnhof sind s Geld wert. Meischtens.', 'Die Marroni am Bahnhof sind ihr Geld wert. Meistens.']];
export const LEUTE = {
  cafe: ['Dario', 'dario', ['Hoi! Hock ab, oder nimmsch’s mit?', 'Hoi! Setzt du dich, oder nimmst du’s mit?']],
  laden: ['Frau Ganz', 'hanna', ['Grüezi mitenand! Alles früsch, usser d Witz.', 'Grüezi! Alles frisch, ausser die Witze.']],
  kleider: ['Odile', 'sofie', ['Probiered Sie nur. De Spiegel lüügt nöd, ich scho.', 'Probieren Sie nur. Der Spiegel lügt nicht, ich schon.']] };
export const DANKE = [['Merci vilmal!', 'Vielen Dank!'], ['Merci, en Schöne!', 'Danke, einen schönen Tag!'], ['Das isch e gueti Wahl.', 'Das ist eine gute Wahl.']];
export const ZU_WENIG = ['Da fähled no es paar Franke.', 'Da fehlen noch ein paar Franken.'];
export const NAME = { cafe: 'Café Zytlos', laden: 'Chrämerlade', kleider: 'Chopf & Chrage', wohnung: 'Dihei', zimmer: 'Ammann' };

/** Der Besitz auf diesem Gerät. kaufe() prüft und zahlt */
export function besitz(geld, speicher = localStorage) {
  const s = { hat: [], hut: null, brille: null }; try { const v = JSON.parse(speicher.getItem('besitz')); if (Array.isArray(v?.hat)) s.hat = v.hat.filter(x => typeof x === 'string'); for (const k of ['hut', 'brille']) if (HUETE.some(h => h[0] === v?.[k] && h[3] === k) && s.hat.includes(v[k])) s[k] = v[k]; } catch { }
  const merke = () => { try { speicher.setItem('besitz', JSON.stringify(s)); } catch { } };
  return { s, hat: k => s.hat.includes(k), /** true: gehört jetzt dir */ kaufe(k, preis, behalten = true) { if (behalten && s.hat.includes(k)) return true; if (!geld.zahle(preis)) return false; if (behalten) { s.hat.push(k); merke(); } return true; }, trage(art, k) { s[art] = s[art] === k ? null : k; merke(); } };
}
