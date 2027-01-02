// Die Fahrertüre öffnet sich: Aus der fertigen Karosserie wird sie entlang der Türfugen herausgeschnitten (Masse TUER in aufsteigen.js),
// Schnittkanten bekommen Einstieg und Türkante. Gerechnet wird beim Näherkommen in kleinen Stücken und je Bauart nur einmal.
import * as THREE from 'three';
import { TUER } from './aufsteigen.js';
const FELDER = ['position', 'normal', 'uv', 'color'], GR = { position: 3, normal: 3, uv: 2, color: 4 };

/** Halbräume [a, b, c, d]: drin ist, wo ax + by + cz + d >= 0. Zwei Körper: unter und über der Gürtellinie */
function koerper(T) {
  const { h, a, b, g, zs, o, sv, so, H } = T, linie = (x0, y0, x1, y1, v) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); return [v * dy / l, v * -dx / l, 0, v * (dx * y0 - dy * x0) / l]; }, k = .30, n = Math.hypot(1, k);
  const hinten = linie(h - .012, zs, h - .002, g, 1), oben_h = linie(h, .5, h - .05, H, 1);
  return [[hinten, [-1, 0, 0, a], linie(a - .10, zs, a, .60, -1), [0, 1, 0, -zs], [0, -1, 0, g], [0, 0, -1, -(b - .145)]], [oben_h, linie(sv, g, so, o, -1), [0, 1, 0, -g], [0, -1, 0, o], [0, -k / n, -1 / n, (-(b - .145) + k * g) / n]]];
}
const wert = (p, v) => p[0] * v[0] + p[1] * v[1] + p[2] * v[2] + p[3];
/** Vieleck an einer Ebene teilen: [innen, aussen] */
function teile(P, p) { const A = [], B = []; for (let i = 0; i < P.length; i++) { const u = P[i], v = P[(i + 1) % P.length], a = wert(p, u), b = wert(p, v); (a >= 0 ? A : B).push(u); if ((a >= 0) !== (b >= 0)) { const t = a / (a - b), m = u.map((x, j) => x + (v[j] - x) * t); A.push(m); B.push(m); } } return [A, B]; }

/** Teilt eine Form in [Rest, Türe]. Die Türe liegt danach um ihr Scharnier. In Stücken, damit das Bild nicht hakt */
function* schneide(geo, T, kanten) {
  const V = koerper(T), ix = geo.index.array, at = FELDER.map(n => geo.attributes[n]).filter(Boolean), namen = FELDER.filter(n => geo.attributes[n]), lies = i => { const v = []; for (let k = 0; k < at.length; k++) { const a = at[k], n = a.itemSize; for (let j = 0; j < n; j++) v.push(j === 0 ? a.getX(i) : j === 1 ? a.getY(i) : j === 2 ? a.getZ(i) : a.getW(i)); } return v; };
  const rest = [], tuer = [], gr = at.map(a => a.itemSize), lang = gr.reduce((a, b) => a + b, 0), dazu = (l, P) => { for (let i = 1; i + 1 < P.length; i++) l.push(P[0], P[i], P[i + 1]); }, P_ = geo.attributes.position; let lack = null;
  const x0 = T.h - .2, x1 = Math.max(T.a, T.sv) + .1, zi = -(T.b - .30);
  for (let i = 0; i < ix.length; i += 3) { if (i % 360 === 0) yield; const a = ix[i], b = ix[i + 1], c = ix[i + 2], ax = P_.getX(a), bx = P_.getX(b), cx = P_.getX(c), az = P_.getZ(a), bz = P_.getZ(b), cz = P_.getZ(c), ay = P_.getY(a);
    if (Math.max(ax, bx, cx) < x0 || Math.min(ax, bx, cx) > x1 || Math.min(az, bz, cz) > zi) { rest.push(a, b, c); continue; } const D = [lies(a), lies(b), lies(c)];
    if (!lack && ay > .62 && ay < .75 && az < -(T.b - .05) && ax > T.h + .1 && ax < T.a - .1) lack = D[0]; { const mx = (ax + bx + cx) / 3, my = (ay + P_.getY(b) + P_.getY(c)) / 3, mz = (az + bz + cz) / 3; if (mz < -(T.b - .055) && my > T.g + .03 && Math.abs(mx - T.spiegel) < .13) { tuer.push(...D); continue; } } // Aussenspiegel hängt an der Türe
    let da = [D]; for (const k of V) { const weiter = []; for (const P of da) { let in_ = P; for (const p of k) { const [A, B] = teile(in_, p); if (B.length > 2) weiter.push(B); in_ = A; if (in_.length < 3) break; } if (in_.length > 2) dazu(tuer, in_); } da = weiter; } for (const P of da) dazu(rest, P); }
  if (kanten && lack) { // Türkante, Einstieg und Säulen: Streifen in Wagenfarbe quer zur Blechdicke
    const { h, a, g, zs, b } = T, zi = -(b - .145), za = y => -(b - .055 - .05 * Math.max(0, 1 - (y - zs) / .2)), no = FELDER.indexOf('normal') * 3, V_ = (x, y, z, n) => { const v = lack.slice(); v[0] = x; v[1] = y; v[2] = z; v[no] = n[0]; v[no + 1] = n[1]; v[no + 2] = n[2]; return v; }, vier = (l, A, n) => { const Q = A.map(q => V_(...q, n)); const u = new THREE.Vector3(...A[1]).sub(new THREE.Vector3(...A[0])), w = new THREE.Vector3(...A[2]).sub(new THREE.Vector3(...A[0])); if (u.cross(w).dot(new THREE.Vector3(...n)) < 0) Q.reverse(); dazu(l, Q); };
    const steh = (x, y0, y1) => [[x, y0, zi], [x, y0, za(y0)], [x, y1, za(y1)], [x, y1, zi]], lieg = (y, u, v) => [[u, y, zi], [u, y, za(y)], [v, y, za(y)], [v, y, zi]]; const m = (zs + g) / 2;
    for (const [y0, y1] of [[zs, zs + .2], [zs + .2, m], [m, g]]) { vier(tuer, steh(h + .004, y0, y1), [-1, 0, 0]); vier(rest, steh(h - .004, y0, y1), [1, 0, 0]); vier(tuer, steh(a - .004, Math.max(y0, .60), Math.max(y1, .61)), [1, 0, 0]); vier(rest, steh(a + .004, y0, y1), [-1, 0, 0]); } vier(tuer, lieg(zs + .004, h, a - .1), [0, -1, 0]); vier(rest, lieg(zs - .002, h, a - .1), [0, 1, 0]); }
  const bau = (ecken, alt) => { const n = ecken.length + alt.length, g = new THREE.BufferGeometry(), A = gr.map(s => new Float32Array(n * s)); let j = 0; const setz = v => { let o = 0; for (let k = 0; k < gr.length; k++) { for (let s = 0; s < gr[k]; s++) A[k][j * gr[k] + s] = v[o++]; } j++; };
    return [g, A, setz, () => { namen.forEach((m, k) => g.setAttribute(m, new THREE.BufferAttribute(A[k], gr[k]))); return g; }]; };
  yield; const t = bau(tuer, []); for (const v of tuer) { const w = v.slice(); w[0] -= T.a; w[2] += T.b - .03; t[2](w); } const gt = t[3](); gt.setIndex([...tuer.keys()]); yield;
  // Rest: unveränderte Dreiecke behalten ihre Ecken, nur die geschnittenen kommen neu dazu
  const alt = rest.filter(q => typeof q === 'number'), neu = rest.filter(q => typeof q !== 'number'), n0 = P_.count, gz = new THREE.BufferGeometry(); yield; for (const [k, m] of namen.entries()) { yield; const s = gr[k], F = new Float32Array((n0 + neu.length) * s), a = at[k]; for (let i = 0; i < n0; i++) { F[i * s] = a.getX(i); F[i * s + 1] = a.getY(i); if (s > 2) F[i * s + 2] = a.getZ(i); if (s > 3) F[i * s + 3] = a.getW(i); } let o = 0; for (let q = 0; q < k; q++) o += gr[q]; neu.forEach((v, i) => { for (let j = 0; j < s; j++) F[(n0 + i) * s + j] = v[o + j]; }); gz.setAttribute(m, new THREE.BufferAttribute(F, s)); } yield;
  gz.setIndex([...alt, ...neu.keys().map(i => i + n0)]); void lang; return [gz, gt];
}

