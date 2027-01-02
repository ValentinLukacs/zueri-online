// Türen der Trams: Aus den fertigen Wagenteilen werden die Türflügel auf der rechten Seite herausgeschnitten. Am Halt gehen sie auf: erst
// ein Stück nach aussen, dann zur Seite. Geschnitten wird einmal je Wagenteil in kleinen Stücken; bis dahin bleibt das Tram zu wie bisher.
import * as THREE from 'three';
const Y0 = .345, Y1 = 2.47, ZI = 1.115, klemm = (a, b, x) => Math.max(a, Math.min(b, x)), weich = u => { u = klemm(0, 1, u); return u * u * (3 - 2 * u); };
/** Mitte und Breite der Türen je Bauart und Wagenteil, wie in bau/trams.py. Türen sind rechts (+z) */
export const TUEREN = { flex: { tuer: [[-1.62, 1.34], [1.62, 1.34]], kopf: [[1.73, .84]], heck: [[-1.93, .84]], rad: [] }, cobra: { tuer: [[-1.45, 1.30], [1.75, 1.30]], kopf: [[1.23, .90]], heck: [[-1.38, 1.30]], rad: [[0, 1.30]] } };
export const BODEN = .36, ZEIT = 1.1;

function* schneide(geo, T, art) { // gibt [Rest, Flügel nach −x, Flügel nach +x]
  const ix = geo.index?.array ?? [...Array(geo.attributes.position.count).keys()], namen = Object.keys(geo.attributes).filter(n => geo.attributes[n].count === geo.attributes.position.count && !geo.attributes[n].isInstancedBufferAttribute), at = namen.map(n => geo.attributes[n]), gr = at.map(a => a.itemSize), P = geo.attributes.position, hol = ['getX', 'getY', 'getZ', 'getW'];
  const lies = i => { const v = []; at.forEach((a, k) => { for (let j = 0; j < gr[k]; j++) v.push(a[hol[j]](i)); }); return v; }; let o = 0; const ab = gr.map(s => (o += s, o - s)), pp = ab[namen.indexOf('position')], pn = ab[namen.indexOf('normal')], rest = [], neu = [], fl = [[], []]; let muster = null;
  const fach = (l, V) => { for (let i = 1; i + 1 < V.length; i++) l.push(V[0], V[i], V[i + 1]); }, teil = (V, ax, w, s) => { const A = [], B = []; for (let i = 0; i < V.length; i++) { const u = V[i], v = V[(i + 1) % V.length], a = s * (u[pp + ax] - w), b = s * (v[pp + ax] - w); (a >= 0 ? A : B).push(u); if (a >= 0 !== b >= 0) { const t = a / (a - b), m = u.map((x, j) => x + (v[j] - x) * t); A.push(m); B.push(m); } } return [A, B]; };
  for (let i = 0; i < ix.length; i += 3) { if (i % 900 === 0) yield; const a = ix[i], b = ix[i + 1], c = ix[i + 2]; if (Math.min(P.getZ(a), P.getZ(b), P.getZ(c)) < ZI) { rest.push(a, b, c); continue; } const X0 = Math.min(P.getX(a), P.getX(b), P.getX(c)), X1 = Math.max(P.getX(a), P.getX(b), P.getX(c)), t = T.find(([x, w]) => X1 > x - w / 2 && X0 < x + w / 2); if (!t || Math.max(P.getY(a), P.getY(b), P.getY(c)) < Y0 || Math.min(P.getY(a), P.getY(b), P.getY(c)) > Y1) { rest.push(a, b, c); continue; }
    let V = [lies(a), lies(b), lies(c)]; for (const [ax, w, s] of [[0, t[0] - t[1] / 2, 1], [0, t[0] + t[1] / 2, -1], [1, Y0, 1], [1, Y1, -1]]) { const [A, B] = teil(V, ax, w, s); if (B.length > 2) fach(neu, B); V = A; if (V.length < 3) break; } if (V.length < 3) continue; muster ||= V[0];
    if (t[1] < 1) fach(fl[art === 'heck' ? 1 : 0], V); else { const [A, B] = teil(V, 0, t[0], -1); if (A.length > 2) fach(fl[0], A); if (B.length > 2) fach(fl[1], B); } }
  yield;
  if (muster && pn !== undefined) for (const [x, w] of T) { // Türleibung und Schwelle, Kanten der Flügel
    const vier = (l, E, n) => { const Q = E.map(q => { const v = muster.slice(); for (let k = 0; k < 3; k++) { v[pp + k] = q[k]; v[pn + k] = n[k]; } return v; }), u = new THREE.Vector3(...E[1]).sub(new THREE.Vector3(...E[0])), r = new THREE.Vector3(...E[2]).sub(new THREE.Vector3(...E[0])); if (u.cross(r).dot(new THREE.Vector3(...n)) < 0) Q.reverse(); fach(l, Q); }, za = 1.178, zi = 1.07, a = x - w / 2, b = x + w / 2, steh = X => [[X, Y0, zi], [X, Y0, za], [X, Y1, za], [X, Y1, zi]], lieg = Y => [[a, Y, zi], [a, Y, za], [b, Y, za], [b, Y, zi]];
    vier(neu, steh(a), [1, 0, 0]); vier(neu, steh(b), [-1, 0, 0]); vier(neu, lieg(Y0 + .004), [0, 1, 0]); vier(neu, lieg(Y1), [0, -1, 0]); }
  const bau = (V, alt) => { const n0 = alt ? P.count : 0, g = new THREE.BufferGeometry(); at.forEach((A, k) => { const s = gr[k], F = new Float32Array((n0 + V.length) * s); for (let i = 0; i < n0; i++) for (let j = 0; j < s; j++) F[i * s + j] = A[hol[j]](i); V.forEach((v, i) => { for (let j = 0; j < s; j++) F[(n0 + i) * s + j] = v[ab[k] + j]; }); g.setAttribute(namen[k], new THREE.BufferAttribute(F, s)); }); g.setIndex([...(alt || []), ...V.map((_, i) => i + n0)]); return g; };
  yield; const r = bau(neu, rest); yield; return [r, ...fl.map(V => { // Rückseite der Flügel, sonst sieht man von innen hindurch
    const n = V.length; if (!n) return null; for (let i = 0; i < n; i += 3) for (const q of [2, 1, 0]) { const v = V[i + q].slice(); v[pp + 2] -= .03; if (pn !== undefined) { v[pn] *= -1; v[pn + 1] *= -1; v[pn + 2] *= -1; } V.push(v); } return bau(V); })];
}

