// Bootsstege an Limmat, Schanzengraben, Sihl und Seeufer: Bohlen statt brauner Flächen, Pfähle im Wasser, und der Boden liegt dort, wo man ihn sieht.
import * as THREE from 'three';
import { beleuchtet } from './bau.js';

/** Zusammenhängende Stege aus einer Dreiecksliste [x, y, z …]: je Steg Hauptrichtung, Oberkante und seine Dreiecke */
function gruppen(T) {
  const n = T.length / 9, V = new Map(), W = [], find = a => { while (W[a] !== a) a = W[a] = W[W[a]]; return a; }; for (let t = 0; t < n; t++) { W[t] = t; for (let k = 0; k < 3; k++) { const i = t * 9 + k * 3, s = Math.round(T[i] * 20) + ',' + Math.round(T[i + 2] * 20), v = V.get(s); if (v === undefined) V.set(s, t); else W[find(t)] = find(v); } }
  const G = new Map(); for (let t = 0; t < n; t++) { const r = find(t); let g = G.get(r); if (!g) G.set(r, g = { t: [], oben: -1e9 }); g.t.push(t); for (let k = 0; k < 3; k++) g.oben = Math.max(g.oben, T[t * 9 + k * 3 + 1]); }
  for (const g of G.values()) { // längste Richtung der Ränder, in Schritten von 5 Grad
    const K = new Map(); for (const t of g.t) { const y = [0, 1, 2].map(k => T[t * 9 + k * 3 + 1]); if (Math.min(...y) < g.oben - .2) continue; for (let k = 0; k < 3; k++) { const a = t * 9 + k * 3, b = t * 9 + (k + 1) % 3 * 3, p = [T[a], T[a + 2]], q = [T[b], T[b + 2]], s = [p, q].map(v => v.map(w => Math.round(w * 20)).join()).sort().join('|'), e = K.get(s); if (e) e.n++; else K.set(s, { n: 1, x: q[0] - p[0], z: q[1] - p[1] }); } }
    const S = new Float32Array(36), C = new Float32Array(36), D = new Float32Array(36); for (const e of K.values()) { if (e.n > 1) continue; const l = Math.hypot(e.x, e.z); let a = Math.atan2(e.z, e.x); if (a < 0) a += Math.PI; const i = Math.floor(a / Math.PI * 36) % 36; S[i] += l; C[i] += Math.cos(2 * a) * l; D[i] += Math.sin(2 * a) * l; } let b = 0, m = -1; for (let i = 0; i < 36; i++) { const s = S[i] + S[(i + 1) % 36] * .9; if (s > m) { m = s; b = i; } } const j = (b + 1) % 36, a = Math.atan2(D[b] + D[j], C[b] + C[j]) / 2; g.d = [Math.cos(a), Math.sin(a)]; }
  return [...G.values()];
}
/** Gehhöhe auf den Stegen richtigstellen: wo die Mitte eines Feldes auf einem Steg liegt und die Höhe bis 1.3 m danebenliegt oder fehlt. Gibt die Zahl der Felder */
export function stegfeld(T, walk, W, H) {
  let n = 0; for (const g of gruppen(T)) { const F = []; let da = false; for (const t of g.t) { const o = t * 9, x = [T[o], T[o + 3], T[o + 6]], y = [T[o + 1], T[o + 4], T[o + 7]], z = [T[o + 2], T[o + 5], T[o + 8]]; if (Math.min(...y) < g.oben - .25) continue; const d = (z[1] - z[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (z[0] - z[2]); if (Math.abs(d) < 1e-6) continue;
      for (let i = Math.floor(Math.min(...x) + W / 2); i <= Math.max(...x) + W / 2; i++) for (let j = Math.floor(H / 2 - Math.max(...z)); j <= H / 2 - Math.min(...z); j++) { if (i < 0 || j < 0 || i >= W || j >= H) continue; const X = i + .5 - W / 2, Z = H / 2 - j - .5, a = ((z[1] - z[2]) * (X - x[2]) + (x[2] - x[1]) * (Z - z[2])) / d, b = ((z[2] - z[0]) * (X - x[2]) + (x[0] - x[2]) * (Z - z[2])) / d; if (a < -.001 || b < -.001 || a + b > 1.001) continue; const h = a * y[0] + b * y[1] + (1 - a - b) * y[2], k = j * W + i, alt = walk[k] ? walk[k] / 100 - 10 : null; if (alt !== null && Math.abs(alt - h) < 1.3) da = true; F.push([k, h, alt]); } }
    if (da) for (const [k, h, alt] of F) if (alt === null || Math.abs(alt - h) < 1.3) { const v = Math.round((h + 10) * 100); if (v !== walk[k]) { walk[k] = v; n++; } } }
  return n;
}
/** Netz der Stege mit Bohlen quer zur Hauptrichtung, Randbalken und Pfählen vor dem dunklen Raum darunter */
export function stegnetz(T, U) {
  const g = new THREE.BufferGeometry(), A = new Float32Array(T.length); for (const q of gruppen(T)) for (const t of q.t) for (let k = 0; k < 3; k++) { const i = t * 9 + k * 3; A[i] = q.d[0]; A[i + 1] = q.d[1]; A[i + 2] = q.oben; } g.setAttribute('position', new THREE.BufferAttribute(T instanceof Float32Array ? T : new Float32Array(T), 3)); g.setAttribute('aSteg', new THREE.BufferAttribute(A, 3)); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: 0x8d7c66, roughness: .88, side: THREE.DoubleSide }); m.name = 'bootssteg'; m.customProgramCacheKey = () => 'bootssteg'; m.onBeforeCompile = s => { beleuchtet(s, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aSteg; varying vec3 vSteg;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSteg=aSteg;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSteg;').replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 p=vWl,n=abs(vNl); vec2 e=normalize(vSteg.xy),f=vec2(-e.y,e.x); float nah=1.-smoothstep(14.,55.,length(cameraPosition-p)),u=dot(p.xz,e),v=dot(p.xz,f);
if(n.y>.6){ float b=u/.145; nah=1.-smoothstep(.22,.6,fwidth(b)); float i=floor(b),h=fract(sin(i*17.3)*4371.3),q=fract(b); float fu=smoothstep(.015,.075,q)*smoothstep(.015,.075,1.-q); float ma=.5+.5*sin(v*2.7+h*40.+1.6*sin(u*55.+h*9.)),as=smoothstep(.985,1.,sin(v*1.9+h*77.)*sin(u*21.7+h*13.)); float alt=.5+.5*sin(p.x*.21+1.3*sin(p.z*.17)); vec3 w=(.80+.38*h)*(.92+.12*ma)*mix(vec3(1.04,.98,.90),vec3(.93,.97,1.02),alt*.8)*(1.-.35*as); diffuseColor.rgb*=mix(vec3(.93),w*(.30+.70*fu),nah); }
else { float t=vSteg.z-p.y,l=abs(dot(normalize(vNl.xz+1e-5),e))>.7?v:u; if(t<.24){ float k=smoothstep(0.,.02,abs(t-.13)); diffuseColor.rgb*=.72*(.55+.45*k)*(.9+.14*sin(l*2.1+6.*sin(t*40.))); } else { float pf=abs(fract(l/2.6)-.5)*2.6,s=smoothstep(.13,.10,pf),run=sqrt(max(0.,1.-pf*pf/.0145)); diffuseColor.rgb*=mix(.07+.05*smoothstep(.75,.24,t),.30+.42*run,s); } } }`); };
  return [g, m];
}
