// Ladenschilder, Nasenschilder und Hausnummern aus dem Register der Geschäfte (register/zuteilen.py). Die Schrift kommt aus einem Abstandsfeld (register/zeichen.py):
// scharf aus der Nähe, ein Bild für alle Schriften, ein Zeichenaufruf je Feld. Gezeigt wird nur der Name in einer freien Schrift, nie ein Logo.
import * as THREE from 'three';
const FELD = 256, WEIT = 300;
export function schildMaterial(bild, hoch) {
  bild.colorSpace = THREE.NoColorSpace; bild.generateMipmaps = true; bild.minFilter = THREE.LinearMipmapLinearFilter; bild.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, emissive: 0xffffff, emissiveIntensity: 0 });
  m.onBeforeCompile = s => { s.uniforms.tSchrift = { value: bild };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aF;attribute vec2 aT;varying vec3 vFa;varying vec2 vT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFa=aF;vT=aT;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tSchrift;varying vec3 vFa;varying vec2 vT;')
      .replace('#include <color_fragment>', `#include <color_fragment>
  { vec2 t=max(vT,vec2(0.)); float d=texture2D(tSchrift,t).r,sch=texture2D(tSchrift,t-vec2(2.6/2048.,3.2/${hoch}.)).r,w=clamp(fwidth(d)*.75,.004,.45);
    if(vT.x>=0.){ float k=smoothstep(.5-w,.5+w,d),o=smoothstep(.40,.62,sch)*(1.-smoothstep(.12,.40,w)); if(max(k,o)<.03)discard; diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.5*o),vFa,k); } }`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=diffuseColor.rgb;'); };
  return m;
}
/** Sammelt Tafeln und Schriftzeilen als flache Dreiecke. satz: Inhalt von data/schrift.txt */
export function setzerei(satz) {
  const felder = new Map(), farben = new Map(), farbe = h => { if (!farben.has(h)) { const c = new THREE.Color(h); farben.set(h, [c.r, c.g, c.b]); } return farben.get(h); };
  const feld = (x, z) => { const k = Math.floor(x / FELD) + ',' + Math.floor(z / FELD); if (!felder.has(k)) felder.set(k, { P: [], N: [], C: [], F: [], T: [], I: [] }); return felder.get(k); };
  const vier = (b, e, n, c, f, uv) => { const o = b.P.length / 3; for (let i = 0; i < 4; i++) { b.P.push(...e[i]); b.N.push(...n); b.C.push(...c); b.F.push(...f); if (uv) b.T.push(uv[i][0], uv[i][1]); else b.T.push(-1, -1); } b.I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  /** Ebene: Mitte X Y Z, Blickrichtung n (waagrecht), u nach rechts, v nach oben, d nach vorn */
  const ebene = (X, Y, Z, nx, nz) => (u, v, d) => [X + nx * d + nz * u, Y + v, Z + nz * d - nx * u];
  /** Kiste mit fünf sichtbaren Seiten */
  function kiste(b, E, n, w, h, d0, d1, c, hinten) { const r = [n[2], 0, -n[0]], l = r.map(q => -q), k = c.map(q => q * .72); w /= 2; h /= 2;
    vier(b, [E(-w, -h, d1), E(w, -h, d1), E(w, h, d1), E(-w, h, d1)], n, c, c); vier(b, [E(-w, h, d1), E(w, h, d1), E(w, h, d0), E(-w, h, d0)], [0, 1, 0], k, k); vier(b, [E(-w, -h, d0), E(w, -h, d0), E(w, -h, d1), E(-w, -h, d1)], [0, -1, 0], k, k);
    vier(b, [E(-w, -h, d0), E(-w, -h, d1), E(-w, h, d1), E(-w, h, d0)], l, k, k); vier(b, [E(w, -h, d1), E(w, -h, d0), E(w, h, d0), E(w, h, d1)], r, k, k); if (hinten) vier(b, [E(w, -h, d0), E(-w, -h, d0), E(-w, h, d0), E(w, h, d0)], n.map(q => -q), c, c); }
  /** Text t in Schrift s, Mitte bei u, Grundlinie v, Geviert em Meter */
  function zeile(b, E, n, t, s, u, v, em, d, c, f) { const L = satz.satz[s + t], Z = satz.zeichen[s]; if (!L) return; const x0 = u - L[t.length] * em / 2; let i = 0;
    for (const z of t) { const g = Z[z]; if (g) { const [px, py, w, h, ox, oy] = g, a = x0 + (L[i] + ox) * em, o = v + oy * em, W = w / 64 * em, H = h / 64 * em, U = [px / 2048, (px + w) / 2048], Y = [py / satz.hoch, (py + h) / satz.hoch]; vier(b, [E(a, o - H, d), E(a + W, o - H, d), E(a + W, o, d), E(a, o, d)], n, c, f, [[U[0], Y[1]], [U[1], Y[1]], [U[1], Y[0]], [U[0], Y[0]]]); } i += z.length; } }
  const lang = (s, t) => satz.satz[s + t]?.at(-1) ?? 0;
  function schild([X, Y, Z, a, w, h, k], ENT) { const [t, s, ff, gg] = ENT[k], n = [Math.cos(a), 0, -Math.sin(a)], E = ebene(X, Y, Z, n[0], n[2]), b = feld(X, Z), c = farbe(gg), f = farbe(ff), em = Math.min(h * .78, (w - .26) / lang(s, t)); kiste(b, E, n, w, h, .10, .245, c);
    if ('UZE'.includes(s) && w > 1.3) for (const [u, v, bw, bh] of [[0, h / 2 - .035, w - .06, .011], [0, -h / 2 + .035, w - .06, .011], [-w / 2 + .035, 0, .011, h - .06], [w / 2 - .035, 0, .011, h - .06]]) vier(b, [E(u - bw / 2, v - bh / 2, .248), E(u + bw / 2, v - bh / 2, .248), E(u + bw / 2, v + bh / 2, .248), E(u - bw / 2, v + bh / 2, .248)], n, f, f);
    zeile(b, E, n, t, s, 0, -em * .345, em, .249, c, f); }
  /** Nasenschild: Kästchen quer zur Wand, beidseitig beschriftet, auf höchstens drei Zeilen */
  function nase([X, Y, Z, a, k], ENT) { const [t, s, ff, gg] = ENT[k], nx = Math.cos(a), nz = -Math.sin(a), b = feld(X, Z), c = farbe(gg), f = farbe(ff), W = .78, H = .52, wo = t.split(' '), Lw = w => { let l = 0; for (const z of w) l += breit(s, z); return l; };
    let best = { em: 0 }; for (let m = 0; m < 1 << Math.min(wo.length - 1, 5); m++) { const z = [wo[0]]; for (let i = 1; i < wo.length; i++) if (m >> (i - 1) & 1) z.push(wo[i]); else z[z.length - 1] += ' ' + wo[i]; if (z.length > 3) continue; const em = Math.min(.26, (W - .12) / Math.max(...z.map(Lw)), (H - .10) / (z.length * 1.02)); if (em > best.em) best = { em, z }; }
    const mx = X + nx * (.16 + W / 2), mz = Z + nz * (.16 + W / 2); for (const q of [1, -1]) { const n = [-nz * q, 0, nx * q], E = ebene(mx, Y, mz, n[0], n[2]); if (q > 0) kiste(b, E, n, W, H, -.045, .045, c, true); best.z.forEach((z, i) => frei(b, E, n, z, s, 0, ((best.z.length - 1) / 2 - i) * best.em * 1.02 - best.em * .345, best.em, .049, c, f)); }
    const n = [-nz, 0, nx], E = ebene(X + nx * .1, Y + .1, Z + nz * .1, n[0], n[2]), e = [.05, .05, .055]; kiste(b, E, n, .2, .035, -.018, .018, e, true); }
  const breit = (s, z) => (satz.zeichen[s][z] ? satz.weite[s][z] : .26);
  /** Zeile ohne vorgesetzte Abstände: Weiten der einzelnen Zeichen */
  function frei(b, E, n, t, s, u, v, em, d, c, f) { let x = 0; const W = [...t].map(z => breit(s, z)), L = W.reduce((p, q) => p + q, 0); [...t].forEach((z, i) => { const g = satz.zeichen[s][z]; if (g) { const [px, py, w, h, ox, oy] = g, a = u + (x - L / 2 + ox) * em, o = v + oy * em, bw = w / 64 * em, bh = h / 64 * em, U = [px / 2048, (px + w) / 2048], Y = [py / satz.hoch, (py + h) / satz.hoch]; vier(b, [E(a, o - bh, d), E(a + bw, o - bh, d), E(a + bw, o, d), E(a, o, d)], n, c, f, [[U[0], Y[1]], [U[1], Y[1]], [U[1], Y[0]], [U[0], Y[0]]]); } x += W[i]; }); }
  function nummer([X, Y, Z, a, t]) { const n = [Math.cos(a), 0, -Math.sin(a)], E = ebene(X, Y, Z, n[0], n[2]), b = feld(X, Z), w = Math.max(.24, .10 + .088 * t.length), h = .19, blau = farbe('#17438a'), weiss = farbe('#f4f3ee'); kiste(b, E, n, w, h, -.02, .008, weiss); vier(b, [E(-w / 2 + .012, -h / 2 + .012, .010), E(w / 2 - .012, -h / 2 + .012, .010), E(w / 2 - .012, h / 2 - .012, .010), E(-w / 2 + .012, h / 2 - .012, .010)], n, blau, blau); frei(b, E, n, t, 'A', 0, -.046, .135, .0125, blau, weiss); }
  /** Netze je Feld, fertig zum Einhängen */
  function netze(mat) { return [...felder.values()].map(b => { const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', b.P, 3], ['normal', b.N, 3], ['color', b.C, 3], ['aF', b.F, 3], ['aT', b.T, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(b.I); g.computeBoundingSphere(); const o = new THREE.Mesh(g, mat); o.receiveShadow = true; return o; }); }
  return { schild, nase, nummer, netze, kiste, zeile, frei, feld, ebene, farbe };
}
/** Alles, was am Haus hängt. Rückgabe: { m, bild(kamera) } */
export function schilder({ scene, satz, bild, gassen }) {
  const S = setzerei(satz), m = schildMaterial(bild, satz.hoch); for (const q of gassen.schilder) S.schild(q, gassen.entwurf); for (const q of gassen.nase) S.nase(q, gassen.entwurf); for (const q of gassen.nummer) S.nummer(q);
  const L = S.netze(m); for (const o of L) scene.add(o);
  return { m, bild(k) { for (const o of L) { const s = o.geometry.boundingSphere; o.visible = Math.hypot(k.x - s.center.x, k.z - s.center.z) < WEIT + s.radius; } } };
}
