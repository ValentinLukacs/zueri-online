// Bildraten-Anzeige und Leistungstest. Der Test fährt vier Orte ab und misst, was das Gerät wirklich schafft. Nichts davon verlässt das Gerät.
const q = (l, p) => { const s = l.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))] ?? 0; };

export function anzeige() {
  const e = document.createElement('div'); e.id = 'rate'; e.hidden = true; document.body.append(e); let l = [], t = 0;
  try { e.hidden = localStorage.getItem('rate') !== 'an'; } catch { }
  return { get an() { return !e.hidden; }, setze(a) { e.hidden = !a; try { localStorage.setItem('rate', a ? 'an' : 'aus'); } catch { } }, bild(ms) { if (e.hidden || ms > 1000) return; l.push(ms); t += ms; if (t < 500) return; e.textContent = `${Math.round(l.length * 1000 / t)} Bilder/s`; l = []; t = 0; } };
}

const ORTE = [['Limmatquai', 7], ['Niederdorf', 9], ['Bahnhofplatz', 1], ['Bürkliplatz', 12]], DAUER = 4.5, VOR = 1.2;
/** s: { orte, reise(ort), ctl, grafik, renderer, info() }. Gibt je Ort Bildrate und die langsamsten Bilder zurück */
export function leistungstest(s, fertig, stand) {
  const aus = []; let i = -1, t = 0, l = [], js = [], ab = false; const alt = { ...s.ctl, v: null }, zuerst = performance.now();
  const naechster = () => { if (i >= 0 && l.length) { const su = l.reduce((a, b) => a + b, 0); aus.push({ ort: ORTE[i][0], fps: l.length * 1000 / su, tief: 1000 / q(l, .99), js: q(js, .5), bilder: l.length, ...s.info() }); } if (++i >= ORTE.length || ab) { ende(); return; } s.reise(s.orte[ORTE[i][1]]); t = 0; l = []; js = []; stand(`${ORTE[i][0]}, ${i + 1} von ${ORTE.length}`); };
  const ende = () => { s.grafik.halt = false; s.ctl.pitch = alt.pitch; const b = s.renderer.domElement, g = s.grafik, fps = aus.length ? aus.reduce((a, o) => a + o.fps, 0) / aus.length : 0, tief = aus.length ? Math.min(...aus.map(o => o.tief)) : 0;
    const text = [`Züri Online, Leistungstest`, `Grafik: ${g.STUFE.name}${g.wahl === 'auto' ? ' (automatisch)' : ''}, ${b.width} × ${b.height} Bildpunkte, Massstab ${g.mass}`, `Grafikkarte: ${g.gpu}`, `Bildschirm: ${innerWidth} × ${innerHeight}, Faktor ${devicePixelRatio}`, ...aus.map(o => `${o.ort}: ${o.fps.toFixed(0)} Bilder/s, langsamste ${o.tief.toFixed(0)}, Rechenzeit ${o.js.toFixed(1)} ms, ${(o.dreiecke / 1e6).toFixed(1)} Mio Dreiecke, ${o.aufrufe} Aufrufe`), `Ladezeit: Menü nach ${(s.menuzeit / 1000).toFixed(1)} s, spielbereit nach ${(s.ladezeit / 1000).toFixed(1)} s`].join('\n');
    fertig({ orte: aus, fps, tief, text, abgebrochen: ab }); };
  // Zuerst darf sich die Automatik am schwersten Ort einregeln, sonst misst der Test eine Stufe, die im Spiel gar nicht bleibt
  let regeln = s.grafik.wahl === 'auto' ? 11 : 0; if (regeln) { s.reise(s.orte[12]); stand('Grafik wird auf dein Gerät eingestellt'); } else { s.grafik.halt = true; naechster(); }
  return { vor(dt) { s.ctl.yaw += dt * .55; s.ctl.pitch = -.02; s.ctl.jy = 0; }, bild(ms, rechnen, jetzt) { if (regeln > 0) { s.grafik.bild(ms, jetzt); if ((regeln -= Math.min(ms, 500) / 1000) <= 0) { s.grafik.halt = true; naechster(); } return; } t += ms / 1000; if (t > VOR && ms < 2000) { l.push(ms); js.push(rechnen); } if (t > VOR + DAUER || performance.now() - zuerst > 9e4) naechster(); }, abbrechen() { ab = true; regeln = 0; naechster(); } };
}