/** teile: Formen nach Name, routes: je Linie jetzt oder eigen; ton(i, auf, M) beim Öffnen und Schliessen */
export function tramtueren({ teile, volk, glas, scene, routes, mobil, ton }) {
  const F = {}, auf = [], war = [], M = new THREE.Matrix4(); let arbeit = null, alt = null;
  const scheibe = (g, m) => { const o = new THREE.InstancedMesh(g, glas, m); o.count = 0; o.frustumCulled = false; o.userData.regt = true; o.renderOrder = 5; scene.add(o); return o; };
  function* baue(t, a) { const k = `${t}_${a}`, T = TUEREN[t][a], m = mobil ? 3 : 6, A = yield* schneide(teile[k], T, a), B = yield* schneide(teile[k + '_g'], T, a); yield; const S = []; for (const g of A) { S.push(g && volk.neuerSchwarm(g, m)); yield; } F[k] = { S, G: B.map(g => g && scheibe(g, m)), m, weg: T[0][1] < 1 ? T[0][1] * .95 : T[0][1] * .475 }; }
  return {
    /** Wie weit die Türen von Tram i offen sind, 0 bis 1 */ offen: i => auf[i] || 0,
    /** Einmal je Bild, t in Sekunden. nah(i): steht das Tram so nah, dass man die Türen sieht? */
    schritt(t, nah) { const dt = alt === null ? 0 : klemm(0, .1, t - alt); alt = t; for (let i = 0; i < routes.length; i++) { const q = routes[i].eigen || routes[i].jetzt, soll = q?.hier && !(q.v > .05) && q.rest > ZEIT + .2 ? 1 : 0; if (soll !== (war[i] || 0)) { war[i] = soll; if (nah(i)) ton?.(i, soll); } if (soll || auf[i]) auf[i] = klemm(0, 1, (auf[i] || 0) + (soll ? dt : -dt) / ZEIT); }
      const e = performance.now(); while (arbeit && performance.now() - e < 2.5) if (arbeit.g.next().done) arbeit = null; },
    /** Zeichnet das Wagenteil mit offenen Türen. false: nicht nötig oder noch nicht bereit, dann wie sonst */
    setze(i, t, a, B, l) { const u = auf[i]; if (!TUEREN[t][a].length) return false; const k = `${t}_${a}`, q = F[k]; if (!q) { if (!arbeit) arbeit = { k, g: baue(t, a) }; return false; } if (!(u > .002) || q.S[0].n >= q.m) return false;
      q.S[0].setze(B, null, null, null, null, 0, l); this.glas_(q.G[0], B); for (const s of [1, 2]) { if (!q.S[s]) continue; M.makeTranslation((s === 1 ? -1 : 1) * q.weg * weich((u - .12) / .88), 0, .075 * weich(u / .25)).premultiply(B); q.S[s].setze(M, null, null, null, null, 0, l); if (q.G[s]) this.glas_(q.G[s], M); } return true; },
    glas_(o, B) { if (o && o.count < o.instanceMatrix.count) o.setMatrixAt(o.count++, B); },
    vor() { for (const k in F) for (const o of F[k].G) if (o) o.count = 0; }, fertig() { for (const k in F) { for (const s of F[k].S) s?.fertig(); for (const o of F[k].G) if (o) { o.visible = o.count > 0; if (o.count) o.instanceMatrix.needsUpdate = true; } } },
    get bereit() { return Object.keys(F); }
  };
}
