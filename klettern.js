// Bewegungen am Geländer und am Ufer als Schlüsselbilder: Hände und Füsse haben feste Griffe und Tritte, dazwischen läuft alles weich.
// Ohne Bild. Gerechnet im Rahmen der Kante: x voraus (übers Geländer, aufs Land), y hoch, z rechts, 0/0 ist die Kante, in Metern.
// Werte je Bild: b Becken, neig Neigung nach vorn, krumm, kopf, rolle; je Seite (links, rechts) H Hand [x, y, z] mit hw (1 = fest), F Knöchel [x, y, z] mit fw und fn (Spitze hoch); sonst Winkel wie in haltung.js
const GRUND = { bx: 0, by: 0, bz: 0, neig: 0, krumm: 0, kopf: .1, rolle: 0, gier: 0 }, SEITE = { hx: 0, hy: 0, hz: 0, hw: 0, griff: 1, arm: .1, ab: .15, ell: .2, fx: 0, fy: 0, fz: 0, fn: 0, fw: 0, hueft: 0, knie: .1, fuss: .3, spreiz: 0, fd: 0, kp: 0 };
const G = Object.keys(GRUND), S = Object.keys(SEITE), N = G.length + 2 * S.length, NAME = [...G, ...S.map(k => k + 0), ...S.map(k => k + 1)], NR = Object.fromEntries(NAME.map((k, i) => [k, i]));
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), sanft = u => u * u * (3 - 2 * u);

/** Schlüsselbilder [Zeit, Werte]: fehlende Werte gelten weiter. Dazwischen kubisch ohne Überschwingen; gibt (t) → Zahlenreihe */
export function spur(K) {
  let v = new Float64Array(N); for (const k of G) v[NR[k]] = GRUND[k]; for (const k of S) v[NR[k + 0]] = v[NR[k + 1]] = SEITE[k];
  const T = [], W = []; for (const [t, q] of K) { v = v.slice(); for (const k in q) if (NR[k] !== undefined) v[NR[k]] = q[k]; else for (const s of [0, 1]) v[NR[k + s]] = Array.isArray(q[k]) ? q[k][s] : q[k]; T.push(t); W.push(v); }
  const n = T.length, M = W.map(() => new Float64Array(N)); for (let i = 1; i < n - 1; i++) for (let j = 0; j < N; j++) { const a = (W[i][j] - W[i - 1][j]) / (T[i] - T[i - 1]), b = (W[i + 1][j] - W[i][j]) / (T[i + 1] - T[i]); M[i][j] = a * b <= 0 ? 0 : 2 * a * b / (a + b); }
  const f = (t, aus = new Float64Array(N)) => { t = klemm(0, T[n - 1], t); let i = 0; while (i < n - 2 && t > T[i + 1]) i++; const h = T[i + 1] - T[i], u = (t - T[i]) / h, a = (1 + 2 * u) * (1 - u) * (1 - u), b = u * (1 - u) * (1 - u) * h, c = u * u * (3 - 2 * u), d = u * u * (u - 1) * h; for (let j = 0; j < N; j++) aus[j] = a * W[i][j] + b * M[i][j] + c * W[i + 1][j] + d * M[i + 1][j]; return aus; };
  f.ende = T[n - 1]; return f;
}
export const feld = NR;

