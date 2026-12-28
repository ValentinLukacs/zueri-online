// Der Stadtrand: Wo die begehbare Karte aufhört, laufen Strassen, Gärten und Bäume weiter. Ein Farbbild von oben reicht dafür
// nicht, aus Augenhöhe wird es zu einem beigen Schmierer. Hier entsteht daraus eine Karte der Flächen, die das Umland scharf zeichnet.
// Daten: randdaten.js (rand/rand.py). Bäume sind nach Regeln gesetzt, nicht vermessen.
import * as THREE from 'three';
import { bauzone } from './baustelle.js';
import daten from './randdaten.js';
/** Farben des Umlands: Rot und Blau = Fahrbahn, Blau = Gehweg oder Schotter, Grün = Garten, nur Rot = Wasser */
export const GLSL_RAND = `uniform sampler2D tRand;uniform vec4 uRand;uniform float uRandDa;
float rnH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float rnN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rnH(i),rnH(i+vec2(1,0)),f.x),mix(rnH(i+vec2(0,1)),rnH(i+vec2(1,1)),f.x),f.y);}
vec3 randFarbe(vec3 fern,vec3 w){ vec2 u=(w.xz-uRand.xy)/uRand.zw,r=min(u,1.-u); float d=distance(w,cameraPosition),da=uRandDa*step(0.,min(r.x,r.y))*(1.-smoothstep(420.,800.,d)); if(da<=0.)return fern;
  vec3 m=texture2D(tRand,u).rgb; float k=clamp(fwidth(u.x)*uRand.z*.12+.10,.1,.5); vec3 e=smoothstep(.5-k,.5+k,m); float nass=e.r*(1.-e.b)*step(m.g,.4);
  float n1=rnN(w.xz*.21),n2=rnN(w.xz*2.3),n3=rnN(w.xz*.035); float fein=1.-smoothstep(60.,220.,d);
  vec3 gras=mix(vec3(.075,.135,.022),vec3(.14,.225,.036),n1*.6+n3*.4)*(1.+(n2-.5)*.35*fein); vec3 hof=vec3(.135,.128,.116)*(.88+.2*n1+.08*n2*fein),weg=vec3(.175,.168,.158)*(.93+.1*n2*fein),str=vec3(.078,.079,.083)*(.9+.14*n3+.1*n2*fein);
  vec3 c=mix(hof,gras,e.g); c=mix(c,weg,e.b); c=mix(c,str,e.r*e.b); return mix(fern,c,da*(1.-nass)); }`;
export async function stadtrand({ U, hoehen, wald, mobil }) {
  const roh = Uint8Array.from(atob(daten), c => c.charCodeAt(0)), buf = await new Response(new Blob([roh]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), l = new DataView(buf).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, l)));
  let o = 4 + l; const teil = n => { const q = buf.slice(o, o + J.l[n]); o += J.l[n]; return q; }, kopf = new Int16Array(teil(0)), li = new Int16Array(teil(1)), pn = new Int16Array(teil(2)), pp = new Int16Array(teil(3)), gr = new Uint8Array(teil(4)), ba = new Int16Array(teil(5));
  // Zeichnen: 3 m je Bildpunkt, die Kante schärft der Shader nach
  const breit = J.b * J.s, tief = J.h * J.s, M = 3, cv = document.createElement('canvas'); cv.width = Math.round(breit / M); cv.height = Math.round(tief / M); const g = cv.getContext('2d'), k = document.createElement('canvas'); k.width = J.b; k.height = J.h;
  const kg = k.getContext('2d'), bi = kg.createImageData(J.b, J.h); for (let i = 0; i < J.b * J.h; i++) { bi.data[i * 4 + 1] = gr[i >> 3] >> 7 - (i & 7) & 1 ? 255 : 0; bi.data[i * 4 + 3] = 255; } kg.putImageData(bi, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(k, 0, 0, cv.width, cv.height);
  g.scale(cv.width / breit, cv.height / tief); g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#f00'; for (let i = 0, a = 0, n = pp.length / 2; i < pn.length; a += pn[i++]) { g.beginPath(); for (let j = a; j < a + pn[i]; j++) g.lineTo(pp[j] / 2, pp[n + j] / 2); g.fill(); }
  const n = li.length / 2, zug = (mehr, farbe, nur) => { g.strokeStyle = farbe; for (let i = 0, a = 0; i < kopf.length; i += 2) { const w = kopf[i] / 10, m = kopf[i + 1]; if (nur(w)) { g.lineWidth = Math.max(M, Math.abs(w) + mehr); g.beginPath(); let x = 0, y = 0; for (let j = a; j < a + m; j++) { x += li[j]; y += li[n + j]; g.lineTo(x / 2, y / 2); } g.stroke(); } a += m; } };
  zug(0, '#00f', w => w < 4); zug(3.6, '#00f', w => w >= 6); zug(0, '#f0f', w => w >= 4);
  const t = new THREE.CanvasTexture(cv); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = mobil ? 4 : 8; U.tRand.value = t; U.uRand.value.set(J.x0, J.z0, breit, tief); U.uRandDa.value = 1;
  // Bäume stehen auf dem groben Gelände des Umlands, im Handy jeder zweite
  const B = ba.length / 5, L = []; for (let i = 0; i < B; i += mobil ? 2 : 1) { const x = ba[i] / 4, z = ba[B + i] / 4, y = hoehen(x, z); if (y !== null && !bauzone(x, z)) L.push(x, y - .15, z, ba[2 * B + i] / 10, ba[3 * B + i] / 10, ba[4 * B + i]); }
  const W = wald(L.length / 6); W.netz.name = 'Bäume am Stadtrand'; for (const _ of W.dazu(new Float32Array(L), new Float32Array(0), [])); W.netz.castShadow = false; return W;
}
