// Haltung der eigenen Figur, jedes Bild neu gerechnet: Aufnahmen überblenden, Füsse auf den wirklichen Boden stellen und dort halten,
// Körper in Kurven und beim Beschleunigen neigen, beim Landen federn, den Kopf dorthin drehen, wohin man schaut.
// Achsen der Figur: x voraus, y hoch, z rechts. Drehungen als Quaternionen x, y, z, w in Achsen der Figur.
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), winkel = a => Math.atan2(Math.sin(a), Math.cos(a)), sanft = x => x * x * (3 - 2 * x);
const mal = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const um = (x, y, z, w) => { const s = Math.sin(w / 2); return [x * s, y * s, z * s, Math.cos(w / 2)]; }, gegen = q => [-q[0], -q[1], -q[2], q[3]];
const dreh = (q, v) => { const [x, y, z, w] = q, a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; };
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], laenge = v => Math.hypot(v[0], v[1], v[2]), pkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], eins = v => { const l = laenge(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** Kleinste Drehung von a nach b */
const kurz = (a, b) => { a = eins(a); b = eins(b); const w = 1 + pkt(a, b); if (w < 1e-5) return um(0, 0, 1, Math.PI); const q = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0], w], l = Math.hypot(...q); return q.map(x => x / l); };
const misch = (a, b, u) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -u : u, o = [0, 1, 2, 3].map(i => a[i] * (1 - u) + b[i] * s), l = Math.hypot(...o) || 1; return o.map(x => x / l); };

