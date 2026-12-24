// Start- und Pausenmenü. Name und Spruch hier ändern, index.html zeigt dieselben nur bis zum Laden dieses Skripts.
export const NAME = ['Züri', 'Online'], SPRUCH = 'D Stadt ghört dir.';
export const BLICK = { x: 44, y: 9.6, z: 118, zx: 156, zz: 262, neigung: .06, zeit: 21.02 }; // dieselbe Kamera wie die Titelbilder data/titel1–4.webp
const SAETZE = ['Zürich erwacht', 'Die Trams fahren aus', 'Die Limmat steigt', 'In den Gassen gehen die Lichter an', 'Die Türme läuten den Abend ein'];
const ORTSTEXT = { 'Übersicht vom See': 'Die ganze Stadt aus der Luft', Bahnhofplatz: 'Ankommen, wo alle ankommen', Bahnhofstrasse: 'Linden, Trams und Schaufenster', Paradeplatz: 'Wo sich die Linien kreuzen', Lindenhof: 'Schach unter Bäumen, Blick auf die Dächer', Münsterhof: 'Weiter Platz am Fraumünster', Rathausbrücke: 'Mitten über der Limmat', Limmatquai: 'Zunfthäuser direkt am Wasser', Grossmünster: 'Am Fuss der beiden Türme', Niederdorf: 'Enge Gassen, volle Tische', Polyterrasse: 'Die Stadt liegt dir zu Füssen', Sechseläutenplatz: 'Offener Himmel bei der Oper', Bürkliplatz: 'Hier beginnt der See', 'Flug über die Altstadt': 'Mit der Drohne über Dächer und Türme' };
const TASTEN = [['W A S D', 'Gehen'], ['Umschalt', 'Rennen'], ['Leertaste', 'Springen'], ['Maus', 'Umsehen. Ein Klick fängt den Mauszeiger, Esc gibt ihn frei'], ['E', 'Haustüre öffnen und schliessen'], ['V', 'Ansicht wechseln: von hinten oder aus den Augen'], ['F', 'Drohne starten und landen'], ['M', 'Karte'], ['Esc', 'Menü']];
const PAD = [['Linker Stick', 'Gehen. Hineindrücken oder RT rennt'], ['Rechter Stick', 'Umsehen. Hineindrücken wechselt die Ansicht'], ['A', 'Springen'], ['X', 'Haustüre öffnen und schliessen'], ['Steuerkreuz hoch', 'Drohne'], ['Ansicht-Taste', 'Karte'], ['Start', 'Menü']];
const FINGER = [['Links', 'Steuerkreis zum Gehen. Ganz nach aussen gezogen rennst du'], ['Springen', 'Knopf rechts unten'], ['Türe öffnen', 'Der Knopf erscheint vor einer Haustüre'], ['Rechts wischen', 'Umsehen'], ['Drohne', 'Abheben und landen'], ['Karte', 'Antippen und an einen Ort springen']];
const $ = id => document.getElementById(id);
const uhr = h => `${Math.floor(h % 24)}:${String(Math.round(h % 1 * 60) % 60).padStart(2, '0')}`;

document.title = NAME.join(' '); { const h = $('titel').querySelector('h1'); h.textContent = NAME[0]; h.append(document.createElement('br'), NAME[1]); $('unter').textContent = SPRUCH; }

/** Ladeanzeige: Mit dem Fortschritt wird es Abend. */
export const ladung = (() => {
  const b = [...$('bilder').children], bar = $('bar').firstChild; let hoch = 0; b[0].style.backgroundImage = 'url(data/titel1.webp)'; b[0].classList.add('an');
  return a => { if (a <= hoch) return; hoch = a; bar.style.width = Math.min(100, a * 100) + '%'; $('ltxt').textContent = SAETZE[Math.min(SAETZE.length - 1, Math.floor(a * SAETZE.length))];
    [.22, .5, .76].forEach((s, i) => { const e = b[i + 1]; if (a > s && !e.dataset.da) { e.dataset.da = 1; const m = new Image(); m.onload = () => { e.style.backgroundImage = `url(${m.src})`; e.classList.add('an'); }; m.src = `data/titel${i + 2}.webp`; } }); };
})();

