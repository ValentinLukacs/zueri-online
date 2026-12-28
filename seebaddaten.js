// Seebad Enge (Paket 65): Masse nach dem Luftbild (swissimage, swisstopo) und den Stegen der amtlichen Vermessung, Gestalt von Hand. Nur Zahlen und Rechnen, läuft auch im Rechenfaden.
export const BODEN = 6.47, WINKEL = -.703;
/** Pavillon: Ecke im Norden [x, z], Länge u und Breite v, offener Hof [u0, u1, v0, v1], Wände [u0, v0, u1, v1], Kabinenreihe [v von, v bis], Theke [u von, u bis, v der Theke, v der Rückwand] */
export const PAVILLONS = [
  { ecke: [-351.84, 1167.54], L: 17.5, B: 20.8, hof: [7.7, 15, 1.6, 12.7], wand: [[.3, .3, .3, 13.8], [.3, 16.7, .3, 20.5], [.3, 20.5, 17.3, 20.5], [.3, .3, 17.3, .3], [17.3, .3, 17.3, 4.5], [17.3, 7.8, 17.3, 8.6], [17.3, 13.4, 17.3, 20.5]], brust: [[17.3, 8.6, 17.3, 13.4]], kabinen: [.4, 13.7], theke: [8.4, 15.6, 17.5, 20.4], name: 'SEEBAD ENGE' },
  { ecke: [-378.99, 1187.66], L: 17.4, B: 20.7, hof: [7.6, 14.7, 7.5, 18.9], wand: [[.3, 3.7, .3, 20.4], [.3, 20.4, 17.3, 20.4], [4.2, .3, 17.3, .3], [17.3, .3, 17.3, 13.1], [17.3, 16.6, 17.3, 20.4]], brust: [], kabinen: [5.6, 20], theke: [8.4, 15.6, 3.3, .4], name: 'SAUNA' }];
export const DECKS = [{ ecke: [-335.67, 1181.31], L: 23.4, B: 12.6, becken: [4.05, 16.95, 2.75, 9.75] }, { ecke: [-368.51, 1208.01], L: 23.6, B: 12.5, becken: [4.1, 17.2, 2.9, 10] }];
const c = Math.cos(WINKEL), s = Math.sin(WINKEL);
export const punkt = (e, u, v) => [e[0] + c * u + s * v, e[1] - s * u + c * v];
export const lokal = (e, x, z) => { const a = x - e[0], b = z - e[1]; return [c * a - s * b, s * a + c * b]; };
const drin = (x, z, r = 0) => PAVILLONS.some(p => { const [u, v] = lokal(p.ecke, x, z); return u > -r && v > -r && u < p.L + r && v < p.B + r; });
/** Feste Dinge auf den Decks, in Metern ab Ecke: [Deck, u, v, halbe Länge, halbe Breite] */
export const FEST = [[0, 8, .35, 6, .3], [0, 8, 12.3, 6, .3], [1, 11, 12.4, 8, .3], [0, 1.2, 1.2, .5, .5], [1, 1.2, 11.2, .5, .5]];
/** Nimmt die gerechneten Häuser aus der Kachel und sperrt die Wände der gestalteten */
export function seebad(R) {
  if (R.c !== -2 || R.r !== 0) return; const cx = R.c * 256 + 128, cz = 1152 + R.r * 256, x0 = R.c * 256, z1 = 1280 + R.r * 256;
  for (const [p, i, n] of [['wp', 'wi', 4], ['dp', 'di', 4]]) { const P = R[p], I = R[i]; if (!P) continue; const J = []; for (let k = 0; k < I.length; k += 3) { let x = 0, z = 0; for (let e = 0; e < 3; e++) { x += P[I[k + e] * n]; z += P[I[k + e] * n + 2]; } if (!drin(x / 300 + cx, z / 300 + cz, 1.6)) J.push(I[k], I[k + 1], I[k + 2]); } R[i] = I.constructor.from(J); }
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) if (drin(x0 + i + .5, z1 - j - .5, .3)) R.h[j * 256 + i] = Math.round((BODEN + 10) * 100);
  const feld = (x, z, zu) => { const i = Math.floor((x - x0) * 4), j = Math.floor((z1 - z) * 4); if (i < 0 || j < 0 || i > 1023 || j > 1023) return; const k = j * 128 + (i >> 3), b = 1 << (i & 7); zu ? R.s[k] |= b : R.s[k] &= ~b; };
  for (const p of PAVILLONS) for (let u = .1; u < p.L; u += .12) for (let v = .1; v < p.B; v += .12) feld(...punkt(p.ecke, u, v), false);
  for (const [i, u0, u1, v0, v1] of [[1, 17, 22, 13.4, 16.3], [1, .9, 3, -2.2, .5], [0, 17, 21.5, 4.7, 7.6]]) for (let u = u0; u < u1; u += .12) for (let v = v0; v < v1; v += .12) feld(...punkt(PAVILLONS[i].ecke, u, v), false);
  const linie = (e, a, b, u1, v1, d = .16) => { const l = Math.hypot(u1 - a, v1 - b), n = Math.ceil(l / .12) || 1, qu = -(v1 - b) / l, qv = (u1 - a) / l; for (let k = 0; k <= n; k++) for (let w = -d; w <= d + .001; w += d) feld(...punkt(e, a + (u1 - a) * k / n + qu * w, b + (v1 - b) * k / n + qv * w), true); };
  for (const p of PAVILLONS) { for (const w of [...p.wand, ...p.brust]) linie(p.ecke, ...w); linie(p.ecke, 1.85, p.kabinen[0], 1.85, p.kabinen[1]); const [a, b, t, w] = p.theke; linie(p.ecke, a, t, b, t, .3); linie(p.ecke, a, t, a, w); linie(p.ecke, b, t, b, w); for (const [u, v] of stuetzen(p)) feld(...punkt(p.ecke, u, v), true); }
  for (const [d, u, v, a, b] of FEST) linie(DECKS[d].ecke, u - a, v, u + a, v, b);
}
/** Stützen rund um den Hof */
export function stuetzen({ hof: [a, b, d, e] }) { const L = [], n = Math.round((e - d) / 3.7), m = 2; for (let i = 0; i <= n; i++) { const v = d + (e - d) * i / n; L.push([a - .15, v], [b + .15, v]); } for (let i = 1; i < m; i++) { const u = a + (b - a) * i / m; L.push([u, d - .15], [u, e + .15]); } return L; }
