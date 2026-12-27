// Autospuren neben dem Gegentram: Wo die Spur aus den Kartendaten zu nah am entgegenkommenden Tram liegt, rückt sie zum Strassenrand.
// Eigene Spur auf dem Tramgleis in gleicher Richtung ist richtig so und bleibt. Ohne Grafik, damit später auch der Server gleich rechnet.
const SOLL = 2.42 /* halbe Breite Tram und Auto und eine Handbreit Luft */, MAX = .95, ZELLE = 4;
/** trams: Linien [x, y, z, …]. frei(x, z, h): steht dort nichts und liegt der Boden nicht höher als h (Randstein)? Gibt eine Funktion zurück, die eine Autospur gleicher Form zurechtrückt */
export function tramabstand(trams, frei) {
  const G = new Map(); for (const l of trams) for (let i = 0; i + 5 < l.length; i += 3) { const dx = l[i + 3] - l[i], dz = l[i + 5] - l[i + 2], L = Math.hypot(dx, dz); if (L < .01 || L > 60) continue; const n = Math.ceil(L); for (let k = 0; k < n; k++) { const x = l[i] + dx * k / n, z = l[i + 2] + dz * k / n, q = Math.floor(x / ZELLE) * 8192 + Math.floor(z / ZELLE); G.get(q)?.push([x, z, dx / L, dz / L]) ?? G.set(q, [[x, z, dx / L, dz / L]]); } }
  return l => { const n = l.length / 3, S = new Float32Array(n), N = [], hoch = i => l[i * 3 + 1];
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, dx = l[b] - l[a], dz = l[b + 2] - l[a + 2], L = Math.hypot(dx, dz) || 1, u = dx / L, v = dz / L, x = l[i * 3], z = l[i * 3 + 2]; N.push([-v, u]); let m = 9, seite = 0; const X = Math.floor(x / ZELLE), Z = Math.floor(z / ZELLE);
      for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) for (const [p, q, c, d] of G.get((X + j) * 8192 + Z + k) || []) { if (c * u + d * v > -.8) continue; const w = Math.hypot(p - x, q - z); if (w < m) { m = w; seite = Math.sign((x - p) * -v + (z - q) * u) || 0; } }
      if (m < .9 || m >= SOLL) continue; /* näher als 90 cm: die Spur liegt auf dem Gegengleis, dort hilft kein Rücken */ let s = Math.min(MAX, SOLL - m); while (s > .05 && !(frei(x - v * seite * (s + .95), z + u * seite * (s + .95), hoch(i) + .07))) s -= .1; if (s > .05) S[i] = s * seite; }
    // Weich hinein und hinaus, damit kein Auto zuckt
    const o = Array.from(l), W = 7; for (let i = 0; i < n; i++) { let g = 0, w = 0; const x = l[i * 3], z = l[i * 3 + 2]; for (let j = i; j >= 0 && Math.hypot(l[j * 3] - x, l[j * 3 + 2] - z) < W; j--) { const e = W - Math.hypot(l[j * 3] - x, l[j * 3 + 2] - z); g += S[j] * e; w += e; } for (let j = i + 1; j < n && Math.hypot(l[j * 3] - x, l[j * 3 + 2] - z) < W; j++) { const e = W - Math.hypot(l[j * 3] - x, l[j * 3 + 2] - z); g += S[j] * e; w += e; } const s = w ? g / w : 0; o[i * 3] += N[i][0] * s; o[i * 3 + 2] += N[i][1] * s; }
    return o; };
}