/** Menü über der laufenden Spielwelt. s: { ctl, setTime, reise(ort), beginn(), orte, mobil, tempo } */
export function menue(s) {
  const nav = $('menu'), blatt = $('blatt'), body = document.body.classList; let laeuft = false, zeit = BLICK.zeit, tt, zuletzt = null;
  const knopf = (t, f, k) => { const b = document.createElement('button'); b.textContent = t; b.onclick = f; if (k) b.className = k; return b; };
  const zeigBlatt = (titel, bau) => { zuletzt = document.activeElement; blatt.textContent = ''; const h = document.createElement('h2'); h.textContent = titel; blatt.append(h); bau(blatt); blatt.append(knopf('Zurück', zuBlatt, 'zu')); blatt.hidden = false; blatt.scrollTop = 0; blatt.querySelector('button,input')?.focus({ preventScroll: true }); };
  const zuBlatt = () => { if (blatt.hidden) return false; blatt.hidden = true; if (body.contains('figur')) { body.remove('figur'); s.anproben(false); } zuletzt?.focus?.(); return true; };
  const spielen = ort => { zuBlatt(); if (ort) s.reise(ort); else if (!laeuft) s.beginn(); laeuft = true; s.ctl.menu = false; body.remove('menu'); $('start').style.opacity = 0; setTimeout(() => { if (!s.ctl.menu) $('start').hidden = true; }, 700); document.activeElement?.blur(); };
  const liste = l => e => { const d = document.createElement('dl'); d.className = 'tasten'; for (const [a, b] of l) { const t = document.createElement('dt'), x = document.createElement('dd'); t.textContent = a; x.textContent = b; d.append(t, x); } e.append(d); };
  const regler = (e, id, name, min, max, schritt, wert, text, f) => { const d = document.createElement('div'); d.className = 'regler'; d.innerHTML = `<label for="${id}">${name}</label><input id="${id}" type="range" min="${min}" max="${max}" step="${schritt}"><output></output>`; const i = d.children[1], o = d.children[2]; i.value = wert; o.value = text(wert); i.oninput = () => { o.value = text(+i.value); f(+i.value); }; e.append(d); };
  const merke = (k, v) => { try { localStorage.setItem(k, v); } catch { } };
  const wahl = (e, name, liste, wert, f) => { const d = document.createElement('fieldset'), l = document.createElement('legend'); d.className = 'wahl'; l.textContent = name; d.append(l); for (const [k, t] of liste) { const b = knopf(t, () => { for (const o of d.querySelectorAll('button')) o.setAttribute('aria-pressed', o === b); f(k); }); b.setAttribute('aria-pressed', k === wert); d.append(b); } e.append(d); };
  const LEER = { ober: 'Oberteil', hose: 'Hose', haar: 'Haare', tasche: 'Tasche' };
  const seiten = {
    Figur: e => { const g = s.fig, d = document.createElement('div'), farb = document.createElement('div'); d.className = 'leute'; body.add('figur'); s.anproben(true);
      const farben = () => { farb.textContent = ''; for (const k in LEER) { if (!g.hat(k)) continue; const f = document.createElement('fieldset'), l = document.createElement('legend'); f.className = 'farben'; l.textContent = LEER[k]; f.append(l); g.FARBE[k].forEach((c, i) => { const b = knopf('', () => { g.setze(k, i); for (const o of f.querySelectorAll('button')) o.setAttribute('aria-pressed', o === b); }); b.style.setProperty('--f', '#' + c.getHexString()); b.setAttribute('aria-label', `${LEER[k]} Farbe ${i + 1}`); b.setAttribute('aria-pressed', g.wahl[k] % g.FARBE[k].length === i); f.append(b); }); farb.append(f); } };
      for (const p of g.leute) { const b = knopf(p.name, () => { g.setze('f', p.i); for (const o of d.children) o.setAttribute('aria-pressed', o === b); farben(); }); b.setAttribute('aria-pressed', p.i === g.wahl.f); d.append(b); } e.append(d, farb); farben(); const w = document.createElement('div'); w.className = 'reihe'; w.append(knopf('Zufall', () => { const r = n => Math.floor(Math.random() * n); g.setze('f', g.leute[r(g.leute.length)].i); for (const k in LEER) g.setze(k, r(g.FARBE[k].length)); [...d.children].forEach((o, i) => o.setAttribute('aria-pressed', g.leute[i].i === g.wahl.f)); farben(); })); e.append(w); },
    Orte: e => { const d = document.createElement('div'); d.className = 'orte'; for (const o of s.orte) { const b = knopf(o[0], () => spielen(o)), k = document.createElement('small'); k.textContent = ORTSTEXT[o[0]] || ''; b.append(k); d.append(b); } e.append(d); },
    Steuerung: e => { liste(s.mobil ? FINGER : TASTEN)(e); const h = document.createElement('h3'); h.textContent = 'Gamepad'; e.append(h); liste(PAD)(e); },
    Einstellungen: e => { zeit = s.welt.h % 24; regler(e, 't', 'Tageszeit', 0, 23.9, .1, zeit, uhr, h => { zeit = h; clearTimeout(tt); tt = setTimeout(() => s.setTime(h), 30); }); regler(e, 'laut', 'Lautstärke', 0, 1, .05, s.laut.wert, v => Math.round(v * 100) + ' %', v => { s.laut.wert = v; }); regler(e, 'tempo', s.mobil ? 'Tempo beim Umsehen' : 'Maustempo', .4, 2.2, .1, s.tempo.wert, v => v.toFixed(1) + '×', v => { s.tempo.wert = v; try { localStorage.setItem('tempo', v); } catch { } });
      wahl(e, 'Uhr', [['laeuft', 'Läuft'], ['steht', 'Steht still']], s.welt.lauf ? 'laeuft' : 'steht', v => { s.welt.lauf = v === 'laeuft'; merke('uhr', v); }); wahl(e, 'Wetter', [['auto', 'Wechselt'], ['klar', 'Trocken'], ['regen', 'Regen']], s.welt.wetter, v => { s.welt.wetter = v; merke('wetter', v); });
      if (document.fullscreenEnabled) e.append(knopf('Vollbild', () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }); })); },
    Credits: async e => { const d = document.createElement('div'); e.append(d); try { d.innerHTML = await (await fetch('credits.html')).text(); } catch { d.textContent = 'Die Credits konnten nicht geladen werden.'; } }
  };
  const bau = () => { nav.textContent = ''; nav.append(knopf(laeuft ? 'Weiterspielen' : 'Spielen', () => spielen(), 'los')); for (const k in seiten) nav.append(knopf(k, () => zeigBlatt(k, seiten[k]))); };
  const auf = () => { document.exitPointerLock?.(); bau(); s.ctl.menu = true; body.add('menu'); const e = $('start'); e.hidden = false; e.offsetWidth; e.style.opacity = 1; nav.firstChild.focus({ preventScroll: true }); };
  addEventListener('keydown', e => { if (!s.ctl.menu) return; if (e.code === 'Escape') { if (!zuBlatt() && laeuft) spielen(); e.stopImmediatePropagation(); return; }
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.code]; if (d && !e.target.matches('input')) { const l = [...(blatt.hidden ? nav : blatt).querySelectorAll('button')], i = l.indexOf(document.activeElement); l[(i + d + l.length) % l.length].focus(); e.preventDefault(); } e.stopPropagation(); }, true);
  { let x = null; const o = $('start'); o.addEventListener('pointerdown', e => { if (body.contains('figur') && !blatt.contains(e.target)) x = e.clientX; }); addEventListener('pointermove', e => { if (x !== null) { s.drehen((e.clientX - x) * .012); x = e.clientX; } }); addEventListener('pointerup', () => x = null); }
  $('menuauf').onclick = auf; $('laden').hidden = true; nav.hidden = false; body.remove('laedt'); auf(); setTimeout(() => { body.add('bereit'); setTimeout(() => $('bilder').remove(), 1700); }, 250);
  return { auf, spielen };
}