/** J: Beschreibung aus menschen.txt, QG und HG: Drehungen und Hüftbahn je Geschlecht (Zeilen wie im Knochenbild) */
export function haltung(J, QG, HG) {
  const nb = J.knochen.length, E = J.eltern, I = Object.fromEntries(J.knochen.map((k, i) => [k, i])), C = J.clips, aus = new Float32Array(nb * 12), R = [], P = [];
  const ARM = J.knochen.map((k, i) => /Shoulder|Arm|Hand|Finger|Thumb/.test(k) ? i : -1).filter(i => i >= 0), RECHTS = ARM.filter(i => J.knochen[i][0] === 'R'), OBEN = J.knochen.map((k, i) => /UpLeg|Leg$|Foot|Toe/.test(k) ? 0 : /^Hips|HipJoint/.test(k) ? .55 : 1);
  const BLICK = J.knochen.map(k => ({ Spine: .07, Spine1: .16, Neck: .45, Neck1: .6, Head: .92 })[k] ?? (/Shoulder|Arm|Hand|Finger|Thumb/.test(k) ? .16 : 0));
  const SEITE = ['Left', 'Right'].map(s => ({ O: I[s + 'UpLeg'], K: I[s + 'Leg'], X: I[s + 'Foot'], Y: I[s + 'ToeBase'] }));
  const z = { y: null, vy: 0, dy: 0, hocke: 0, hv: 0, sink: 0, nei: 0, rol: 0, bl: 0, bh: 0, v: 0, a: 0, x: 0, z: 0, ah: 0, w: 0, f: SEITE.map(() => ({ g: 0, x: 0, z: 0, d: 0, n: 0, q: 0, p: null, an: false, st: -1 })) };
  const lies = (g, zeile, b) => { const r = Math.floor(zeile), u = zeile - r, q = QG[g], o = (r * nb + b) * 4, p = o + nb * 4, a = [q[o], q[o + 1], q[o + 2], q[o + 3]].map(v => v / 32767); return misch(a, u ? [q[p], q[p + 1], q[p + 2], q[p + 3]].map(v => v / 32767) : a, u); };
  const zeile = (c, t) => { const n = c.n, f = ((t * c.fps) % n + n) % n; return c.ab + f; }, bei = (h, r) => { const i = Math.floor(r), u = r - i; return h[i] * (1 - u) + (u ? h[i + 1] * u : 0); };
  const folge = (H, b) => { const e = E[b]; P[b] = plus(P[e], dreh(R[e], minus(H[b], H[e]))); };

  /** f: Person mit kopf (Ruhelage), bein, tief, zehe, g. L: Schichten { c, t, w, arm }, die erste ist die Grundlage; arm: nur Schultern, Arme und Hände ('R': nur rechts).
      W: { x, y, z, a, v, vx, vz, dt, luft, boden(x, z, y), blick, hoch, starr } */
  function rechne(f, L, W) {
    if (W.wasser) return nass(f, W); n_.da = 0;
    const H = f.kopf, g = f.g, dt = Math.min(.05, W.dt || .016), neu = z.y === null || Math.hypot(W.x - z.x, W.z - z.z) > 1.2 || Math.abs(W.y - z.y) > 1.6;
    let hx = 0, hy = 0, hz = 0; L.forEach((s, i) => { const c = C[s.c], r = zeile(c, s.t), qs = s.arm ? lies(g, r, I.Spine1) : null, u = i ? s.w : 1; if (s.arm) { const zu = mal(R[I.Spine1], gegen(qs)); for (const b of s.arm === 'R' ? RECHTS : ARM) R[b] = misch(R[b], mal(zu, lies(g, r, b)), u); return; }
      for (let b = 0; b < nb; b++) { const q = lies(g, r, b); R[b] = i ? misch(R[b], q, u) : q; } const h = HG[g], j = Math.floor(r), k = r - j, x = o => h[j * 3 + o] * (1 - k) + (k ? h[j * 3 + 3 + o] * k : 0); hx += (x(0) * f.bein - hx) * u; hz += (x(2) * f.bein - hz) * u; hy += (bei(f.tief, r) - hy) * u; });
    P[0] = [hx, H[0][1] - hy, hz]; for (let b = 1; b < nb; b++) folge(H, b);
    // Fusspunkte der Aufnahme über ebenem Boden: Ferse, Ballen, Spitze
    const F = SEITE.map(({ X, Y }, i) => { const pt = (b, x, y, q) => plus(P[b], dreh(R[b], [x - H[b][0], y - H[b][1], q - H[b][2]])), t = f.zehe[i], k = [pt(X, H[X][0] - .055, 0, H[X][2]), pt(Y, H[Y][0], 0, H[Y][2]), pt(Y, t[0], 0, t[2])]; let m = 0; for (let j = 1; j < 3; j++) if (k[j][1] < k[m][1] - .004) m = j; return { k, m, h: Math.max(0, k[m][1]), X: P[X].slice() }; });
    const co = Math.cos(W.a), si = Math.sin(W.a), welt = v => [W.x + co * v[0] + si * v[2], W.z - si * v[0] + co * v[2]], hoehe = (x, q) => { const h = W.boden(x, q, W.y); return h === null || h === undefined || Math.abs(h - W.y) > .5 ? W.y : h; };
    if (neu) { Object.assign(z, { y: W.y, vy: 0, dy: 0, hocke: 0, hv: 0, sink: 0, nei: 0, rol: 0, v: W.v, a: W.a, w: 0 }); z.f.forEach(q => Object.assign(q, { g: W.y, x: 0, z: 0, d: 0, n: 0, q: 0, p: null, an: false, st: -1 })); }
    // Tempo und Drehung: daraus die Neigung
    const al = klemm(-14, 14, (W.v - z.v) / dt), da = winkel(W.a - z.a), om = klemm(-7, 7, da / dt); z.v = W.v; z.w += (om - z.w) * (1 - Math.exp(-dt * 9)); const kn = 1 - Math.exp(-dt * 7), fest = W.starr ? 0 : 1;
    z.nei += (klemm(-.13, .17, al * .016) * fest - z.nei) * kn; z.rol += (klemm(-.20, .20, -W.v * z.w * .022) * fest - z.rol) * kn;
    // Höhe der Figur: Treppen und Kanten werden geglättet, die Füsse finden die Stufe selbst
    const luft = W.luft > .5, gy = z.f.map(q => q.g); if (luft) { z.dy *= Math.exp(-dt * 10); z.y = W.y + z.dy; } else { const vy = klemm(-3, 3, (W.y - (z.oy ?? W.y)) / dt); z.vy += (vy - z.vy) * (1 - Math.exp(-dt * 6)); const ziel = klemm(W.y - .22, W.y + .22, W.y * .4 + (gy[0] + gy[1]) * .3) + z.vy / 16; z.y += (ziel - z.y) * (1 - Math.exp(-dt * 16)); z.y = klemm(W.y - .3, W.y + .3, z.y); z.dy = z.y - W.y; }
    if (z.flug && !luft) { z.y = W.y; z.vy = z.dy = 0; z.f.forEach(q => { q.g = W.y; }); } if (z.flug && !luft) z.hv += klemm(.8, 4.5, -z.vf * .9); z.flug = luft; if (luft) z.vf = (W.y - (z.oy ?? W.y)) / dt; z.oy = W.y; z.hv += (-z.hocke * 150 - z.hv * 17) * dt; z.hocke = klemm(-.03, .22, z.hocke + z.hv * dt);
    // Füsse: wer steht, bleibt am Ort, bis er abhebt
    const steh = W.v < .35; F.forEach((q, i) => { const s = z.f[i], o = z.f[1 - i], m = q.m; q.k.forEach((v, j) => { q.k[j] = [...welt(v), v[1]]; }); const ruck = s.p ? Math.hypot(q.k[s.m][0] - s.p[s.m][0], q.k[s.m][1] - s.p[s.m][1]) / dt : 0, ein = !luft && q.h < .032 && (steh || ruck < W.v * .42 + .15); // steht: nahe am Boden und in der Aufnahme fast ohne Weg
      if (s.st >= 0) { s.st += dt / .30; const u = 1 - sanft(Math.min(1, s.st)); s.x = s.x0 * u; s.z = s.z0 * u; s.d = s.d0 * u; if (s.st >= 1) s.st = -1; }
      else if (ein && s.p && !neu) { const a = s.p[s.m], b = q.k[s.m]; s.x += a[0] - b[0]; s.z += a[1] - b[1]; s.d = klemm(-.7, .7, winkel(s.d - da)); const l = Math.hypot(s.x, s.z), w = steh ? .26 : .17; if (l > w) { s.x *= w / l; s.z *= w / l; }
        if (steh && o.st < 0 && (l > .10 || Math.abs(s.d) > .42)) { s.st = 0; s.x0 = s.x; s.z0 = s.z; s.d0 = s.d; } }
      else { const k = Math.exp(-dt * 13); s.x *= k; s.z *= k; s.d *= k; }
      s.p = q.k; s.m = m; s.an = ein; });
    // Boden unter jedem Fuss; der schwingende Fuss schaut eine Handbreit voraus, damit er nicht in die Stufe tritt
    F.forEach((q, i) => { const s = z.f[i], b = q.k[1], a = q.k[0], bx = b[0] + s.x, bz = b[1] + s.z; let h = luft ? z.y : hoehe((a[0] + bx + s.x) / 2, (a[1] + bz + s.z) / 2); if (!luft && q.h > .03 && W.v > .3) h = Math.max(h, hoehe(bx + co * .16, bz - si * .16)); s.g += (h - s.g) * (1 - Math.exp(-dt * (h > s.g ? 26 : 17)));
      let n = 0, r = 0; if (!luft) { const v = hoehe(bx, bz), k = hoehe(a[0] + s.x, a[1] + s.z), e = Math.hypot(bx - a[0] - s.x, bz - a[1] - s.z) || .1; n = Math.abs(v - k) < .13 ? Math.atan2(v - k, e) : 0; const l = hoehe(bx + si * .1, bz + co * .1), m = hoehe(bx - si * .1, bz - co * .1); r = Math.abs(l - m) < .09 ? Math.atan2(l - m, .2) : 0; } const w = (1 - klemm(0, 1, q.h / .10)) * (1 - Math.exp(-dt * 16)); s.n += (klemm(-.45, .45, n) - s.n) * w; s.q += (klemm(-.35, .35, r) - s.q) * w; });
    z.x = W.x; z.z = W.z; z.a = W.a;
    // Oberkörper neigen, Kopf und Schultern zum Blick
    let bl = 0, bh = 0; if (W.blick !== null && W.blick !== undefined) { const d = winkel(W.blick - W.a); if (Math.abs(d) < 2.2) { bl = klemm(-1.15, 1.15, d); bh = klemm(-.45, .40, W.hoch || 0) * .7; } } const kb = 1 - Math.exp(-dt * 5); z.bl += (bl - z.bl) * kb; z.bh += (bh - z.bh) * kb;
    const steil = W.v > .4 && !luft ? klemm(-.07, .20, z.vy / Math.max(1, W.v) * .34) : 0; z.st = (z.st || 0) + (steil - (z.st || 0)) * kn; /* Bücken, um einen Hund zu streicheln: je tiefer der Kopf des Hundes, desto tiefer */ const gr = W.greif, tu = gr ? klemm(0, 1, (.95 - (gr.y - W.y)) / .75) : 0, bk = gr ? gr.k * (.42 + .62 * tu) : 0, vor = z.nei + z.st + z.hocke * 1.5 + bk, hb = P[0][1]; for (let b = 0; b < nb; b++) { const o = OBEN[b]; if (!o) continue; let q = R[b]; if (BLICK[b]) q = mal(um(0, 1, 0, z.bl * BLICK[b]), q); if (b === I.Head || b === I.Neck1) q = mal(q, um(0, 0, 1, z.bh * (b === I.Head ? 1 : .4))); R[b] = mal(mal(um(0, 0, 1, -vor * o), um(1, 0, 0, z.rol * o)), q); }
    P[0][0] += Math.sin(vor - bk * .9) * hb * .30 - z.hocke * .25 - bk * .20; P[0][2] += Math.sin(z.rol) * hb * .55;
    // Ziele der Knöchel, dann das Becken so tief, dass beide Beine reichen
    const T = F.map((q, i) => { const s = z.f[i], dx = co * s.x - si * s.z, dz = si * s.x + co * s.z, hub = s.st >= 0 ? Math.sin(Math.PI * Math.min(1, s.st)) * .06 : 0; return [q.X[0] + dx, q.X[1] + s.g - z.y + hub, q.X[2] + dz]; });
    const reich = (l1, l2, a, t) => { const d = Math.hypot(t[0] - a[0], t[2] - a[2]), l = (l1 + l2) * .9985; return a[1] - (t[1] + Math.sqrt(Math.max(.05, l * l - d * d))); }; let tief = 0;
    P[0][1] -= Math.max(0, z.hocke) + (gr ? gr.k * (.05 + .30 * tu) : 0); for (const { O } of SEITE) { const e = E[O]; folge(H, e); folge(H, O); } SEITE.forEach(({ O, K, X }, i) => { const l1 = laenge(minus(H[K], H[O])), l2 = laenge(minus(H[X], H[K])); tief = Math.max(tief, reich(l1, l2, P[O], T[i]) * (1 - klemm(0, 1, F[i].h / .16))); });
    z.sink += (klemm(0, .32, tief) - z.sink) * (1 - Math.exp(-dt * (tief > z.sink ? 30 : 10))); P[0][1] -= z.sink; for (let b = 1; b < nb; b++) folge(H, b);
    if (gr) { /* rechte Hand auf den Kopf des Hundes, Ellbogen nach aussen und unten */ const O = I.RightArm, K = I.RightForeArm, X = I.RightHand, A = P[O], dx = gr.x - W.x, dz = gr.z - W.z, ziel = [co * dx - si * dz, gr.y - z.y + .015, si * dx + co * dz], t = plus(P[X], minus(ziel, P[X]), gr.k), l1 = laenge(minus(P[K], A)), l2 = laenge(minus(P[X], P[K])), v = minus(t, A), l = klemm(Math.abs(l1 - l2) + .03, (l1 + l2) * .995, laenge(v)), w = eins(v), x = (l1 * l1 - l2 * l2 + l * l) / (2 * l), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)), alt = minus(P[K], A); let p = plus(plus(alt, w, -pkt(alt, w)), [-.25, -.35, .45], gr.k * .5); p = eins(plus(p, w, -pkt(p, w)));
      const ell = plus(plus(A, w, x), p, y), hd = plus(A, w, l), B = P[K], X0 = P[X], q1 = kurz(minus(B, A), minus(ell, A)), q2 = kurz(minus(X0, B), minus(hd, ell)); R[O] = mal(q1, R[O]); R[K] = mal(q2, R[K]); P[K] = ell; for (const b of RECHTS) if (b !== O && b !== K && !/Shoulder/.test(J.knochen[b])) { if (b === X || J.knochen[b].startsWith('RightHand')) R[b] = mal(q2, R[b]); folge(H, b); } }
    SEITE.forEach(({ O, K, X, Y }, i) => { const s = z.f[i], A = P[O], B = P[K], X0 = P[X], l1 = laenge(minus(B, A)), l2 = laenge(minus(X0, B)), t = T[i], v = minus(t, A), l = klemm(Math.abs(l1 - l2) + .05, (l1 + l2) * .9992, laenge(v)), w = eins(v), x = (l1 * l1 - l2 * l2 + l * l) / (2 * l), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
      // Beugeebene des Knies: aus der Aufnahme, bei fast gestrecktem Bein aus der Richtung des Oberschenkels
      const va = eins(minus(X0, A)), kb_ = minus(B, A), kq = plus(kb_, va, -pkt(kb_, va)), vo = dreh(R[O], [1, 0, 0]), st = klemm(0, 1, laenge(kq) / .06); let p = plus([kq[0] * st, kq[1] * st, kq[2] * st], vo, .06 * (1.02 - st)); if (s.d) p = dreh(um(0, 1, 0, s.d * .5), p); p = eins(plus(p, w, -pkt(p, w)));
      const kn_ = plus(plus(A, w, x), p, y), en = plus(A, w, l); R[O] = mal(kurz(minus(B, A), minus(kn_, A)), R[O]); R[K] = mal(kurz(minus(X0, B), minus(en, kn_)), R[K]); P[K] = kn_; P[X] = en;
      const k = mal(um(0, 1, 0, s.d), mal(um(0, 0, 1, s.n), um(1, 0, 0, -s.q))); R[X] = mal(k, R[X]); R[Y] = mal(k, R[Y]); folge(H, Y); });
    for (let b = 0; b < nb; b++) schreib(b, R[b], P[b], H[b]);
    return aus;
  }
  // Im Wasser und im Sprung: Haltung allein aus Winkeln. Arme und Beine drehen um die Schulter- und Hüftachse (z), 0 hängt, π/2 zeigt nach vorn, π über den Kopf
  const UNTER = J.knochen.map((_, b) => J.knochen.map((_, c) => c).filter(c => { for (let e = c; e >= 0; e = E[e]) if (e === b) return true; return false; })), GL = ['Left', 'Right'].map((s, i) => ({ v: i ? -1 : 1, A: I[s + 'Arm'], U: I[s + 'ForeArm'], O: I[s + 'UpLeg'], K: I[s + 'Leg'], X: I[s + 'Foot'] }));
  const n_ = { da: 0, w: {} }, um_ = (b, q) => { for (const c of UNTER[b]) R[c] = mal(q, R[c]); };
  /** art, ph (Takt 0 bis 1), k (Anspannung 0 bis 1). Werte: neig, rolle, je Seite arm, ab, ell, hueft, knie, fuss; kopf */
  function zielNass({ art, ph = 0 }) {
    const t = ph * 6.2832, S = Math.sin, g = { neig: 0, rolle: 0, kopf: .1, arm: [.1, .1], ab: [.15, .15], ell: [.2, .2], hueft: [0, 0], knie: [.1, .1], fuss: [.3, .3] };
    if (art === 'kraul') { const a = [0, .5].map(o => { const u = (ph + o) % 1; return Math.PI - u * 6.2832; }), hol = a.map(w => Math.max(0, -S(w))); return { ...g, neig: 1.43, rolle: S(t) * .42, kopf: .42, arm: a, ab: hol.map(h => .12 + h * .30), ell: a.map((w, i) => .18 + hol[i] * 1.25 + Math.max(0, S(w)) * .45), hueft: [S(t * 3) * .24, -S(t * 3) * .24], knie: [.14 + Math.max(0, -S(t * 3 + .7)) * .35, .14 + Math.max(0, S(t * 3 + .7)) * .35], fuss: [.9, .9] }; }
    if (art === 'brust') { const z = ph < .35 ? sanft(ph / .35) : ph < .6 ? 1 - sanft((ph - .35) / .25) : 0, b = ph < .4 ? sanft(ph / .4) : ph < .62 ? 1 - sanft((ph - .4) / .22) : 0; return { ...g, neig: 1.22 - z * .30, kopf: .75 + z * .1, arm: [2.85 - z * 1.35, 2.85 - z * 1.35], ab: [.1 + S(z * 3.14) * .75 + z * .1, .1 + S(z * 3.14) * .75 + z * .1], ell: [.1 + z * 1.2, .1 + z * 1.2], hueft: [b * .95, b * .95], knie: [.1 + b * 1.9, .1 + b * 1.9], fuss: [.9 - b * 1.1, .9 - b * 1.1], spreiz: b * .45 + (ph > .4 && ph < .62 ? .25 : 0) }; }
    if (art === 'treib') return { ...g, neig: .16 + S(t) * .03, kopf: .06, arm: [.72 + S(t) * .2, .72 - S(t) * .2], ab: [.62 + S(t * 2) * .22, .62 + S(t * 2) * .22], ell: [.5, .5], hueft: [.45 + S(t) * .38, .45 - S(t) * .38], knie: [.75 - S(t) * .45, .75 + S(t) * .45], fuss: [.5, .5], spreiz: .2 };
    if (art === 'kopf') return { ...g, neig: ph, kopf: -.15, arm: [3.0, 3.0], ab: [.02, .02], ell: [.05, .05], hueft: [.12 * (1 - Math.min(1, ph)), .12 * (1 - Math.min(1, ph))], fuss: [1, 1] };
    if (art === 'bombe') return { ...g, neig: ph * .25, kopf: -.35, arm: [1.25, 1.25], ab: [.1, .1], ell: [.95, .95], hueft: [2.15, 2.15], knie: [2.2, 2.2], fuss: [.2, .2], krumm: .55 };
    if (art === 'flug') return { ...g, neig: -.04, arm: [2.1 + S(t) * .5, 2.1 - S(t) * .5], ab: [.75, .75], ell: [.3, .3], hueft: [.35, -.08], knie: [.6, .25], fuss: [.7, .7] };
    if (art === 'kletter') return { ...g, neig: .22, kopf: .2, arm: [2.4 + S(t) * .35, 2.4 - S(t) * .35], ab: [.12, .12], ell: [.5 - S(t) * .3, .5 + S(t) * .3], hueft: [.75 + S(t) * .6, .75 - S(t) * .6], knie: [1.1 + S(t) * .5, 1.1 - S(t) * .5], fuss: [.1, .1] };
    return { ...g, arm: [.35, .35], ab: [.3, .3], fuss: [.2, .2] }; /* rand: steht oben und balanciert */
  }
  function nass(f, W) {
    const H = f.kopf, g = f.g, Z = zielNass(W.wasser), w = n_.w, k = n_.da ? 1 - Math.exp(-Math.min(.05, W.dt || .016) * (W.wasser.art === 'kraul' ? 20 : 11)) : 1; n_.da = 1; Z.spreiz ??= 0; Z.krumm ??= 0;
    for (const q in Z) if (Array.isArray(Z[q])) { w[q] ||= [0, 0]; for (let i = 0; i < 2; i++) w[q][i] += (q === 'arm' ? winkel(Z[q][i] - w[q][i]) : Z[q][i] - w[q][i]) * k; } else w[q] = (w[q] ?? 0) + (Z[q] - (w[q] ?? 0)) * k;
    const r = zeile(C.warten, 0); for (let b = 0; b < nb; b++) R[b] = lies(g, r, b); um_(I.Spine, um(0, 0, 1, -w.krumm)); um_(I.Neck, um(0, 0, 1, w.kopf + w.krumm * .5));
    GL.forEach((G, i) => { const z_ = a => um(0, 0, 1, a), x_ = a => um(1, 0, 0, a); um_(G.U, z_(w.ell[i])); um_(G.A, mal(z_(w.arm[i] - w.krumm), x_(G.v * w.ab[i]))); um_(G.K, z_(-w.knie[i])); um_(G.X, z_(-w.fuss[i])); um_(G.O, mal(z_(w.hueft[i]), x_(G.v * w.spreiz))); });
    const q = mal(um(0, 0, 1, -w.neig), um(0, 1, 0, w.rolle)), c = [0, 1.25 * f.bein, 0]; for (let b = 0; b < nb; b++) R[b] = mal(q, R[b]); P[0] = plus(c, dreh(q, minus(H[0], c))); for (let b = 1; b < nb; b++) folge(H, b);
    z.y = W.y; z.oy = W.y; z.x = W.x; z.z = W.z; z.a = W.a; z.f.forEach(s => { s.g = W.y; s.p = null; }); for (let b = 0; b < nb; b++) schreib(b, R[b], P[b], H[b]); return aus;
  }
  function schreib(b, q, p, h) { const [x, y, z_, w] = q, o = b * 12, m = [1 - 2 * (y * y + z_ * z_), 2 * (x * y - z_ * w), 2 * (x * z_ + y * w), 2 * (x * y + z_ * w), 1 - 2 * (x * x + z_ * z_), 2 * (y * z_ - x * w), 2 * (x * z_ - y * w), 2 * (y * z_ + x * w), 1 - 2 * (x * x + y * y)]; for (let k = 0; k < 3; k++) { for (let j = 0; j < 3; j++) aus[o + k * 4 + j] = m[k * 3 + j]; aus[o + k * 4 + 3] = p[k] - (m[k * 3] * h[0] + m[k * 3 + 1] * h[1] + m[k * 3 + 2] * h[2]); } }
  return { rechne, z, ARM, spine: I.Spine1, neu() { z.y = null; } };
}