/** Je Bauart ein Auto mit ausgeschnittener Türe. schritt: Geometrie eines verbeulten Autos darf an die Stelle der heilen treten */
export function autotuer({ teile: F, volk, glas, scene }) {
  const fertig = {}, M = new THREE.Matrix4(), scheibe = g => { const o = new THREE.InstancedMesh(g, glas, 2); o.count = 0; o.frustumCulled = false; o.userData.regt = true; o.renderOrder = 5; scene.add(o); return o; };
  let arbeit = null; // { a, g }: Bauart, die gerade in kleinen Stücken vorbereitet wird
  function* baue(a) { const T = TUER[a], [r, t] = yield* schneide(F['n_' + a], T, true), [gr, gt] = yield* schneide(F['ng_' + a], T, false); yield; const R = volk.neuerSchwarm(r, 2); yield; fertig[a] = { T, r: R, t: volk.neuerSchwarm(t, 2), gr: scheibe(gr), gt: scheibe(gt) }; }
  const hole = a => { if (!fertig[a]) { for (const g = arbeit?.a === a ? arbeit.g : baue(a); !g.next().done;); if (arbeit?.a === a) arbeit = null; } return fertig[a]; };
  const glasZu = (o, B) => { if (o.count < 2) o.setMatrixAt(o.count++, B); };
  return { bereit(a) { if (!fertig[a] && arbeit?.a !== a) arbeit = { a, g: baue(a) }; }, /** höchstens ms Millisekunden daran arbeiten */ weiter(ms = 3) { const t = performance.now(); while (arbeit && performance.now() - t < ms) if (arbeit.g.next().done) arbeit = null; }, /** w Winkel, l Licht wie in fahren.js */ setze(a, B, farbe, w, l) { const q = hole(a), c = Math.cos(w), s = Math.sin(w); q.r.setze(B, farbe, null, null, null, 0, l); glasZu(q.gr, B); M.set(c, 0, -s, q.T.a, 0, 1, 0, 0, s, 0, c, -(q.T.b - .03), 0, 0, 0, 1).premultiply(B); q.t.setze(M, farbe, null, null, null, 0, l); glasZu(q.gt, M); },
    leer() { for (const a in fertig) fertig[a].gr.count = fertig[a].gt.count = 0; }, fertig() { this.weiter(); for (const a in fertig) { const q = fertig[a]; q.r.fertig(); q.t.fertig(); for (const o of [q.gr, q.gt]) { o.visible = o.count > 0; if (o.count) o.instanceMatrix.needsUpdate = true; } } } };
}
