// Ins Motorboot steigen: vom Ufer über Seite, Bug oder Heck, von hohen Mauern über die Leiter. Schlüsselbilder aus einer Folge von Tritten.
// Ohne Bild. Im Rahmen des Bootes: x voraus, y hoch ab Wasser, z rechts, in Metern. Hinaus läuft dieselbe Bewegung rückwärts.
import { spur, stemmen, wand, feld as F } from './klettern.js';
import { EIN, TRITT } from './anlegen.js';
const D = Math.hypot, klemm = (a, b, x) => Math.max(a, Math.min(b, x)), sanft = u => { u = klemm(0, 1, u); return u * u * (3 - 2 * u); }, PI = Math.PI;
export const SITZ = [.02, .52, -.36], BODEN = .20;

/** Schlüsselbilder für eine Folge von Tritten. start: { l: [x, y, z], r: [x, y, z], g } Füsse und Blick, S: [Fuss 0/1, x, y, z, Blick, Bogen]; B Hüfte, k Knöchel über der Sohle */
export function tritte(start, S, B, k, takt = .36) {
  const f = [start.l.slice(), start.r.slice()], K = [], bein = B - k; let g = start.g, t = 0;
  // so hoch kann das Becken über beiden Füssen sein, ohne dass ein Bein zu lang wird
  const hoch = (x, z, l) => Math.min(...l.map(p => p[1] + k + Math.sqrt(Math.max(.2, bein * bein * .985 - D(p[0] - x, p[2] - z) ** 2)))), bild = (x, z, w) => ({ bx: x, bz: z, by: hoch(x, z, f), gier: g, fx: [f[0][0], f[1][0]], fy: [f[0][1] + k, f[1][1] + k], fz: [f[0][2], f[1][2]], fd: g, fw: 1, ...w });
  K.push([0, bild((f[0][0] + f[1][0]) / 2, (f[0][2] + f[1][2]) / 2, { arm: .1, ab: .14 })]);
  for (const [n, x, y, z, gn, bogen = .10] of S) {
    const alt = f[n].slice(), st = f[1 - n], tief = alt[1] - y, dauer = takt * (1 + Math.abs(tief) * .35 + D(x - alt[0], z - alt[2]) * .1), hy = Math.max(alt[1], y) + bogen, mx = (alt[0] + x) / 2, mz = (alt[2] + z) / 2, gm = (g + gn) / 2;
    f[n] = [x, y, z]; const e = bild(x * .55 + st[0] * .45, z * .55 + st[2] * .45); const by = Math.min(st[1] + k + bein * .985, (e.by + K[K.length - 1][1].by) / 2 + .05);
    K.push([t + dauer * .5, { bx: st[0] * .62 + mx * .38, bz: st[2] * .62 + mz * .38, by, gier: gm, neig: .10 + Math.max(0, tief) * .22, kopf: .28, fx: n ? [st[0], mx] : [mx, st[0]], fy: n ? [st[1] + k, hy + k] : [hy + k, st[1] + k], fz: n ? [st[2], mz] : [mz, st[2]], fd: n ? [g, gm] : [gm, g], fn: n ? [0, -.25] : [-.25, 0], arm: n ? [.42, -.12] : [-.12, .42], ab: .34, ell: .35 }]);
    g = gn; t += dauer; K.push([t, { ...e, gier: g, fd: n ? [K[K.length - 1][1].fd[0], g] : [g, K[K.length - 1][1].fd[1]], neig: .07 + Math.max(0, tief) * .18, kopf: .22, fn: 0, arm: .18, ab: .28 }]);
  }
  return { K, t, f, g };
}
/** Füsse nebeneinander bei x, z mit Blick g */
const paar = (x, y, z, g, b = .10) => ({ l: [x - Math.sin(g) * b, y, z - Math.cos(g) * b], r: [x + Math.sin(g) * b, y, z + Math.cos(g) * b], g });

