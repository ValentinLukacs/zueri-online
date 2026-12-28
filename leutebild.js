// Bilder der Menschen: je Person eine Ebene in einem Texturstapel (Farbe mit Maske, Relief mit Glanz und Hautmaske).
// Die eigene Figur bekommt ein eigenes, viermal feineres Bild, das die Grafikkarte aus Kleidung, Gesicht und Frisur zusammensetzt.
// Aufteilung je Ebene (Breite 1, Höhe 1.5): oben der Körper, unten links der Kopf (.625 x .5), unten rechts die Haarsträhnen. Quelle: bau/leute.py
import * as THREE from 'three';
export const KOPFFELD = [0, 1, .625, .5]; // x, y, Breite, Höhe in Einheiten der Bildbreite
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), glatt = (a, b, x) => { x = klemm(0, 1, (x - a) / (b - a)); return x * x * (3 - 2 * x); };
// Wie stark ein Punkt im Kopfbild zum Gesicht oder zum Hals gehört. x, y von 0 bis 1, y nach unten. Gleich lautend im Programm unten.
export const gesichtAn = (x, y) => (x < .335 && y > .80) || (x < .2 && y > .62) ? 1 : 1 - glatt(1, 1.32, Math.hypot((x - .5) / (.135 + .03 * glatt(.29, .40, y)), (y - .37) / (y > .37 ? .17 : .155)));
export const halsAn = (x, y) => (x < .335 && y > .80) || (x < .2 && y > .62) ? 0 : glatt(.55, .61, y);

const FS = `#version 300 es
precision highp float; precision highp sampler2D; in vec2 q; layout(location=0) out vec4 oF; layout(location=1) out vec4 oN;
uniform sampler2D kF,kN,gF,gN,hF,hN; uniform vec3 tK,tL,tG,tH,tZ; // Körper, Gesicht, Haar: Farbe und Relief; Hauttöne und Zielton
vec3 ton(vec4 f,vec4 n,vec3 t,float s){ return f.rgb*mix(vec3(1.),t,clamp(n.a*2.-1.,0.,1.)*s); }
void main(){ vec2 p=vec2(q.x,q.y*2.); // Breite 1, Höhe 2: Körper, Kopf und Strähnen, darunter der Halsansatz der Kleidung
  if(p.y<1.){ vec2 u=vec2(p.x,p.y/1.5); vec4 f=texture(kF,u),n=texture(kN,u); oF=vec4(ton(f,n,tZ/tL,1.),f.a); oN=n; return; }
  if(p.y>=1.5){ vec2 u=vec2(p.x,(p.y-.5)/1.5); vec4 f=texture(kF,u),n=texture(kN,u); float ha=smoothstep(.55,.75,f.a); /* aufgemalte Haare im Nacken: gehören zur alten Frisur, werden Haut */ oF=vec4(mix(ton(f,n,tZ/tK,1.),tZ*.92,ha),mix(f.a,.5,ha)); oN=mix(n,vec4(.502,.502,.15,1.),ha); return; }
  vec2 u=vec2(p.x,p.y/1.5); vec4 f=texture(hF,u),n=texture(hN,u); f.rgb=p.x<.625?ton(f,n,tZ/tH,1.):f.rgb;
  if(p.x<.625){ vec2 k=vec2(p.x/.625,(p.y-1.)/.5); bool auge=(k.x<.335&&k.y>.80)||(k.x<.2&&k.y>.62);
    float g=auge?1.:1.-smoothstep(1.,1.32,length(vec2((k.x-.5)/(.135+.03*smoothstep(.29,.40,k.y)),(k.y-.37)/(k.y>.37?.17:.155)))),h=auge?0.:smoothstep(.55,.61,k.y)*step(k.y,.69)*(1.-clamp(f.a*2.-1.,0.,1.));
    vec4 a=texture(gF,u),b=texture(gN,u); a.rgb=auge?a.rgb:ton(a,b,tZ/tG,1.); f=mix(f,a,g); n=mix(n,b,g); a=texture(kF,u); b=texture(kN,u); a.rgb=ton(a,b,tZ/tK,1.); f=mix(f,a,h); n=mix(n,b,h); }
  oF=f; oN=n; }`;

