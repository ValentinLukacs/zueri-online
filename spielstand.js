// Was zum Spielstand gehört und bei «Neues Spiel» verschwindet. Einstellungen (Grafik, Ton, Zeit, Wetter, Ansicht, Radio) und Fotos bleiben.
const FORTSCHRITT = ['ort', 'entdeckt', 'geld', 'bussen', 'besitz', 'arbeit', 'auftraege', 'quartierpass', 'motive', 'nachrichten', 'einstieg', 'streife', 'blitzfoto', 'rundi', 'stadt', 'tramdienst', 'heute', 'freizeit', 'brunnen', 'sparen'], FIGUR = ['figur2', 'figur3'], FLAGGE = 'neuesspiel';
const sicher = (f, sonst = null) => { try { return f(); } catch { return sonst; } };

/** Gibt es etwas zum Weiterspielen? */
export const hatStand = () => FORTSCHRITT.some(k => k !== 'einstieg' && sicher(() => localStorage.getItem(k)) !== null);
export const lies = k => sicher(() => JSON.parse(localStorage.getItem(k)));

function loesche(figur) { sicher(() => { for (const k of [...FORTSCHRITT, ...(figur ? FIGUR : []), ...Object.keys(localStorage).filter(k => k.startsWith('hinweis_'))]) localStorage.removeItem(k); }); }
/** Von vorn: Die Seite lädt neu, damit wirklich alles auf Anfang steht. Gelöscht wird erst danach, sonst schriebe das laufende Spiel gleich wieder hinein. */
export function neuesSpiel(figur) { sicher(() => sessionStorage.setItem(FLAGGE, figur ? 'figur' : 'spiel')); loesche(figur); location.reload(); }

/** Nach dem Neuladen: 'spiel' beginnt gleich, 'figur' öffnet zuerst die Figur, null ist ein gewöhnlicher Start */
export const FRISCH = sicher(() => { const v = sessionStorage.getItem(FLAGGE); sessionStorage.removeItem(FLAGGE); if (v) loesche(v === 'figur'); return v; });
