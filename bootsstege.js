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
/** Gehfläche der Stege in Feldern von 25 cm. Das Raster des Stadtbodens hat 1 m und braucht vier Ecken: schmale, schräge Stege zerfallen darin in Inseln. Darum kommen sie als Felder in die unterste Ebene des Spielkerns (Art 2: kein Stadtboden darüber).
 *  lage: { nr, h, art } sortiert. fest(x, z): steht dort etwas. wege: zusätzliche Felder [x, z, y, zu] der Treppen und Übergänge. Gibt die neue Lage */
export function stegebene(T, lage, W, H, fest, wege = []) {
  const F = new Map(), nr = (x, z) => Math.floor((H / 2 - z) * 4) * W * 4 + Math.floor((x + W / 2) * 4);
  for (const g of gruppen(T)) for (const t of g.t) { const o = t * 9, x = [T[o], T[o + 3], T[o + 6]], y = [T[o + 1], T[o + 4], T[o + 7]], z = [T[o + 2], T[o + 5], T[o + 8]]; if (Math.min(...y) < g.oben - .25) continue; const d = (z[1] - z[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (z[0] - z[2]); if (Math.abs(d) < 1e-6) continue;
    for (let X = Math.floor(Math.min(...x) * 4) / 4 + .125; X <= Math.max(...x); X += .25) for (let Z = Math.floor(Math.min(...z) * 4) / 4 + .125; Z <= Math.max(...z); Z += .25) { if (Math.abs(X) >= W / 2 || Math.abs(Z) >= H / 2) continue; const a = ((z[1] - z[2]) * (X - x[2]) + (x[2] - x[1]) * (Z - z[2])) / d, b = ((z[2] - z[0]) * (X - x[2]) + (x[0] - x[2]) * (Z - z[2])) / d; if (a < -.001 || b < -.001 || a + b > 1.001) continue; F.set(nr(X, Z), [a * y[0] + b * y[1] + (1 - a - b) * y[2], fest(X, Z) ? 3 : 2]); } }
  { let i = 0, j = 0; for (const r of BELAG.split(';')) { const [a, b, l, y] = r.split(',').map(v => parseInt(v, 36)); j += a; i += b; for (let k = 0; k < l; k++) { const X = (i + k + .5) / 4, Z = (j + .5) / 4; F.set(nr(X, Z), [y / 100, fest(X, Z) ? 3 : 2]); } } }
  for (const [x, z, y, zu] of wege) F.set(nr(x, z), [y, zu ? 3 : 2]);
  for (let i = 0; i < lage.nr.length; i++) { const n = lage.nr[i], f = F.get(n), y = lage.h[i] / 100 - 10; if (!f || Math.abs(f[0] - y) > .8) F.set(n, [y, lage.art[i]]); }
  const N = [...F.keys()].sort((a, b) => a - b), r = { nr: new Uint32Array(N), h: new Uint16Array(N.length), art: new Uint8Array(N.length) }; N.forEach((n, i) => { const f = F.get(n); r.h[i] = Math.round((f[0] + 10) * 100); r.art[i] = f[1]; }); return r;
}
// Treppen und Übergänge zwischen Steg und Ufer. Die Lage ist von Hand gesetzt, am Messbild des Spiels geprüft (Mauerkrone, Breite des Stegs, Bäume).
// [x, z] Mitte der obersten Kante, [dx, dz] Richtung hinunter, yo und yu Höhe oben und unten, flach: waagrechter Teil danach bis auf den Steg, [lx, lz]: Punkt auf dem Ufer, b: Breite, quer: Absatz oben, das Ufer liegt daneben
export const TREPPEN = [
  { x: 10.65, z: 590.2, d: [1, 0], yo: 8.85, yu: 6.47, l: [9.7, 590.2] },
  { x: 5.9, z: 476.4, d: [1, .03], yo: 8.68, yu: 6.47, flach: 1.6, l: [4.7, 476.35] },
  { x: 136.1, z: 458.57, d: [-.95, .33], yo: 7.27, yu: 6.47, l: [137, 458.26] },
  { x: 125.8, z: 427.15, d: [-.96, .28], yo: 7.2, yu: 6.46, l: [126.8, 426.86] },
  { x: 123.75, z: 394.02, d: [-.95, .32], yo: 7.92, yu: 6.46, l: [124.7, 393.7] },
  { x: 8.3, z: 387.94, d: [1, .04], yo: 8.92, yu: 6.45, flach: .9, l: [7.1, 387.89] },
  { x: 115.17, z: 371.19, d: [-.93, .36], yo: 7.95, yu: 6.46, l: [116.1, 370.83] },
  { x: 12.8, z: 360.34, d: [1, .08], yo: 7.97, yu: 6.45, l: [11.8, 360.26] },
  { x: 11.1, z: 330.17, d: [1, .09], yo: 9.21, yu: 6.46, l: [9.9, 330.06] },
  { x: -259.4, z: 517.7, d: [-.53, -.84], yo: 8.85, yu: 6.45, l: [-257.9, 517.55], b: 1.1, quer: 1 },
  { x: 45.05, z: 24, d: [-1, 0], yo: 8.63, yu: 7.74, l: [46.1, 24] },
  { x: 45.05, z: -8, d: [-1, 0], yo: 8.63, yu: 7.62, l: [46.1, -8] },
  { stufe: .197, offen: 1, frei: 1, x: -609.6, z: 240.58, d: [.94, .33], yo: 10.95, yu: 6.85, l: [-610.45, 242.2], b: 1.1, quer: 1 },
  { x: -705.75, z: 136.5, d: [.85, .53], yo: 7.56, yu: 6.29, l: [-706.8, 135.85] },
  { x: -290.9, z: 885, d: [1, 0], yo: 6.86, yu: 6.54, flach: 10.8, l: [-292, 885] },
  { x: -6.55, z: -22.4, d: [.95, -.3], yo: 7.51, yu: 7.51, flach: 1, l: [-7.3, -22.16], ohne: 1 },
  { x: 134.5, z: 503.45, d: [1, 0], yo: 7.07, yu: 7.07, flach: 2.6, frei: 1.4, l: [133.4, 503.45] },
  { x: 144.55, z: 505.2, d: [.93, -.37], yo: 7.08, yu: 6.47, l: [143.3, 505.7], b: 1.1, stufe: .2 },
  { x: 142.9, z: 516.25, d: [.37, .93], yo: 7.08, yu: 6.47, l: [142.4, 515], b: 1.1, stufe: .2 },
  { x: 153, z: 502.9, d: [-.9, .35], yo: 6.47, yu: 6.47, flach: .6, l: [154.8, 501.3], ohne: 1 }];
// Wege ohne neue Treppe: Wo ein Steg an den Steintreppen beim Bürkliplatz vorbeiführt, sperrte die Mauerkrone die ganze Breite. Linien [x, z, y], b: Breite
const PFADE = [
  { b: .9, p: [[4.3, 544.35, 7.0], [5.3, 544.35, 6.9], [5.85, 544.4, 6.53]] }, { b: .9, p: [[5.85, 540, 6.53], [5.85, 551, 6.53]] },
  { b: .9, p: [[4.4, 554.9, 6.85], [5.4, 554.9, 7.05], [6, 554.9, 6.58]] }, { b: .75, p: [[6.05, 552, 6.55], [6.05, 557.6, 6.6]] }];
// Wo auf einem Steg Pflaster oder Dielen liegen (Plattformen beim Utoquai, Frauenbad): Zeilen aus 25-cm-Feldern, am Bild des Spiels gemessen. Zeile, Anfang, Länge, Höhe in cm, zur Basis 36, die ersten zwei als Abstand zum Vorigen
const BELAG = '1i6,dy,3,jn;1,-3,7,jb;1,-3,b,jb;1,-3,f,jb;1,-2,i,jb;1,-3,l,jb;1,-3,o,jb;1,-3,r,jb;1,-3,t,jb;1,-3,w,jb;1,-3,z,jb;1,-3,12,jb;1,-2,14,jb;1,-3,16,jb;1,-3,19,jb;1,-3,1d,jb;1,-3,1i,jb;1,-1,1l,ja;1,0,1n,ja;1,0,1p,ja;1,1,1p,ja;1,0,1r,ja;1,0,1t,ja;1,1,1u,ja;1,0,1w,ja;1,0,1w,ja;1,1,1v,ja;1,0,1s,ja;1,1,1o,ja;1,0,1m,ja;1,0,1l,ja;1,1,1k,ja;1,0,1l,ja;1,0,1l,ja;1,1,15,ja;0,17,d,jb;1,-17,12,ja;0,17,e,jb;1,-17,10,ja;0,18,d,jb;1,-17,w,ja;0,17,d,jb;1,-17,t,ja;0,17,e,jb;1,-17,q,ja;0,18,d,jb;1,-17,m,ja;0,17,e,jb;1,-17,j,ja;0,17,e,jb;1,-17,g,ja;0,18,d,jb;1,-17,c,ja;0,17,e,jb;1,-17,9,ja;0,17,e,jb;1,-17,7,jb;0,18,d,jb;1,-17,3,jm;0,17,e,jb;1,0,e,jb;1,1,d,jb;1,0,e,jb;1,0,e,jb;1,1,d,jb;1,0,e,jb;1,0,e,jb;1,1,d,jb;1,0,e,jb;1,1,d,jc;1,0,d,jc;1,0,e,jc;0,2m,2,jr;1,-2l,d,jc;0,2l,2,jp;1,-2l,e,jc;0,2m,1,j1;1,-2m,e,jc;0,2m,1,jh;1,-2l,d,jc;0,2l,1,ji;1,-2l,e,jc;1,0,e,jc;1,1,d,jc;0,y,4,jd;1,-y,e,jc;0,w,6,jd;1,-w,e,jc;0,w,7,jd;1,-v,d,jc;0,v,7,jd;1,-v,e,jc;0,v,7,jd;0,q,5,jq;1,-1l,e,jc;0,j,4,jp;0,c,8,jd;0,n,9,je;1,-1h,d,jc;0,f,7,jd;0,f,8,jd;0,k,c,je;1,-1e,m,jc;0,u,8,jd;0,h,f,je;1,-1b,m,jc;0,u,9,jd;0,f,h,je;1,-18,k,jc;0,u,8,jd;0,b,i,je;1,-15,j,jc;0,v,p,je;1,-w,j,jc;0,x,l,jd;1,-10,l,jc;0,10,i,jd;1,-13,n,jc;0,14,e,jd;1,-14,m,jc;0,15,b,jd;1,-14,k,jo;0,15,a,jd;1,-14,g,jo;0,15,a,jd;1,-1i,4,jn;0,e,6,jo;0,14,a,jd;1,-1l,7,jb;0,1l,a,jd;1,-1o,b,jb;0,1n,c,jd;1,-1q,e,jb;0,1p,d,jd;1,-1s,i,jb;0,1r,e,jd;1,-1t,l,jb;0,1s,g,jd;1,-1v,o,jb;0,1u,h,je;1,-1w,r,jb;0,1v,i,je;1,-1v,s,jb;0,1u,k,je;1,-1u,s,jb;0,1s,m,je;1,-1r,s,jb;0,1n,r,jd;1,-1n,t,jb;0,1k,u,jd;1,-1j,s,jb;0,1g,x,jd;1,-1g,t,jb;0,1d,11,jd;1,-1d,t,jb;0,1a,14,jd;1,-19,t,jb;0,16,17,jd;1,-e,2,jo;0,a,6,jo;1,-a,2,jo;0,7,6,jo;1,-6,9,jo;1,0,6,jo;1,1,2,jo;9,1m,2,jm;1,-1,3,jm;1,-3,5,jm;1,1,3,jm;1f,-18,d,ja;1,-5,i,j8;1,-8,r,j7;1,-3,u,j6;1,0,u,j5;1,0,v,j3;1,0,v,j2;1,1,u,j1;1,0,v,j0;1,0,v,iy;1,1,u,ix;1,0,v,iw;1,1,u,iv;1,0,v,iu;1,0,v,iu;1,1,u,iu;1,0,v,iu;1,0,v,iu;1,1,u,iu;1,0,v,it;1,0,v,it;1,1,u,it;1,0,v,it;1,0,v,it;1,1,u,it;1,0,u,it;1,0,s,it;1,1,o,it;1,0,l,it;1,0,j,it;1,1,f,it;1,0,c,it;1,0,9,it;1,1,5,it;1,0,2,it;-co,-b4,h,iu;1,0,i,iw;1,b,7,in;1,0,7,in;1,-1,8,in;1,-1,9,in;1,-1,a,in;1,-1,b,in;1,-1,c,in;1,-1,d,in;1,-1,e,io;1,-1,f,io;1,0,f,io;1,0,f,ip;1,0,f,ip;1,0,f,ip;1,0,f,iq;1,0,f,iq;1,0,f,iq;1,0,f,iq;1,0,f,iq;1,0,f,iq;1,0,f,iq;1,0,f,iq;1,0,f,iq;1,0,f,iq;1,0,f,iq;1,0,f,iq;1,0,f,iq;1,0,f,iq;1,0,f,iq;1,0,f,iq;1,-1,g,iq;1,0,f,iq;1,0,f,ip;1,-1,g,ip;1,-1,h,ip;1,0,h,iq;1,-1,i,iq;1,-1,j,iq;1,-1,k,iq;1,0,k,iq;1,-1,l,iq;1,-1,m,iq;1,0,m,iq;1,-1,n,ip;1,-1,o,ip;1,0,o,ip;1,0,o,ip;1,-1,p,ip;1,0,p,ip;1,0,p,ip;1,0,p,ip;1,0,p,ip;1,0,p,ip;1,0,p,ip;1,1,o,ip;1,0,o,ip;1,0,o,ip;1,0,o,ip;1,1,n,ip;1,0,n,ip;1,1,m,ip;1,0,m,ip;1,1,l,ip;1,0,l,ip;1,1,k,ip;1,0,k,ip;1,1,j,ip;1,1,i,ip;1,0,i,ip;1,1,h,iq;1,0,h,iq;1,1,g,iq;1,0,g,iq;1,0,f,ip;1,1,e,iq;1,0,e,iq;1,0,e,iq;1,0,e,iq;1,0,e,iq;1,0,e,iq;1,0,e,ip;1,0,e,ip;1,0,e,ip;1,0,e,ip;1,1,d,ip;1,0,d,ip;1,0,d,ip;1,0,d,ip;1,0,d,ip;1,0,d,ip;1,0,d,ip;1,1,c,io;1,0,c,io;1,0,c,io;1,0,c,io;1,0,c,io;1,0,c,io;1,0,c,io;1,-1,d,in;1,0,d,in;1,0,d,in;1,-1,e,im;1,0,e,im;1,0,e,il;1,8,6,il;1,4,2,il;9,-8,3,iq;1,-1,4,ip';
const AUF = .25; // Auftritt
/** Masse einer Treppe: Richtung, Querrichtung, Zahl der Stufen, Länge */
function masse(t) { const l = Math.hypot(...t.d), c = t.d[0] / l, s = t.d[1] / l, hoch = t.yo - t.yu, n = hoch > .5 ? Math.round(hoch / (t.stufe || .172)) : 0, r = n ? hoch / n : 0, lang = n ? (n - 1) * AUF : 0, b = t.b || 1.35, flach = t.flach || 0, ab = t.quer ? 1.15 : 0;
  /** Höhe der Gehlinie, a Meter vor der obersten Kante */
  const hoehe = a => a <= 0 ? t.yo : n ? a < lang ? t.yo - r * (a / AUF + .5) : t.yu : t.yo + (t.yu - t.yo) * Math.min(1, a / flach);
  return { c, s, n, r, lang, b, flach, ab, hoehe, ort: (a, q) => [t.x + c * a - s * q, t.z + s * a + c * q] }; }
/** Boote, die unter einer Treppe oder einem Übergang liegen würden, weg. Dieselbe Liste behalten, leben.js zeichnet aus ihr */
export function bootsraum(boote) {
  const T = TREPPEN.filter(t => !t.ohne).map(t => [t, masse(t)]), b = boote.filter(q => !T.some(([t, m]) => [-2.6, -1.3, 0, 1.3, 2.6].some(u => { const e = q[0] + Math.cos(q[3]) * u - t.x, f = q[2] - Math.sin(q[3]) * u - t.z, a = e * m.c + f * m.s; return a > -m.ab - .3 && a < m.lang + m.flach + .2 && Math.abs(f * m.c - e * m.s) < m.b / 2 + .35; })));
  const weg = boote.length - b.length; if (weg) { boote.length = 0; boote.push(...b); } return weg;
}
/** Felder der Treppen für stegebene: [x, z, y, zu]. Neben der Treppe steht ein Geländer, darum ist der Rand dort zu */
export function treppenfelder(groundAt) {
  const F = []; for (const { b, p } of PFADE) for (let i = 1; i < p.length; i++) { const [x0, z0, y0] = p[i - 1], [x1, z1, y1] = p[i], L = Math.hypot(x1 - x0, z1 - z0), c = (x1 - x0) / L, s = (z1 - z0) / L;
    for (let X = Math.floor((Math.min(x0, x1) - b) * 4) / 4 + .125; X < Math.max(x0, x1) + b; X += .25) for (let Z = Math.floor((Math.min(z0, z1) - b) * 4) / 4 + .125; Z < Math.max(z0, z1) + b; Z += .25) { const u = (X - x0) * c + (Z - z0) * s, v = Math.abs((Z - z0) * c - (X - x0) * s); if (u >= -.1 && u <= L + .1 && v <= b / 2) F.push([X, Z, y0 + (y1 - y0) * Math.min(1, Math.max(0, u / L)), 0]); } }
  for (const t of TREPPEN) { const m = masse(t), rand = t.ohne ? 0 : .25, g = groundAt(...t.l) ?? t.yo, K = new Map();
    const R = m.lang + m.flach + 3; const frei = m.lang + m.flach + (t.frei || 0); for (let X = Math.floor((t.x - R) * 4) / 4 + .125; X < t.x + R; X += .25) for (let Z = Math.floor((t.z - R) * 4) / 4 + .125; Z < t.z + R; Z += .25) { const e = X - t.x, f = Z - t.z, a = e * m.c + f * m.s, q = f * m.c - e * m.s, w = Math.abs(q);
      if (a >= -m.ab && a <= frei && w < m.b / 2 + rand) { const y = m.hoehe(a), zu = w >= m.b / 2; if (zu && t.offen && a > 0) continue; if (zu && m.n && y - t.yu < .5 && a < m.lang + .01 && !m.flach) continue; if (zu && a > m.lang && y - t.yu < .1 && a > m.lang + m.flach - .5) continue; K.set(X + ',' + Z, [X, Z, y, zu ? 1 : 0]); } }
    // Übergang aufs Ufer, von der Kante oder vom Absatz her; er hat Vorrang vor dem Rand
    const [sx, sz] = m.ort(-m.ab / 2, 0), ex = t.l[0] - sx, ez = t.l[1] - sz, L = Math.hypot(ex, ez), b = t.quer ? .95 : m.b; for (let X = Math.floor((Math.min(sx, t.l[0]) - 1) * 4) / 4 + .125; X < Math.max(sx, t.l[0]) + 1; X += .25) for (let Z = Math.floor((Math.min(sz, t.l[1]) - 1) * 4) / 4 + .125; Z < Math.max(sz, t.l[1]) + 1; Z += .25) { const u = ((X - sx) * ex + (Z - sz) * ez) / L, v = Math.abs((Z - sz) * ex - (X - sx) * ez) / L; if (u < 0 || u > L || v > b / 2) continue; const k = X + ',' + Z, da = K.get(k); if (da && !da[3] && !t.quer) continue; K.set(k, [X, Z, t.yo + (g - t.yo) * Math.min(1, Math.max(0, u - m.ab / 2) / Math.max(.3, L - m.ab / 2)), 0]); }
    F.push(...K.values()); }
  return F;
}
/** Sichtbare Treppen: Tritte aus je zwei Bohlen, Wangen und Geländer aus Stahl, Stützen unter dem Absatz */
export function treppennetz(U) {
  const P = [], N = [], C = [], HOLZ = [.27, .215, .16], STAHL = [.055, .062, .07];
  /** Quader zwischen zwei Punkten: Breite quer, Dicke nach unten */
  const balken = (A, B, br, di, f) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), v = [(B[0] - A[0]) / l, (B[1] - A[1]) / l, (B[2] - A[2]) / l]; let q = [-v[2], 0, v[0]]; const ql = Math.hypot(q[0], q[2]); q = ql < .01 ? [1, 0, 0] : q.map(w => w / ql); const o = [q[1] * v[2] - q[2] * v[1], q[2] * v[0] - q[0] * v[2], q[0] * v[1] - q[1] * v[0]], oben = o[1] < 0 ? o.map(w => -w) : o;
    const e = (k, a, b) => { const M = k ? B : A; return [0, 1, 2].map(i => M[i] + q[i] * br / 2 * a + oben[i] * di / 2 * b); }; const S = [[e(0, -1, 1), e(1, -1, 1), e(1, 1, 1), e(0, 1, 1), oben], [e(0, -1, -1), e(0, 1, -1), e(1, 1, -1), e(1, -1, -1), oben.map(w => -w)], [e(0, 1, 1), e(1, 1, 1), e(1, 1, -1), e(0, 1, -1), q], [e(0, -1, 1), e(0, -1, -1), e(1, -1, -1), e(1, -1, 1), q.map(w => -w)], [e(0, -1, 1), e(0, 1, 1), e(0, 1, -1), e(0, -1, -1), v.map(w => -w)], [e(1, -1, 1), e(1, -1, -1), e(1, 1, -1), e(1, 1, 1), v]];
    for (const [a, b, c, d, n] of S) { const u = [0, 1, 2].map(i => b[i] - a[i]), w = [0, 1, 2].map(i => c[i] - a[i]), k = (u[1] * w[2] - u[2] * w[1]) * n[0] + (u[2] * w[0] - u[0] * w[2]) * n[1] + (u[0] * w[1] - u[1] * w[0]) * n[2]; for (const p of k > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]) { P.push(...p); N.push(...n); C.push(...f); } } };
  let z = 7; const zufall = () => (z = z * 16807 % 2147483647) / 2147483647, holz = () => { const k = .84 + .34 * zufall(); return HOLZ.map(w => w * k); };
  for (const t of TREPPEN) { if (t.ohne) continue; const m = masse(t), h = m.b / 2, o = (a, q, y) => { const [x, zz] = m.ort(a, q); return [x, y, zz]; };
    for (let k = 0; k < m.n - 1; k++) { const y = t.yo - m.r * (k + 1) - .022; for (const a of [.065, .2]) balken(o(k * AUF + a, -h, y), o(k * AUF + a, h, y), .125, .044, holz()); }
    /** Bohlen quer von a0 bis a1 */
    const bohlen = (a0, a1) => { const n = Math.max(1, Math.round((a1 - a0) / .145)), w = (a1 - a0) / n; for (let i = 0; i < n; i++) { const a = a0 + w * (i + .5), y = a > m.lang && a > 0 ? m.hoehe(a) : t.yo; balken(o(a, -h, y - .022), o(a, h, y - .022), w - .012, .044, holz()); } };
    if (t.quer) { bohlen(-m.ab, 0); const [sx, sz] = m.ort(-m.ab / 2, 0), L = Math.hypot(t.l[0] - sx, t.l[1] - sz), ex = (t.l[0] - sx) / L, ez = (t.l[1] - sz) / L; for (let u = h + .07; u < L - .35; u += .145) balken([sx + ex * u - ez * .48, t.yo - .018, sz + ez * u + ex * .48], [sx + ex * u + ez * .48, t.yo - .018, sz + ez * u - ex * .48], .133, .044, holz()); } else bohlen(-.42, 0);
    if (m.flach) bohlen(m.lang, m.lang + m.flach);
    const ende = m.lang + m.flach, land = t.quer ? Math.sign((t.l[0] - t.x) * -m.s + (t.l[1] - t.z) * m.c) : 0;
    for (const q of [-h - .03, h + .03]) { const innen = Math.sign(q) === land; // Seite zum Ufer: dort bleibt der Absatz offen
      if (m.n) balken(o(0, q, t.yo - .13), o(m.lang, q, t.yu + .05), .05, .22, STAHL); if (m.ab) balken(o(-m.ab, q, t.yo - .13), o(0, q, t.yo - .13), .05, .18, STAHL); if (m.flach) balken(o(m.lang, q, m.hoehe(m.lang + 1e-4) - .1), o(ende, q, t.yu - .1), .05, .18, STAHL);
      const von = innen ? 0 : -m.ab, bis = m.flach ? ende - .1 : Math.max(.2, m.lang - .1), auf = a => m.n ? a <= 0 ? t.yo : Math.max(t.yu, t.yo - m.r * (a / AUF + .5) + (a < .01 ? m.r / 2 : 0)) : m.hoehe(a), K = [von]; if (von < 0) K.push(0); if (m.n) { const s = Math.max(1, Math.round((Math.min(bis, m.lang - .1) - 0) / 1.15)); for (let i = 1; i <= s; i++) K.push(Math.min(bis, m.lang - .1) * i / s); } if (m.flach) { const a = K.at(-1), s = Math.max(1, Math.round((bis - a) / 1.6)); for (let i = 1; i <= s; i++) K.push(a + (bis - a) * i / s); }
      K.forEach((a, i) => { const y = auf(a); balken(o(a, q, y - .2), o(a, q, y + .98), .038, .038, STAHL); if (i) { const b = K[i - 1], w = auf(b); balken(o(b, q, w + .98), o(a, q, y + .98), .05, .035, STAHL); for (const l of [.34, .66]) balken(o(b, q, w + l), o(a, q, y + l), .018, .018, STAHL); } }); }
    if (t.quer) { balken(o(-m.ab, -h, t.yo + .98), o(-m.ab, h, t.yo + .98), .05, .035, STAHL); for (const l of [.34, .66]) balken(o(-m.ab, -h, t.yo + l), o(-m.ab, h, t.yo + l), .018, .018, STAHL); for (const a of [-m.ab + .05, -.05]) for (const q of [-h + .06, h - .06]) balken(o(a, q, t.yu - .05), o(a, q, t.yo - .05), .08, .08, STAHL); }
    if (m.flach > 3) for (let a = m.lang + 2.6; a < ende - 1; a += 2.8) for (const q of [-h + .1, h - .1]) balken(o(a, q, 4.6), o(a, q, m.hoehe(a) - .05), .14, .14, HOLZ.map(w => w * .6)); else if (m.flach > 1) for (const q of [-h + .1, h - .1]) balken(o(m.lang, q, 4.6), o(m.lang, q, t.yu - .05), .12, .12, HOLZ.map(w => w * .6)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }); m.name = 'stegtreppe'; m.customProgramCacheKey = () => 'stegtreppe'; m.onBeforeCompile = s => beleuchtet(s, U); return [g, m];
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
