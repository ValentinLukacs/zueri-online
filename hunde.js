// Hunde an der Leine: fünf Rassen (Form: hund/hund.py), Gang und Haltung im Vertex-Shader, Verhalten je Hund.
// Vorn ist +x, rechts +z, wie bei den Leuten. Ein Hund gehört immer zu jemandem, der im Strassenleben unterwegs ist (leben.js).
import * as THREE from 'three';
import { HUNDE, FORM } from './hundeform.js';
import { KATZEN, FORM as KFORM } from './katzenform.js';
import { GLSL_LICHT } from './licht.js';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), winkel = a => Math.atan2(Math.sin(a), Math.cos(a));
const HALS = [0xb3262a, 0x1f4f8f, 0x2c6b45, 0xd9812a, 0x2a2a2e, 0x8a5a34, 0x7a3b78, 0xe0b52e].map(h => new THREE.Color(h));
/** Was Halterinnen und Halter sagen, wenn man ihren Hund streichelt: [Züritüütsch, Hochdeutsch]. {n} ist der Name */
export const NAMEN = [['Balu', 'Sämi', 'Luna'], ['Bäri', 'Barry', 'Heidi'], ['Wienerli', 'Waldi', 'Schnägg'], ['Blitz', 'Pippo', 'Flöh'], ['Truffli', 'Mokka', 'Löckli']];
export const SPRUCH = [['Das isch de {n}. Dee liebt alli.', 'Das ist {n}. Der liebt alle.'], ['{n} het hüt scho drü Cervelat gsee.', '{n} hat heute schon drei Cervelats gesehen.'], ['Er macht nüüt. Er wett nur spile!', 'Der macht nichts. Der will nur spielen!'], ['{n}, sitz! … Mir üebed no.', '{n}, sitz! … Wir üben noch.'], ['Ou, jetzt hät {n} en neue Fründ.', 'Oh, jetzt hat {n} einen neuen Freund.'], ['{n} chunt gratis Tram faare. Fascht.', '{n} fährt gratis Tram. Fast.'], ['Achtung, {n} haaret.', 'Achtung, {n} haart.'], ['Mir gönd nur schnäll ume Block. Sit zwei Stund.', 'Wir gehen nur kurz um den Block. Seit zwei Stunden.']];

/** Winkel der Sitzhaltung: der Rücken kippt um die Schulter, die Hinterbeine falten sich, die Pfoten bleiben am Boden */
function sitzhaltung(K) {
  const kz = x => K.J[0] + (x - K.J[0]) * (1 - (K.kurz || 0)), [sx, sy, , , , , hx_, hy, kx_, ky, px_, py] = K.J, hx = kz(hx_), kx = kz(kx_), px = kz(px_), H = K.H, r = Math.hypot(hx - sx, hy - sy), w0 = Math.atan2(hy - sy, hx - sx), zielY = H * (K.kurz ? .215 : .27), w1 = Math.PI + Math.asin(klemm(-.95, .95, (sy - zielY) / r)), phi = winkel(w1 - w0);
  const X = sx + Math.cos(w0 + phi) * r, Y = sy + Math.sin(w0 + phi) * r, l1 = Math.hypot(kx - hx, ky - hy), l2 = Math.hypot(px - kx, py - ky), a1 = Math.atan2(ky - hy, kx - hx), a2 = Math.atan2(py - ky, px - kx), a3 = Math.atan2(-py + H * .045, H * .12), z1 = .20, KY = Y + Math.sin(z1) * l1, z2 = -Math.PI + Math.asin(klemm(-.98, .98, (KY - H * .085) / l2)), z3 = -.06;
  const r1 = winkel(z1 - a1), r2 = winkel(z2 - a2), r3 = winkel(z3 - a3); return [phi, winkel(r1 - phi), winkel(r2 - r1), winkel(r3 - r2)];
}

