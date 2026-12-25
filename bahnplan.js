// Lage und Fahrplan des Hauptbahnhofs, ohne Grafik: läuft später unverändert auf dem Server.
// Bahnhofsachsen: u vom Prellbock den Gleisen entlang nach Westen, v quer von Gleis 3 (0) zu Gleis 18 (125).
const { min, max, hypot, floor, ceil, abs } = Math;

export function lage(M) {
  const uv = (x, z) => { const a = x - M.O[0], b = z - M.O[1]; return [a * M.U[0] + b * M.U[1], a * M.V[0] + b * M.V[1]]; }, welt = (u, v) => [M.O[0] + M.U[0] * u + M.V[0] * v, M.O[1] + M.U[1] * u + M.V[1] * v];
  const inRing = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; }, inFeld = (x, z) => M.feld.reduce((c, r) => c !== inRing(r, x, z), false);
  const K = [1e9, 1e9, -1e9, -1e9]; for (const p of [...M.feld.flat(), ...M.dach.flatMap(d => [welt(d[0], d[2]), welt(d[1], d[3])])]) { K[0] = min(K[0], p[0]); K[1] = min(K[1], p[1]); K[2] = max(K[2], p[0]); K[3] = max(K[3], p[1]); }
  const inR = (L, u, v, r) => L.some(d => u > d[0] - r && u < d[1] + r && v > d[2] - r && v < d[3] + r);
  const vier = (d, y0, y1) => ({ y0, y1, p: [welt(d[0], d[2]), welt(d[1], d[2]), welt(d[1], d[3]), welt(d[0], d[3])] });
  /** Im Bahnhof: Hallen, Perrons oder Gleisfeld */
  const drin = (x, z, r = 0) => { if (x < K[0] - r || x > K[2] + r || z < K[1] - r || z > K[3] + r) return false; const [u, v] = uv(x, z); return inR(M.dach, u, v, r) || inR(M.boden, u, v, r) || inFeld(x, z); };
  const gedeckt = (x, z) => { if (x < K[0] || x > K[2] || z < K[1] || z > K[3]) return false; const [u, v] = uv(x, z); return inR(M.boden, u, v, 0) || u > -31 && u < 275 && v > -11.8 && v < 134.6 && !(u > 208 && v > 118) && !(u > 236 && v < 0); };
  /** Führt die Strecke a–b durch den Bahnhof? */
  const quert = (a, b) => { const n = ceil(hypot(b[0] - a[0], b[1] - a[1])); for (let i = 1; i < n; i++) if (drin(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return true; return false; };
  return { uv, welt, drin, quert, gedeckt, inFeld, dachfelder: M.dach.map(d => vier(d, 5, 90)), bodenfelder: M.boden.map(d => vier(d, 6.2, 9.9)), dreieckfelder: tri => { const F = [], legen = (R) => { const Q = R.flat(); for (const t of tri(R)) F.push({ y0: 6.2, y1: 9.9, p: t.map(i => Q[i]) }); }; legen(M.feld); for (const r of M.perrons) legen([r]); return F; } };
}

// ---------- Fahrplan ----------
/** Wagenarten: Länge, Abstand der Drehgestelle */
export const WAGEN = { sk: [25, 18], sm: [25, 18], dk: [25, 18], dm: [25, 18], fk: [26, 19], fm: [26, 19], rk: [24, 17], rm: [24, 17], ik: [25, 17.6], im: [25, 17.6], lok: [18.6, 9.4], wg: [26.2, 19], st: [26.2, 19], hk: [24, 17], hm: [24, 17] };
/** Züge ab Prellbock */
export const ZUG = [['sk', 'sm', 'sm', 'sk'], ['fk', 'fm', 'fm', 'fm', 'fm', 'fm', 'fk'], ['rk', 'rm', 'rm', 'rm', 'rk'], ['ik', 'im', 'im', 'im', 'im', 'im', 'ik'], ['st', 'wg', 'wg', 'wg', 'wg', 'wg', 'lok'], ['hk', 'hm', 'hm', 'hm', 'hm', 'hm', 'hm', 'hk']];
export const LANG = ZUG.map(z => z.reduce((a, k) => a + WAGEN[k][0], 0)), VORNE = 5.2, WEIT = 640;
const V = 12.5, A = .62, B = .72, DS = WEIT - VORNE;
const weg = (t, a) => { const ta = V / a, d = V * V / a / 2; return t <= 0 ? 0 : t < ta ? a * t * t / 2 : d + V * (t - ta); }, dauer = a => V / a + (DS - V * V / a / 2) / V;
export const EIN = dauer(B), AUS = dauer(A);
// Sekunden, um die Ein- und Ausfahrten verschoben sind, damit sich im Gleisvorfeld nie zwei Züge treffen (gerechnet mit bahnhof/takt.mjs)
export const TAKT = /*takt*/[[0,0],[0,15],[0,0],[0,0],[0,0],[10,0],[0,0],[0,0],[0,0],[10,0],[10,0],[0,0],[0,0],[0,15],[0,0],[0,0],[0,0],[0,0],[0,10],[0,0],[0,0],[0,0],[0,0],[0,0]]/*ende*/;
/** Eine Stunde: je Abfahrt { nr, gleis, linie, ziel, via, typ, min, an, ab } in Sekunden der Stunde; an kann in der Stunde davor liegen */
export function stunde(plan, takt = TAKT) { const F = plan.map(([m, gleis, linie, ziel, via, typ], nr) => ({ nr, gleis, linie, ziel, via, typ, min: m, ab: m * 60 + (takt[nr]?.[1] || 0) }));
  for (const f of F) { const vor = F.filter(q => q !== f && q.gleis === f.gleis).map(q => q.ab >= f.ab ? q.ab - 3600 : q.ab), luecke = f.ab - (vor.length ? max(...vor) : f.ab - 3600); f.an = f.ab - min(luecke - AUS - 90, 60 * (11 + f.nr * 7 % 8)) + (takt[f.nr]?.[0] || 0); } return F; }
/** Lage eines Zuges, sek = Sekunden der Stunde bezogen auf seine Abfahrt: s = Weg der Spitze ab Prellbock, tuer 0…1. null = nicht da */
export function stand(f, sek) { const a = sek - f.an, b = sek - f.ab; if (a < -EIN || b > AUS) return null; if (a < 0) { const w = weg(-a, B); return { s: VORNE + w, v: a > -V / B ? B * -a : V, art: 'an', tuer: 0, rest: f.ab - sek }; } if (b > 0) return { s: VORNE + weg(b, A), v: min(V, A * b), art: 'ab', tuer: 0, rest: 0 };
  return { s: VORNE, v: 0, art: 'halt', tuer: max(0, min(1, (a - 2) / 2.2, (-b - 9) / 2.2)), rest: -b }; }
/** Alle Züge zur Bahnzeit t (Sekunden seit 1970) */
export function zuege(F, t) { const sh = (t % 3600 + 3600) % 3600, o = []; for (const f of F) for (const h of [-3600, 0, 3600]) { const q = stand(f, sh + h); if (q) o.push({ f, ...q, h: h / 3600 }); } return o; }
/** Nächste Abfahrten für die Tafel, frühestens die nächste: [{ f, min, inH, rest }] */
export function tafel(F, t, n = 12) { const sh = (t % 3600 + 3600) % 3600; return F.flatMap(f => [0, 1].map(h => ({ f, inH: h, rest: f.ab + h * 3600 - sh }))).filter(q => q.rest > 0).sort((a, b) => a.rest - b.rest).slice(0, n); }
/** Punkt und Weg auf einem Gleis: l = [[x, z] …] alle 3 m */
export function gleisweg(l) { const d = [0]; for (let i = 1; i < l.length; i++) d.push(d[i - 1] + hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); const L = d[d.length - 1]; return { L, at(s) { let a = 0, b = d.length - 1; if (s > L) { a = b - 1; } else if (s > 0) while (b - a > 1) { const m = a + b >> 1; d[m] <= s ? a = m : b = m; } else b = 1; const f = (s - d[a]) / (d[b] - d[a] || 1); return [l[a][0] + (l[b][0] - l[a][0]) * f, l[a][1] + (l[b][1] - l[a][1]) * f]; } }; }
