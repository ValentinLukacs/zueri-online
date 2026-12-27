// Zurück-Taste und Zurück-Wischen des Geräts: schliesst im Spiel das Oberste, statt die Seite zu verlassen.
/** zu(): schliesst, was offen ist, und sagt, ob etwas zu schliessen war. Das Handy im Spiel führt eigene Einträge darüber (handy.js). */
export function zurueckTaste(zu) {
  let liegt = !!history.state?.zueri; const lege = () => { if (liegt) return; try { history.pushState({ zueri: 1 }, ''); liegt = true; } catch { } };
  addEventListener('pointerup', lege, true); addEventListener('keyup', lege, true);
  addEventListener('popstate', e => { if (e.state?.zueri) { liegt = true; return; } if (!liegt) return; liegt = false; if (zu()) lege(); else history.back(); });
}
