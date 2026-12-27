// Winterlichter: über der Bahnhofstrasse hängen Schnüre aus kaltweissen Lichtern, durch die langsam helle Wellen ziehen, in den Gassen warme Girlanden mit Sternen.
// Eigene Gestaltung, angelehnt an die Zürcher Tradition der Weihnachtsbeleuchtung. Zwei Zeichenaufrufe: alle Drähte, alle Lichter.
import * as THREE from 'three';
const BAHNHOF = [386, 391, 394, 450, 460, 463, 783, 803, 820, 387, 388], GASSEN = ['Niederdorfstrasse', 'Augustinergasse', 'Rennweg', 'Strehlgasse', 'Münstergasse', 'Oberdorfstrasse'];
const wuerfel = k => { const s = Math.sin(k * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
/** Punkte alle `schritt` Meter auf einem Weg [name, art, x, z, …], mit Richtung */
function laengs(r, schritt) { const o = []; let rest = schritt / 2; for (let i = 2; i + 3 < r.length; i += 2) { const dx = r[i + 2] - r[i], dz = r[i + 3] - r[i + 1], L = Math.hypot(dx, dz); if (L < .01) continue; for (; rest <= L; rest += schritt) o.push([r[i] + dx * rest / L, r[i + 1] + dz * rest / L, dx / L, dz / L]); rest -= L; } return o; }
/** Von der Strassenmitte bis zur Hauswand, null wenn keine nah genug steht */
function wand(haus, x, z, a, b, weit) { for (let d = 1.5; d < weit; d += .5) if (haus(x + a * d, z + b * d)) return d; return null; }

export function winterlicht({ roads, groundAt, haus, U }) {
  const P = [], F = [], D = [], alle = [], nah = (x, z, r) => alle.some(q => Math.hypot(q[0] - x, q[1] - z) < r); let schnuere = 0;
  const seil = (x, z, dx, dz, weit, hoch, abstand, haengt) => { if (nah(x, z, abstand)) return; const nx = -dz, nz = dx, l = wand(haus, x, z, nx, nz, weit), r = wand(haus, x, z, -nx, -nz, weit), g = groundAt(x, z); if (l === null || r === null || g === null) return; alle.push([x, z]); schnuere++;
    const B = l + r, y = f => g + hoch - Math.min(1.1, B * .045) * 4 * f * (1 - f), ort = f => [x + nx * (l - B * f), z + nz * (l - B * f)], n = Math.ceil(B / 1.6); for (let i = 0; i < n; i++) { const a = ort(i / n), b = ort((i + 1) / n); D.push(a[0], y(i / n), a[1], b[0], y((i + 1) / n), b[1]); } haengt(B, ort, y); };
  // Bahnhofstrasse: Schnüre verschieden lang, in der Mitte am kürzesten, damit die Tramdrähte frei bleiben
  for (const i of BAHNHOF) { const r = roads[i]; if (!r) continue; for (const [x, z, dx, dz] of laengs(r, 9)) seil(x, z, dx, dz, 21, 11.2, 8, (B, ort, y) => { const n = Math.floor((B - 2) / 1.15); for (let k = 0; k <= n; k++) { const f = (1 + k * 1.15) / B, [a, b] = ort(f), oben = y(f), c = wuerfel(a * 3.7 + b), m = Math.abs(f - .5) * 2, L = .7 + 1.5 * c + 1.1 * m; D.push(a, oben, b, a, oben - L, b); for (let h = L; h > .1; h -= .42) { P.push(a, oben - h, b); F.push(0, wuerfel(a + h * 9.1 + b), h === L ? 1.5 : .85); } } }); }
  // Gassen: warme Girlande, in der Mitte ein Stern aus Lichtern
  for (const r of roads) if (GASSEN.includes(r[0])) for (const [x, z, dx, dz] of laengs(r, 13)) seil(x, z, dx, dz, 9, 5.9, 11, (B, ort, y) => { const n = Math.floor(B / .34); for (let k = 1; k < n; k++) { const f = k / n, [a, b] = ort(f); P.push(a, y(f) - .05, b); F.push(1, wuerfel(k + x), .55); }
    const [a, b] = ort(.5), o = y(.5) - .85, nx = -dz, nz = dx; for (let k = 0; k < 16; k++) for (const s of [1, .55]) { const w = k / 16 * 6.2832, e = (k % 2 ? .26 : k % 4 ? .44 : .66) * s; P.push(a + nx * Math.cos(w) * e, o + Math.sin(w) * e, b + nz * Math.cos(w) * e); F.push(1, .5, .5); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('art', new THREE.Float32BufferAttribute(F, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uNight: U.uNight, uNebel: U.uNebel, uH: { value: 700 }, uZ: { value: 0 } },
    vertexShader: `attribute vec3 art;varying vec3 vF;varying float vS;uniform float uH,uZ,uNight,uNebel;
    void main(){ vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; float d=max(-p.z,.1),s=uH*projectionMatrix[1][1]*.5*mix(.20,.15,art.x)*art.z/d;
      float w=art.x>.5?.92+.08*sin(uZ*.9+art.y*40.):.50+.50*smoothstep(-.3,1.,sin(position.z*.055+position.x*.02-uZ*.42)+.55*sin(position.z*.19+position.y*1.7+uZ*.23+art.y*1.5));
      gl_PointSize=clamp(s,1.6,26.); vS=smoothstep(2.,7.,s); float k=min(1.,s/1.6); vF=(art.x>.5?vec3(1.,.60,.24):mix(vec3(.80,.90,1.15),vec3(1.05,.92,.74),step(.8,art.y)))*w*pow(k,1.3)*uNight*exp(-d*(.0012+.007*uNebel))*4.2; }`,
    fragmentShader: 'varying vec3 vF;varying float vS;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=mix(1.-r,exp(-r*22.)*1.6+.16*(1.-r)*(1.-r),vS);gl_FragColor=vec4(vF*a,1.);}' });
  const lichter = new THREE.Points(g, m), gd = new THREE.BufferGeometry(); gd.setAttribute('position', new THREE.Float32BufferAttribute(D, 3)); const draht = new THREE.LineSegments(gd, new THREE.LineBasicMaterial({ color: 0x23272c, transparent: true, opacity: .5 }));
  lichter.onBeforeRender = r => { const t = r.getRenderTarget(); m.uniforms.uH.value = t ? t.height : r.domElement.height; m.uniformsNeedUpdate = true; }; lichter.renderOrder = 3;
  const o = new THREE.Group(); o.userData.keinDach = true; o.add(draht, lichter); const ruhig = matchMedia('(prefers-reduced-motion:reduce)');
  return { o, schnuere, punkte: P.length / 3, step(dt, an) { o.visible = an; lichter.visible = an && U.uNight.value > .02; m.uniforms.uZ.value += dt * (ruhig.matches ? .15 : 1); } };
}
