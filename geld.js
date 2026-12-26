// Der Geldbeutel: Franken in Rappen gezählt, bleibt auf dem Gerät. Anzeige oben links neben den Knöpfen, sichtbar bei der Arbeit, an Ständen und wenn sich etwas ändert.
// Später zählt der Server; bis dahin ist das hier die einzige Stelle, die den Stand ändert.
export const START = 2000;
/** 1250 → «12.50», ganze Franken «12.–» */
export const franken = r => { const a = Math.abs(Math.round(r / 5) * 5); return (r < 0 ? '−' : '') + String(Math.floor(a / 100)).replace(/\B(?=(\d{3})+$)/g, '’') + '.' + (a % 100 ? String(a % 100).padStart(2, '0') : '–'); };
const gut = z => Number.isInteger(z) && z >= 0 && z < 1e9;

export function geldbeutel({ ton }) {
  let stand = START; try { const v = JSON.parse(localStorage.getItem('geld')); if (gut(v)) stand = v; } catch { }
  const e = document.getElementById('geld'), zahl = e.querySelector('b'), dazu = e.querySelector('i'); let bis = 0, halten = false, gezeigt = stand, t = 0;
  const merke = () => { try { localStorage.setItem('geld', JSON.stringify(stand)); } catch { } }, schreib = () => { const s = 'Fr. ' + franken(gezeigt); if (zahl.textContent !== s) zahl.textContent = s; };
  function klirr(n) { for (let i = 0; i < n; i++) setTimeout(() => ton()?.muenze?.(i), i * 75); }
  function aendere(d) { stand += d; merke(); bis = 5; dazu.textContent = (d > 0 ? '+' : '−') + franken(Math.abs(d)); dazu.className = ''; void dazu.offsetWidth; dazu.className = d > 0 ? 'plus' : 'minus'; klirr(d > 0 ? Math.min(5, 2 + Math.floor(d / 800)) : 1); }
  let offen = 0; try { const v = JSON.parse(localStorage.getItem('bussen')); if (gut(v)) offen = v; } catch { } const schulde = v => { offen = Math.max(0, v); try { localStorage.setItem('bussen', JSON.stringify(offen)); } catch { } };
  schreib();
  return {
    get stand() { return stand; }, verdiene(r) { r = Math.round(r / 5) * 5; if (r > 0) aendere(r); if (r > 0 && offen > 0) { const t = Math.min(offen, Math.round(r / 10) * 5, stand); schulde(offen - t); setTimeout(() => { if (t <= stand) aendere(-t); }, 1500); } return r; },
    /** Busse: nimmt, was da ist. Der Rest geht je zur Hälfte von späteren Einnahmen ab. Gibt den Rest zurück */
    busse(r) { r = Math.round(r / 5) * 5; const t = Math.min(r, stand); if (t > 0) aendere(-t); schulde(offen + r - t); return r - t; }, get offen() { return offen; },
    /** true: bezahlt. false: reicht nicht, nichts geschieht */
    zahle(r) { r = Math.round(r / 5) * 5; if (r > stand) { bis = 4; e.classList.remove('leer'); void e.offsetWidth; e.classList.add('leer'); return false; } if (r > 0) aendere(-r); return true; },
    /** Anzeige offen halten, solange es um Geld geht */
    zeige(an) { halten = an; },
    step(dt, still) { if (bis > 0) bis -= dt; if (gezeigt !== stand) { t += dt; const d = stand - gezeigt; gezeigt = Math.abs(d) < 60 ? stand : gezeigt + Math.round(d * Math.min(1, dt * 7) / 5) * 5 || stand; schreib(); } const an = !still && (halten || bis > 0); if (e.classList.contains('an') !== an) e.classList.toggle('an', an); }
  };
}
