// Fahrplan der Trams. Lage und Halte folgen allein aus der Zeit, damit später alle Mitspielenden dieselben Trams sehen.
// Alle Linien fahren im gleichen Takt; die Abfahrten sind so gewählt, dass sich auf gemeinsamen Gleisen nie zwei Trams treffen
// (gerechnet mit pipeline/fahrplan.mjs, nach Änderungen an HALTE oder den Linien neu laufen lassen).
export const HALTE = [['Bahnhofplatz', -138, -541], ['Bahnhofquai', 2, -536], ['Rennweg', -193, -136], ['Paradeplatz', -198, 319], ['Bürkliplatz', -28, 614], ['Bellevue', 242, 534], ['Helmhaus', 122, 314], ['Rathaus', 72, 107], ['Rudolf-Brun-Brücke', 68, -168], ['Central', 120, -436], ['Kunsthaus', 542, 304], ['Neumarkt', 452, 4], ['Opernhaus', 372, 764], ['Haldenegg', 242, -656]];
/** Halte der Linie 7 südlich der Innenstadt, das Tram hält auf dem Hin- und auf dem Rückweg */
export const SUED = [['Museum Rietberg', -763, 1308], ['Brunaustrasse', -708, 1826], ['Billoweg', -720, 2317], ['Bahnhof Wollishofen', -642, 2828], ['Renggerstrasse', -618, 3087], ['Morgental', -826, 3247], ['Butzenstrasse', -830, 3510], ['Wollishoferplatz', -818, 3780]];
export const V = 9.5, A = 1.05, STEHT = 11, LANG = 42.8, TEILE = 7, TAKT = 540;
export const ABFAHRT = [529,90,248,251,52,251,69,274,284,364,106,336,448,333];
/** Abfahrten samt der Trams, die auf der langen Linie 7 gleichzeitig unterwegs sind: Weg 14 und 15 sind dieselbe Strecke wie 2, je einen Takt später */
export const ABFAHRTEN = [...ABFAHRT, ABFAHRT[2] + TAKT, ABFAHRT[2] + 2 * TAKT];
/** Fahrzeit und Weg zwischen zwei Halten: anfahren, rollen, bremsen */
const dauer = d => { const k = V * V / A; return d > k ? d / V + V / A : 2 * Math.sqrt(d / A); };
const weg = (d, t) => { const D = dauer(d); if (t <= 0) return 0; if (t >= D) return d; const vm = Math.min(V, Math.sqrt(d * A)), ta = vm / A; return t < ta ? A * t * t / 2 : t < D - ta ? vm * (t - ta / 2) : d - A * (D - t) ** 2 / 2; };
/** r: { l: [x,y,z,…], d: Weg je Punkt, L } */
export function plan(r) {
  const h = []; for (const [n, x, z] of HALTE) { let b = 45, s = 0; for (let i = 0; i + 1 < r.d.length; i++) { const ax = r.l[i * 3], az = r.l[i * 3 + 2], dx = r.l[i * 3 + 3] - ax, dz = r.l[i * 3 + 5] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), e = Math.hypot(ax + dx * t - x, az + dz * t - z); if (e < b) { b = e; s = r.d[i] + t * (r.d[i + 1] - r.d[i]); } } if (b < 45 && s > 90 && s < r.L - 60) h.push([s + LANG / 2, n]); }
  /* lange Linie: jeder Halt im Süden zweimal, an den beiden nächsten Stellen der Strecke */
  if (r.L > 5000) for (const [n, x, z] of SUED) { let e0 = 1e9, s0 = 0, zu = []; const nimm = () => { if (e0 < 45) h.push([s0 + LANG / 2, n]); e0 = 1e9; }; for (let i = 0; i < r.d.length; i++) { const e = Math.hypot(r.l[i * 3] - x, r.l[i * 3 + 2] - z); if (e < 45) { if (e < e0) { e0 = e; s0 = r.d[i]; } } else if (e0 < 45) nimm(); } nimm(); }
  h.sort((a, b) => a[0] - b[0]); const ab = [{ s: 0, d: h[0]?.[0] ?? r.L + LANG, t: 0, n: h[0]?.[1] }]; h.forEach((q, i) => { const v = ab[ab.length - 1]; ab.push({ s: q[0], d: (h[i + 1]?.[0] ?? r.L + LANG) - q[0], t: v.t + dauer(v.d) + STEHT, hier: q[1], n: h[i + 1]?.[1] }); });
  const e = ab[ab.length - 1]; const T = e.t + dauer(e.d); return { ab, T, takt: TAKT * Math.ceil(T / TAKT) }; }
/** Lage der Tramspitze: s, dazu Halt (hier, rest in Sekunden) und nächster Halt. null = nicht unterwegs */
export function lage(p, t) { const k = p.takt; t = (t % k + k) % k; if (t >= p.T) return null; const l = p.ab; let i = l.length - 1; while (i && l[i].t - STEHT > t) i--; const q = l[i]; return q.t > t ? { s: q.s, v: 0, hier: q.hier, rest: q.t - t, n: q.n } : { s: q.s + weg(q.d, t - q.t), v: (weg(q.d, t - q.t + .05) - weg(q.d, t - q.t)) * 20, hier: null, rest: 0, n: q.n }; }
