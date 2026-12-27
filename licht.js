// Nachtlicht der ganzen Stadt als Karte: Beim Start wird für jeden Quadratmeter berechnet, wie viel Licht von Laternen und
// Schaufenstern ankommt. Häuser werfen dabei Schatten. Boden, Wände, Menschen und Bäume lesen dieselbe Karte.
import * as THREE from 'three';
import { packe, entpacke } from './vorrat.js';
const W = 1536, H = 2048;
// r Laternen, g Schaufenster (beide als Wurzel gespeichert), b Bodenhöhe der Lichtquelle in Metern mal 4
export const GLSL_LICHT = `uniform sampler2D tLicht;uniform vec4 uLM;
vec3 lichtBei(vec3 p,vec3 n,float hoehe){ vec3 k=texture2D(tLicht,(vec2(p.x+n.x*1.1,-p.z-n.z*1.1)+uLM.xy)*uLM.zw).rgb; float y=p.y-k.b*63.75; vec2 e=k.rg*k.rg*2.2; float v=mix(1.,smoothstep(9.,3.2,y),hoehe),w=mix(1.,smoothstep(4.6,1.2,y),hoehe); return vec3(1.,.60,.27)*e.x*v+vec3(1.,.74,.46)*e.y*w; }
`;
/** lampen: [x, y des Lichts, z, Stärke], fenster: [x, y, z, Blickrichtung, Breite] */
export function lichtkarte({ fertig, lampen, fenster, block, groundAt }) {
  const bild = D => { const t = new THREE.DataTexture(D, W, H, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }; if (fertig?.length === W * H * 3) return bild(entpacke(fertig, W));
  const L = new Float32Array(W * H), F = new Float32Array(W * H), G = new Float32Array(W * H), S = new Float32Array(W * H);
  const haus = (x, z) => { const i = Math.floor((x + 768) * 2), j = Math.floor((1024 - z) * 2); return i < 0 || j < 0 || i >= W * 2 || j >= H * 2 || block[j * W * 2 + i] > 230; };
  const quelle = (Z, x, y, z, kraft, R, nx, nz) => {
    let g = groundAt(x, z); for (let a = 0; g === null && a < 6.3; a += .8) g = groundAt(x + Math.cos(a) * 2, z + Math.sin(a) * 2); if (g === null) g = y - 5; const h = Math.max(1.6, y - g);
    const i0 = Math.floor(x + 768), j0 = Math.floor(1024 - z);
    for (let j = Math.max(0, j0 - R); j <= Math.min(H - 1, j0 + R); j++) for (let i = Math.max(0, i0 - R); i <= Math.min(W - 1, i0 + R); i++) {
      const X = i - 767.5, Q = 1023.5 - j, dx = X - x, dz = Q - z, dd = dx * dx + dz * dz; if (dd > R * R) continue; const d = Math.sqrt(dd), v = h * h / (h * h + dd); let e = kraft * v * Math.sqrt(v) * (1 - d / R);
      if (nx !== undefined) { const c = (dx * nx + dz * nz) / (d + .4); if (c <= 0) continue; e *= c; } if (e < .004) continue;
      const n = Math.ceil(d / .9); let frei = true; for (let k = 1; k < n && frei; k++) { const u = k / n; if (d * u > 1.3 && haus(x + dx * u, z + dz * u)) frei = false; } if (!frei) continue;
      const q = j * W + i; Z[q] += e; G[q] += g * e; S[q] += e; } };
  for (const [x, y, z, k] of lampen) quelle(L, x, y, z, k, 20);
  for (const [x, y, z, a, b] of fenster) { const nx = Math.cos(a), nz = -Math.sin(a), n = Math.max(1, Math.round(b / 3)); for (let i = 0; i < n; i++) { const u = ((i + .5) / n - .5) * b; quelle(F, x + nx * .5 + nz * u, y, z + nz * .5 - nx * u, .62, 7, nx, nz); } }
  // Höhe der Quelle auch in die Umgebung tragen, damit das Filtern an den Rändern nicht auf null zieht
  const D = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) { const w = v => Math.min(255, Math.sqrt(v / 2.2) * 255); D[i * 4] = w(L[i]); D[i * 4 + 1] = w(F[i]); if (S[i]) D[i * 4 + 2] = Math.max(1, Math.min(255, G[i] / S[i] * 4)); D[i * 4 + 3] = 255; }
  for (let r = 0; r < 3; r++) { const A = D.slice(); for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const q = (j * W + i) * 4 + 2; if (A[q]) continue; let s = 0, n = 0; for (const o of [-4, 4, -W * 4, W * 4]) if (A[q + o]) { s += A[q + o]; n++; } if (n) D[q] = s / n; } }
  if (window.__vorab) window.__licht = packe(D, W); return bild(D);
}