export function hunde({ scene, U, boden, mobil }) {
  const ALLE = [...HUNDE, ...KATZEN.map(k => ({ ...k, kurz: .30 }))]; let B = null; const max = mobil ? 8 : 14, S = [], NAH = mobil ? 9 : 16; let zeit = 0;
  /** Die Formen werden erst entpackt, wenn der erste Hund gebraucht wird */
  const bereit = (async () => { for (const [F, l] of [[FORM, HUNDE], [KFORM, ALLE.slice(HUNDE.length)]]) { const b = Uint8Array.from(atob(F), c => c.charCodeAt(0)); B = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); l.forEach(bau); } })();
  function bau(K) {
    const sitz = sitzhaltung(K), [sx, sy, ex, ey, wx, wy, hx, hy, kx, ky, px, py] = K.J, un = { J1: { value: new THREE.Vector4(sx, sy, ex, ey) }, J2: { value: new THREE.Vector4(wx, wy, 0, 0) }, J3: { value: new THREE.Vector4(hx, hy, kx, ky) }, J4: { value: new THREE.Vector4(px, py, 0, 0) }, NR: { value: new THREE.Vector4(...K.n, ...K.r) }, SI: { value: new THREE.Vector4(...sitz) }, HH: { value: K.H }, KZ: { value: K.kurz || 0 } };
    const patch = (s, tiefe) => { Object.assign(s.uniforms, un, { uTime: U.uTime, uNight: U.uNight, tLicht: U.tLicht, uLM: U.uLM });
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 wA; attribute vec4 wB; attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; uniform vec4 J1,J2,J3,J4,NR,SI; uniform float HH,KZ,uTime; varying vec2 vG; varying vec3 vWl; varying vec4 vHals;
      vec2 dr(vec2 p,vec2 m,float a){float c=cos(a),s=sin(a);p-=m;return m+vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
      // Schritt eines Beins: Standphase gleichmässig nach hinten, Schwungphase weich nach vorn. y: Anheben
      vec2 schritt(float p,float a){p=fract(p);if(p<.58)return vec2(a*(1.-2.*p/.58),0.);float q=(p-.58)/.42;return vec2(a*(-cos(q*3.14159)),sin(q*3.14159));}
      void hund(inout vec3 p,inout vec3 n){ float vorn=step(wA.x*2.55,1.5),re=step(0.,p.z),A=iA.y,sit=iA.z,zk=1.-KZ*max(sit,-iC.w*.6),gg=max(iC.w,0.); if(p.x<J1.x)p.x=J1.x+(p.x-J1.x)*zk; vec4 K3=vec4(J1.x+(J3.x-J1.x)*zk,J3.y,J1.x+(J3.z-J1.x)*zk,J3.w); vec2 K4=vec2(J1.x+(J4.x-J1.x)*zk,J4.y),RU=vec2(J1.x+(NR.z-J1.x)*zk,NR.w); vec2 q=p.xy,m=n.xy,o=vec2(0.);
        float ph=iA.x+(re>.5?.5:0.)+(vorn>.5?mix(.25,.5,gg):0.); vec2 g=schritt(ph,A); float h=g.y*step(.02,A);
        if(vorn>.5){ float a3=wA.w*(-1.15*h),a2=wA.z*(.62*h-.10*A),a1=wA.y*(g.x-.12*h-SI.x*sit); q=dr(q,J2.xy,a3);m=dr(m,o,a3);q=dr(q,J1.zw,a2);m=dr(m,o,a2);q=dr(q,J1.xy,a1);m=dr(m,o,a1); }
        else { float a3=wA.w*(.62*h+SI.w*sit),a2=wA.z*(-.78*h+SI.z*sit),a1=wA.y*(g.x*.92+.22*h+SI.y*sit); q=dr(q,K4,a3);m=dr(m,o,a3);q=dr(q,K3.zw,a2);m=dr(m,o,a2);q=dr(q,K3.xy,a1);m=dr(m,o,a1); }
        p.xy=q;n.xy=m; float k=wB.x; if(k>0.){ float w=iA.w*k-SI.x*sit*k*.55; p.xy=dr(p.xy,NR.xy,w);n.xy=dr(n.xy,o,w); float d=iB.x*k; p.xz=dr(p.xz,vec2(NR.x,0.),d);n.xz=dr(n.xz,o,d); }
        float r=wB.y; if(r>0.){ float w=iB.y*r; p.xy=dr(p.xy,RU,w);n.xy=dr(n.xy,o,w); float d=iB.z*r*sin(uTime*iB.w+r*-1.1); p.xz=dr(p.xz,vec2(RU.x,0.),d);n.xz=dr(n.xz,o,d); }
        float hu=step(wA.x*2.55,.5); p.y+=A*HH*.045*cos(iA.x*12.566)*(1.-max(wA.y,0.)*.0-wA.w*.8); p.z+=A*HH*.05*sin(iA.x*6.2832)*(1.-wA.z);
        p.xy=dr(p.xy,J1.xy,SI.x*sit);n.xy=dr(n.xy,o,SI.x*sit); }`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normal; vec3 hp=position; hund(hp,objectNormal); vG=wB.zw; vHals=vec4(iC.xyz,step(.5,fract(iC.x*91.7)));')
        .replace('#include <begin_vertex>', tiefe !== 1 ? 'vec3 transformed=hp;' : 'vec3 transformed=position; {vec3 hn=vec3(0.,1.,0.); hund(transformed,hn);}')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvWl=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;'); };
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 }); mat.onBeforeCompile = s => { patch(s);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;varying vec4 vHals;uniform float uNight;varying vec3 vWl;' + GLSL_LICHT)
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat hb=step(.5,vG.y);diffuseColor.rgb=mix(diffuseColor.rgb*(.93+.14*fract(sin(dot(floor(vWl*160.),vec3(12.9,78.2,37.7)))*43758.5)),vHals.rgb,hb);')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.12,clamp(vG.x*1.3,0.,1.));')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*lichtBei(vWl,vec3(0.),1.)*uNight*.42+hb*vHals.w*uNight*(vHals.rgb*2.2+.12);'); };
    const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); dm.onBeforeCompile = s => patch(s, 1); mat.customProgramCacheKey = () => 'hund'; dm.customProgramCacheKey = () => 'hundT';
    S.push(K.s.map(([nv, ni, a, b, c, d, e], stufe) => { const g = new THREE.BufferGeometry(), P = new Float32Array(new Int16Array(B, a, nv * 3)).map(v => v / 1e4), C = new Float32Array(nv * 3), roh = new Uint8Array(B, c, nv * 3), t = new THREE.Color(); for (let i = 0; i < nv; i++) { t.setRGB(roh[i * 3] / 255, roh[i * 3 + 1] / 255, roh[i * 3 + 2] / 255, THREE.SRGBColorSpace); t.toArray(C, i * 3); }
      const W = new Uint8Array(B, d, nv * 8), w = new THREE.InterleavedBuffer(W, 8); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(B, b, nv * 3), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('wA', new THREE.InterleavedBufferAttribute(w, 4, 0, true)); g.setAttribute('wB', new THREE.InterleavedBufferAttribute(w, 4, 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(B, e, ni), 1));
      const I = ['iA', 'iB', 'iC'].map(n => { const q = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); g.setAttribute(n, q); return q; }), o = new THREE.InstancedMesh(g, mat, max); o.customDepthMaterial = dm; o.count = 0; o.visible = false; o.frustumCulled = false; o.castShadow = stufe === 0 || !mobil; o.receiveShadow = true; o.userData.regt = true; scene.add(o); return { o, I, n: 0 }; }));
  }
  // Leinen: ein Netz für alle, dreikantige Schnur mit Durchhang
  const SEG = 9, LN = max, lp = new Float32Array(LN * (SEG + 1) * 3 * 3), lg = new THREE.BufferGeometry(), li = []; for (let l = 0; l < LN; l++) for (let i = 0; i < SEG; i++) for (let j = 0; j < 3; j++) { const a = (l * (SEG + 1) + i) * 3, u = a + j, v = a + (j + 1) % 3; li.push(u, v, u + 3, v, v + 3, u + 3); }
  lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); { const n = new Float32Array(lp.length); for (let i = 0; i < n.length; i += 9) for (let j = 0; j < 3; j++) { n[i + j * 3] = Math.cos(j * 2.094 + .5); n[i + j * 3 + 1] = Math.sin(j * 2.094 + .5); } lg.setAttribute('normal', new THREE.BufferAttribute(n, 3)); } lg.setIndex(li); const leine = new THREE.Mesh(lg, new THREE.MeshStandardMaterial({ color: 0x3a2a22, roughness: .8 })); leine.frustumCulled = false; leine.userData.regt = true; scene.add(leine); let nl = 0;
  function schnur(a, b, lang) { if (nl >= LN) return; const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), sag = Math.min(Math.sqrt(Math.max(0, lang * lang - d * d)) * .55, Math.min(a[1], b[1]) - (boden(b[0], b[2]) ?? b[1] - .3) - .03), o0 = nl++ * (SEG + 1) * 9; for (let i = 0; i <= SEG; i++) { const u = i / SEG, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u - Math.max(0, sag) * 4 * u * (1 - u), z = a[2] + (b[2] - a[2]) * u; for (let j = 0; j < 3; j++) { const o = o0 + i * 9 + j * 3, r = .0065; lp[o] = x + Math.cos(j * 2.094 + .5) * r; lp[o + 1] = y + Math.sin(j * 2.094 + .5) * r; lp[o + 2] = z; } } }
  const M = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), EINS = new THREE.Vector3(1, 1, 1), nah = [];
  /** Ein neuer Hund. s: fester Zufall seines Menschen, 0 bis 1 */
  const neu = (s, art = Math.floor(s * 997) % 5) => ({ art, name: (NAMEN[art] || ['', '', ''])[Math.floor(s * 313) % 3], hals: HALS[Math.floor(s * 571) % HALS.length], seite: s * 71 % 1 < .5 ? -1 : 1, x: 0, z: 0, y: 0, w: 0, v: 0, ph: s, amp: 0, sitz: 0, nick: 0, kopf: 0, wedel: 0, rute: 0, da: false, tut: 'geht', t: 4 + s * 9, steht: 0, lieb: 0, st: 0 });
  let wuerfel = 11; const zufall = () => (wuerfel = wuerfel * 16807 % 2147483647) / 2147483647;
  /** Je Bild und Hund. o: { x, y, z, w Blick, v Tempo, hand [x,y,z] } der Mensch; ich: eigene Figur oder null; e: Abstand der Kamera */
  function fuehre(h, o, ich, dt, e) {
    if (!S.length) return; const K = HUNDE[h.art], co = Math.cos(o.w), si = Math.sin(o.w), vor = K.H > .4 ? .55 : .75, seit = .52 * h.seite, tx = x => o.x + co * vor * x + si * seit, tz = x => o.z - si * vor * x + co * seit; let zx = tx(1), zz = tz(1);
    if (!h.da || dt <= 0 || dt > .2 || Math.hypot(h.x - o.x, h.z - o.z) > 4.5) { if (boden(zx, zz) === null || Math.abs(boden(zx, zz) - o.y) > .4) { zx = o.x + co * .7; zz = o.z - si * .7; } h.x = zx; h.z = zz; h.w = o.w; h.y = boden(zx, zz) ?? o.y; h.da = true; h.v = o.v; }
    else {
      zeit += dt; h.t -= dt; const ab = ich ? Math.hypot(ich.x - h.x, ich.z - h.z) : 99, stehtEr = o.v < .25; h.steht = stehtEr ? h.steht + dt : 0; h.lieb = Math.max(0, h.lieb - dt);
      if (h.tut === 'geht' && h.t < 0 && o.v < 2) { h.tut = 'schnuppert'; h.t = 1.3 + zufall() * (stehtEr ? 3 : 1.1); } else if (h.tut === 'schnuppert' && (h.t < 0 || Math.hypot(h.x - o.x, h.z - o.z) > 1.9)) { h.tut = 'geht'; h.t = 7 + zufall() * 16; } if (h.lieb) h.tut = 'geht';
      const sitzt = h.lieb > 0 || stehtEr && h.steht > 1.6 && h.tut === 'geht'; let dx = zx - h.x, dz = zz - h.z, d = Math.hypot(dx, dz), will = h.tut === 'schnuppert' || sitzt || stehtEr && d < .9 ? 0 : klemm(0, 3.4 + o.v * .5, o.v * klemm(0, 1, Math.cos(winkel(h.w - o.w))) + (dx * co - dz * si) * 1.5 + (d > .8 ? .6 : 0));
      if (h.lieb) will = 0; h.v += (will - h.v) * Math.min(1, dt * (will < h.v ? 7 : 4));
      // Blickrichtung: auf einen Punkt etwas vor dem Platz neben dem Menschen
      const lx = tx(1 + 1.3 / vor) - h.x, lz = tz(1 + 1.3 / vor) - h.z; if (h.v > .15) h.w += winkel(Math.atan2(-lz, lx) - h.w) * Math.min(1, dt * 5.5); else if (h.lieb && ich) h.w += winkel(Math.atan2(-(ich.z - h.z), ich.x - h.x) - h.w) * Math.min(1, dt * 2.5);
      let nx = h.x + Math.cos(h.w) * h.v * dt, nz = h.z - Math.sin(h.w) * h.v * dt; if (ich && ab < .62 && !h.lieb) { nx += (h.x - ich.x) / (ab || 1) * dt * 1.4; nz += (h.z - ich.z) / (ab || 1) * dt * 1.4; }
      const y = boden(nx, nz); if (y !== null && Math.abs(y - h.y) < .34 && Math.abs(y - o.y) < .9) { const w = Math.hypot(nx - h.x, nz - h.z); h.ph += w / (K.H * (h.v > 1.9 || K.H < .4 ? 1.55 : 1.22)); h.x = nx; h.z = nz; } else { const k = Math.min(1, dt * 4), y2 = boden(h.x + (o.x - h.x) * k, h.z + (o.z - h.z) * k); h.x += (o.x - h.x) * k; h.z += (o.z - h.z) * k; if (y2 !== null) h.y = y2; h.ph += dt * 1.5; }
      const yy = boden(h.x, h.z); if (yy !== null) h.y += (yy - h.y) * Math.min(1, dt * 14); const vorn = boden(h.x + Math.cos(h.w) * .3, h.z - Math.sin(h.w) * .3), hint = boden(h.x - Math.cos(h.w) * .3, h.z + Math.sin(h.w) * .3), st = vorn !== null && hint !== null && Math.abs(vorn - hint) < .5 ? Math.atan((vorn - hint) / .6) : 0; h.st += (st - h.st) * Math.min(1, dt * 7);
      const weich = (k, z, r) => { h[k] += (z - h[k]) * Math.min(1, dt * r); }; weich('sitz', sitzt ? 1 : 0, 4.5); weich('amp', klemm(0, .50, h.v * .56), 8); const schaut = ich && ab < 4.2 && h.tut !== 'schnuppert', b = schaut ? winkel(Math.atan2(-(ich.z - h.z), ich.x - h.x) - h.w) : Math.sin(zeit * .1 + h.art) * .15;
      weich('kopf', klemm(-1.15, 1.15, -b), 4); weich('nick', h.tut === 'schnuppert' ? -1.35 + .1 * Math.sin(h.t * 9) : schaut && ab < 2 ? .28 : -.05 * h.v, 5); weich('wedel', h.lieb ? .62 : schaut ? .42 : h.tut === 'schnuppert' ? .08 : .14, 3); weich('rute', h.lieb || schaut ? .25 : 0, 3); }
    male(h, o, e); }
  /** Zeichnet ein Tier mit Fell in seiner jetzigen Haltung. h.tief: um so viel sinkt es ein, wenn es liegt */
  function male(h, o, e) {
    if (!S[h.art]) return; const e_ = e < NAH ? 0 : 1, s = S[h.art][e_], Kn = ALLE[h.art]; if (s.n < max) { const i = s.n++; M.compose(V.set(h.x, h.y - (h.tief || 0), h.z), Q.setFromEuler(E.set(0, h.w, h.st, 'YXZ')), EINS); M.toArray(s.o.instanceMatrix.array, i * 16); const [A, B_, C] = s.I; A.setXYZW(i, h.ph % 1, h.amp, h.sitz, h.nick); B_.setXYZW(i, h.kopf, h.rute, h.wedel, h.lieb ? 15 : 9); C.setXYZW(i, h.hals.r, h.hals.g, h.hals.b, h.tief > .001 ? -h.tief / (Kn.H * .4) : h.v > 1.9 || Kn.H < .4 ? 1 : 0); }
    nah.push([h, o]);
    // Halsring in der Welt: Kopf dreht um den Nacken, beim Sitzen kippt der Rücken
    let [lx, ly] = Kn.l; { const [nx, ny] = Kn.n, a = h.nick * .42, u = lx - nx, v = ly - ny; lx = nx + Math.cos(a) * u - Math.sin(a) * v; ly = ny + Math.sin(a) * u + Math.cos(a) * v; } if (h.sitz > .01) { const p = sitzhaltungVon(h.art)[0] * h.sitz, u = lx - Kn.J[0], v = ly - Kn.J[1]; lx = Kn.J[0] + Math.cos(p) * u - Math.sin(p) * v; ly = Kn.J[1] + Math.sin(p) * u + Math.cos(p) * v; }
    { /* Scheitel in der Welt, für die Hand, die ihn streichelt */ let [x, y] = Kn.k; y += Kn.H * .10; const [nx, ny] = Kn.n, a = h.nick * .8 - (h.sitz ? sitzhaltungVon(h.art)[0] * h.sitz * .45 : 0), u = x - nx, v = y - ny; x = nx + Math.cos(a) * u - Math.sin(a) * v; y = ny + Math.sin(a) * u + Math.cos(a) * v; if (h.sitz > .01) { const p = sitzhaltungVon(h.art)[0] * h.sitz, u = x - Kn.J[0], v = y - Kn.J[1]; x = Kn.J[0] + Math.cos(p) * u - Math.sin(p) * v; y = Kn.J[1] + Math.sin(p) * u + Math.cos(p) * v; } h.kx = h.x + Math.cos(h.w) * x; h.ky = h.y + y; h.kz = h.z - Math.sin(h.w) * x; }
    if (o.hand && e < 45) schnur(o.hand, [h.x + Math.cos(h.w) * lx, h.y + ly + lx * Math.tan(h.st), h.z - Math.sin(h.w) * lx], 1.75);
  }
  const SH = ALLE.map(sitzhaltung), sitzhaltungVon = i => SH[i];
  let letzte = [];
  function fertig() { for (const l of S) for (const s of l) { s.o.count = s.n; s.o.visible = s.n > 0; if (s.n) for (const a of [s.o.instanceMatrix, ...s.I]) a.needsUpdate = true; s.n = 0; } leine.visible = nl > 0; if (nl) { lg.setDrawRange(0, nl * SEG * 18); lg.attributes.position.needsUpdate = true; } nl = 0; letzte = nah.splice(0); }
  /** Der Hund, den man gerade streicheln könnte. b: Blickrichtung */
  function beiMir(ich, b) { let r = null, w = 1.75; for (const [h, o] of letzte) { const dx = h.x - ich.x, dz = h.z - ich.z, d = Math.hypot(dx, dz); if (d < w && Math.abs(h.y - ich.y) < .8 && (d < .5 || (dx * b.x + dz * b.z) / d > .2)) { w = d; r = [h, o]; } } return r; }
  return { neu, fuehre, male,  fertig, beiMir, bereit, get letzte() { return letzte; }, arten: ALLE };
}
