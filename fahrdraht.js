// Fahrleitung der Trams: Der Draht hängt in geraden Stücken zwischen den Aufhängungen, in ruhiger Höhe, und jede Aufhängung ist mit einem Mast oder Haus verbunden.
const HOCH = 5.7, WEIT = 24, AUS = .28; // Höhe über Gleis, grösster Abstand der Aufhängungen, grösste Abweichung vom Gleis (Stromabnehmer ist breiter)

/** Linien aus C.tram ([x, y, z, …]) und Masten ([x, y, z, Höhe]) → Punktpaare für LineSegments */
export function fahrdraht(linien, masten = []) {
  const P = [], halt = [], feld = new Map(), taste = (x, z) => Math.round(x / 12) + ',' + Math.round(z / 12);
  for (const m of masten) { const k = taste(m[0], m[2]); (feld.get(k) || feld.set(k, []).get(k)).push(m); }
  for (const l of linien) {
    const n = l.length / 3, d = [0], H = []; if (n < 2) continue;
    for (let i = 1; i < n; i++) d.push(d[i - 1] + Math.hypot(l[i * 3] - l[i * 3 - 3], l[i * 3 + 2] - l[i * 3 - 1]));
    // Höhe: Mittel über 14 m nach beiden Seiten, damit Kuppen und Senken der Strasse im Draht verschwinden
    for (let i = 0, a = 0, b = 0, s = 0; i < n; i++) { while (b < n && d[b] <= d[i] + 14) s += l[b++ * 3 + 1]; while (d[a] < d[i] - 14) s -= l[a++ * 3 + 1]; H.push(Math.max(s / (b - a), l[i * 3 + 1] - .25) + HOCH); }
    let a = 0; const punkte = [0];
    while (a < n - 1) { let b = a + 1; while (b + 1 < n && d[b + 1] - d[a] < WEIT && gerade(l, a, b + 1)) b++; punkte.push(b); a = b; }
    for (let i = 0; i + 1 < punkte.length; i++) { const u = punkte[i], v = punkte[i + 1]; P.push(l[u * 3], H[u], l[u * 3 + 2], l[v * 3], H[v], l[v * 3 + 2]); }
    for (const u of punkte) halt.push([l[u * 3], H[u], l[u * 3 + 2]]);
  }
  // Querdrähte: vom Draht zum nächsten Mast, höchstens einer je 9 m
  const da = new Set(); for (const [x, y, z] of halt) {
    const k = Math.round(x / 9) + ',' + Math.round(z / 9); if (da.has(k)) continue; let best = null, w = 11;
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const m of feld.get(taste(x + i * 12, z + j * 12)) || []) { const e = Math.hypot(m[0] - x, m[2] - z); if (e < w && m[1] + m[3] > y - 1.5) { w = e; best = m; } }
    if (best) { da.add(k); P.push(x, y, z, best[0], Math.min(best[1] + best[3], y + 1.4), best[2]); }
  }
  return P;
}
function gerade(l, a, b) {
  const x = l[a * 3], z = l[a * 3 + 2], dx = l[b * 3] - x, dz = l[b * 3 + 2] - z, w = Math.hypot(dx, dz) || 1;
  for (let i = a + 1; i < b; i++) if (Math.abs((l[i * 3] - x) * dz - (l[i * 3 + 2] - z) * dx) / w > AUS) return false; return true;
}
