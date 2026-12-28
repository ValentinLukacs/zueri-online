// Grafikstufen und ihre automatische Wahl. Eine Stufe ändert nur Auflösung, Weite und Feinheit, nie den Inhalt: Alle sehen dieselbe Stadt.
/** px: gezeichnete Bildpunkte (Mio), aus: Bildpunkte der Ausgabe nach dem Hochrechnen (Mio), bild: 1 Lichthof, 2 dazu Umgebungsverdeckung, k: Sichtweite für Kleines, rand: Randsteine und Geländer (m), kacheln: scharfe Dachbilder, gras: Halme, licht: Sekunden bis zum nächsten Sonnenstand */
export const STUFEN = {
  sparsam: { name: 'Sparsam', px: .75, aus: 1.5, glatt: 2, bild: 1, schatten: 1024, takt: 3, scheiben: 4, k: .55, rand: 140, kacheln: 4, gras: 9, baum: .6, leute: 70, spiegel: 0, licht: 10 },
  /* nur für die Automatik: gleich scharf wie Sparsam, aber weniger Leute, Kleinteile und Schattenbilder */
  leicht: { name: 'Sparsam', nurAuto: true, px: .75, aus: 1.5, glatt: 2, bild: 1, schatten: 1024, takt: 5, scheiben: 6, k: .42, rand: 100, kacheln: 4, gras: 6, baum: .5, leute: 46, spiegel: 0, licht: 14 },
  mittel: { name: 'Mittel', px: 1.3, aus: 2.3, glatt: 2, bild: 1, schatten: 2048, takt: 2, scheiben: 4, k: .75, rand: 220, kacheln: 6, gras: 12, baum: .8, leute: 90, spiegel: 1, licht: 6 },
  hoch: { name: 'Hoch', px: 2.6, aus: 3.7, glatt: 4, bild: 2, schatten: 3072, takt: 2, scheiben: 3, k: 1, rand: 320, kacheln: 14, gras: 18, baum: 1, leute: 115, spiegel: 1, licht: 3 },
  ultra: { name: 'Ultra', px: 8.3, aus: 8.3, glatt: 4, bild: 2, schatten: 4096, takt: 1, scheiben: 3, k: 1.3, rand: 420, kacheln: 18, gras: 18, baum: 1.35, leute: 140, spiegel: 1, licht: 2.5 }
};
const PLATZ = 'grafikPlatz2'; // neue Leiter, neuer Schlüssel
const lies = k => { try { return localStorage.getItem(k); } catch { return null; } }, merke = (k, v) => { try { localStorage.setItem(k, v); } catch { } };

/** Start: grobe Schätzung nach Gerät, die Messung im Spiel korrigiert sie */
function schaetze(gpu, mobil) {
  if (/swiftshader|llvmpipe|software|basic render/i.test(gpu)) return 'sparsam';
  if (mobil) return /adreno.*\b(6[0-4]|[1-5])\d\d|mali-(g5|g3|t)|powervr/i.test(gpu) ? 'sparsam' : 'mittel';
  if (/intel|uhd|iris|radeon\(tm\) graphics|vega \d\b/i.test(gpu) && !/arc/i.test(gpu)) return 'mittel'; return 'hoch';
}

