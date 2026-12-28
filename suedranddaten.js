// Südrand (Paket 66): Lage und Kollision der Kiesbänke in der Sihl bei Leimbach, des Badestegs am letzten Zipfel vor Kilchberg und der Ausfahrt über der Albisstrasse. Nur Zahlen und Rechnen, läuft auch im Rechenfaden.
/** Wasserspiegel der Sihl unterhalb und oberhalb der Schwelle bei z 4096; vorher machte der Spiegel dort an der Kachelgrenze einen kahlen Absatz von 1,1 m */
export const WASSER = 27.78, OBEN = 28.47, spiegel = z => z > 4096 ? OBEN : WASSER;
/** Kiesbänke nach dem Luftbild (swissimage, swisstopo): [x, z, halbe Länge, halbe Breite, Richtung, Höhe über Wasser]. Die Hälse mit grosser Höhe verbinden sie mit dem Ufer. */
export const BAENKE = [[[-1640, 4012, 16, 4.6, .8, .95], [-1621, 4032.5, 17, 5, .84, 1.05], [-1606.5, 4049.5, 10, 3.6, .9, .7], [-1624.6, 4038.2, 7, 4.4, .84, 1.6]], [[-1543.4, 4163, 18, 6.2, 1.4, .95], [-1546.4, 4160, 9, 4.2, 1.4, 1.35]]];
const wel = (x, z) => Math.sin(x * .9 + z * .35) * .5 + Math.sin(z * 1.3 - x * .6 + 2) * .3 + Math.sin(x * 2.7 + z * 2.1) * .2;
/** Höhe des Kieses über Meer minus 400, oder weit unten */
export function kies(x, z) { let m = -9; for (const B of BAENKE) for (const [a, b, l, w, r, h] of B) { const dx = x - a, dz = z - b, u = (dx * Math.cos(r) + dz * Math.sin(r)) / l, v = (dz * Math.cos(r) - dx * Math.sin(r)) / w, d = u * u + v * v; if (d < 2.2) m = Math.max(m, (h + .45) * (1 - d) - .45 + wel(x, z) * .07); } return spiegel(z) + m; }
/** Badesteg am See: u dem Ufer entlang, v landeinwärts, Ursprung an der Spitze */
export const ZIPFEL = [233, 4310], ZW = -.9273, STEG = [5, 21, -5.2, -.2], STEGHOCH = 7.12;
const zc = Math.cos(ZW), zs = Math.sin(ZW); export const amSee = (u, v) => [ZIPFEL[0] + zc * u + zs * v, ZIPFEL[1] - zs * u + zc * v], seeLokal = (x, z) => { const a = x - ZIPFEL[0], b = z - ZIPFEL[1]; return [zc * a - zs * b, zs * a + zc * b]; };
/** Oberkante der Stützmauer über der Albisstrasse */
export const MAUER = [[-876.4, 4763.6], [-871.6, 4772.6], [-865, 4785.6], [-858.6, 4798.4], [-852.4, 4811]];
/** Bahnbrücke der Sihltalbahn: Schotterkeil am Südende, wo die Brückenplatte höher liegt als das Gelände. [x Mitte, halbe Breite, z von, z bis, Höhe von, Höhe bis] */
export const KEIL = [-1626.95, 2.55, 4051, 4064, 32.76, 32.66];
export function suedrand(R) { const cx = R.c * 256 + 128, cz = 1152 + R.r * 256, x0 = R.c * 256, z1 = 1280 + R.r * 256;
  const feld = (x, z, zu) => { const i = Math.floor((x - x0) * 4), j = Math.floor((z1 - z) * 4); if (i < 0 || j < 0 || i > 1023 || j > 1023) return; const k = j * 128 + (i >> 3), b = 1 << (i & 7); zu ? R.s[k] |= b : R.s[k] &= ~b; }, frei = (x, z) => { for (let u = -.375; u < .5; u += .25) for (let v = -.375; v < .5; v += .25) feld(x + u, z + v, false); };
  const zellen = f => { for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) f(x0 + i + .5, z1 - j - .5, j * 256 + i); };
  if ((R.c === -7 || R.c === -6) && R.r === 12) R.wl = OBEN;
  if (R.c === -7 && (R.r === 11 || R.r === 12)) zellen((x, z, k) => { if (z > 4190 || z < 3980 || x < -1665) return; const h = kies(x, z); if (h < spiegel(z) + .04) return; if (!R.h[k] || h > R.h[k] / 100 - 10) R.h[k] = Math.round((h + 10) * 100); frei(x, z); });
  if (R.c === -7 && R.r === 11) { const [x, b, a, e, h, g] = KEIL; zellen((u, z, k) => { if (Math.abs(u - x) < b + .3 && z > a && z < e) R.h[k] = Math.max(R.h[k], Math.round((h + (g - h) * (z - a) / (e - a) + 10) * 100)); }); // zwei Bäumchen wuchsen durch die Brücke
    const T = []; for (let i = 0; i < R.baum.length; i += 6) if (!(Math.abs(R.baum[i] + 1627) < 4 && R.baum[i + 2] > 4000 && R.baum[i + 2] < 4066)) T.push(...R.baum.subarray(i, i + 6)); R.baum = R.baum.constructor.from(T); }
  if (R.c === 0 && R.r === 12) zellen((x, z, k) => { const [u, v] = seeLokal(x, z); if (u > STEG[0] - .3 && u < STEG[1] + .3 && v > STEG[2] - .3 && v < STEG[3] + 1.4) { if (!R.h[k]) R.h[k] = Math.round((STEGHOCH + 10) * 100); frei(x, z); } });
  if (R.c === -4 && R.r === 14) { // Randstein quer über den Fahrspuren und Splitter in der Mauer weg, Rinne in der Fahrbahn füllen
    const da = (x, z) => x > -886 && x < -846 && z > 4754 && z < 4814, soll = z => 68.9 - Math.max(0, z - 4780) * .012, innen = (x, z) => { if (z < 4763.4 || z > 4814) return false; let e = -851; for (let i = 1; i < MAUER.length; i++) { const [a, b] = MAUER[i - 1], [c, d] = MAUER[i]; if (z >= b && z <= d) e = a + (c - a) * (z - b) / (d - b); } return x > -885.4 && x < e - .3; };
    for (const g of R.boden) { const P = g.P, I = g.I; if (/^(rand|bord)$/.test(g.name)) { const J = []; for (let i = 0; i < I.length; i += 3) { let x = 0, y = 0, z = 0; for (let e = 0; e < 3; e++) { x += P[I[i + e] * 4]; y += P[I[i + e] * 4 + 1]; z += P[I[i + e] * 4 + 2]; } if (!(da(x / 384 + cx, z / 384 + cz) && y / 384 + 30 > 63.6)) J.push(I[i], I[i + 1], I[i + 2]); } g.I = I.constructor.from(J); }
      else for (let i = 0; i < P.length; i += 4) { const x = P[i] / 128 + cx, z = P[i + 2] / 128 + cz, y = P[i + 1] / 128 + 30; if (y > 66 && y < soll(z) - .1 && innen(x, z)) P[i + 1] = Math.round((soll(z) - 30) * 128); } }
    zellen((x, z, k) => { if (innen(x, z) && R.h[k] / 100 - 10 < soll(z) - .1) R.h[k] = Math.round((soll(z) + 10) * 100); if (innen(x, z) && x < -874) frei(x, z); });
    for (let i = 1; i < MAUER.length; i++) { const [a, b] = MAUER[i - 1], [c, d] = MAUER[i], n = Math.ceil(Math.hypot(c - a, d - b) / .12); for (let q = 0; q <= n; q++) for (const w of [-.2, 0, .2]) feld(a + (c - a) * q / n + w, b + (d - b) * q / n, true); } } }
