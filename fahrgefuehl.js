// Was ein Fahrzeug vom anderen unterscheidet und was man davon sieht: Federung, Beulen, Rauch und Gischt an den Reifen.
// Wie es sich bewegt, entscheidet weiterhin allein der Spielkern (kern/src/fahrzeug.rs); nr ist dort die Zeile in WERTE.
import * as THREE from 'three';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x));

/** nr: Zeile im Kern, vmax m/s, weich: Neigen und Nicken, feder [Härte, Dämpfung], halbe Länge und Breite, motor: Zylinderton in Hz bei Leerlauf und voller Drehzahl, Gänge in m/s */
export const TYP = {
  klein: { hoch: 0, weit: -.5, nr: 3, vmax: 19, weich: 1.0, feder: [110, 11], lang: 1.87, breit: .86, motor: [38, 128], gang: [0, 5, 9, 13, 20], rau: .8 },
  kompakt: { nr: 1, vmax: 22, weich: 1.0, feder: [95, 9.5], lang: 2.15, breit: .90, motor: [34, 118], gang: [0, 5.5, 10, 15, 23], rau: .55 },
  kombi: { nr: 4, vmax: 23, weich: 1.15, feder: [80, 8.2], lang: 2.30, breit: .92, motor: [31, 104], gang: [0, 6, 11, 16.5, 24], rau: .5 },
  limo: { nr: 5, vmax: 25, weich: .85, feder: [100, 11], lang: 2.32, breit: .92, motor: [30, 112], gang: [0, 6.5, 12, 18, 26], rau: .4 },
  strom: { nr: 6, vmax: 26, weich: .7, feder: [115, 13], lang: 2.32, breit: .92, motor: null, gang: [0, 27], rau: 0 },
  suv: { hoch: .14, weit: .2, nr: 7, vmax: 21, weich: 1.45, feder: [62, 7], lang: 2.22, breit: .94, motor: [29, 98], gang: [0, 5.5, 10, 15, 22], rau: .6 },
  suvg: { hoch: .2, weit: .5, nr: 8, vmax: 22, weich: 1.6, feder: [54, 6.4], lang: 2.40, breit: .98, motor: [26, 88], gang: [0, 6, 11, 16, 23], rau: .6 },
  bus: { nr: 9, vmax: 18, weich: 1.75, feder: [48, 6], lang: 2.50, breit: .98, motor: [24, 74], gang: [0, 4, 7.5, 12, 19], rau: 1, hoch: .42, weit: 1.0 } };

// ---------- Schaden: je Anprall eine Beule im örtlichen System des Autos (x vorne, z rechts)
export const BEULEN = 14, TOT = 1;
/** Beule aus der Änderung der Geschwindigkeit: Der Stoss kam von dort, wohin das Auto nicht mehr fährt. wucht in m/s. q: Eintrag des Fahrzeugs */
export function beule(q, dvx, dvz, dx, dz, wucht, T) {
  const l = Math.hypot(dvx, dvz); if (wucht < 2.6 || l < .3) return null; const u = -(dvx * dx + dvz * dz) / l, s = -(-dvx * dz + dvz * dx) / l, m = Math.max(Math.abs(u) / T.lang, Math.abs(s) / T.breit) || 1;
  const b = [u / m, s / m, -u, -s, klemm(.05, .38, (wucht - 1.6) * .038)], S = q.schaden ||= { wert: 0, l: [] }; const alt = S.l.find(o => Math.hypot(o[0] - b[0], o[1] - b[1]) < .55); if (alt) alt[4] = Math.min(.42, alt[4] + b[4] * .5); else { S.l.push(b); if (S.l.length > BEULEN) S.l.shift(); } S.wert = Math.min(TOT, S.wert + klemm(0, .3, (wucht - 2) * .019)); S.nr = (S.nr || 0) + 1; return b; }
const streu = (x, y, z) => { const s = Math.sin(x * 91.7 + y * 47.3 + z * 63.1) * 43758.5453; return s - Math.floor(s); };
/** weiches Rauschen, 0…1: Blech wirft Wellen, keine Splitter */
const welle = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), m = (a, b, t) => a + (b - a) * t; const e = k => m(m(streu(X, Y, Z + k), streu(X + 1, Y, Z + k), u), m(streu(X, Y + 1, Z + k), streu(X + 1, Y + 1, Z + k), u), v); return m(e(0), e(1), w); };
/** Formt eine Kopie der Karosserie nach den Beulen. grund: unversehrte Lage und Richtung */
export function verbeule(g, grund, l) {
  const P = g.attributes.position, N = g.attributes.normal, F = g.attributes.color, p = grund.p, n = grund.n; for (let i = 0; i < P.count; i++) { const o = i * 3; let x = p[o], y = p[o + 1], z = p[o + 2], a = n[o], b = n[o + 1], c = n[o + 2]; let k = -1, k2 = 0, kratz = 0;
    for (const [bx, bz, ux, uz, t] of l) { const e = Math.hypot(p[o] - bx, p[o + 2] - bz, (p[o + 1] - .55) * .8) / (.62 + t * 1.6); if (e >= 1) continue; if (k < 0) { k = welle(x * 4.2, y * 5.5, z * 4.2); k2 = welle(x * 6.1 + 9, y * 7 + 3, z * 6.1); } const w = (1 - e * e) ** 2, d = t * w * (.55 + .9 * k); x += ux * d; z += uz * d; y -= t * w * .28 * k; kratz = Math.max(kratz, klemm(0, 1, (w * Math.min(1, t * 6) * (.4 + k2) - .30) * 3.2)); { const s = Math.min(1, t * 5) * w; a += (k2 - .5) * s * 1.7; b += (k - .5) * s * 1.2; c += (k + k2 - 1) * s * 1.5; } }
    if (F && grund.f) { const m = 1 - .72 * kratz; F.setXYZ(i, grund.f[o] * m, grund.f[o + 1] * m, grund.f[o + 2] * m); } const L = Math.hypot(a, b, c) || 1; P.array[o] = x; P.array[o + 1] = y; P.array[o + 2] = z; N.array[o] = a / L; N.array[o + 1] = b / L; N.array[o + 2] = c / L; } P.needsUpdate = N.needsUpdate = true; if (F) F.needsUpdate = true; }