export function leutebild(renderer, figuren, { mobil }) {
  const gl = renderer.getContext(), AF = gl.getExtension('EXT_texture_filter_anisotropic'), P = renderer.properties, holz = o => { const t = new THREE.DataArrayTexture(null, 1, 1, 1); t.isDataArrayTexture = true; P.get(t).__webglTexture = o; P.get(t).__webglInit = true; return t; };
  const stapel = (w, h, n, srgb) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(w, h))) + 1, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, w, h, n);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v); if (AF) gl.texParameterf(gl.TEXTURE_2D_ARRAY, AF.TEXTURE_MAX_ANISOTROPY_EXT, mobil ? 2 : 6); return t; };
  const N = figuren.length, [fw, nw, ew, en] = mobil ? [512, 256, 1024, 512] : [768, 512, 1536, 1024], hoch = w => w * 3 / 2;
  const F = stapel(fw, hoch(fw), N, true), R = stapel(nw, hoch(nw), N, false), eF = stapel(ew, ew * 2, 1, true), eN = stapel(en, en * 2, 1, false), da = new Uint8Array(N);
  const hole = async (name, w) => { const r = await fetch(`data/leute/${name}.webp`); if (!r.ok) throw new Error(name); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...(w ? { resizeWidth: w, resizeHeight: hoch(w), resizeQuality: 'high' } : {}) }); };
  const rein = (ziel, b, i) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, ziel); for (const [k, v] of [[gl.UNPACK_FLIP_Y_WEBGL, false], [gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false], [gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE]]) gl.pixelStorei(k, v); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, b.width, b.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); };
  /** Im laufenden Spiel kommt je Bild höchstens eine Vorlage auf die Grafikkarte */ let an = Promise.resolve(); const dran = () => window.__ready ? an = an.then(() => new Promise(r => { requestAnimationFrame(() => setTimeout(r, 0)); setTimeout(r, 60); })) : null;
  /** Alle Personen laden; wer noch kein Bild hat, wird nicht gezeichnet */
  async function lade(folge) {
    const los = async i => { const n = figuren[i].name, [a, b] = await Promise.all([hole(n, mobil ? fw : 0), hole(n + '_n', mobil ? nw : 0)]); await dran(); rein(F, a, i); renderer.resetState(); await dran(); rein(R, b, i); renderer.resetState(); da[i] = 2; a.close(); b.close(); };
    const q = [...folge]; await Promise.all(Array.from({ length: 6 }, async () => { while (q.length) { const i = q.shift(); try { await los(i); } catch (e) { console.warn('Figur ohne Bild', e); } } }));
    gl.activeTexture(gl.TEXTURE0); for (const t of [F, R]) { gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); } for (let i = 0; i < N; i++) if (da[i]) da[i] = 1; renderer.resetState();
  }
  // --- Zusammensetzen auf der Grafikkarte
  let fertigE = false, prog = null, fb, vao, einzel = new Map(), nr = 0;
  const ruest = () => { const s = (t, c) => { const o = gl.createShader(t); gl.shaderSource(o, c); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; }; prog = gl.createProgram(); gl.attachShader(prog, s(gl.VERTEX_SHADER, '#version 300 es\nout vec2 q; void main(){ q=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(q*2.-1.,0.,1.); }')); gl.attachShader(prog, s(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); fb = gl.createFramebuffer(); vao = gl.createVertexArray(); };
  const einfach = async n => { if (!einzel.has(n)) einzel.set(n, hole(n)); return einzel.get(n); };
  /** k Kleidung, g Gesicht, h Frisur (Nummern), ton Hautton (linear). Liefert false, wenn inzwischen neu gewählt wurde */
  async function setzeZusammen(k, g, h, ton, fein = true) {
    const m = ++nr, e = fein ? ['_g', '_ng'] : ['', '_n'], T = await Promise.all([k, g, h].flatMap(i => e.map(x => einfach(figuren[i].name + x)))); if (m !== nr) return false; prog || ruest();
    const tx = []; for (const [i, b] of T.entries()) { if (fertigE) { await dran(); if (m !== nr) { for (const t of tx) gl.deleteTexture(t); return false; } } /* je Bild eine Vorlage, sonst stockt es */ const t = gl.createTexture(); tx.push(t); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, i % 2 ? gl.RGBA8 : gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (fertigE) renderer.resetState(); }
    fertigE = true; tx.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.bindVertexArray(vao); gl.useProgram(prog); ['kF', 'kN', 'gF', 'gN', 'hF', 'hN'].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(prog, n), i)); const farb = i => figuren[i].farbe, u = (n, v) => gl.uniform3f(gl.getUniformLocation(prog, n), ...v); u('tK', farb(k).hals); u('tL', farb(k).hand); u('tG', farb(g).ton); u('tH', farb(h).ton); u('tZ', ton || farb(g).ton);
    for (const s of [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST, gl.STENCIL_TEST, gl.SAMPLE_ALPHA_TO_COVERAGE]) gl.disable(s); gl.colorMask(true, true, true, true); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    for (const [ziel, w, i] of [[eF, ew, 0], [eN, en, 1]]) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, ziel, 0, 0); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + 1 - i, null, 0, 0); gl.drawBuffers(i ? [gl.NONE, gl.COLOR_ATTACHMENT1] : [gl.COLOR_ATTACHMENT0, gl.NONE]); gl.viewport(0, 0, w, w * 2); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); for (const t of [eF, eN]) { gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); } for (const t of tx) gl.deleteTexture(t); renderer.resetState(); while (einzel.size > 14) { const n = einzel.keys().next().value; einzel.get(n).then(b => b.close?.()); einzel.delete(n); } return true;
  }
  return { farb: holz(F), norm: holz(R), eigen: { farb: holz(eF), norm: holz(eN) }, lade, da, setzeZusammen, vorrat: n => einfach(n).catch(() => { }) };
}
