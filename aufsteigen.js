// Aufs Velo steigen, ins Auto einsteigen und wieder hinaus. Schlüsselbilder mit festen Griffen und Tritten wie am Geländer (klettern.js),
// gerechnet im Rahmen des Fahrzeugs: x voraus, y hoch ab Boden, z rechts, in Metern. Hinaus läuft dieselbe Bewegung rückwärts.
import { spur, feld as F } from './klettern.js';
import { insBoot, SITZ as BSITZ } from './insboot.js';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), winkel = a => Math.atan2(Math.sin(a), Math.cos(a)), sanft = u => { u = klemm(0, 1, u); return u * u * (3 - 2 * u); }, D = Math.hypot;
/** Türe je Bauart (bau/autos.py, Tabelle KL): h hintere, a vordere Fuge, b halbe Breite, g Gürtellinie, zs Unterkante, bo Boden, o Oberkante, sv/so vordere Dachsäule unten und oben */
export const TUER = (() => { const o = {}; for (const [n, L, W, H, u, r, ws, we, b0, b1, pf, schwarz, kasten] of [['klein', 3.70, 1.68, 1.50, .72, .305, .82, .12, .93, .98, -.16], ['kompakt', 4.28, 1.79, 1.46, .85, .325, .93, .12, .92, .97, -.20], ['kombi', 4.69, 1.83, 1.47, .92, .330, 1.02, .16, .92, .98, -.17], ['limo', 4.72, 1.84, 1.43, .84, .335, 1.06, .16, .92, .985, -.14], ['strom', 4.72, 1.86, 1.44, .84, .345, 1.28, .14, .90, .985, -.14], ['suv', 4.50, 1.84, 1.65, .90, .355, .98, .20, 1.05, 1.10, -.17, 1], ['suvg', 4.88, 1.95, 1.73, .86, .385, 1.10, .30, 1.12, 1.17, -.12, 1], ['bus', 5.10, 1.92, 1.97, .92, .345, 1.88, 1.20, 1.10, 1.12, .62, 0, 1]]) { const xv = L / 2 - u, ra = r + .045; o[n] = { h: pf, a: kasten ? xv - ra - .05 : Math.min(ws - .10, xv - ra - .09), b: W / 2, H, g: (b0 + b1) / 2, zs: (schwarz ? .30 : .255) + .03, bo: schwarz ? .38 : .30, o: H - (kasten ? .17 : .085), sv: ws - (kasten ? .31 : .33), so: we - .07, lang: L / 2, spiegel: ws - (kasten ? .30 : .36) }; } return o; })();
export const OFFEN = 1.0; // so weit geht die Türe auf (Bogenmass)

