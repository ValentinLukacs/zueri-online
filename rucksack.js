// Rucksack nach Mass: Die Träger liegen gespannt auf dem Körper wie ein Band, darum folgen sie der äusseren Hülle von Rücken, Schulter und Brust.
// Dieselbe Rechnung für die eigene Figur (eigen.js) und beim Packen der Passanten (bau/leute.py ruft diese Datei mit node auf).
const RUECKEN = 9, ACHSEL = { '-1': 11, 1: 14 };
/** Äussere Hülle von Punkten [a, b], gegen den Uhrzeigersinn */
function huelle(P) {
  const Q = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), kreuz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const halb = L => { const o = []; for (const p of L) { while (o.length > 1 && kreuz(o[o.length - 2], o[o.length - 1], p) <= 0) o.pop(); o.push(p); } o.pop(); return o; };
  return [...halb(Q), ...halb(Q.reverse())];
}
/** Punkt der Hülle in Richtung w, vom Mittelpunkt m aus */
function strahl(H, m, w) {
  const c = Math.cos(w), s = Math.sin(w); let best = 0;
  for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length], ax = a[0] - m[0], ay = a[1] - m[1], ex = b[0] - a[0], ey = b[1] - a[1], d = c * ey - s * ex; if (Math.abs(d) < 1e-9) continue; const t = (ax * ey - ay * ex) / d, u = (ax * s - ay * c) / d; if (u >= -1e-6 && u <= 1 + 1e-6 && t > best) best = t; }
  return [m[0] + c * best, m[1] + s * best];
}
const glatt = (L, n, fest = 1) => { for (let k = 0; k < n; k++) L = L.map((p, i) => i < fest || i >= L.length - fest ? p : p.map((v, a) => (L[i - 1][a] + 2 * v + L[i + 1][a]) / 4)); return L; };
const kreuz3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, punkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** B: Punkte des Rumpfs ohne Arme und Kopf [x vorn, y oben, z seitlich]; schulter, huefte: Höhen; fern: nur der Sack.
 *  Ergibt Dreiecke als { pos, no, ix, gw } (je Ecke 3, 3, 4, 4 Werte) */
