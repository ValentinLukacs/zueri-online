// Sihlhochstrasse und Autobahnkreuz Brunau als Brücken (Paket 64): Fahrbahn, Hohlkasten, Brüstung mit Geländer, Pfeiler, Leitlinien und Kandelaber. Masse aus hochstrasse/koerper.py, Gestalt von Hand nach Fotos.
import * as THREE from 'three';
import { HALB, ACHSEN, FELDER, KANTEN, PFEILER, WAENDE } from './hochstrassendaten.js';
import { beleuchtet } from './bau.js';
import { bahnen } from './hochstrassenfeld.js';

const BETON = [.40, .39, .36], HELL = [.47, .46, .425], DUNKEL = [.27, .262, .24], STAHL = [.36, .38, .39], KAPPE = 300; // Länge der Stücke in Metern
/** Beton mit Schalbrettern, Laufspuren unter den Kappen und Flecken am Fuss, aus der Lage gerechnet */
export function sichtbeton(U) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0 });
  m.onBeforeCompile = s => {
    beleuchtet(s, U); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', 'if(vNl.y<-.5)totalEmissiveRadiance+=diffuseColor.rgb*lichtBei(vWl,vec3(0.),0.)*uNight*.55;\n#include <lights_fragment_begin>');
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHs;varying vec3 vHn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHs=(modelMatrix*vec4(position,1.)).xyz;vHn=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vHs;varying vec3 vHn;
float hsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float hsn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{vec3 p=vHs;float w=1.-smoothstep(.5,.8,abs(vHn.y)),l=abs(vHn.x)>abs(vHn.z)?p.z:p.x,nah=1.-smoothstep(25.,90.,length(cameraPosition-p));vec2 q=w>.5?vec2(l,p.y):p.xz;
float g=hsn(q*.35)*.6+hsn(q*1.7)*.4,f=hsn(q*9.);float brett=w>.5?fract(l*2.):fract(p.x*.8+p.z*.6);float fuge=smoothstep(.0,.05,brett)*smoothstep(.0,.05,1.-brett);
float lauf=w*smoothstep(.45,.8,hsn(vec2(l*2.3,p.y*.12)));diffuseColor.rgb*=(.80+.34*g)*(1.-.10*nah*(1.-fuge))*(.94+.12*f*nah)*(1.-.26*lauf);}`);
  };
  return m;
}
function sammler() { const P = [], N = [], C = []; const dreh = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map(q => q / l); };
  const drei = (a, b, c, f, n = dreh(a, b, c)) => { for (const q of [a, b, c]) { P.push(...q); N.push(...n); C.push(...f); } };
  return { P, drei, vier: (a, b, c, d, f, n) => { n ??= dreh(a, b, c); drei(a, b, c, f, n); drei(a, c, d, f, n); }, netz(m) { if (!P.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeBoundingSphere(); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; } }; }
const punkte = a => Array.from({ length: a.length / 3 }, (_, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]);

export async function hochstrasse({ ruhe = async () => { }, scene, belag, U, nacht }) {
  const G = new THREE.Group(), T = new Map(), beton = sichtbeton(U), key = (x, z) => Math.floor(x / KAPPE) + '_' + Math.floor(z / KAPPE), S = p => { const k = key(p[0], p[2]); let t = T.get(k); if (!t) T.set(k, t = { b: sammler(), s: sammler(), o: sammler(), w: sammler(), l: sammler(), x: 0, z: 0 }); return t; };
  // Oberfläche und Unterseite der Platte
  for (const F of FELDER) { const p = punkte(F), t = S(p[0]), v = p.map(q => new THREE.Vector2(q[0], q[2])); for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(v, [])) { let a = p[i], b = p[j], c = p[k]; if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0) [b, c] = [c, b]; t.o.drei(a, b, c, BETON, [0, 1, 0]); const u = q => [q[0], q[1] - .32, q[2]]; t.b.drei(u(a), u(c), u(b), DUNKEL, [0, -1, 0]); } }
  // Hohlkasten unter jeder Fahrbahn
  const quer = ACHSEN.map(a => { const P = punkte(a), n = P.length; return P.map((p, i) => { const q = P[Math.max(0, i - 1)], r = P[Math.min(n - 1, i + 1)], l = Math.hypot(r[0] - q[0], r[2] - q[2]) || 1; return { p, n: [-(r[2] - q[2]) / l, (r[0] - q[0]) / l] }; }); });
  const zu = new Set(WAENDE.flatMap(([i, k, e]) => Array.from({ length: e - k }, (_, j) => i + ',' + (k + j))));
  for (const [nr, Q] of quer.entries()) { await ruhe(); const o = ({ p, n }, v, h) => [p[0] + n[0] * v, p[1] + h, p[2] + n[1] * v], R = [[-3.4, -.30], [-2.5, -1.85], [2.5, -1.85], [3.4, -.30]]; for (let i = 0; i < Q.length - 1; i++) { const t = S(Q[i].p); if (zu.has(nr + ',' + i)) { for (const v of [-5.25, 5.25]) { const w = [o(Q[i], v, -.3), o(Q[i + 1], v, -.3), o(Q[i + 1], v, -4.4), o(Q[i], v, -4.4)]; v < 0 ? t.b.vier(...w, HELL) : t.b.vier(...w.reverse(), HELL); } for (const [n, s] of [[i, 1], [i + 1, -1]]) if (!zu.has(nr + ',' + (n === i ? i - 1 : i + 1))) { const w = [o(Q[n], -5.25, -.3), o(Q[n], 5.25, -.3), o(Q[n], 5.25, -4.4), o(Q[n], -5.25, -4.4)]; s > 0 ? t.b.vier(...w, HELL) : t.b.vier(...w.reverse(), HELL); } continue; } for (let k = 0; k < 3; k++) t.b.vier(o(Q[i], ...R[k]), o(Q[i], ...R[k + 1]), o(Q[i + 1], ...R[k + 1]), o(Q[i + 1], ...R[k]), k === 1 ? DUNKEL : BETON); }
    // Widerlager an beiden Enden
    for (const [q, s] of [[Q[0], 1], [Q[Q.length - 1], -1]]) if (q.p[0] > -1795) { const t = S(q.p), a = o(q, -HALB, -.02), b = o(q, HALB, -.02), c = o(q, HALB, -7), d = o(q, -HALB, -7); s > 0 ? t.b.vier(a, b, c, d, BETON) : t.b.vier(b, a, d, c, BETON); } }
  // Brüstung: Kappe, Aussenseite, Innenseite; darauf ein Rohr
  for (const { v, p: a } of KANTEN) { await ruhe(); const P = punkte(a), n = P.length, N = P.map((p, i) => { const q = P[Math.max(0, i - 1)], r = P[Math.min(n - 1, i + 1)], l = Math.hypot(r[0] - q[0], r[2] - q[2]) || 1; return [-(r[2] - q[2]) / l * v, (r[0] - q[0]) / l * v]; }), o = (i, w, h) => [P[i][0] + N[i][0] * w, P[i][1] + h, P[i][2] + N[i][1] * w], F = [[-.30, 0, HELL], [-.24, .84, HELL], [.06, .84, HELL], [.06, -.62, BETON], [-.10, -.62, DUNKEL], [-.10, -.30, null]];
    for (let i = 0; i < n - 1; i++) { const t = S(P[i]); for (let k = 0; k < 5; k++) { const [w, h, f] = F[k], [w2, h2] = F[k + 1], q = [o(i, w, h), o(i, w2, h2), o(i + 1, w2, h2), o(i + 1, w, h)]; v > 0 ? t.b.vier(q[0], q[3], q[2], q[1], f) : t.b.vier(...q, f); } // Rohr auf Pfosten
      const r = .035, R = (j, w) => [0, 1, 2, 3].map(e => o(j, w + Math.cos(e * 1.571) * r, 1.10 + Math.sin(e * 1.571) * r)), A = R(i, -.09), B = R(i + 1, -.09); for (let e = 0; e < 4; e++) t.s.vier(A[e], B[e], B[(e + 1) % 4], A[(e + 1) % 4], STAHL); const c = o(i, -.12, .84), d = o(i, -.06, .84), g = o(i, -.06, 1.10), h = o(i, -.12, 1.10); t.s.vier(c, d, g, h, STAHL); t.s.vier(d, c, h, g, STAHL); } }
  // Randlinien und Leitlinien; Kandelaber am rechten Rand
  const strich = (q, r, v0, v1) => { const t = S(q.p), o = ({ p, n }, v) => [p[0] + n[0] * v, p[1] + .02, p[2] + n[1] * v]; let a = o(q, v0), b = o(q, v1), c = o(r, v1), d = o(r, v0); t.w.vier(a, b, c, d, [1, 1, 1], [0, 1, 0]); }, allein = (q, v, i) => !bahnen(q.p[0] + q.n[0] * v, q.p[2] + q.n[1] * v).some(b => b[2] !== i && Math.abs(b[0] - q.p[1]) < 1.3), zw = (a, b, f) => ({ p: a.p.map((v, i) => v + (b.p[i] - v) * f), n: a.n.map((v, i) => v + (b.n[i] - v) * f) });
  quer.forEach((Q, i) => { for (let k = 0; k < Q.length - 1; k++) { for (const s of [-1, 1]) if (allein(Q[k], s * 4.3, i) && allein(Q[k + 1], s * 4.3, i)) strich(Q[k], Q[k + 1], s > 0 ? 4.2 : -4.4, s > 0 ? 4.4 : -4.2); if (k % 4 === 0 && allein(Q[k], 0, i)) { strich(Q[k], Q[k + 1], -.08, .08); if (k + 2 < Q.length) strich(Q[k + 1], zw(Q[k + 1], Q[k + 2], .5), -.08, .08); }
      if (k % 10 === 5 && allein(Q[k], 5.2, i)) { const { p, n } = Q[k], t = S(p), f = (w, h, d = 0) => [p[0] + n[0] * w - n[1] * d, p[1] + h, p[2] + n[1] * w + n[0] * d], e = [[-.06, -.06], [.06, -.06], [.06, .06], [-.06, .06]]; for (let j = 0; j < 4; j++) { const [a, b] = e[j], [c, d] = e[(j + 1) % 4]; t.s.vier(f(5.38 + a, .8, b), f(5.38 + a, 9.6, b), f(5.38 + c, 9.6, d), f(5.38 + c, .8, d), STAHL); t.s.vier(f(5.4, 9.5 + a, b), f(3.6, 9.8 + a, b), f(3.6, 9.8 + c, d), f(5.4, 9.5 + c, d), STAHL); } t.s.vier(f(4.1, 9.86, -.16), f(4.1, 9.86, .16), f(3.3, 9.92, .16), f(3.3, 9.92, -.16), STAHL); t.l.vier(f(4.05, 9.76, -.13), f(3.35, 9.80, -.13), f(3.35, 9.80, .13), f(4.05, 9.76, .13), [1, .86, .62]); } } });
  // Pfeiler: Scheibe mit runden Enden, oben breiter
  for (const [x, fuss, z, a, y] of PFEILER) { await ruhe(); const t = S([x, 0, z]), c = Math.cos(a), s = Math.sin(a), o = (u, h, v) => [x + c * u + s * v, h, z - s * u + c * v], ring = k => { const R = []; for (const e of [1, -1]) for (let i = 0; i <= 5; i++) { const w = (i / 5 - .5) * Math.PI; R.push([Math.sin(w) * .55 * e, e * (k * .95 + Math.cos(w) * .55)]); } return R; }, H = [[fuss, 1], [y - 4.2, 1], [y - 1.84, 1.95]]; for (let j = 0; j < 2; j++) { const A = ring(H[j][1]), B = ring(H[j + 1][1]); for (let i = 0; i < A.length; i++) { const k = (i + 1) % A.length; const q = [o(A[i][0], H[j][0], A[i][1]), o(A[k][0], H[j][0], A[k][1]), o(B[k][0], H[j + 1][0], B[k][1]), o(B[i][0], H[j + 1][0], B[i][1])]; t.b.vier(...q, HELL); } } }
  const metall = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .4, side: THREE.DoubleSide }), leuchte = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), licht = leuchte.color; let n = 0;
  for (const t of T.values()) { await ruhe(); const M = []; for (const [q, m] of [[t.b, beton], [t.s, metall], [t.l, leuchte]]) { const o = q.netz(m); if (o) { if (m !== beton) { o.castShadow = false; o.userData.weit = m === metall ? 420 : 900; } M.push(o); } }
    for (const [q, m, h] of [[t.o, belag.asphalt, 0], [t.w, belag.weiss, 1]]) if (q.P.length) { const g = new THREE.BufferGeometry(), P = new Float32Array(q.P.length), N = new Float32Array(q.P.length); for (let i = 0; i < P.length; i += 3) { P[i] = q.P[i] * 128; P[i + 1] = (q.P[i + 1] - 30) * 128; P[i + 2] = q.P[i + 2] * 128; N[i + 1] = 1; } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.computeBoundingSphere(); const o = new THREE.Mesh(g, m); o.scale.setScalar(1 / 128); o.position.set(0, 30, 0); o.receiveShadow = true; if (h) o.userData.weit = 420; M.push(o); }
    for (const o of M) { o.name = 'Hochstrasse'; o.updateMatrix(); o.matrixAutoUpdate = false; G.add(o); const b = o.geometry.boundingSphere.clone().applyMatrix4(o.matrix); o.userData.mitte = b.center; o.userData.r = b.radius; n++; } }
  scene.add(G);
  return { G, netze: n, schritt(cam) { const p = cam.position; G.visible = p.x < 300 && p.z > -600; if (!G.visible) return; licht.setScalar(.35 + 2.2 * nacht()); for (const o of G.children) { const w = o.userData.weit; if (w) o.visible = o.userData.mitte.distanceTo(p) - o.userData.r < w; } } };
}