/** anwenden(stufe, massstab) stellt das Spiel um. bild(ms) je gezeigtem Bild aufrufen */
export function regler({ renderer, mobil, anwenden }) {
  const gl = renderer.getContext(), ex = gl.getExtension('WEBGL_debug_renderer_info'), gpu = String(ex ? gl.getParameter(ex.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)); let wahl = lies('grafik'); if (!STUFEN[wahl] || STUFEN[wahl].nurAuto) wahl = 'auto';
  // Leiter von schön nach schnell. Die Automatik geht nur diese Sprossen, jede misslungene bleibt eine Weile gesperrt, damit das Bild nicht hin und her springt
  const LEITER = [...(mobil ? [] : [['hoch', 1], ['hoch', .85], ['hoch', .72]]), ['mittel', 1], ['mittel', .85], ['mittel', .72], ['sparsam', 1], ['sparsam', .85], ['leicht', .85], ['leicht', .72], ['leicht', .6], ['leicht', .5]], sucht = k => Math.max(0, LEITER.findIndex(l => l[0] === k));
  let platz = LEITER[lies(PLATZ)] ? +lies(PLATZ) : schaetze(gpu, mobil) === 'hoch' && /radeon(\(tm\))? (graphics|\d{3}m)|iris|intel/i.test(gpu) ? 1 : sucht(schaetze(gpu, mobil)), sperre = -1, bis = 0, pause = 6e4, werte = [], boden = LEITER.length - 1;
  const ziel = mobil ? 1000 / 50 : 1000 / 56; let grenze = Number(lies('bilder')) || (mobil ? 60 : 0), z = [], ruhe = 150, haker = false, gut = 0, jetzt = 0, jsZeit = 0;
  // Von Hand gewählte Stufe: Inhalt und Weite bleiben, nur die gezeichnete Auflösung gibt bis auf FEIN nach, wenn das Bild sonst stockt.
  // Bringt weniger Auflösung kein Tempo, bremst der Prozessor: Dann gleich wieder scharf und eine Weile in Ruhe lassen
  const FEIN = .72; let fein = 1, vorher = 0, frei = 0;
  const schaerfe = (q, soll, t, prozessor) => { const stelle = n => { fein = n; ruhe = 40; z = []; gut = 0; stell(); };
    if (vorher) { const v = vorher; vorher = 0; if (q > v * .96) { frei = t + pause; pause = Math.min(pause * 2, 18e5); return stelle(Math.min(1, fein / .88)); } }
    if (q > soll * 1.04) { gut = 0; if (fein > FEIN && t > frei && !prozessor) { vorher = q; stelle(Math.max(FEIN, fein * .88)); } } else if (fein < 1 && q < soll * .88 && ++gut > 12) { frei = t + 2e4; stelle(Math.min(1, fein / .88)); } };
  const s = {
    gpu, STUFEN, get wahl() { return wahl; }, get grenze() { return grenze; }, get stufe() { return wahl === 'auto' ? LEITER[platz][0] : wahl; }, get mass() { return wahl === 'auto' ? LEITER[platz][1] : fein; },
    setze(w) { wahl = w; fein = 1; vorher = frei = 0; merke('grafik', w); z = []; werte = []; ruhe = 90; gut = 0; stell(); }, setzeGrenze(n) { grenze = n; merke('bilder', n); z = []; ruhe = 60; }, halt: false,
    /** ms seit dem letzten Bild, Zeit in ms. Fällt die Rate, erst Auflösung, dann Stufe; hält sie lange, langsam wieder hinauf */
    bild(ms, t, rechnen = 0) {
      if (s.halt || ms > 1500) return; if (ruhe > 0) { ruhe--; return; } if (mobil && ms > 110 && !haker) { haker = true; return; } haker = false; /* einzelne Haker beim Nachladen sagen nichts über die Grafikkarte */ z.push(ms); jsZeit += (rechnen - jsZeit) * .05; if (z.length < 45) return; const q = mobil ? z.reduce((a, b) => a + b, 0) / z.length : z.slice().sort((a, b) => a - b)[34]; z = []; /* Handy: Mittelwert, denn dort springt jedes knapp verpasste Bild gleich auf 33 ms */ const soll = Math.max(ziel, grenze ? 1000 / grenze * 1.12 : 0);
      const prozessor = jsZeit > soll * .75; // dann hilft weniger Auflösung nichts, nur weniger Inhalt
      if (wahl !== 'auto') return schaerfe(q, soll, t, prozessor); werte[platz] = q;
      if (q > soll) { gut = 0; if (platz >= boden) { if (boden === LEITER.length - 1) { let b = platz; while (b > 0 && LEITER[b - 1][0] === LEITER[b][0] && werte[b - 1] <= q * 1.05) b--; boden = b; if (b !== platz) geh(b); } return; } // unten angekommen: so scharf bleiben, wie es ohne Verlust an Tempo geht
        if (t > bis) pause = Math.min(pause * 2, 18e5); sperre = platz; bis = t + pause; if (prozessor) { const n = LEITER.findIndex((l, i) => i > platz && l[0] !== LEITER[platz][0]); if (n > 0) return geh(Math.min(boden, n)); } geh(Math.min(boden, platz + (q > soll * 1.9 ? 3 : q > soll * 1.35 ? 2 : 1))); }
      else if (q < soll * (mobil ? .88 : .93) && ++gut > (mobil && q < soll * .8 ? 4 : 10) && platz > 0 && (platz - 1 > sperre || t > bis)) { gut = 0; geh(platz - 1); }
    },
    /** Auf Akku und bei hohen Bildschirmraten: höchstens so viele Bilder, wie man will */
    warten(t, hoechstens = 0) { const g = hoechstens && (!grenze || grenze > hoechstens) ? hoechstens : grenze; if (!g) return false; const p = 1000 / g; if (t - jetzt < p - 2) return true; jetzt = t - jetzt > p * 3 ? t : jetzt + p; return false; }
  };
  const geh = n => { platz = n; merke(PLATZ, n); ruhe = 40; z = []; stell(); };
  const stell = () => { s.STUFE = STUFEN[s.stufe]; anwenden(s.STUFE, s.mass); }; s.stell = stell; return s;
}
