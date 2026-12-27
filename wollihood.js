// Handarbeit im neuen Gebiet: Ladenschilder je Kachel und die Wandbilder der Roten Fabrik.
import * as THREE from 'three';
import { setzerei } from './schilder.js';
// Mitte des Wandbilds an der Wand, Unterkante über dem Wandfuss, Blickrichtung, Breite, Höhe, Ausschnitt im Bild (Punkte, 2048 × 1262)
const BILDER = [
  { x: -327.68, z: 3222.77, y: 7.74 + .35, a: .465, w: 27, h: 4.48, bild: [0, 0, 2048, 340] },
  { x: -380.74, z: 3281.77, y: 9.58 + .55, a: -1.105, w: 24.4, h: 6.1, bild: [0, 340, 2048, 852] },
  { x: -387.63, z: 3220.56, y: 8.01 + .45, a: 2.037, w: 14.5, h: 5.8, bild: [0, 852, 1024, 1262] }];
export function handarbeit({ satz, schildM, wandbild, decken = [] }) {
  wandbild.colorSpace = THREE.SRGBColorSpace; wandbild.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ map: wandbild, roughness: .95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  /* Farbe auf Backstein: Fugen scheinen durch, die Kanten sind unregelmässig, unten blättert sie ab */
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW;varying vec4 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=aW;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vW;float hw(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}float nw(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hw(i),hw(i+vec2(1,0)),f.x),mix(hw(i+vec2(0,1)),hw(i+1.),f.x),f.y);}')
      .replace('#include <map_fragment>', `#include <map_fragment>
  { float px=max(fwidth(vW.x),fwidth(vW.y))+1e-4,ro=floor(vW.y/.077),nz=1.-smoothstep(.012,.05,px),n=nw(vW.xy*3.)*.6+nw(vW.xy*11.)*.4,rand=min(min(vW.x,vW.z-vW.x),min(vW.y,vW.w-vW.y));
    if(rand<.05+.16*n||n<.24-.10*vW.y)discard; float fu=min(.0385-abs(fract(vW.y/.077)-.5)*.077,.13-abs(fract(vW.x/.26+.5*mod(ro,2.))-.5)*.26);
    diffuseColor.rgb*=(.80+.22*n)*(1.-.34*nz*(1.-smoothstep(.004,.008+px,fu)))*(1.-nz*.10*hw(vec2(floor(vW.x/.26+.5*mod(ro,2.)),ro))); }`); };
  const ecke = b => { const c = Math.cos(b.a), s = -Math.sin(b.a), rx = -s, rz = c, g = new THREE.PlaneGeometry(b.w, b.h), p = g.attributes.position, uv = g.attributes.uv, n = g.attributes.normal, W = new Float32Array(16), [u0, v0, u1, v1] = b.bild;
    for (let i = 0; i < 4; i++) { const u = p.getX(i), v = p.getY(i); W.set([u + b.w / 2, v + b.h / 2, b.w, b.h], i * 4); p.setXYZ(i, b.x + c * .035 - rx * u, b.y + b.h / 2 + v, b.z + s * .035 - rz * u); n.setXYZ(i, c, 0, s); uv.setXY(i, (u0 + (u1 - u0) * (u / b.w + .5)) / 2048, 1 - (v1 + (v0 - v1) * (v / b.h + .5)) / 1262); }
    g.setAttribute('aW', new THREE.BufferAttribute(W, 4)); g.computeBoundingSphere(); const o = new THREE.Mesh(g, m); o.receiveShadow = true; return o; };
  /* Bahnbrücken: Platte mit Randbalken über der Strasse. l: Mittellinie des Gleises [x, y, z, …] */
  const beton = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92 });
  function platte(l) { const n = l.length / 3, P = [], C = [], quer = []; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, dx = l[b] - l[a], dz = l[b + 2] - l[a + 2], e = Math.hypot(dx, dz) || 1; quer.push([-dz / e, dx / e]); }
    /* Querschnitt im Uhrzeigersinn: links aussen unten, Balken, Schotter, Balken, unten */
    const Q = [[-2.5, -.95], [-2.5, .28], [-2.2, .28], [-2.2, -.12], [2.2, -.12], [2.2, .28], [2.5, .28], [2.5, -.95]], F = [[.46, .45, .42], [.52, .51, .48], [.44, .43, .40], [.21, .19, .17], [.44, .43, .40], [.52, .51, .48], [.46, .45, .42], [.24, .235, .225]];
    const p = (i, [u, v]) => [l[i * 3] + quer[i][0] * u, l[i * 3 + 1] + v, l[i * 3 + 2] + quer[i][1] * u], f = (a, b, c, d, k) => { for (const q of [a, b, c, a, c, d]) { P.push(...q); C.push(...k); } };
    for (let i = 0; i + 1 < n; i++) Q.forEach((q, j) => { const r = Q[(j + 1) % Q.length]; f(p(i, q), p(i + 1, q), p(i + 1, r), p(i, r), F[j]); }); for (const [i, s] of [[0, 1], [n - 1, 0]]) { const a = [p(i, Q[0]), p(i, [-2.5, -.12]), p(i, [2.5, -.12]), p(i, Q[7])]; s ? f(...a, F[0]) : f(...a.reverse(), F[0]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const o = new THREE.Mesh(g, beton); beton.side = THREE.DoubleSide; o.castShadow = o.receiveShadow = true; return o; }
  return {
    /** Alles von Hand in der Kachel c, r: fertige Netze. L: Schilder [x, y, z, Winkel, Breite, Höhe, Text, Schrift, Farbe, Grund] */
    kachel(c, r, L) { const aus = []; if (L.length) { const S = setzerei(satz); for (const [x, y, z, a, w, h, ...e] of L) S.schild([x, y, z, a, w, h, 0], [e]); aus.push(...S.netze(schildM)); }
      for (const b of BILDER) if (Math.floor(b.x / 256) === c && Math.floor((b.z - 1024) / 256) === r) aus.push(ecke(b)); for (const l of decken) { const i = Math.floor(l.length / 6) * 3; if (Math.floor(l[i] / 256) === c && Math.floor((l[i + 2] - 1024) / 256) === r) aus.push(platte(l)); } return aus; }
  };
}