/** Aufs Velo. q: Seite, auf der man steht (-1 links, 1 rechts), z0: Abstand beim Start. Das äussere Bein schwingt hinten über den Sattel */
export function aufsVelo(B, k, gr, q, z0) {
  const p = (steh, schwing) => q < 0 ? [steh, schwing] : [schwing, steh], n = q < 0 ? 1 : -1, sy = .955 + .095 * gr, G = [.02, 1.055], lenk = [.30, .30], z = q * z0;
  // steh: der Fuss, der stehen bleibt, schwing: der andere. Links aufsteigen: links steht, rechts schwingt
  const K = [[0, { bx: -.25, by: B, bz: z, fx: p(-.30, -.20), fy: k, fz: p(z + q * .11, z - q * .11), fw: 1, hx: p(G[0], -.27), hy: p(G[1], 1.02), hz: p(q * .265, q * .02), arm: .2, ab: .14 }],
    [.24, { bx: -.25, by: B - .02, bz: q * (.55 + (z0 - .55) * .35), neig: .20, kopf: .3, hw: 1, fx: p(-.24, -.20), fy: p(k + .07, k), fz: p(q * (.5 + (z0 - .5) * .5), z - q * .11) }],
    [.40, { bx: -.27, by: B - .02, bz: q * .46, neig: .30, fx: p(-.17, -.24), fy: p(k + .005, k + .03), fz: p(q * .40, z - q * .11), kp: p(0, .3), hw: p(1, .7) }],
    [.52, { bx: -.27, by: B + .005, bz: q * .40, neig: .42, rolle: n * -.06, fx: p(-.17, -.58), fy: p(k + .01, .50), fz: p(q * .38, q * .46), fn: p(0, -.5), kp: p(0, 1), hx: p(G[0], -.05), hy: p(G[1], 1.12), hz: p(q * .265, -q * .16), hw: p(1, .5) }],
    [.66, { bx: -.25, by: B + .045, bz: q * .33, neig: .58, kopf: .05, rolle: n * -.12, fx: p(-.17, -.76), fy: p(k + .03, 1.07), fz: p(q * .37, q * .10), fn: p(-.15, -.9), hx: G[0], hy: G[1], hz: p(q * .265, -q * .265), hw: 1 }],
    [.80, { bx: -.23, by: B + .03, bz: q * .22, neig: .46, rolle: n * -.05, fx: p(-.17, -.58), fy: p(k + .03, .98), fz: p(q * .36, -q * .27), fn: p(-.15, -.7) }]];
  const links = [-.18, .155, -.36], pedal = [-.061, .499, .135];
  if (q < 0) K.push([.98, { bx: -.27, by: sy + .01, bz: -.05, neig: .24, kopf: .15, rolle: 0, fx: [links[0], -.12], fy: [.14, .56], fz: [links[2], .16], fn: [-.2, -.1], kp: [0, .2] }], [1.10, { bx: -.28, by: sy, bz: 0, neig: .17, fx: [links[0], pedal[0]], fy: [links[1], pedal[1]], fz: [links[2], pedal[2]], fn: [-.25, 0], kp: 0 }]);
  else K.push([.98, { bx: -.26, by: sy + .01, bz: .04, neig: .26, kopf: .15, rolle: 0, fx: [-.24, -.17], fy: [.24, k + .05], fz: [-.38, .35], fn: [-.1, -.25], kp: [.2, 0] }], [1.12, { bx: -.28, by: sy, bz: -.02, neig: .18, fx: [links[0], -.12], fy: [links[1], .36], fz: [links[2], .27], fn: [-.25, -.2], kp: 0 }], [1.26, { bx: -.28, by: sy, bz: 0, neig: .17, fx: [links[0], pedal[0]], fy: [links[1], pedal[1]], fz: [links[2], pedal[2]], fn: [-.25, 0] }]);
  for (const [, w] of K) if (q > 0 && w.fn && !Array.isArray(w.fn)) w.fn = [w.fn, w.fn]; const f = spur(K); f.los = f.ende; return f;
}
/** Ins Auto: Griff, Türe auf, rechtes Bein und Körper hinein, linkes Bein nach, Türe zu. T Türe, S Becken im Sitz */
export function insAuto(B, k, T, S, sy) {
  const dx = T.a - T.h - .17, zg = -(T.b + .06), griff = w => [T.a - dx * Math.cos(w) - .02, T.g - .10, -(T.b - .03) - dx * Math.sin(w) - .09 * Math.cos(w)], innen = w => { const l = (T.a - T.h) * .50, d = .16; return [T.a - l * Math.cos(w) + d * Math.sin(w), T.g - .14, -(T.b - .03) - l * Math.sin(w) + d * Math.cos(w)]; };
  const x0 = T.h - .24, z0 = -(T.b + .52), w1 = T.tuer = t => t < 1.0 ? OFFEN * sanft((t - .34) / .46) : OFFEN * (1 - sanft((t - 1.72) / .34)), px = S[0] + .74, py = sy - .24, tief = T.o - .80, n = klemm(0, 1.3, (1.56 - T.o) / .20 + ((S[1] - sy) / .095 - 1) * 3); // tief: Becken unter dem Dachrand, n: wie stark man sich unter einem niedrigen Dach duckt
  const g = (t, f) => { const q = f(w1(t)); return { hx: [q[0], S[0] + .46], hy: [q[1], sy + .40], hz: [q[2], S[2] + .17] }; };
  const K = [[0, { bx: x0, by: B, bz: z0, gier: -1.25, fx: [x0 + .11, x0 - .11], fy: k, fz: [z0 - .03, z0 + .03], fd: -1.25, fw: 1, ...g(0, griff), arm: .1, ab: .12 }],
    [.30, { bx: x0 + .02, by: B - .015, neig: .12, kopf: .35, hw: [1, 0], ...g(.30, griff) }], [.42, g(.42, griff)], [.50, { ...g(.50, griff), bx: x0 + .01, bz: z0 - .03, neig: .04 }], [.58, g(.58, griff)], [.66, { ...g(.66, griff), bx: x0 + .02, bz: z0 - .01, neig: .08, fx: [x0 + .11, x0 - .11] }],
    [.80, { hw: 0, arm: [.7, .2], ab: .3, bx: x0 + .10, by: B - .03, bz: z0 + .10, gier: -.95, fx: [x0 + .26, x0 - .11], fy: [k + .07, k], fd: [-.7, -1.25] }],
    [.98, { bx: T.h + .16, by: B - .05, bz: -(T.b + .18), gier: -.45, neig: .22 + .22 * n, kopf: .2 - .2 * n, fx: [T.h + .30, T.h + .05], fy: [k, k + .12], fz: [-(T.b + .30), -(T.b + .10)], fd: [-.35, -.5], arm: [.9, .8], ab: [.5, .3] }],
    [1.16, { bx: T.h + .14, by: Math.min(B - .12, tief + .10), bz: -(T.b - .02), gier: -.22, neig: .46 + .24 * n, kopf: .1 - .35 * n, rolle: .05, fx: [T.h + .30, T.h + .52], fy: [k, Math.max(T.zs, T.bo) + k + .10], fz: [-(T.b + .30), -(T.b - .20)], fd: [-.3, -.1], hx: [T.h + .5, S[0] + .46], hy: [T.g, sy + .42], hz: [-(T.b + .1), S[2] + .17], hw: [0, .5] }],
    [1.36, { bx: S[0] + .04, by: S[1] + .07 - .05 * n, bz: S[2] - .20, gier: -.10, neig: .34 + .28 * n, kopf: -.35 * n, rolle: .03, fx: [T.h + .30, px], fy: [k + .02, py + .04], fz: [-(T.b + .28), S[2] + .13], fd: [-.2, 0], fn: [-.3, .15], hw: [0, 1] }],
    [1.54, { bx: S[0], by: S[1] + .01, bz: S[2] - .03, gier: -.02, neig: .10 + .32 * n, kopf: -.25 * n, rolle: 0, fx: [T.h + .55, px], fy: [T.bo + k + .17, py], fz: [-(T.b - .06), S[2] + .13], fd: -.05, fn: [0, .3], ...g(1.60, innen), hw: [.3, 1] }],
    [1.70, { bx: S[0] + .04, by: S[1], bz: S[2] - .07, neig: .30 + .08 * n, kopf: 0, rolle: -.22, fx: px, fy: py, fz: [S[2] - .13, S[2] + .13], fd: 0, fn: .3, ...g(1.70, innen), hw: 1 }], [1.80, g(1.80, innen)], [1.88, g(1.88, innen)], [1.96, g(1.96, innen)], [2.06, { ...g(2.06, innen), bx: S[0], by: S[1] - .02 * n, bz: S[2], neig: -.06 - .10 * n, rolle: 0 }],
    [2.26, { bx: S[0], by: S[1], bz: S[2], neig: -.12 - .12 * n, hx: S[0] + .46, hy: sy + .40, hz: [S[2] - .17, S[2] + .17] }]];
  const f = spur(K); f.tuer = w1; f.los = 1.60; f.zu = [x0, z0]; return f;
}