/** L: Lage aus anlegen.js, B Hüfthöhe, k Knöchel, gr Grösse gegen 1.72. Gibt (t) → Zahlenreihe mit ende, los (ab hier kann man fahren), start [x, z], blick */
export function insBoot(L, B, k, gr) {
  const q = L.q, H = L.H, leiter = H > TRITT, a = L.art, W = { seite: [.78, q * PI / 2], bug: [.96, PI], heck: [.77, 0] }[a]; let S, start;
  // Ort der Uferkante im Boot und Richtung aufs Land
  const px = { seite: EIN, bug: 2.8, heck: -2.8 }[a], pz = { seite: q * 1.05, bug: 0, heck: .5 }[a], ux = Math.cos(L.phi), uz = -Math.sin(L.phi), ox = px + ux * L.fuge, oz = pz + uz * L.fuge, land = Math.max(.24, L.d);
  const vorn = [[0, -.42, BODEN, -.02, 0, .08], [1, .38, BODEN, .03, 0, .12], [0, .50, BODEN, -.34, -.1, .08]];
  const bug = [[0, 1.86, .93, .08, PI, .08], [1, 1.50, .90, -.08, PI, .08], [0, 1.0, .82, .06, PI, .42], [1, .54, BODEN, -.08, PI * .8, .42], [0, .44, BODEN, -.30, PI * .42, .30], [1, .46, BODEN, -.16, PI * .1, .06], [0, .52, BODEN, -.44, 0, .06]];
  if (a === 'seite') S = [[1, EIN + .10 * q, .78, q * .99, W[1]], [0, EIN - .12 * q, BODEN, q * .46, W[1] * .9, .14], [1, EIN - .05, BODEN, q * .30, W[1] * .5, .30], ...vorn];
  else if (a === 'heck') S = [[1, -2.70, .77, .58, 0], [0, -1.74, .53, .34, 0, .16], [1, -1.16, BODEN, .30, 0, .12], ...vorn];
  else S = [[1, 2.36, .96, -.05, PI], ...bug];
  if (leiter) { const g = L.phi, r = a === 'bug' ? 2.62 : a === 'heck' ? -2.78 : EIN; start = a === 'seite' ? paar(EIN, .78, q * .99, g) : paar(r, a === 'bug' ? .94 : .77, a === 'heck' ? .5 : 0, g, .08);
    if (a === 'seite') S = [[0, EIN + .1 * q, BODEN, q * .42, g * .9, .12], [1, EIN - .08 * q, BODEN, q * .22, g * .4, .3], ...vorn]; else if (a === 'heck') { const h = g < 0 ? -1 : 1; S = [[1, -1.9, .53, .30, h * PI * .55, .1], [0, -1.62, .53, .52, h * PI * .15, .08], [1, -1.10, BODEN, .28, 0, .1], ...vorn]; } else S = [[1, 2.26, .95, .04, PI * .45, .08], ...bug]; }
  else { start = paar(ox + ux * land, H, oz + uz * land, W[1]); /* breiter Rand: zuerst bis an die Kante gehen */ const fuss = (n, d) => { const v = n ? .1 : -.1; return [n, ox + ux * d + Math.sin(W[1]) * v, H, oz + uz * d + Math.cos(W[1]) * v, W[1], .07]; }; if (land > .75) S = [fuss(1, .60), fuss(0, .22), ...S]; else if (land > .42) S = [fuss(0, .22), ...S]; }
  const T = tritte(start, S, B, k), e = T.t, sy = SITZ[1] - Math.max(0, gr * 1.72 - 1.70) * .6, by = sy + .095 * gr, fx = [SITZ[0] + .70, SITZ[0] + .66], fz = [SITZ[2] - .12, SITZ[2] + .12], hand = { hx: [.66, .66], hy: [.84, .84], hz: [-.52, -.20] };
  // Hinsetzen: eine Hand an die Scheibe, Becken zurück auf die Bank, Füsse nach, Hände ans Steuer
  T.K.push([e + .28, { bx: .22, bz: -.33, by: (by + BODEN + B) / 2 + .03, gier: 0, neig: .46, kopf: -.1, fx: [.52, T.f[1][0] + .08], fy: [BODEN + k, BODEN + k + .05], fz: [-.46, -.20], fd: 0, arm: [.9, .8], ab: .2, ell: .5, hw: 0, ...hand }], [e + .52, { bx: SITZ[0] + .03, by: by + .01, bz: SITZ[2], neig: .22, fx, fy: BODEN + k, fz, hw: .7 }], [e + .78, { bx: SITZ[0], by, bz: SITZ[2], neig: -.04, kopf: .05, hw: 1 }]);
  const geh = spur(T.K); if (!leiter) { geh.los = e + .5; geh.start = [ox + ux * land, oz + uz * land]; geh.blick = W[1]; geh.tempo = 1.28; return geh; }
  // Leiter: das Hinausstemmen rückwärts, Sprosse um Sprosse hinunter, dann in die Tritte übergehen
  const stem = stemmen(H, B, k, true), t0 = .48, ta = (stem.ende - t0) / 1.25, ob = H - .78, unten = Math.min(ob, start.l[1] + k + .62), tb = (ob - unten) / 1.15, tc = .34, ab = L.phi, c = Math.cos(ab), s = Math.sin(ab), wandle = v => { for (const n of ['b', 'h', 'f']) for (const i of n === 'b' ? [''] : [0, 1]) { const X = v[F[n + 'x' + i]], Z = v[F[n + 'z' + i]]; v[F[n + 'x' + i]] = ox + c * X + s * Z; v[F[n + 'z' + i]] = oz - s * X + c * Z; } v[F.gier] += ab; v[F.fd0] += ab; v[F.fd1] += ab; return v; };
  const f = (t, aus) => { t = klemm(0, f.ende, t); let v; if (t < ta) v = wandle(stem(stem.ende - t * 1.25)); else if (t < ta + tb) v = wandle(wand(ob - (t - ta) * 1.15, H, k)); else { const u = (t - ta - tb) / tc; v = geh(Math.max(0, t - ta - tb - tc)); if (u < 1) { const o = wandle(wand(unten, H, k)), m = sanft(u); for (let i = 0; i < v.length; i++) v[i] = o[i] + (v[i] - o[i]) * m; } } if (aus) { aus.set(v); return aus; } return v; };
  f.ende = ta + tb + tc + geh.ende; f.los = f.ende - .28; f.start = [ox + ux * .22, oz + uz * .22]; f.blick = ab; f.tempo = 1.25; f.leiter = [ta, ta + tb]; return f;
}
