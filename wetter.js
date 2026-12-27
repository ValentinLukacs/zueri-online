// Wetterplan: Alles folgt allein aus der Weltzeit, damit später alle dasselbe Wetter sehen und der Wetterbericht im Handy stimmt. Ohne Grafik, prüfbar mit node.
export const LAENGE = 1.5; // Stunden je Abschnitt
const bruch = x => x - Math.floor(x), wuerfel = k => bruch(Math.sin(k * 91.7 + 4.1) * 43758.5453), zwei = k => bruch(Math.sin(k * 57.3 + 9.4) * 24634.6345);
/** 'klar', 'nebel', 'regen' (im Winter Schneefall) oder 'gewitter' (nur im Sommer) für die Weltstunde h */
export function art(h, winter = false) { const k = Math.floor(h / LAENGE), t = ((k * LAENGE) % 24 + 24) % 24, x = wuerfel(k);
  if (k === 15 || k > 17 && x < .24) return !winter && k !== 15 && x < .11 && t >= 13 ? 'gewitter' : 'regen'; if (k > 17 && t >= 4.5 && t < (winter ? 10.5 : 9) && zwei(k - (k % 16 + 16) % 16) < (winter ? .55 : .3)) return 'nebel'; return 'klar'; }
/** Was gelten soll: wahl ist die Einstellung, 'auto' folgt dem Plan */
export const gilt = (wahl, h, winter) => { const a = wahl === 'auto' ? art(h, winter) : wahl; return a === 'gewitter' && winter ? 'regen' : a; };
export const SOLL = { klar: { regen: 0, nebel: 0 }, nebel: { regen: 0, nebel: 1 }, regen: { regen: 1, nebel: .12 }, gewitter: { regen: 1, nebel: 0 } };
/** Temperatur in Grad: Tagesgang, dazu ein Abschlag bei Nebel und Regen */
export const grad = (h, winter, a) => Math.round((winter ? -1.5 : 20) + (winter ? 2.6 : 6) * Math.cos((h % 24 - 15.5) * Math.PI / 12) - (a === 'klar' ? 0 : winter ? 0 : 4));
/** Die nächsten n Abschnitte, gleiche hintereinander zusammengefasst: [{ von, bis, art, grad }] */
export function vorschau(h, winter, n = 10, wahl = 'auto') { const l = []; let k = Math.floor(h / LAENGE); for (let i = 0; i < n; i++, k++) { const a = gilt(wahl, k * LAENGE + .01, winter), z = l.at(-1); if (z?.art === a && (k * LAENGE) % 6) z.bis = (k + 1) * LAENGE; else l.push({ von: k * LAENGE, bis: (k + 1) * LAENGE, art: a, grad: grad(k * LAENGE + .75, winter, a) }); } return l; }
