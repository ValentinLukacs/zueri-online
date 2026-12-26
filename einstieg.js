// Die ersten Minuten: Nadja führt neue Spieler übers Handy. Jeder Schritt merkt selbst, dass er erledigt ist, auch wenn man ihn vorzieht.
// Ziel: ohne Erklärung in zwei Minuten auf dem ersten Velo. Überspringen geht jederzeit.
/** w: { pos, ctl, auf, handy, fz(), raum(), hinweis(text, sek), mobil, pad(), geld, ziele, velo(), karteNeu() } */
export function einstieg(w) {
  const lies = () => { try { return JSON.parse(localStorage.getItem('einstieg')); } catch { return null; } }, merke = v => { try { localStorage.setItem('einstieg', JSON.stringify(v)); } catch { } };
  const alt = ['ort', 'auftraege', 'arbeit', 'besitz', 'quartierpass'].some(k => { try { return localStorage.getItem(k); } catch { return false; } });
  let s = lies(); if (typeof s !== 'number') { s = alt ? 99 : 0; merke(s); } if (s > 0 && s < 99) s = Math.min(s, 2);
  let an = false, t = 0, weit = 0, dreh = 0, px = 0, pz = 0, py = 0, gegruesst = false;
  const taste = (tast, pad, finger) => w.mobil ? finger : w.pad() ? pad : tast, B = x => `<b>${x}</b>`;
  const S = [
    { t: 'Willkommen in Zürich', s: 'Geh ein paar Schritte und schau dich um.', h: () => taste(`${B('W A S D')} gehen, ${B('Maus ziehen')} umsehen, ${B('Umschalt')} rennen`, `${B('Linker Stick')} gehen, ${B('rechter Stick')} umsehen`, 'Links am Kreis ziehen zum Gehen, rechts wischen zum Umsehen'),
      los() { weit = dreh = 0; px = w.pos.x; pz = w.pos.z; py = w.ctl.yaw; }, da: () => weit > 5 && (dreh > .5 || weit > 14) },
    { t: 'Dein Handy brummt', s: 'Lies, was Nadja schreibt.', h: () => taste(`${B('T')} öffnet dein Handy`, `${B('Kreuz links')} öffnet dein Handy`, 'Oben auf «Handy» tippen'),
      los() { w.handy.schreibt('nadja', 'Hoi! Bisch guet aacho? S Velo han ich dir parat gstellt, es isch grad i de Nöchi. Nimms und chum uf en Kafi, am Limmatquai.', [['Weg zum Velo', 'ziel', 'velo'], ['Ich kenne mich aus', 'ruf', 'ende']], 'start1'); }, da: () => w.handy.gelesen('start1') && !w.handy.offen },
    { t: 'Nimm das Velo', s: 'Folge der Linie auf der Karte. Beim Velo steigst du auf.', h: () => taste(`Beim Velo: ${B('E')} steigt auf`, `Beim Velo: ${B('X')} steigt auf`, 'Beim Velo erscheint rechts ein Knopf'),
      ziel: 'velo', da: () => !!w.fz()?.an },
    { t: 'Kafi mit Nadja', s: 'Fahr zum Café, steig vor der Türe ab und geh hinein.', ziel: 'cafe', da: () => w.raum()?.drin?.n === 'cafe' || w.raum()?.drin === 'cafe' },
    { t: 'Kafi mit Nadja', s: 'Bestell dir etwas an der Theke.', los() { w.handy.schreibt('nadja', 'Mist, mis Tram isch scho da gsi. De Kafi gaht uf mich, ich han dir Fr. 10.– gschickt. Bestell dir öppis Guets!', null, 'start2') && w.geld.verdiene(1000); stand = w.geld.stand; }, da: () => { const n = w.geld.stand; if (n < stand - 100) return true; stand = Math.max(stand, n); return false; } }
  ]; let stand = 0;
  const zeigt = () => { const q = S[s]; w.auf.fuehre({ t: q.t, s: q.s, ziel: q.ziel ? w.ziele[q.ziel]?.() : null, ruhe: q.ziel === 'velo' }); };
  function los(n) { s = n; merke(s); t = 0; if (!S[s]) { ende(true); return; } an = true; S[s].los?.(); zeigt(); const h = S[s].h?.(); if (h) w.hinweis(h, 14); knopf.hidden = false; }
  function ende(geschafft) { an = false; s = 99; merke(99); w.auf.fuehre(null); knopf.hidden = true; if (geschafft) setTimeout(() => w.handy.schreibt('nadja', 'So, jetzt chasch d Stadt sälber entdecke. Wer Hilf bruucht, staht uf em Handy under «Aufträge». Und lueg emal i dini Wohnig, de Schlüssel passt.', [['Aufträge ansehen', 'app', 'Aufträge'], ['Weg zur Wohnung', 'ziel', 'wohnung']], 'start3'), 2500); else w.handy.schreibt('nadja', 'Alles klar, du findsch dich zrächt. Mäld dich, wenn du Luscht uf en Kafi häsch!', [['Aufträge ansehen', 'app', 'Aufträge']], 'start3'); }
  const knopf = document.createElement('button'); knopf.id = 'ueber'; knopf.textContent = 'Einstieg überspringen'; knopf.hidden = true; knopf.onclick = () => ende(false); document.getElementById('hud').append(knopf);
  function step(dt) {
    if (w.ctl.menu) { knopf.hidden = true; return; } if (!an) { if (s < 99) { if ((t += dt) > 1.2) los(s); return; } if (!gegruesst && alt && (t += dt) > 12 && !w.handy.hat('neu37')) { gegruesst = true; w.handy.schreibt('nadja', 'Hoi! Häsch gseh, dis Handy cha jetzt meh: Charte, Fötteli, Radio. Und im Auto lauft Musig.', [['Radio wählen', 'app', 'Radio'], ['Fotos ansehen', 'app', 'Fotos']], 'neu37'); } return; }
    t += dt; knopf.hidden = w.ctl.fly || w.handy.offen || w.handy.kamera.an; { const k = document.getElementById('auftrag'), y = (k.hidden ? 58 : k.offsetTop + k.offsetHeight) + 8; if (y !== oben) knopf.style.top = (oben = y) + 'px'; } const d = Math.hypot(w.pos.x - px, w.pos.z - pz); if (d < 3) weit += d; dreh += Math.abs(Math.atan2(Math.sin(w.ctl.yaw - py), Math.cos(w.ctl.yaw - py))); px = w.pos.x; pz = w.pos.z; py = w.ctl.yaw;
    if (w.auf.rede) return; const e = w.auf.eigen; if (w.auf.z.laufend || w.auf.gast?.an || e && e.name !== 'Dein Velo') { ende(false); if (e) w.auf.setzeZiel(e); return; } // wer selbst etwas vorhat, braucht keine Führung
    let n = s; for (let i = S.length - 1; i > s; i--) if (i === 2 || i === 3) if (S[i].da()) { n = i; break; } if (n !== s) { los(n + 1); return; } if (t > .4 && S[s].da()) { los(s + 1); return; }
    if (t > 25 && S[s].h && !w.handy.offen) { t = 1; w.hinweis(S[s].h(), 8); } if (S[s].ziel && (takt -= dt) <= 0) { takt = 1; zeigt(); } }
  let takt = 0, oben = 0;
  return { step, get an() { return an; }, get s() { return s; }, ende: () => an && ende(false), nochmals() { w.handy.vergiss?.(['start1', 'start2', 'start3']); s = 0; merke(0); t = 0; an = false; } };
}