export function rucksack(B, schulter, huefte, fern = false) {
  const aus = { pos: [], no: [], ix: [], gw: [] };
  const ecke = (p, n, w) => { aus.pos.push(...p); aus.no.push(...n); const k = Object.entries(w).filter(e => e[1] > .02), s = k.reduce((m, e) => m + e[1], 0); for (let i = 0; i < 4; i++) { aus.ix.push(k[i] ? +k[i][0] : 0); aus.gw.push(k[i] ? k[i][1] / s : 0); } };
  /** Fläche aus Ringen; Normalen aus den Nachbarn, Knick an harten Kanten über doppelte Punkte */
  const flaeche = (R, gewicht) => {
    const n = R.length, m = R[0].length, N = R.map((r, i) => r.map((p, j) => { const a = R[Math.max(0, i - 1)][j], b = R[Math.min(n - 1, i + 1)][j], c = r[(j + m - 1) % m], d = r[(j + 1) % m]; return norm(kreuz3([0, 1, 2].map(k => d[k] - c[k]), [0, 1, 2].map(k => b[k] - a[k]))); }));
    const mitte = r => [0, 1, 2].map(a => r.reduce((s, p) => s + p[a], 0) / m); let gegen = 0; R.forEach((r, i) => { const c = mitte(r); r.forEach((p, j) => { gegen += punkt(N[i][j], [0, 1, 2].map(a => p[a] - c[a])); }); }); const s = gegen < 0 ? -1 : 1;
    const v = (i, j) => ecke(R[i][j % m], N[i][j % m].map(q => q * s), gewicht(R[i][j % m]));
    for (let i = 0; i + 1 < n; i++) for (let j = 0; j < m; j++) for (const [a, b] of s > 0 ? [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]] : [[0, 0], [1, 1], [0, 1], [0, 0], [1, 0], [1, 1]]) v(i + a, j + b);
  };
  const L = schulter - huefte, oben = schulter + .015, unten = Math.max(huefte + .02, oben - .47), starr = () => ({ [RUECKEN]: 1 });
  let ruecken = 9; for (const p of B) if (p[1] > unten + .05 && p[1] < oben - .06 && Math.abs(p[2]) < .11) ruecken = Math.min(ruecken, p[0]);
  // Der Sack: Ringe mit gerundeten Ecken, oben gewölbt, eine Naht unter dem Deckel
  const ring = (y, h, t, x0, e, m) => Array.from({ length: m }, (_, j) => { const w = (j + .5) / m * 2 * Math.PI, f = v => Math.sign(v) * Math.abs(v) ** e; return [x0 - t / 2 + f(Math.cos(w)) * t / 2, y, f(Math.sin(w)) * h]; });
  const M = fern ? 10 : 28, sack = [], stufen = fern ? [0, .06, .5, .92, 1] : [0, .008, .03, .07, .14, .3, .5, .66, .735, .745, .755, .765, .84, .9, .95, .98, .995, 1];
  for (const s of stufen) { const rund = Math.min(1, Math.sqrt(1 - (1 - Math.min(1, s / .09)) ** 2) * .3 + .7) * (s > .78 ? Math.sqrt(Math.max(0, 1 - ((s - .78) / .22) ** 2.6)) * .72 + .28 : 1), naht = s > .74 && s < .76 ? .965 : 1, bauch = 1 + .10 * Math.sin(Math.PI * Math.min(1, s * 1.1)); sack.push(ring(unten + (oben - unten) * s, .142 * rund * naht, (.135 * bauch) * (s > .8 ? .6 + .4 * rund : rund) * naht, ruecken + .006, .42, M)); }
  const zu = (R, i) => { const c = [0, 1, 2].map(a => R[i].reduce((q, p) => q + p[a], 0) / R[i].length); return R[i].map(p => p.map((v, a) => c[a] + (v - c[a]) * .02)); }; flaeche([zu(sack, 0), ...sack, zu(sack, sack.length - 1)], starr);
  if (fern) return aus;
  // Vortasche
  const vorn = ruecken - .128, tasche = [0, .03, .1, .25, .5, .74, .78, .8, .9, .97, 1].map(s => { const r = Math.sqrt(Math.max(0, 1 - Math.abs(s * 2 - 1) ** 5)) * .8 + .2, f = s > .77 && s < .81 ? .95 : 1; return ring(unten + .045 + .20 * s, .112 * r * f, .075 * r * f, vorn + .025, .5, 22); }); flaeche([zu(tasche, 0), ...tasche, zu(tasche, tasche.length - 1)], starr);
  /** Band entlang eines Wegs: Mitte p, nach aussen n, Breite b, Dicke d */
  const band = (W, b, d, gew) => { const Z = W.length, R = W.map((q, i) => { const t = norm([0, 1, 2].map(a => W[Math.min(Z - 1, i + 1)].p[a] - W[Math.max(0, i - 1)].p[a])), n = norm(q.n.map((v, a) => v - t[a] * punkt(q.n, t))), w = kreuz3(t, n), B2 = b(i / (Z - 1)) / 2, D = d(i / (Z - 1)); return [[-1, 0], [-.94, .75], [-.7, 1], [.7, 1], [.94, .75], [1, 0], [.8, -.25], [-.8, -.25]].map(([u, v]) => [0, 1, 2].map(a => q.p[a] + w[a] * u * B2 + n[a] * v * D)); }); flaeche(R, gew); };
  for (const s of [-1, 1]) {
    // Teil 1: vom Sack über die Schulter auf die Brust, auf der Hülle eines senkrechten Schnitts
    const schnitt = z => { const Q = B.filter(p => Math.abs(p[2] - s * z) < .032 && p[1] > schulter - .34).map(p => [p[0], p[1]]); return Q.length > 4 ? huelle(Q) : null; };
    const weg = []; let mx = 0, k = 0; for (const p of B) if (Math.abs(p[1] - schulter + .15) < .05) { mx += p[0]; k++; } mx /= k || 1; const m = [mx, schulter - .2];
    for (let i = 0; i <= 22; i++) { const t = i / 22, z = .078 + .022 * Math.sin(Math.PI * Math.min(1, t * 1.15)), H = schnitt(z), w = Math.PI * (.86 - .98 * t); if (!H) continue; const q = strahl(H, m, w); weg.push([q[0], q[1], s * z]); }
    // Teil 2: unter dem Arm hindurch zurück zum Sack, auf der Hülle eines waagrechten Schnitts
    const e = weg[weg.length - 1], w0 = Math.atan2(Math.abs(e[2]), e[0] - mx), w1 = Math.atan2(.125, ruecken - mx - .02);
    for (let i = 1; i <= 16; i++) { const t = i / 16, y = e[1] + (unten + .06 - e[1]) * t ** .8, H = huelle(B.filter(p => Math.abs(p[1] - y) < .04).map(p => [p[0], p[2] * s])), q = strahl(H, [mx, 0], w0 + (w1 - w0) * t); weg.push([q[0], y, s * q[1]]); }
    // gleichmässig verteilen und glätten
    const teile = (P, n) => { const l = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(...P[i].map((v, a) => v - P[i - 1][a]))); return Array.from({ length: n }, (_, i) => { const x = l[l.length - 1] * i / (n - 1); let j = 1; while (j < P.length - 1 && l[j] < x) j++; const f = (x - l[j - 1]) / (l[j] - l[j - 1] || 1); return P[j].map((v, a) => P[j - 1][a] + (v - P[j - 1][a]) * f); }); };
    const P = glatt(teile(weg, 44), 3), mitte = [mx, schulter - .2, 0], W = P.map((p, i) => { const f = i / 43, t = norm([0, 1, 2].map(a => P[Math.min(43, i + 1)][a] - P[Math.max(0, i - 1)][a])), quer = f < .5 ? [0, 0, 1] : null; let n = quer ? kreuz3(t, quer) : [p[0] - mx, 0, p[2]]; if (punkt(n, [p[0] - mitte[0], p[1] - mitte[1], quer ? 0 : p[2]]) < 0) n = n.map(v => -v); return { p, n: norm(n) }; });
    const N = glatt(W.map(q => q.n), 6); W.forEach((q, i) => { q.n = norm(N[i]); q.p = q.p.map((v, a) => v + q.n[a] * .005); });
    const st = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
    band(W, t => .052 - .03 * st(t, .5, .62), t => .011 - .0075 * st(t, .5, .6), p => { const o = Math.max(0, Math.min(1, (p[1] - schulter + .12) / .1)) * .45; return { [RUECKEN]: 1 - o, [ACHSEL[s]]: o }; });
  }
  // Griff oben
  band(Array.from({ length: 9 }, (_, i) => { const w = i / 8 * Math.PI; return { p: [ruecken - .035, oben - .012 + Math.sin(w) * .028, Math.cos(w) * .04], n: [0, Math.sin(w), Math.cos(w)] }; }), () => .02, () => .004, starr);
  return aus;
}
