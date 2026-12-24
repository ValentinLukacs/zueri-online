// Figuren: 18 Personen in drei Genauigkeitsstufen, ein gemeinsamer Werkstoff, Bewegung aus einer Textur mit Knochenmatrizen.
// Daten: data/menschen.txt und data/menschen.webp aus bau/menschen.py und bau/bewegung.py
import * as THREE from 'three';
import { GLSL_LICHT } from './licht.js';
import { FLUR_LICHT } from './flur.js';
const STUFE = [11, 38];                 // bis hier volle, dann mittlere, danach grobe Figur (Meter)
const FERN = [0, 1, 2, 4, 6, 14];       // grobe Stufe nur aus wenigen Grundfiguren, spart Zeichenaufrufe

function knochenbild(J, B) {
  // Vorwärtskinematik je Figur und Bild; Füsse werden auf den Boden gestellt
  const nb = J.knochen.length, nz = J.zeilen, nf = J.figuren.length, W = nb * 3 * nf, D = new Uint16Array(W * nz * 4), half = THREE.DataUtils.toHalfFloat, q = new Int16Array(B, J.dreh, nz * nb * 4), hu = new Float32Array(B, J.huefte, nz * 3), I = Object.fromEntries(J.knochen.map((k, i) => [k, i]));
  const R = new Float32Array(nb * 9), P = new Float32Array(nb * 3), E = J.eltern, art = []; for (const k in J.clips) { const c = J.clips[k]; for (let i = 0; i <= c.n; i++) art[c.ab + i] = c; }
  const hin = new Float32Array(nz * 3 * nf);
  J.figuren.forEach((f, n) => {
    const H = f.kopf, d = (a, b) => Math.hypot(H[a][0] - H[b][0], H[a][1] - H[b][1], H[a][2] - H[b][2]); f.bein = d(I.LeftUpLeg, I.LeftLeg) + d(I.LeftLeg, I.LeftFoot);
    // Bodenpunkte: Ferse, Ballen, Spitze je Fuss
    const FP = ['Left', 'Right'].flatMap((s, k) => { const a = I[s + 'Foot'], b = I[s + 'ToeBase'], z = f.zehe[k]; return [[a, H[a][0] - .055, 0, H[a][2]], [b, H[b][0], 0, H[b][2]], [b, z[0], 0, z[2]]]; });
    const tief = new Float32Array(nz), lage = r => {
      for (let b = 0; b < nb; b++) { const o = (r * nb + b) * 4; let x = q[o] / 32767, y = q[o + 1] / 32767, z = q[o + 2] / 32767, w = q[o + 3] / 32767; const l = Math.hypot(x, y, z, w) || 1; x /= l; y /= l; z /= l; w /= l; const m = b * 9;
        R[m] = 1 - 2 * (y * y + z * z); R[m + 1] = 2 * (x * y - z * w); R[m + 2] = 2 * (x * z + y * w); R[m + 3] = 2 * (x * y + z * w); R[m + 4] = 1 - 2 * (x * x + z * z); R[m + 5] = 2 * (y * z - x * w); R[m + 6] = 2 * (x * z - y * w); R[m + 7] = 2 * (y * z + x * w); R[m + 8] = 1 - 2 * (x * x + y * y);
        const e = E[b], p = b * 3; if (e < 0) { P[0] = hu[r * 3] * f.bein; P[1] = H[0][1]; P[2] = hu[r * 3 + 2] * f.bein; } else { const g = e * 9, dx = H[b][0] - H[e][0], dy = H[b][1] - H[e][1], dz = H[b][2] - H[e][2]; for (let k = 0; k < 3; k++) P[p + k] = P[e * 3 + k] + R[g + k * 3] * dx + R[g + k * 3 + 1] * dy + R[g + k * 3 + 2] * dz; } } };
    for (let r = 0; r < nz; r++) { lage(r); let m = 9; for (const [b, x, y, z] of FP) { const dx = x - H[b][0], dy = y - H[b][1], dz = z - H[b][2]; m = Math.min(m, P[b * 3 + 1] + R[b * 9 + 3] * dx + R[b * 9 + 4] * dy + R[b * 9 + 5] * dz); }
      tief[r] = m; if (art[r].art === 'lauf') tief[r] = m; }
    for (const k in J.clips) { const c = J.clips[k]; if (c.art !== 'lauf') continue; let m = 9, y0 = 9; for (let i = 0; i <= c.n; i++) y0 = Math.min(y0, hu[(c.ab + i) * 3 + 1]); for (let i = 0; i <= c.n; i++) m = Math.min(m, tief[c.ab + i] + (hu[(c.ab + i) * 3 + 1] - y0) * f.bein); for (let i = 0; i <= c.n; i++) tief[c.ab + i] = m - (hu[(c.ab + i) * 3 + 1] - y0) * f.bein; }
    for (let r = 0; r < nz; r++) { lage(r); for (let b = 0; b < nb; b++) { const g = b * 9, h = H[b]; for (let k = 0; k < 3; k++) { const o = (r * W + (n * nb + b) * 3 + k) * 4, a = R[g + k * 3], c = R[g + k * 3 + 1], e = R[g + k * 3 + 2]; D[o] = half(a); D[o + 1] = half(c); D[o + 2] = half(e); D[o + 3] = half(P[b * 3 + k] - (a * h[0] + c * h[1] + e * h[2]) - (k === 1 ? tief[r] : 0)); } } }
  });
  const t = new THREE.DataTexture(D, W, nz, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

function werkstoff(U, bild, kn, nb) {
  const W = kn.image.width, H = kn.image.height, u = { uKn: { value: kn } };
  const kopf = `#include <common>
    attribute vec4 knIx,knGw,bew; attribute float teil; attribute vec3 tA,tB,tC,tD; uniform highp sampler2D uKn; varying vec3 vTon; varying float vTl;
    mat4 knM(float k,float z){ float x=(mod(bew.w,32.)*${nb}.+k)*3.; vec2 s=vec2(1./${W}.,1./${H}.); float y=(z+.5)*s.y; vec4 a=texture2D(uKn,vec2((x+.5)*s.x,y)),b=texture2D(uKn,vec2((x+1.5)*s.x,y)),c=texture2D(uKn,vec2((x+2.5)*s.x,y)); return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.); }
    mat4 haltung(float z){ return knM(knIx.x,z)*knGw.x+knM(knIx.y,z)*knGw.y+knM(knIx.z,z)*knGw.z+knM(knIx.w,z)*knGw.w; }
    mat4 skM; void stelle(){ skM=haltung(bew.x); if(bew.z>.01)skM=skM*(1.-bew.z)+haltung(bew.y)*bew.z; float d=floor(bew.w/32.); if((teil>8.5&&teil<9.5&&d!=1.)||(teil>9.5&&d!=2.))skM*=0.; }`;
  const patch = (s, tiefe) => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', kopf).replace('#include <begin_vertex>', `${tiefe ? 'stelle();' : ''} vec3 transformed=(skM*vec4(position,1.)).xyz; vTl=teil; vTon=teil==1.?tA:teil==2.?tB:teil==3.?tC:teil==4.?tD:teil==6.?tC:vec3(1.);`);
    if (!tiefe) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'stelle(); vec3 objectNormal=mat3(skM)*normal;'); };
  const m = new THREE.MeshStandardMaterial({ map: bild, roughness: .85, alphaTest: .42, side: THREE.DoubleSide });
  m.onBeforeCompile = s => { patch(s, false); s.uniforms.uNight = U.uNight; s.uniforms.tLicht = U.tLicht; s.uniforms.uTor = U.uTor; s.uniforms.uTorB = U.uTorB;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWl;').replace('#include <project_vertex>', '#include <project_vertex>\nvWl=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTon;varying float vTl;uniform float uNight;varying vec3 vWl;uniform vec4 uTor,uTorB;' + GLSL_LICHT + FLUR_LICHT)
      .replace('#include <map_fragment>', `#include <map_fragment>
        float tl=floor(vTl+.5); vec3 haut_=vec3(0.);
        if(tl==1.||tl==2.||tl==4.||tl==6.)diffuseColor.rgb*=vTon*1.5; else if(tl==3.){diffuseColor.rgb*=vec3(.94,.90,.88);} else if(tl==7.)diffuseColor.rgb=vec3(.012,.014,.018); else if(tl==8.||tl==9.)diffuseColor.rgb*=.035; else if(tl==10.)diffuseColor.rgb*=1.1;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=tl==3.?.58:tl==4.?.52:tl==5.?.08:tl==7.?.10:tl==9.?.15:tl==8.?.45:roughness;')
      .replace('#include <emissivemap_fragment>', `float rand_=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.); if(tl==3.)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.1,.55,.40)*(.05+.10*rand_)*(1.-.8*uNight); totalEmissiveRadiance+=diffuseColor.rgb*lichtBei(vWl,vec3(0.),1.)*uNight*.42+diffuseColor.rgb*flurLicht(vWl,normalize((vec4(normal,0.)*viewMatrix).xyz))*1.5;`); };
  m.customProgramCacheKey = () => 'mensch';
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); d.onBeforeCompile = s => patch(s, true); d.customProgramCacheKey = () => 'menschT'; return [m, d];
}

export async function menschen({ scene, U, daten, bild, max = 60 }) {
  const B = daten.buffer.slice(daten.byteOffset, daten.byteOffset + daten.byteLength), n0 = new Uint32Array(B, 0, 1)[0], J = JSON.parse(new TextDecoder().decode(new Uint8Array(B, 4, n0))), A = B.slice(4 + n0), kn = knochenbild(J, A);
  bild.flipY = false; bild.colorSpace = THREE.SRGBColorSpace; bild.anisotropy = 4; bild.needsUpdate = true;
  const mat = werkstoff(U, bild, kn, J.knochen.length), S = J.figuren.map((f, fi) => f.stufen.map((s, st) => { if (st === 2 && !FERN.includes(fi)) return null;
    const g = new THREE.InstancedBufferGeometry(), a = (T, o, k) => new T(A, o, s.n * k), p = a(Int16Array, s.v[0], 3), P = new Float32Array(p.length); for (let i = 0; i < p.length; i++) P[i] = p[i] * J.pos;
    const no = a(Int8Array, s.v[1], 3); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const N4 = new Int8Array(s.n * 4); for (let i = 0; i < s.n; i++) for (let k = 0; k < 3; k++) N4[i * 4 + k] = no[i * 3 + k]; const ib = new THREE.InterleavedBuffer(N4, 4); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(ib, 3, 0, true));
    if (st === 0) f.teile = new Set(a(Uint8Array, s.v[3], 1)); g.setAttribute('uv', new THREE.BufferAttribute(a(Uint16Array, s.v[2], 2), 2, true)); g.setAttribute('teil', new THREE.BufferAttribute(Float32Array.from(a(Uint8Array, s.v[3], 1)), 1)); g.setAttribute('knIx', new THREE.BufferAttribute(a(Uint8Array, s.v[4], 4), 4)); g.setAttribute('knGw', new THREE.BufferAttribute(a(Uint8Array, s.v[5], 4), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(A, s.i, s.d), 1));
    const m = st === 2 ? max * 6 : max, I = Object.fromEntries([['tA', 3], ['tB', 3], ['tC', 3], ['tD', 3], ['bew', 4]].map(([k, c]) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(m * c), c); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); return [k, b]; }));
    const o = new THREE.InstancedMesh(g, mat[0], m); o.customDepthMaterial = mat[1]; o.count = 0; o.visible = false; o.frustumCulled = false; o.castShadow = st < 2; o.receiveShadow = true; o.userData.regt = true; scene.add(o); return { o, I, n: 0, m }; }));
  const fernzu = J.figuren.map((f, i) => FERN.includes(i) ? i : FERN.reduce((b, k) => { const g = J.figuren[k], w = h => Math.abs(h.g - f.g) * 3 + Math.abs(h.hoehe - f.hoehe) * 4 + (h.kl.slice(0, 5) === f.kl.slice(0, 5) ? 0 : .5); return w(g) < w(J.figuren[b]) ? k : b; }, FERN[0]));
  const M = new THREE.Matrix4(), C = J.clips, zeile = (c, t) => { const n = c.n, f = ((t * c.fps) % n + n) % n; return c.ab + f; };
  return { J, clips: C, figuren: J.figuren, schritt: (f, c) => C[c].schritt * J.figuren[f].bein,
    /** f Figur, Ort, Drehung a (+x voraus), g Grösse, clip und Zeit in Sekunden, k [Oberteil, Hose, Tasche, Haar], clip2/t2/mix zum Überblenden */
    setze(cam, f, x, y, z, a, g, clip, t, k, clip2, t2, mix = 0) {
      const e = Math.hypot(cam.x - x, cam.y - y - 1, cam.z - z); let st = e < STUFE[0] ? 0 : e < STUFE[1] ? 1 : 2, h = st === 2 ? fernzu[f] : f; const s = S[h][st]; if (s.n >= s.m) return; const i = s.n++, c = Math.cos(a) * g, q = Math.sin(a) * g, E = s.o.instanceMatrix.array, o = i * 16;
      E[o] = c; E[o + 1] = 0; E[o + 2] = -q; E[o + 3] = 0; E[o + 4] = 0; E[o + 5] = g; E[o + 6] = 0; E[o + 7] = 0; E[o + 8] = q; E[o + 9] = 0; E[o + 10] = c; E[o + 11] = 0; E[o + 12] = x; E[o + 13] = y; E[o + 14] = z; E[o + 15] = 1;
      k[0].toArray(s.I.tA.array, i * 3); k[1].toArray(s.I.tB.array, i * 3); k[2].toArray(s.I.tC.array, i * 3); k[3].toArray(s.I.tD.array, i * 3); const b = s.I.bew.array; b[i * 4] = zeile(C[clip], t); b[i * 4 + 1] = clip2 ? zeile(C[clip2], t2) : 0; b[i * 4 + 2] = mix; b[i * 4 + 3] = h + 32 * (mix > .5 ? C[clip2].ding : C[clip].ding); },
    fertig() { for (const l of S) for (const s of l) if (s) { s.o.count = s.n; s.o.visible = s.n > 0; if (s.n) for (const a of [s.o.instanceMatrix, ...Object.values(s.I)]) { a.clearUpdateRanges(); a.addUpdateRange(0, s.n * a.itemSize); a.needsUpdate = true; } s.n = 0; } } };
}