/** Seilleuchten: wo Gassen und Plätze dunkel sind, hängt eine Leuchte an einem Seil zwischen zwei Häusern, wie in der Altstadt üblich.
 *  strassen: [Name, Art, x, z, …]. Gibt [x, y, z, ax, ay, az, bx, by, bz] zurück (Leuchte und beide Seilenden). */
export function seilleuchten({ strassen, lampen, block, groundAt }) {
  const haus = (x, z) => { const i = Math.floor((x + 768) * 2), j = Math.floor((1024 - z) * 2); return i < 0 || j < 0 || i >= W * 2 || j >= H * 2 || block[j * W * 2 + i] > 230; }, Z = new Map(), kz = (x, z) => Math.floor(x / 16) + ',' + Math.floor(z / 16), O = [], merke = (x, z) => { const k = kz(x, z); Z.get(k)?.push([x, z]) ?? Z.set(k, [[x, z]]); };
  for (const q of lampen) merke(q[0], q[2]);
  const nah = (x, z) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of Z.get(kz(x + a * 16, z + b * 16)) || []) if (Math.hypot(q[0] - x, q[1] - z) < 15) return true; return false; };
  for (const r of strassen) for (let i = 2; i + 3 < r.length; i += 2) { const dx = r[i + 2] - r[i], dz = r[i + 3] - r[i + 1], l = Math.hypot(dx, dz) || 1, n = Math.max(1, Math.floor(l / 6));
    for (let k = 0; k < n; k++) { const x = r[i] + dx * (k + .5) / n, z = r[i + 1] + dz * (k + .5) / n; if (nah(x, z)) continue; const g = groundAt(x, z); if (g === null) continue; let best = null;
      for (const w of [0, .3, -.3, .6, -.6]) { const c = Math.cos(w), s = Math.sin(w), ux = (-dz * c - dx * s) / l, uz = (dx * c - dz * s) / l, L = [1, -1].map(v => { for (let d = 1; d < 35; d += .5) if (haus(x + ux * d * v, z + uz * d * v)) return d; return 0; }); if (L[0] && L[1] && (!best || L[0] + L[1] < best[0])) best = [L[0] + L[1], L, ux, uz]; }
      if (!best || best[0] < 3) continue; const [b, L, ux, uz] = best, m = (L[0] - L[1]) / 2, h = g + Math.min(7.4, 6 + b * .05), X = x + ux * m, Q = z + uz * m; if (nah(X, Q)) continue; merke(X, Q);
      O.push([X, h - .35 - b * .012, Q, x + ux * L[0], h + .5, z + uz * L[0], x - ux * L[1], h + .5, z - uz * L[1]]); } }
  return O;
}

/** Kandelaber an den Quais: der Uferlinie entlang alle 24 m eine Leuchte, der Ausleger zeigt ans Land.
 *  ufer: Ringe [x, z, …]. Gibt [x, Boden, z, Winkel] zurück. frei(x, z): kein Hindernis, keine Fahrbahn, kein Gleis. */
export function quailampen({ ufer, lampen, groundAt, frei }) {
  const O = [], alle = lampen.map(q => [q[0], q[2]]), nah = (x, z, r) => alle.some(q => Math.hypot(q[0] - x, q[1] - z) < r);
  for (const r of ufer) for (let i = 0; i + 3 < r.length; i += 2) { const dx = r[i + 2] - r[i], dz = r[i + 3] - r[i + 1], l = Math.hypot(dx, dz); if (l < .4) continue; const n = Math.max(1, Math.round(l / 3));
    for (let k = 0; k < n; k++) { const x = r[i] + dx * (k + .5) / n, z = r[i + 1] + dz * (k + .5) / n; if (nah(x, z, 19)) continue;
      suche: for (const v of [1, -1]) { const ux = -dz / l * v, uz = dx / l * v; for (const d of [1.1, 1.8, 2.6, 3.6]) { const X = x + ux * d, Z = z + uz * d, g = groundAt(X, Z), h = groundAt(X + ux * 1.6, Z + uz * 1.6); if (g === null || h === null || Math.abs(g - h) > .45 || groundAt(x - ux * 2.5, z - uz * 2.5) !== null || !frei(X, Z) || nah(X, Z, 23)) continue; alle.push([X, Z]); O.push([X, g, Z, Math.atan2(-uz, ux)]); break suche; } } } }
  return O;
}

