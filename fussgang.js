// Wie Leute zu Fuss eine Strasse queren, ohne Grafik: an der Ampel auf Grün warten, am Streifen kurz schauen, sonst eine Lücke abwarten.
// Die Stellen kommen aus data/querung.txt (pipeline/querungen.py). Strecken in Metern ab Weganfang, Winkel im Plan wie in verkehr.js.
export const MASS = {
  /** So weit vor dem Rand wird es langsamer, so weit davor bleibt man stehen */ BREMS: 1.5, STEH: .45,
  /** Blick nach links und rechts, bevor man ohne Ampel losgeht (s) */ BLICK: 1.1,
  /** Bremst ein Auto stärker als das, wartet man lieber (m/s²) */ RUHIG: 2.3,
  /** Reserve hinter dem Queren ohne Streifen, und wie lange man auf eine Lücke hofft (s) */ LUFT: 1.2, GEDULD: 10,
  /** So viel schneller geht, wer mitten auf der Strasse von Rot überrascht wird */ EILE: 1.22,
  /** Restzeit der Autos bei Gelb und beim Räumen, siehe verkehr.js */ REST: 4.4 };
/** Kennung eines Fusswegs. Gleich gerechnet in querungen.py */
export const schluessel = (l, L) => [l[0], l[1], l[l.length - 2], l[l.length - 1], L].map(v => Math.floor(v * 4 + .5)).join();

/** V: verkehr(…), Z: MASS aus verkehr.js, fahrzeuge(): [[x, z, dx, dz, v, halbe Länge, Schiene]…] */
export function fussgang({ V, Z, fahrzeuge }) {
  const M = MASS;
  /** Sekunden, die Fussgänger über Fahrspuren der Phase ph noch haben, sonst 0 */
  function rest(n, ph) { const a = V.ampel[n]; if (a.ph === ph || a.st !== 0) return 0; const lang = a.ph ? a.quer ? Z.QUER : Z.FUSS : Z.GRUEN + (a.quer ? 0 : 8), tram = a.will >= 0 && a.will !== a.ph; return Math.max(0, (tram ? Math.max(5, Math.min(lang, a.t)) : lang) - a.t); }
  /** Licht der Fussgängerampel: 0 grün, 1 gelb (Strasse räumen, nicht mehr losgehen), 2 rot */
  function licht(n, ph) { const a = V.ampel[n]; if (a.ph === ph) return 2; if (a.st) return a.st === 1 ? 1 : 2; return rest(n, ph) > .1 || a.t < 1 ? 0 : 1; }
  /** Kommt etwas, das vor A–B nicht mehr ruhig hält? zeit: so lange braucht man hinüber */
  function kommt(A, B, zeit, streifen, F) {
    const ex = B[0] - A[0], ez = B[1] - A[1];
    for (const [x, z, dx, dz, v, l, schiene] of F) {
      const n = ex * dz - ez * dx; if (Math.abs(n) < .15 * Math.hypot(ex, ez)) continue; const qx = A[0] - x, qz = A[1] - z, f = (ex * qz - ez * qx) / n, u = (qx * dz - qz * dx) / -n;
      if (u < -.12 || u > 1.12) continue; const vorn = f - l; if (f < -l - .6) continue;
      if (vorn < .8) return true; // steht oder fährt gerade darüber
      if (v < .6) continue; if (schiene) { if (vorn < v * (zeit + M.LUFT) + 2) return true; } else if (vorn < (streifen ? v * v / (2 * M.RUHIG) + 1.5 : v * (zeit + M.LUFT) + 2)) return true;
    } return false; }
  /** g: Fussweg mit g.quer, s: Ort darauf, r: +1 oder −1, m: Gedächtnis der Person. Gibt { frei: Meter bis zum Halt, eilt } */
  const AUS = { frei: 1e9, eilt: false, art: -1, kopf: 0 };
  function schau(g, s, r, m, dt, ort) {
    AUS.frei = 1e9; AUS.eilt = false; AUS.art = -1; AUS.kopf = 0; let q = null, d = 1e9; if (m.fr !== r) { m.fr = r; m.wo = m.darf = null; }
    for (const k of g.quer) { const e = r > 0 ? k[0] - s : s - k[1];
      if (s > k[0] && s < k[1] && (e < -.35 || m.darf === k)) { m.wo = m.darf = k; AUS.eilt = k[2] === 0 && licht(k[3], k[4]) !== 0; return AUS; } // mitten drüber
      if (e > -.35 && e < d) { d = e; q = k; } }
    if (!q || d > 4) { m.wo = null; m.darf = null; return AUS; }
    AUS.art = q[2]; if (m.darf === q) { if (d < .1 || q[2] !== 0 || licht(q[3], q[4]) === 0) return AUS; /* aufgehalten worden, inzwischen ist es rot */ m.darf = null; } if (m.wo !== q) { m.wo = q; m.seh = 0; m.pruef = 0; } const breit = q[1] - q[0], zeit = breit / Math.max(.7, g.v) + .4;
    if (d < 1) m.seh += dt;
    if ((m.pruef -= dt) <= 0) { m.pruef = .2; let ja;
      if (q[2] === 0) { const w = rest(q[3], q[4]), weg = Math.max(0, d) / g.v; ja = w > weg + .3 && (w + M.REST > zeit + weg || V.ampel[q[3]].t < 2.5); } // lange Übergänge: nur ganz am Anfang von Grün
      else { const A = ort(g, q[0]), B = ort(g, q[1]); ja = m.seh > M.BLICK * (.6 + .8 * g.rang) && !kommt(A, B, zeit, q[2] === 1 || m.seh > M.GEDULD, fahrzeuge()); }
      if (ja) { m.darf = q; return AUS; } }
    /* links, rechts, nochmals links */ if (q[2] !== 0 && d < 1) AUS.kopf = m.seh < .5 ? .95 : m.seh < 1 ? -.95 : m.seh < 1.5 ? .8 : Math.sin(m.seh * 1.1) * .8; AUS.frei = d; return AUS; }
  return { schau, licht, rest, kommt, fahrzeuge };
}