/** Aufs Geländer: Griff, Schwung, Aufstützen, ein Fuss, der andere, aufrichten. h Höhe der Oberkante, B Hüfthöhe, k Höhe des Knöchels über der Sohle, d Abstand beim Start */
export function hinauf(h, B, k, d = .44) {
  const g = B / .95, y = h + .035, t = h + k; return spur([
    [0, { bx: -d, by: B, fx: -d - .02, fy: k, fz: [-.13, .13], fw: 1, hx: -.05, hy: y, hz: [-.25, .25], arm: .1, ab: .12 }],
    [.28, { bx: -d + .03, by: B - .05, neig: .26, kopf: .28, hw: 1 }],
    [.50, { bx: -d + .01, by: B - .24, neig: .36, kopf: -.05, fn: -.15 }],
    [.70, { bx: -d + .05, by: Math.min(h - .08, B + .12), neig: .42, fy: [k + .14, k + .22], fn: -.75, fx: [-d, -d] }],
    [.92, { bx: -.33, by: h + .16 * g, neig: .62, kopf: -.1, fx: [-.52, -.50], fy: [h - .58, h - .30], fn: [-.7, -.3], fz: [-.1, .15] }],
    [1.06, { bx: -.34, by: h + .25 * g, neig: .74, fx: [-.52, -.34], fy: [h - .54, h + .11], fn: [-.7, .15] }],
    [1.22, { bx: -.32, by: h + .27 * g, neig: .92, fx: [-.46, -.07], fy: [h - .36, t], fn: [-.5, 0] }],
    [1.38, { bx: -.30, by: h + .29 * g, neig: 1.06, fx: [-.34, -.07], fy: [h + .12, t], fn: [.1, 0] }],
    [1.54, { bx: -.27, by: h + .30 * g, neig: 1.10, kopf: -.45, fx: -.07, fy: t, fn: 0, fz: [-.12, .13], hw: 1 }],
    [1.80, { bx: -.12, by: h + .58 * g, neig: .66, kopf: -.1, hw: 0, arm: [.9, 1.0], ab: .75, ell: .35 }],
    [2.10, { bx: -.01, by: h + B - .05, neig: .07, kopf: .28, arm: [.35, .45], ab: 1.12, ell: .22 }],
    [2.30, { bx: 0, by: h + B - .03, neig: .03, kopf: .32, arm: .3, ab: 1.0 }]]);
}
/** Oben stehen und balancieren: t läuft weiter. Ergänzt das letzte Bild von hinauf */
export function wackeln(v, t, stark = 1) { const s = Math.sin, a = (s(t * 2.1) + .6 * s(t * 3.7 + 1)) * stark; v[NR.bz] += a * .022; v[NR.rolle] += a * .035; v[NR.by] -= (.02 + .012 * s(t * 1.7)) * stark; v[NR.bx] += s(t * 1.3) * .012 * stark; v[NR.ab0] += a * .24 + s(t * 2.9) * .06 * stark; v[NR.ab1] += -a * .24 + s(t * 2.9 + 2) * .06 * stark; v[NR.arm0] += s(t * 1.9) * .12 * stark; v[NR.arm1] -= s(t * 1.9 + .6) * .12 * stark; return v; }
/** Ausholen und Abdrücken. kopf: mit dem Kopf voran. Am Ende fliegt die Figur mit dem Becken bei [.22, h + B + .05] los */
export function absprung(h, B, k, kopf, boden) {
  const t = h + k; return spur([
    [0, { bx: 0, by: h + B - .03, neig: .03, kopf: .3, fx: -.07, fy: t, fz: [-.12, .13], fw: 1, arm: boden ? .1 : .3, ab: boden ? .15 : 1.0, ell: .2 }],
    [.15, { bx: -.05, by: h + B - .30, neig: .55, kopf: -.25, arm: -1.0, ab: .32, ell: .15 }],
    [.20, { bx: -.01, by: h + B - .29, neig: .58, kopf: -.3, arm: -.75 }],
    [.34, { bx: .20, by: h + B + .09, neig: kopf ? .62 : .26, kopf: kopf ? .1 : -.1, arm: kopf ? 2.5 : 2.2, ab: kopf ? .1 : .45, fx: -.02, fy: t + .11, fn: -.95 }]]);
}
/** Aus dem Wasser über eine Kante, e über dem Wasserspiegel: fassen, eintauchen, hochstemmen, Fuss setzen, aufstehen. y 0 ist der Wasserspiegel. klettert: kommt von der Wand, beginnt ohne Schwung */
export function stemmen(e, B, k, klettert) {
  const g = B / .95, y = e + .03, t = e + k, tief = klettert ? e - .78 : -.30, los = { bx: -.40, by: tief, neig: .12, kopf: -.3, hx: .05, hy: y, hz: [-.26, .26], hw: klettert ? 1 : 0, arm: 1.3, ab: .3, ell: .5, hueft: [.5, .3], knie: [.9, .6], fuss: .6, fx: -.12, fy: e - 1.2, fz: [-.13, .13], fw: 0 };
  return spur([[0, los],
    [.30, { bx: -.38, by: klettert ? tief : Math.max(-.34, e - .80), hw: 1, neig: .1, hueft: [.9, .9], knie: [1.5, 1.5], spreiz: .35 }],
    [.50, { bx: -.35, by: klettert ? tief : Math.max(-.48, e - .78), neig: .06, hueft: [1.0, .9], knie: [1.7, 1.6] }],
    [.74, { bx: -.34, by: (Math.max(-.48, e - .78) + e + .14) / 2, neig: .3, hueft: .12, knie: .2, spreiz: .08, fuss: .8 }],
    [1.00, { bx: -.27, by: e + .15 * g, neig: .62, kopf: -.25, hueft: [.1, .5], knie: [.35, 1.1], fx: [-.5, -.42], fy: [e - .55, e - .2] }],
    [1.16, { bx: -.27, by: e + .24 * g, neig: .78, fw: [0, 1], fx: [-.5, -.24], fy: [e - .5, e + .17], fn: [-.5, .2], fz: [-.13, .18] }],
    [1.34, { bx: -.20, by: e + .29 * g, neig: 1.0, fx: [-.5, .10], fy: [e - .4, t], fn: [-.5, 0], hueft: [.5, .5], knie: [.9, 1.1] }],
    [1.52, { bx: -.10, by: e + .33 * g, neig: 1.14, fw: 1, fx: [-.22, .10], fy: [e + .15, t], fn: [.1, 0], hw: [.5, 1] }],
    [1.72, { bx: .10, by: e + .52 * g, neig: .78, fx: [.26, .10], fy: t, fn: 0, hw: [0, .9], arm: [.9, 1.0], ab: .3, ell: .5 }],
    [1.95, { bx: .19, by: e + .78 * g, neig: .42, hw: 0, arm: [.3, .5], ab: .25, ell: .4, kopf: 0 }],
    [2.20, { bx: .22, by: e + B - .02, neig: .03, kopf: .05, arm: .1, ab: .14, ell: .2, fx: [.25, .17] }]]);
}
const STUFE = .34;
/** An der Mauer oder Leiter hinauf: y Höhe des Beckens über dem Wasser. Hände und Füsse greifen abwechselnd eine Stufe höher */
export function wand(y, e, k, aus = new Float64Array(N)) {
  for (const q of G) aus[NR[q]] = GRUND[q]; const c = y / STUFE, set = (n, s, v) => { aus[NR[n + s]] = v; };
  for (const s of [0, 1]) { for (const q of S) set(q, s, SEITE[q]); const schritt = o => { const u = (c + o) / 2, n = Math.floor(u), r = u - n; return (n + sanft(klemm(0, 1, (r - .25) / .5))) * 2 - o, [(n + sanft(klemm(0, 1, (r - .25) / .5))) * 2 - o, r > .25 && r < .75 ? Math.sin((r - .25) * 2 * Math.PI) : 0]; }, [hn, hl] = schritt(s), [fn, fl] = schritt(1 - s), v = s ? 1 : -1;
    const hy = Math.min(hn * STUFE + .84, e + .03), oben = klemm(0, 1, (hy - (e - .25)) / .25); set('hx', s, (-.06 - hl * .09) * (1 - oben) + .05 * oben); set('hy', s, hy); set('hz', s, v * .27); set('hw', s, 1); set('fx', s, -.17 - fl * .12); set('fy', s, fn * STUFE - .62); set('fz', s, v * .13); set('fn', s, .25); set('fw', s, 1); }
  const a = Math.sin(c * Math.PI); aus[NR.bx] = -.42; aus[NR.by] = y; aus[NR.bz] = a * .03; aus[NR.rolle] = a * .05; aus[NR.neig] = .10; aus[NR.kopf] = -.35; return aus;
}
