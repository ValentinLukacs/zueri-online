// Weg durch die Stadt: ein Abstandsfeld vom Ziel aus. Danach kostet der Weg von jedem Ort nur noch wenige Schritte.
// Knoten alle 0,5 m; begehbar ist einer, wenn das Quadrat von 1 m um ihn frei ist. So passt die Figur überall durch, wo der Weg durchführt,
// und auch schmale Gassen zählen. Gerechnet wird in Scheiben, damit kein Bild stockt.
export function wege({ W, H, walk, block }) {
  let feld = null, arbeit = null, strasse = null; const B2 = W * 2, H2 = H * 2;
  const hoehe = (i, j) => walk[(j >> 1) * W + (i >> 1)], zu = (i, j) => { const a = j * B2 + i; return block[a] > 200 || block[a - 1] > 200 || block[a - B2] > 200 || block[a - B2 - 1] > 200; };
  // Mit dem Auto: rundum 1,5 m Platz, keine Treppen, und abseits der Strasse zählt jeder Meter dreifach
  const zuFuss = zu;
  const RING = [[3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, 2], [2, -2], [-2, -2]], eng = (i, j) => { if (zu(i, j)) return true; for (const [a, b] of RING) if (block[(j + b) * B2 + i + a] > 200) return true; return false; };
  const vonX = x => Math.round((x + W / 2) * 2), vonZ = z => Math.round((H / 2 - z) * 2), nachX = i => i / 2 - W / 2, nachZ = j => H / 2 - j / 2;
  const N = [[1, 0, 5], [-1, 0, 5], [0, 1, 5], [0, -1, 5], [1, 1, 7], [1, -1, 7], [-1, 1, 7], [-1, -1, 7]];
  function* rechne(z, von, auto) {
    const zu = auto ? eng : zuFuss, stufe = auto ? 30 : 85; const zi = vonX(z.x), zj = vonZ(z.z), vi = vonX(von.x), vj = vonZ(von.z), R = 260, x0 = Math.max(2, Math.min(zi, vi) - R), y0 = Math.max(2, Math.min(zj, vj) - R), x1 = Math.min(B2 - 3, Math.max(zi, vi) + R), y1 = Math.min(H2 - 3, Math.max(zj, vj) + R), B = x1 - x0 + 1, D = new Uint16Array(B * (y1 - y0 + 1)).fill(65535), f = { z, x0, y0, x1, y1, B, D };
    let start = -1; for (let r = 0; r < 16 && start < 0; r++) for (let a = -r; a <= r && start < 0; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && zi + a >= x0 && zi + a <= x1 && zj + b >= y0 && zj + b <= y1 && hoehe(zi + a, zj + b) && !zu(zi + a, zj + b)) { start = (zj + b - y0) * B + zi + a - x0; break; }
    if (start < 0) return f; const ring = Array.from({ length: 16 }, () => []); D[start] = 0; ring[0].push(start); let offen = 1, n = 0, genug = 65000;
    for (let d = 0; offen > 0 && d < genug; d++) { const l = ring[d & 15]; if (!l.length) continue; ring[d & 15] = []; offen -= l.length;
      for (const p of l) { if (D[p] !== d) continue; const i = p % B + x0, j = Math.floor(p / B) + y0, h = hoehe(i, j); if (genug === 65000 && Math.abs(i - vi) < 4 && Math.abs(j - vj) < 4) genug = d + 500; // Spieler erreicht: noch 50 m Umkreis, dann reicht es
        for (const [a, b, k] of N) { const u = i + a, v = j + b; if (u < x0 || u > x1 || v < y0 || v > y1) continue; const q = p + b * B + a; if (D[q] <= d + k) continue; const g = hoehe(u, v); if (!g || Math.abs(g - h) > stufe || zu(u, v)) continue; const s = (auto && strasse && !strasse[(v >> 1) * W + (u >> 1)] ? k * 3 : k) + (zuFuss(u + 1, v) || zuFuss(u - 1, v) || zuFuss(u, v + 1) || zuFuss(u, v - 1) ? 3 : 0); if (D[q] <= d + s) continue; D[q] = d + s; ring[(d + s) & 15].push(q); offen++; }
        if (++n % 1200 === 0) yield; } }
    return f; }
  return {
    /** Ziel setzen. Gleiches Ziel: nichts zu tun */
    ziel(z, von, auto = false) { if (!z) { feld = arbeit = null; return; } const g = arbeit?.z ?? feld?.z; if (g && Math.hypot(g.x - z.x, g.z - z.z) < 2 && g.auto === auto) return; feld = null; const q = { x: z.x, z: z.z, auto }; arbeit = { z: q, g: rechne(q, von, auto) }; },
    /** Raster 1 m: 1 = Strasse, für Wege mit dem Auto */ set strasse(s) { strasse = s; }, get strasseR() { return strasse; },
    schritt(ms = 2.5) { if (!arbeit) return; const t = performance.now(); do { const r = arbeit.g.next(); if (r.done) { feld = r.value; arbeit = null; return; } } while (performance.now() - t < ms); },
    /** Punkte vom Standort zum Ziel, geglättet, mit Länge L in Metern, oder null */
    von(p) { if (!feld) return null; const { x0, y0, x1, y1, B, D } = feld, i = vonX(p.x), j = vonZ(p.z); let b = null, bd = 1e9; for (let a = -5; a <= 5; a++) for (let c = -5; c <= 5; c++) { const u = i + a, v = j + c; if (u < x0 || u > x1 || v < y0 || v > y1) continue; const e = D[(v - y0) * B + u - x0]; if (e < 65535 && e + Math.hypot(a, c) * 9 < bd) { bd = e + Math.hypot(a, c) * 9; b = [u, v]; } } if (!b) { feld = null; return null; }
      let [u, v] = b, e = D[(v - y0) * B + u - x0], L = 0; const l = [[u, v]]; for (let n = 0; e > 0 && n < 9000; n++) { let q = null, m = e; for (const [a, c] of N) { if (u + a < x0 || u + a > x1 || v + c < y0 || v + c > y1) continue; const g = D[(v + c - y0) * B + u + a - x0]; if (g < m) { m = g; q = [u + a, v + c]; } } if (!q) break; L += Math.hypot(q[0] - u, q[1] - v) / 2; [u, v] = q; e = m; l.push(q); }
      const o = []; for (let n = 0; n < l.length; n += n > l.length - 6 ? 1 : 4) { let x = 0, y = 0, k = 0; for (let m = Math.max(0, n - 6); m <= Math.min(l.length - 1, n + 6); m++) { x += l[m][0]; y += l[m][1]; k++; } const c = Math.round(x / k), g = Math.round(y / k); o.push(zu(c, g) || zu(c + 1, g) || zu(c - 1, g) || zu(c, g + 1) || zu(c, g - 1) ? [nachX(l[n][0]), nachZ(l[n][1])] : [nachX(x / k), nachZ(y / k)]); } return { l: o, L }; },
    get da() { return !!feld; } };
}
