// Unterlage: ein einfaches Gelände knapp unter dem Boden, 48 m um die Figur. Wo an Randsteinen, Mauern oder Hauswänden eine Fuge offen ist, sieht man Stein statt Himmel.
// Liegt immer unter dem tiefsten Boden im Umkreis von 1 m, darum verdeckt es nichts. Über zwei Ebenen (Brücken, Abgänge), Wasser bleibt es weg, unter Häusern liegt es tiefer.
import * as THREE from 'three';
const N = 97, M = (N - 1) / 2, TIEFER = .10, IMHAUS = .45, SPRUNG = 5, ZEILEN = 9;
export class Unterlage {
  constructor({ scene, hoehe, unten, fest }) {
    Object.assign(this, { hoehe, unten, fest, x: 1e9, z: 1e9, j: -1, h: new Float32Array(N * N), b: new Uint8Array(N * N) });
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .95 });
    m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU=vec4(position,normal.y);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vU;float uH(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}').replace('#include <map_fragment>', 'float uS=smoothstep(.97,.80,vU.w);vec2 uQ=vec2((vU.x+vU.z)*1.3,vU.y*2.6);uQ.x+=.5*mod(floor(uQ.y),2.);vec2 uF=abs(fract(uQ)-.5);float uK=1.-smoothstep(.02,.25,fwidth(uQ.y)+fwidth(uQ.x));diffuseColor.rgb=mix(vec3(.155,.150,.142),vec3(.25,.225,.18)*mix(1.,(.8+.4*uH(floor(uQ)))*(1.-.5*smoothstep(.42,.49,max(uF.x,uF.y))),uK),uS);'); };
    m.customProgramCacheKey = () => 'unterlage'; this.netze = [0, 1].map(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * N * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * N * 3), 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array((N - 1) * (N - 1) * 6), 1)); g.setDrawRange(0, 0); const o = new THREE.Mesh(g, m); o.name = 'Unterlage'; o.receiveShadow = true; o.frustumCulled = false; o.visible = false; o.renderOrder = 2; scene.add(o); return o; }); this.an = 0;
  }
  schritt(p) {
    if (this.g) { if (this.g.next().done) this.g = null; return; } if (this.j < 0) { if (Math.abs(p.x - this.x) < 12 && Math.abs(p.z - this.z) < 12) return; this.x = Math.round(p.x / 8) * 8; this.z = Math.round(p.z / 8) * 8; this.j = 0; }
    const { h, b, hoehe, unten, fest } = this; for (let k = 0; k < ZEILEN && this.j < N; k++, this.j++) for (let i = 0, j = this.j; i < N; i++) { const x = this.x + i - M, z = this.z + j - M, q = j * N + i, g = hoehe(x, z), u = g === null || g === undefined ? null : unten(x, z, g - 3); h[q] = u === null && (g === null || g === undefined) || u !== null && u !== undefined && Math.abs(u - g) > 1 ? NaN : g; b[q] = fest(x, z) ? 1 : 0; }
    if (this.j >= N) { this.j = -1; this.g = this.bau(); }
  }
  /** Boden hat sich geändert (neue Kachel): beim nächsten Schritt neu */ neu() { this.x = 1e9; this.j = -1; this.g = null; }
  /** in Stücken, sonst hakt das Bild */ *bau() {
    const { h, b } = this, o = this.netze[this.an ^ 1], g = o.geometry, P = g.attributes.position, R = g.attributes.normal, I = g.index, t = new Float32Array(N * N); let m = 0;
    for (let j = 0; j < N; j++) { if (j % 16 === 15) yield; for (let i = 0; i < N; i++) { const q = j * N + i; let v = h[q], voll = b[q]; if (v === v) for (let c = -1; c < 2; c++) for (let a = -1; a < 2; a++) { const e = i + a, f = j + c; if (e < 0 || f < 0 || e >= N || f >= N) continue; const w = h[f * N + e]; if (w < v) v = w; if (!b[f * N + e]) voll = 0; } t[q] = v - (voll ? IMHAUS : TIEFER); P.setXYZ(q, this.x + i - M, t[q] === t[q] ? t[q] : 0, this.z + j - M); } }
    for (let j = 0; j < N; j++) { if (j % 16 === 0) yield; for (let i = 0; i < N; i++) { const q = j * N + i, s = (a, c) => { const v = t[Math.min(N - 1, Math.max(0, j + c)) * N + Math.min(N - 1, Math.max(0, i + a))]; return v === v ? v : t[q]; }, x = (s(-1, 0) - s(1, 0)) / 2 || 0, z = (s(0, -1) - s(0, 1)) / 2 || 0, l = Math.hypot(x, 1, z); R.setXYZ(q, x / l, 1 / l, z / l); } }
    yield; for (let j = 0; j + 1 < N; j++) for (let i = 0; i + 1 < N; i++) { const q = j * N + i, A = t[q], B = t[q + 1], C = t[q + N], D = t[q + N + 1], s = A + B + C + D; if (s !== s || Math.max(A, B, C, D) - Math.min(A, B, C, D) > SPRUNG) continue; for (const k of [q, q + N, q + 1, q + 1, q + N, q + N + 1]) I.array[m++] = k; }
    P.needsUpdate = R.needsUpdate = I.needsUpdate = true; g.setDrawRange(0, m); o.visible = m > 0; this.netze[this.an].visible = false; this.an ^= 1;
  }
}
