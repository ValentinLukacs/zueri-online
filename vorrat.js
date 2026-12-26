// Vorausberechnetes: Was früher bei jedem Start auf dem Gerät gerechnet wurde (Standorte der Leuchten, Nachtlicht der Stadt, Wege der
// Leute und Autos), liegt fertig in data/vorab.txt und data/licht.txt. hosting/vorab.mjs schreibt beide vor jedem Hochladen neu.
// Fehlen sie, oder mit ?frisch in der Adresse, rechnet das Spiel selbst.
const frisch = /[?&]frisch\b/.test(location.search), neu = frisch ? window.__vorab = {} : null; let da = null;
/** hole: liest eine gepackte Datei. Ruft die Dateien ab, ohne darauf zu warten */
export const oeffne = hole => frisch ? null : { liste: hole('data/vorab.txt').then(b => { da = JSON.parse(new TextDecoder().decode(b)); }).catch(e => console.warn('Vorrat fehlt, wird gerechnet:', e.message)), licht: hole('data/licht.txt').catch(() => null) };
/** Fertigen Wert nehmen oder rechnen */
export function nimm(name, rechne) { if (da && name in da) { const v = da[name]; delete da[name]; return v; } const v = rechne(); if (neu) neu[name] = JSON.stringify(v); return v; }
/** Karte aus vier Byte je Punkt: drei Farben hintereinander, je Zeile als Unterschied zum Nachbarn. Das letzte Bit fällt weg, das spart ein Viertel und ist nicht zu sehen */
export function packe(D, W) { const n = D.length / 4, o = new Uint8Array(n * 3); for (let f = 0; f < 3; f++) for (let i = 0; i < n; i++) o[f * n + i] = (D[i * 4 + f] & 254) - (i % W ? D[i * 4 - 4 + f] & 254 : 0); return o; }
export function entpacke(o, W) { const n = o.length / 3, D = new Uint8Array(n * 4); for (let i = 0, r = 0, g = 0, b = 0; i < n; i++) { if (i % W === 0) r = g = b = 0; D[i * 4] = r = r + o[i] & 255; D[i * 4 + 1] = g = g + o[n + i] & 255; D[i * 4 + 2] = b = b + o[2 * n + i] & 255; D[i * 4 + 3] = 255; } return D; }
