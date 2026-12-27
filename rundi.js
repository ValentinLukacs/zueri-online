// Rundis: vier Strecken gegen die eigene Zeit, je eine für Auto, Velo, Töffli und Boot. Regeln ohne Bild, prüfbar mit node; Tore und Geist stehen in rennen.js.
// Zu mehreren später: Die Zeit misst der Server ab Start, jede Person sieht die Geister der anderen.
/** art: Fahrzeug, tore: Mitte je Tor, weit: halber Durchlass in m, zeiten: Gold, Silber, Bronze in Sekunden (aus Testfahrten, siehe pakete/paket-50.md) */
export const RUNDI = [
  { id: 'quai', name: 'Quai-Rundi', art: 'auto', was: 'ein Auto', weit: 6.5, text: 'Der Sihl entlang, über den Bürkliplatz und die Quaibrücke ans Utoquai. Die Strecke ist bewilligt, sogar von der Polizei.', zeiten: [130, 150, 180], tore: [[-453.6, -49.5], [-563.6, -3.1], [-570.1, 106.3], [-486.2, 205.3], [-390.6, 291.9], [-292.9, 378.3], [-227.5, 478.9], [-163.3, 580.3], [-114.0, 641.9], [-6.5, 633.1], [117.9, 599.5], [206.2, 600.1], [247.0, 670.1], [278.6, 765.0], [323.6, 876.3]] },
  { id: 'chopf', name: 'Chopfstei-Klassiker', art: 'velo', was: 'ein Velo', weit: 3.4, text: 'Mit dem Velo vom Münsterhof über die Münsterbrücke und durchs ganze Niederdorf. Es rüttelt.', zeiten: [88, 102, 125], tore: [[-20, 230], [-49, 243], [-22, 275], [24, 278], [63, 266], [94, 231], [83, 164], [90, 125], [74, 73], [89, 28], [103, 21], [70, 8], [62, -49], [62, -108]] },
  { id: 'toeffli', name: 'Töffli-Rundi', art: 'toeffli', was: 'das Töffli', weit: 5.5, text: 'Eine Runde durchs Wollihood und zurück an den See. Frisiert wird nicht. Ehrlich.', zeiten: [160, 180, 210], tore: [[-462.1, 3209.6], [-535.3, 3150.3], [-578.2, 3064.8], [-606.5, 2976.3], [-631.0, 2883.5], [-646.9, 2788.9], [-661.9, 2694.0], [-677.0, 2599.2], [-708.1, 2571.4], [-747.4, 2658.8], [-730.9, 2750.5], [-681.0, 2800.6], [-638.8, 2858.9], [-616.9, 2952.2], [-601.6, 3045.2], [-556.0, 3124.5], [-493.6, 3196.4], [-462.1, 3209.6]] },
  { id: 'see', name: 'See-Rundi', art: 'boot', was: 'ein Motorboot', weit: 9, text: 'Vor der Roten Fabrik um die Tore im See. Wer die eigene Welle schneidet, verliert Schwung.', zeiten: [105, 118, 140], tore: [[-190, 3150], [-120, 3000], [-230, 2850], [-90, 2860], [-40, 2950], [60, 3100], [-60, 3200], [-190, 3150]] }];
export const MEDAILLE = ['Gold', 'Silber', 'Bronze'], PREIS = [5000, 2500, 1000];
export const zeit = s => { const n = Math.floor(s * 10 + 1e-6), m = Math.floor(n / 600), r = n % 600; return `${m}:${r < 100 ? '0' : ''}${(r / 10).toFixed(1)}`; };
export const medaille = (r, s) => { const i = r.zeiten.findIndex(z => s <= z); return i < 0 ? 3 : i; };
export const passt = (r, q) => !!q && (r.art === 'toeffli' ? !!q.tf : q.art === r.art && !q.tf);
/** Liest Bestzeiten und wirft weg, was nicht stimmt */
export function lade(v) { const o = {}; for (const r of RUNDI) { const q = v?.[r.id]; if (q && q.zeit > 5 && q.zeit < 3600 && Array.isArray(q.teil) && q.teil.length === r.tore.length - 1) o[r.id] = { zeit: q.zeit, teil: q.teil, spur: Array.isArray(q.spur) && q.spur.length % 4 === 0 ? q.spur : [], med: Math.min(3, Math.max(0, q.med | 0)), typ: q.typ }; } return o; }
/** Schneidet der Weg von a nach b den Kreis um das Tor? */
export function durch(tor, w, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1e-9, k = Math.max(0, Math.min(1, ((tor[0] - ax) * dx + (tor[1] - az) * dz) / l)); return Math.hypot(ax + dx * k - tor[0], az + dz * k - tor[1]) < w; }
/** Eine Fahrt. step gibt zurück: 'los', 'tor', 'ziel', 'weg' (zu weit ab), sonst null */
export function fahrt(r, best) {
  const f = { r, phase: 'warten', bis: 3, t: 0, tor: 1, teil: [], spur: [], diff: null, ab: 0 }; let sp = 0;
  f.step = (dt, x, y, z, a, px, pz) => {
    if (f.phase === 'warten') { f.bis -= dt; if (f.bis > 0) return null; f.phase = 'faehrt'; return 'los'; } if (f.phase !== 'faehrt') return null;
    f.t += dt; if ((sp -= dt) <= 0 && f.spur.length < 9600) { sp += .25; f.spur.push(Math.round(x * 10), Math.round(y * 100), Math.round(z * 10), Math.round(a * 100)); }
    const T = r.tore[f.tor]; if (durch(T, r.weit, px, pz, x, z)) { f.teil.push(+f.t.toFixed(2)); f.diff = best ? f.t - best.teil[f.tor - 1] : null; f.tor++; f.ab = 0; if (f.tor === r.tore.length) { f.phase = 'ziel'; return 'ziel'; } return 'tor'; }
    const v = r.tore[f.tor - 1], l = Math.hypot(T[0] - v[0], T[1] - v[1]); f.ab = Math.hypot(T[0] - x, T[1] - z) > l + 90 ? f.ab + dt : 0; if (f.ab > 6) { f.phase = 'weg'; return 'weg'; } return null; };
  return f; }
/** Wo war die Bestfahrt zur Zeit t? [x, y, z, Winkel] oder null */
export function geist(s, t) { const i = Math.floor(t / .25), k = t / .25 - i; if (!s?.length || i * 4 + 7 >= s.length) return null; const a = i * 4, m = j => s[a + j] + (s[a + 4 + j] - s[a + j]) * k; let w = (s[a + 7] - s[a + 3]) / 100; w = Math.atan2(Math.sin(w), Math.cos(w)); return [m(0) / 10, m(1) / 100, m(2) / 10, s[a + 3] / 100 + w * k]; }