/** Kandelaber an Gehwegen, die sonst dunkel blieben: Parks, Seeufer, Plätze, Strassen mit offener Seite.
 *  wege: [x, z, …]. frei(x, z): kein Hindernis, keine Fahrbahn, kein Gleis, kein Stamm. Gibt [x, Boden, z, Winkel] zurück. */
export function wegleuchten({ wege, lampen, groundAt, frei }) {
  const O = [], T = 24, Z = new Map(), fach = (v, w) => Math.floor(v / T) + ',' + Math.floor(w / T), in_ = (M, x, z) => { const k = fach(x, z); M.get(k)?.push([x, z]) ?? M.set(k, [[x, z]]); }, G = new Map();
  const nah = (M, x, z, r) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of M.get(fach(x + a * T, z + b * T)) || []) if (Math.hypot(q[0] - x, q[1] - z) < r) return true; return false; };
  for (const q of lampen) in_(Z, q[0], q[2]);
  for (const l of wege) for (let i = 0; i + 3 < l.length; i += 2) { const L = Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]), n = Math.max(1, Math.round(L / .7)); for (let k = 0; k < n; k++) in_(G, l[i] + (l[i + 2] - l[i]) * k / n, l[i + 1] + (l[i + 3] - l[i + 1]) * k / n); }
  // Erst mit grossem Abstand, danach die Lücken, wo ein Baum oder eine Fahrbahn im Weg war
  for (const [luecke, abstand] of [[17, 23], [13, 17]]) for (const l of wege) for (let i = 0; i + 3 < l.length; i += 2) { const dx = l[i + 2] - l[i], dz = l[i + 3] - l[i + 1], L = Math.hypot(dx, dz); if (L < .2) continue; const n = Math.max(1, Math.round(L / 3));
    for (let k = 0; k < n; k++) { const x = l[i] + dx * (k + .5) / n, z = l[i + 1] + dz * (k + .5) / n; if (nah(Z, x, z, luecke)) continue; const h = groundAt(x, z); if (h === null) continue;
      suche: for (const d of luecke < 15 ? [1.5, 2.1, 2.8, 3.6, 4.6, 5.8] : [1.5, 2.1, 2.8, 3.6]) for (const v of [1, -1]) { const X = x - dz / L * v * d, Q = z + dx / L * v * d, g = groundAt(X, Q); if (g === null || Math.abs(g - h) > .5 || nah(Z, X, Q, abstand) || nah(G, X, Q, 1.1) || !frei(X, Q)) continue; in_(Z, X, Q); O.push([X, g, Q, Math.atan2(Q - z, x - X)]); break suche; } } }
  return O;
}

/** Lichtpunkte aller Leuchten: auch aus der Ferne sichtbar, spiegeln sich im Wasser. lampen: [x, y, z, Stärke] */
export function lichtpunkte(lampen, U) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lampen.flatMap(q => [q[0], q[1], q[2]]), 3)); g.setAttribute('k', new THREE.Float32BufferAttribute(lampen.map(q => q[3]), 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uNight: U.uNight, uRegen: U.uRegen, uH: { value: 700 } },
    vertexShader: 'attribute float k;varying float vK;uniform float uH;void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz*=1.-.35/max(length(p.xyz),1.);gl_Position=projectionMatrix*p;float d=-p.z,s=uH*projectionMatrix[1][1]*.5*.62/max(d,.1);gl_PointSize=max(s,2.6);vK=k*smoothstep(6.,26.,d)*mix(1.,pow(min(1.,s/2.6),.45),step(s,2.6))*exp(-d*.0009);}',
    fragmentShader: 'varying float vK;uniform float uNight,uRegen;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.||uNight*vK<.01)discard;gl_FragColor=vec4(vec3(1.,.68,.34)*(1.-r)*vK*uNight*mix(5.5,8.,uRegen),1.);}' });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.onBeforeRender = r => { const t = r.getRenderTarget(); m.uniforms.uH.value = t ? t.height : r.domElement.height; m.uniformsNeedUpdate = true; }; return o;
}