/** w: { fz(), fig, pos, ctl, volk, frei(x, z, y) Platz zum Stehen, boden(x, z, y), ton() } */
export function einstieg(w) {
  const { fig, pos, ctl, volk } = w, s = fig.s, HIER = s.ort.clone(); let an = null;
  const mass = () => { const V = volk.V_, f = V.figuren[V.EIGEN], X = V.J.knochen.indexOf('LeftFoot'); return [f.kopf[0][1], f.kopf[X][1], f.hoehe]; };
  const welt = (q, x, z) => [q.o[0] + q.dx * x - q.dz * z, q.o[2] + q.dz * x + q.dx * z], lokal = (q, X, Z) => { const a = X - q.o[0], b = Z - q.o[2]; return [a * q.dx + b * q.dz, -a * q.dz + b * q.dx]; };
  const ton = (n, g = .5) => w.ton()?.einmal?.(n, { g }), steht = (q, x, z, eng) => { const [X, Z] = welt(q, x, z); return w.frei(X, Z, q.o[1], eng); };
  /** Bewegung und Sitz für ein Fahrzeug z (fahren.js) */
  function baue(z, seite, z0) {
    const [B, k, h] = mass(), gr = h / 1.72, q = { art: z.art, e: z.q, o: [z.x, z.sy, z.z], dx: z.dx, dz: z.dz, a: Math.atan2(-z.dz, z.dx), hn: z.hn || 0, t: 0, B, k };
    if (z.art === 'velo') { q.spur = aufsVelo(B, k, gr, seite, z0); q.sitz = { clip: 'velo', clip2: 'velo_halt', mix: 1, t: 5.783 / 6.28319 * volk.V_.clips.velo.n / volk.V_.clips.velo.fps, t2: 0, sitz: [-.28, .955, 0] }; q.start = [-.25, seite * z0]; }
    else { const T = TUER[z.a], S = w.fz().SITZ(z.a, h); q.T = T; q.spur = insAuto(B, k, T, [S[0], S[1] + .095 * gr, S[2]], S[1]); q.sitz = { clip: 'auto', t: .5 * volk.V_.clips.auto.n / volk.V_.clips.auto.fps, sitz: S }; q.start = q.spur.zu; }
    q.sitz.o = q.o; return q;
  }
  /** Boot an der Lage L (anlegen.js). Es gleitet dorthin, während die Figur ans Ufer geht */
  function baueBoot(z, L) { const [B, k, h] = mass(), gr = h / 1.72, q = { art: 'boot', e: z.q, L, o: [L.x, L.y + .02, L.z], dx: Math.cos(L.a), dz: -Math.sin(L.a), a: L.a, hn: 0, t: 0, B, k, spur: insBoot(L, B, k, gr), sitz: { clip: 'boot', t: .5 * volk.V_.clips.boot.n / volk.V_.clips.boot.fps, sitz: BSITZ }, von: [z.x, z.z, L.a - L.dreh], tb: 0, zeit: klemm(.5, 3.2, L.e / 1.7) }; q.sitz.o = q.o; q.start = q.spur.start; return q; }
  const gleite = (q, dt) => { q.tb = Math.min(q.zeit, q.tb + dt); const u = sanft(q.tb / q.zeit); return [q.von[0] + (q.L.x - q.von[0]) * u, q.von[1] + (q.L.z - q.von[1]) * u, q.von[2] + q.L.dreh * u]; };
  /** Weg um das Auto herum bis zur Fahrertüre, null: kein Durchkommen */
  function weg(q, p) {
    const [x, z] = lokal(q, p.x, p.z), [sx, sz] = q.start; if (q.art === 'velo' || z < -(q.T.b + .1)) return [[sx, sz]]; const b = q.T.b + .45, l = q.T.lang + .5, um = v => { const r = []; if (z > -.3 && Math.abs(x) < q.T.lang + .2) r.push([v * l, Math.max(.5, Math.min(z, b))]); r.push([v * l, -b + .1], [sx, sz]); return r; };
    let best = null, bl = 1e9; for (const v of [1, -1]) { const r = um(v); let L = 0, [a, c] = [x, z], ok = true; for (const [u, e] of r) { const d = D(u - a, e - c); for (let i = .5; i < d; i += .5) if (!steht(q, a + (u - a) * i / d, c + (e - c) * i / d)) ok = false; L += d; a = u; c = e; } if (ok && L < bl) { bl = L; best = r; } } return bl < 8.5 ? best : null;
  }
  /** Das eigene Fahrzeug hält die Kamera nicht auf */
  const durch = q => { const l = q.L ? 3.6 : (q.T?.lang || 1) + .7, b = q.L ? 1.9 : (q.T?.b || .4) + .7; s.durch = (x, z) => { const [u, v] = lokal(q, x, z); return Math.abs(u) < l && Math.abs(v) < b; }; };
  /** Einsteigen. z: das eben übernommene Fahrzeug, das noch steht. false: hier ohne Bewegung (kein Platz, Sicht aus den Augen) */
  function hinein(z) {
    if (an || s.ego || s.traegt) return false;
    if (z.art === 'boot') { const L = (z.heim = [pos.x, pos.y - 1.7, pos.z], w.fz().ufer(z, z.heim)); if (!L || L.e > 7.5) return false; z.heim = L.land; const q = baueBoot(z, L), [X, Z] = welt(q, ...q.start); if (D(X - pos.x, Z - pos.z) > 7) return false; for (let i = 1; i < 8; i++) { const x = pos.x + (X - pos.x) * i / 8, z_ = pos.z + (Z - pos.z) * i / 8; if (D(x - L.land[0], z_ - L.land[2]) > .9 && !w.frei(x, z_, pos.y - 1.7, true)) return false; } /* die letzte Handbreit vor der Kante zählt nicht als begehbar */ q.weg = [q.start]; an = { ...q, ph: 'heran', x: pos.x, z: pos.z, y: pos.y - 1.7, tempo: Math.max(1.4, Math.min(3, s.v || 0)), lange: 0, z_: z }; durch(an); z.steigt = true; s.cb ||= 'geh1'; s.akt = null; s.inLuft = false; s.luft = 0; return true; }
    const p = lokal({ o: [z.x, 0, z.z], dx: z.dx, dz: z.dz }, pos.x, pos.z); const seite = p[1] < 0 ? -1 : 1; if (z.art === 'auto' && !TUER[z.a]) return false;
    let q = baue(z, seite, .60); if (z.art === 'velo') { let da = false; for (const [v, z0] of [[1, .60], [-1, .60], [1, .42], [-1, .42]]) { q = baue(z, seite * v, z0); if (da = steht(q, ...q.start, z0 < .5)) break; } if (!da) return false; } /* im Veloständer bleibt nur die enge Lücke zum Nachbarn */ else if (!steht(q, ...q.start) || !steht(q, q.T.h + .55, -(q.T.b + .75))) return false;
    q.weg = weg(q, pos); if (!q.weg) return false; an = { ...q, ph: 'heran', x: pos.x, z: pos.z, y: pos.y - 1.7, tempo: Math.max(1.6, Math.min(4.4, s.v || 0)), lange: 0, z_: z }; an.sitz.o = an.o; durch(an); z.steigt = true; if (z.art === 'velo') { z.roll = .10; z.rv = 0; } s.cb ||= 'geh1'; s.akt = null; s.inLuft = false; s.luft = 0; return true;
  }
  /** Aussteigen. z: das Fahrzeug, wie es eben noch fuhr, p: Platz zum Stehen [x, y, z] */
  function hinaus(z, p) {
    if (an || s.ego || !p) return false;
    if (z.art === 'boot') { const L = w.fz().ufer(z, p); if (!L || L.e > 12) return false; const q = baueBoot(z, L); an = { ...q, o: [z.x, L.y + .02, z.z], ph: 'docken', t: q.spur.ende, p: w.boden(L.land[0], L.land[2], L.land[1]) === null ? p : L.land }; an.sitz.o = an.o; durch(an); volk.V_.halt.frisch(); s.cb ||= 'geh1'; s.akt = null; s.inLuft = false; s.luft = 0; return true; }
    const l = lokal({ o: [z.x, 0, z.z], dx: z.dx, dz: z.dz }, p[0], p[2]), q = baue(z, l[1] < 0 ? -1 : 1, .85); if (D(l[0] - q.start[0], l[1] - q.start[1]) > .35 || z.art === 'auto' && !steht(q, q.T.h + .55, -(q.T.b + .75))) return false;
    an = { ...q, ph: 'sitz', t: q.spur.ende, p }; an.sitz.o = an.o; durch(an); volk.V_.halt.frisch(); s.cb ||= 'geh1'; s.akt = null; s.inLuft = false; s.luft = 0; if (z.art === 'velo') z.q.lehn = 0; return true;
  }
  /** Figur nach den Zahlen v hinstellen. Auf geneigter Strasse steigt alles mit */
  function stelle(q, v, dt) {
    if (v) { const n = q.hn; v[F.by] += n * v[F.bx]; for (const i of [0, 1]) { v[F['hy' + i]] += n * v[F['hx' + i]]; v[F['fy' + i]] += n * v[F['fx' + i]]; } q.x = q.o[0] + q.dx * v[F.bx] - q.dz * v[F.bz]; q.z = q.o[2] + q.dz * v[F.bx] + q.dx * v[F.bz]; q.gier = v[F.gier]; s.wasser = { v, o: q.o }; } else s.wasser = { ...q.sitz };
    const y = q.L && v ? q.o[1] + Math.max(0, v[F.by] - q.B) : q.o[1]; /* über dem Boot steigt auch die Kamera mit */ s.ort.set(q.x, y, q.z); s.a = q.a; s.dt = dt; s.v = 0; s.wy = q.o[1]; pos.set(q.x, y + 1.7, q.z);
  }
  const laut = q => { const n = Math.floor(q.t / .42); if (n !== q.n_) { q.n_ = n; ton('tuch', .22); } };
  const tuer = (q, t) => { if (!q.T) return; const e = q.e, v = e.tuer || 0; e.tuer = q.spur.tuer(t); e.tuerLos = false; if (v < .02 && e.tuer >= .02) ton('tuer_auf', .35); if (v > .05 && e.tuer <= .05) ton('tuer_zu'); };
  const fertig = () => { const q = an; an = null; s.wasser = null; s.durch = null; if (q.z_) { q.z_.steigt = false; if (q.art === 'velo') q.z_.roll = 0; if (q.T && q.e.tuer > .02) q.e.tuerLos = true; if (q.L) w.fz().setze(q.z_, q.L.x, q.L.z, q.L.a); } return q; };
  /** Gibt { drin: true } zurück, sobald gefahren werden kann, { raus: {x, y, z, a} }, wenn man draussen steht. e: { gas, sofort } */
  function schritt(dt, e = {}) {
    const q = an; if (!q) return null; q.lange += dt;
    if (q.ph === 'docken') { const [x, z, a] = gleite(q, e.sofort ? 9 : dt); q.o[0] = q.e[0] = x; q.o[2] = q.e[2] = z; q.e[3] = a; q.a = a; q.dx = Math.cos(a); q.dz = -Math.sin(a); const v = q.spur(q.spur.ende); q.x = x + q.dx * v[F.bx] - q.dz * v[F.bz]; q.z = z + q.dz * v[F.bx] + q.dx * v[F.bz]; stelle(q, null, dt); if (q.tb >= q.zeit) { q.ph = 'ab'; ton('tuch', .3); if (!e.sofort) return null; } else return null; }
    if (q.L && q.z_) { const [x, z, a] = gleite(q, dt); w.fz().setze(q.z_, x, z, a); }
    if (q.ph === 'heran') {
      const [u, c] = q.weg[0], [X, Z] = welt(q, u, c), d = D(X - q.x, Z - q.z), letzt = q.weg.length === 1, ziel = letzt ? 1.9 : 4.4; q.tempo += (Math.max(ziel, letzt ? d * 3 : 0) - q.tempo) * (1 - Math.exp(-dt * 9)); q.tempo = Math.min(q.tempo, 4.6);
      const r = Math.min(d, q.tempo * dt), soll = q.L ? q.a + q.spur.blick : q.T ? q.a - 1.25 : q.a; if (d > 1e-4) { q.x += (X - q.x) / d * r; q.z += (Z - q.z) / d * r; } const nah = letzt && d < .45, v = d > .03 ? { x: (X - q.x) / (d || 1) * q.tempo, z: (Z - q.z) / (d || 1) * q.tempo } : { x: 0, z: 0 }; q.y = q.L ? w.boden(q.x, q.z, q.y) ?? q.L.land[1] : w.boden(q.x, q.z, q.o[1]) ?? q.o[1];
      s.wasser = null; fig.ablauf(dt, HIER.set(q.x, q.y, q.z), v, 0, nah ? soll : null); pos.set(q.x, q.y + 1.7, q.z); if (d < (letzt ? .04 : .25)) { if (!letzt) q.weg.shift(); else if (Math.abs(winkel(s.a - soll)) < .35 && !(q.L && q.tb < q.zeit)) { q.ph = 'rein'; q.t = 0; if (q.art === 'velo') ton('gras1', .4); } }
      if (e.sofort || q.lange > 5) return fertig(), { drin: true }; return null;
    }
    if (q.ph === 'rein') {
      q.t += dt * (q.L ? q.spur.tempo : q.T ? 1.12 : 1.05); if (q.L) laut(q); const T = q.spur.ende; if (q.art === 'velo') q.z_.roll = .10 * (1 - sanft(q.t / .7)); tuer(q, Math.min(q.t, T)); if (e.sofort || q.t > q.spur.los && e.gas > .5) return fertig(), { drin: true };
      if (q.t < T) stelle(q, q.spur(q.t), dt); else { stelle(q, null, dt); if (q.t > T + .22) return fertig(), { drin: true }; } return null;
    }
    if (q.ph === 'sitz') { const v = q.spur(q.spur.ende); q.x = q.o[0] + q.dx * v[F.bx] - q.dz * v[F.bz]; q.z = q.o[2] + q.dz * v[F.bx] + q.dx * v[F.bz]; stelle(q, null, dt); q.ph = 'ab'; return null; }
    q.t -= dt * (q.L ? q.spur.tempo * 1.05 : q.T ? 1.2 : 1.1); if (q.L) laut(q); if (q.art === 'velo') q.e.lehn = .10 * (1 - sanft(q.t / .5)); tuer(q, Math.max(0, q.t)); if (q.t > 0 && !e.sofort && !(q.t < .22 && e.lauf)) { stelle(q, q.spur(q.t), dt); return null; }
    if (q.T) { q.e.tuer = 0; } else if (!q.L) q.e.lehn = undefined; const v = q.spur(0); fertig(); return { raus: { x: q.p[0], y: q.p[1], z: q.p[2], a: q.a + v[F.gier] } };
  }
  /** Blickrichtung der Kamera, aus der man sieht, was geschieht: von der Strassenseite schräg auf die Türe. null: die jetzige passt */
  function blick(yaw) { const q = an; if (q?.L && q.spur.leiter) { /* an der Leiter: vom Wasser her schräg auf die Mauer */ if (q.ph !== 'heran' && q.t > q.spur.leiter[1] + .3 || q.ph === 'docken') return null; const w = winkel(yaw - Math.atan2(-q.L.n[0], -q.L.n[1])), z = klemm(.75, 1.15, Math.abs(w)) * (w < 0 ? -1 : 1); return Math.abs(z - w) < .01 ? null : yaw + z - w; }
    if (!q?.T) return null; const c = Math.sin(yaw) * -q.dx + Math.cos(yaw) * -q.dz, a = Math.sin(yaw) * q.dz - Math.cos(yaw) * q.dx, w = Math.atan2(a, c), z = klemm(.50, 2.1, w < -2 ? w + 6.2832 : w); return Math.abs(z - w) < .01 ? null : yaw + (w - z); }
  return { blick, get an() { return an; }, hinein, hinaus, schritt, aus() { if (!an) return; if (an.T) an.e.tuer = 0; else if (an.L) { if (!an.z_) { an.e[0] = an.L.x; an.e[2] = an.L.z; an.e[3] = an.L.a; } } else an.e.lehn = undefined; fertig(); } };
}
