// Gamepad und Knöpfe auf dem Bildschirm. Tastatur, Maus und Steuerkreis liegen in main.js.
const $ = id => document.getElementById(id), TOT = .16;
const roh = v => { const a = Math.abs(v); return a < TOT ? 0 : Math.sign(v) * ((a - TOT) / (1 - TOT)); };

export function eingaben({ menue, ctl, karte, drohne }) {
  const h = { rand: false, hops: false, hupe: false, da: false, lies, tuer: null }, NICHTS = { x: 0, y: 0, renn: false, hoch: false, tun: false, sicht: false }; let vor = [], renn = false;
  const neu = (p, i) => !!p.buttons[i]?.pressed && !vor[i];
  const taste = c => (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { code: c, key: c, bubbles: true, cancelable: true }));
  const pad = () => { for (const p of navigator.getGamepads?.() || []) if (p?.connected && p.mapping === 'standard') return p; return null; };
  /** einmal je Bild im Spiel. Linker Stick gehen, rechter umsehen, A springen, X Türe, L3 oder RT rennen, R3 Ansicht, Start Menü */
  function lies(dt, look) { const p = pad(); if (!p) { h.da = false; return NICHTS; } h.da = true; const [ax, ay, bx, by] = p.axes, l = Math.hypot(ax, ay), k = l > TOT ? Math.min(1, (l - TOT) / (1 - TOT)) / l : 0, d = Math.min(dt, .05) * 640, q = v => { const r = roh(v); return r * (.35 + .65 * Math.abs(r)); };
    if (bx || by) look(q(bx) * d, q(by) * d * .7, .0052); if (neu(p, 10)) renn = !renn; if (l < .5) renn = false; if (Math.hypot(ax, ay, bx, by) > .3) ctl.idle = false;
    const o = { x: ax * k, y: ay * k, renn: renn || (p.buttons[7]?.value || 0) > .4, hoch: !!p.buttons[0]?.pressed, tun: neu(p, 2), sicht: neu(p, 11), gas: p.buttons[7]?.value || 0, brems: p.buttons[6]?.value || 0, hupe: !!p.buttons[1]?.pressed }; const start = neu(p, 9), kt = neu(p, 8), dr = neu(p, 12); o.geste = neu(p, 13); o.ja = neu(p, 0); o.ypsilon = neu(p, 3); o.kreuz = [neu(p, 15) ? 1 : neu(p, 14) ? -1 : 0, neu(p, 13) ? 1 : neu(p, 12) ? -1 : 0]; o.wahl = neu(p, 15) ? 1 : neu(p, 14) ? -1 : 0; vor = p.buttons.map(b => b.pressed); if (start) menue()?.auf?.(); else if (kt) karte(); else if (dr && !h.sperre) drohne(); return o; }
  // Im Menü: Steuerkreuz oder Stick wählt, A bestätigt, B geht zurück
  let warte = 0; setInterval(() => { if (!ctl.menu || document.hidden) return; const p = pad(); if (!p) return; const y = p.buttons[12]?.pressed ? -1 : p.buttons[13]?.pressed ? 1 : Math.abs(p.axes[1]) > .6 ? Math.sign(p.axes[1]) : 0, x = p.buttons[14]?.pressed ? -1 : p.buttons[15]?.pressed ? 1 : Math.abs(p.axes[0]) > .6 ? Math.sign(p.axes[0]) : 0, e = document.activeElement;
    if (warte > 0) warte--; if (!x && !y) warte = 0; else if (!warte) { warte = 5; if (x && e?.matches?.('input[type=range]')) { x > 0 ? e.stepUp() : e.stepDown(); e.dispatchEvent(new Event('input')); } else taste(y > 0 || (!y && x > 0) ? 'ArrowDown' : 'ArrowUp'); }
    if (document.body.classList.contains('figur') && Math.abs(p.axes[2]) > .3) taste(p.axes[2] < 0 ? 'ArrowLeft' : 'ArrowRight'); const a = neu(p, 0), b = neu(p, 1) || neu(p, 9); vor = p.buttons.map(q => q.pressed); if (a && e?.click) e.click(); else if (b) taste('Escape'); }, 45);
  const k = $('hops'); k.onpointerdown = e => { h.hops = true; ctl.idle = false; k.setPointerCapture(e.pointerId); }; k.onpointerup = k.onpointercancel = () => h.hops = false;
  const hu = $('hupe'); hu.onpointerdown = e => { h.hupe = true; hu.setPointerCapture(e.pointerId); }; hu.onpointerup = hu.onpointercancel = () => h.hupe = false;
  return h;
}
