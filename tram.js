// Fahrplan der Trams. Lage und Halte folgen allein aus der Zeit, damit später alle Mitspielenden dieselben Trams sehen.
// Alle Linien fahren im gleichen Takt; die Abfahrten sind so gewählt, dass sich auf gemeinsamen Gleisen nie zwei Trams treffen
// (gerechnet mit pipeline/fahrplan.mjs, nach Änderungen an HALTE oder den Linien neu laufen lassen).
export const HALTE = [['Bahnhofplatz', -138, -541], ['Bahnhofquai', 2, -536], ['Rennweg', -193, -136], ['Paradeplatz', -198, 319], ['Bürkliplatz', -28, 614], ['Bellevue', 242, 534], ['Helmhaus', 122, 314], ['Rathaus', 72, 107], ['Rudolf-Brun-Brücke', 68, -168], ['Central', 120, -436], ['Kunsthaus', 542, 304], ['Neumarkt', 452, 4], ['Opernhaus', 372, 764], ['Haldenegg', 242, -656]];
export const V = 9.5, A = 1.05, STEHT = 11, LANG = 36.6, WAGEN = 7.35, TAKT = 540;
export const ABFAHRT = [44,126,130,256,485,220,72,394,84,116,276,191,503,463];
/** Fahrzeit und Weg zwischen zwei Halten: anfahren, rollen, bremsen */
const dauer = d => { const k = V * V / A; return d > k ? d / V + V / A : 2 * Math.sqrt(d / A); };
const weg = (d, t) => { const D = dauer(d); if (t <= 0) return 0; if (t >= D) return d; const vm = Math.min(V, Math.sqrt(d * A)), ta = vm / A; return t < ta ? A * t * t / 2 : t < D - ta ? vm * (t - ta / 2) : d - A * (D - t) ** 2 / 2; };
/** r: { l: [x,y,z,…], d: Weg je Punkt, L } */
export function plan(r) {
  const h = []; for (const [n, x, z] of HALTE) { let b = 45, s = 0; for (let i = 0; i + 1 < r.d.length; i++) { const ax = r.l[i * 3], az = r.l[i * 3 + 2], dx = r.l[i * 3 + 3] - ax, dz = r.l[i * 3 + 5] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), e = Math.hypot(ax + dx * t - x, az + dz * t - z); if (e < b) { b = e; s = r.d[i] + t * (r.d[i + 1] - r.d[i]); } } if (b < 45 && s > 90 && s < r.L - 60) h.push([s + LANG / 2, n]); }
  h.sort((a, b) => a[0] - b[0]); const ab = [{ s: 0, d: h[0]?.[0] ?? r.L + LANG, t: 0, n: h[0]?.[1] }]; h.forEach((q, i) => { const v = ab[ab.length - 1]; ab.push({ s: q[0], d: (h[i + 1]?.[0] ?? r.L + LANG) - q[0], t: v.t + dauer(v.d) + STEHT, hier: q[1], n: h[i + 1]?.[1] }); });
  const e = ab[ab.length - 1]; return { ab, T: e.t + dauer(e.d) }; }
/** Lage der Tramspitze: s, dazu Halt (hier, rest in Sekunden) und nächster Halt. null = nicht unterwegs */
export function lage(p, t) { t = (t % TAKT + TAKT) % TAKT; if (t >= p.T) return null; const l = p.ab; let i = l.length - 1; while (i && l[i].t - STEHT > t) i--; const q = l[i]; return q.t > t ? { s: q.s, v: 0, hier: q.hier, rest: q.t - t, n: q.n } : { s: q.s + weg(q.d, t - q.t), v: (weg(q.d, t - q.t + .05) - weg(q.d, t - q.t)) * 20, hier: null, rest: 0, n: q.n }; }