/** Ein verbeultes Auto: drei Formen (Lack, Rest, Glas). Es gibt genau eines, das zuletzt beschädigte eigene */
export function wrack({ teile, volk, glas, scene }) {
  const F = {}; let an = null, typ = null, nr = -1;
  const bau = a => F[a] ||= [['n_', 1], ['nb_', 1], ['ng_', 0]].map(([v, s]) => { const g = teile[v + a].clone(), grund = { p: Float32Array.from(g.attributes.position.array), n: Float32Array.from(g.attributes.normal.array) }, C = g.attributes.color; if (C) { grund.f = new Float32Array(C.count * 3); for (let i = 0; i < C.count; i++) grund.f.set([C.getX(i), C.getY(i), C.getZ(i)], i * 3); } if (s) { const S = volk.neuerSchwarm(g, 1); return { g: S.o.geometry, grund, S }; } const o = new THREE.InstancedMesh(g, glas, 1); o.count = 0; o.frustumCulled = false; o.userData.regt = true; o.renderOrder = 5; scene.add(o); return { g, grund, o }; });
  return { get von() { return an; }, /** q gehört zum Bild dieses Wracks? Baut es bei Bedarf */
    fuer(q, a) { const S = q?.schaden; if (!S?.l.length) return null; if (an && an !== q && an.schaden?.l.length && !q.weg) return null; if (an !== q || typ !== a || nr !== S.nr) { an = q; typ = a; nr = S.nr; for (const t of bau(a)) verbeule(t.g, t.grund, S.l); } return F[a]; },
    leer() { for (const a in F) F[a][2].o.count = 0; }, fertig() { for (const a in F) { F[a][0].S.fertig(); F[a][1].S.fertig(); const o = F[a][2].o; o.visible = o.count > 0; if (o.count) o.instanceMatrix.needsUpdate = true; } } }; }

// ---------- Rauch, Staub und Gischt: weiche Wolken, die sich zur Kamera drehen
export function wolken({ scene, U, mobil }) {
  const n = mobil ? 34 : 70, g = new THREE.InstancedBufferGeometry(), L = new Float32Array(n * 4), F = new Float32Array(n * 4), q = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const aL = new THREE.InstancedBufferAttribute(L, 4).setUsage(THREE.DynamicDrawUsage), aF = new THREE.InstancedBufferAttribute(F, 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('lage', aL); g.setAttribute('ton', aF); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ uniforms: { uNight: U.uNight }, transparent: true, depthWrite: false, vertexShader: 'attribute vec4 lage,ton;varying vec2 vU;varying vec4 vT;void main(){vU=position.xy;vT=ton;vec4 p=viewMatrix*vec4(lage.xyz,1.);p.xy+=position.xy*lage.w;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 vU;varying vec4 vT;uniform float uNight;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}void main(){float d=length(vU);if(d>1.)discard;float a=(1.-smoothstep(.15,1.,d))*(.55+.7*r(vU*2.6+vT.r*37.+vT.a*9.));gl_FragColor=vec4(vT.rgb*mix(1.,.20,uNight),a*vT.a);}' }), o = new THREE.Mesh(g, m); o.frustumCulled = false; o.visible = false; o.renderOrder = 6; o.userData.regt = true; scene.add(o);
  return { o, get n() { return q.length; }, /** art: rauch (Reifen), staub, gischt, dampf (Kühler) */
    dazu(art, x, y, z, vx, vz, k = 1, hoch) { const A = { rauch: [.82, .82, .84, .34, 1.5, .28, 1.5, .5], staub: [.60, .54, .45, .30, 1.3, .22, 1.4, .3], gischt: [.80, .85, .90, .26, .55, .20, 1.7, .9], dampf: [.62, .62, .64, .36, 2.2, .16, .75, 1.1], tropf: [.93, .96, .98, .95, 1.1, .028, .05, 6], strahl: [.84, .90, .95, .42, 1.15, .16, .95, 7.5] }[art]; if (q.length >= n) q.shift(); q.push({ x, y, z, vx: vx + (Math.random() - .5) * .7, vz: vz + (Math.random() - .5) * .7, vy: hoch ?? A[7] * (.7 + Math.random() * .6), A, k, t: 0 }); },
    step(dt) { for (const p of q) { p.t += dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; if (p.A[7] > 5) p.vy -= 9 * dt; const b = Math.exp(-dt * 1.7); p.vx *= b; p.vz *= b; p.vy *= p.A[7] > 5 ? 1 : b; } while (q.length && q[0].t > q[0].A[4]) q.shift(); let i = 0; for (const p of q) { const A = p.A, u = p.t / A[4]; if (u >= 1) continue; L.set([p.x, p.y, p.z, A[5] + A[6] * Math.sqrt(u) * .8], i * 4); F.set([A[0], A[1], A[2], A[3] * p.k * Math.min(1, u * 9) * (1 - u) ** 1.4], i * 4); i++; } g.instanceCount = i; o.visible = i > 0; if (i) aL.needsUpdate = aF.needsUpdate = true; } }; }
