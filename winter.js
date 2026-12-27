// Winter: Schnee auf allem, was nach oben schaut und unter freiem Himmel liegt, dazu Spuren von Schuhen und Reifen.
// Muss vor allen Werkstoffen geladen sein: Der Schnee hängt in den gemeinsamen Beleuchtungsteilen von three und gilt so ohne Zutun für jeden davon.
// Wer keinen Schnee tragen soll (Haut, Wasser, Glas), setzt im eigenen Shader schneeK=0., eine geräumte Fahrbahn weniger als 1.
import * as THREE from 'three';
export const WEITE = 384, SPUR = 40.96, SN = 512;
/** x: wie viel liegt (0 bis 1), y: Winter (0 oder 1), z: Schneefall, w: Nacht (0 bis 1, nimmt dem Mondlicht auf dem Schnee das satte Blau). Ein einfaches Objekt, damit three es beim Kopieren der Uniforms teilt statt vervielfacht */
export const WETTER = { x: 0, y: 0, z: 0, w: 0 };
const DECK = { x: 1e6, y: 1e6, z: WEITE, w: 0 };
const N = 512, ziel = new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const feld = new Uint8Array(SN * SN), spur = new THREE.DataTexture(feld, SN, SN, THREE.RedFormat); spur.wrapS = spur.wrapT = THREE.RepeatWrapping; spur.minFilter = spur.magFilter = THREE.LinearFilter; spur.needsUpdate = true;
ziel.texture.isTexture = spur.isTexture = false; // sonst kopiert three die Textur je Werkstoff
const uni = { uWinter: { value: WETTER }, uDeck: { value: DECK }, tDeck: { value: ziel.texture }, tSpur: { value: spur } };
for (const k of ['standard', 'physical', 'lambert']) Object.assign(THREE.ShaderLib[k].uniforms, uni);

THREE.ShaderChunk.lights_pars_begin = `uniform vec4 uWinter,uDeck;uniform sampler2D tDeck,tSpur; float schneeK=1.,schnee=0.;
float sh2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh2(i),sh2(i+vec2(1,0)),f.x),mix(sh2(i+vec2(0,1)),sh2(i+vec2(1,1)),f.x),f.y);}
float unterDach(vec3 P){ vec2 q=(P.xz-uDeck.xy)/uDeck.z; if(max(abs(q.x),abs(q.y))>.49)return 1.; vec2 k=vec2(q.x+.5,.5-q.y)*${N}.-.5,i=floor(k),f=k-i; float h=P.y+1.1; vec4 a=step(vec4(texture2D(tDeck,(i+.5)/${N}.).r,texture2D(tDeck,(i+vec2(1.5,.5))/${N}.).r,texture2D(tDeck,(i+vec2(.5,1.5))/${N}.).r,texture2D(tDeck,(i+1.5)/${N}.).r),vec4(h)); return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y); }
void schneien(inout vec3 farbe,inout vec3 n,vec3 vp){ if(uWinter.x<.002||schneeK<=0.)return; vec3 P=cameraPosition+(vec4(-vp,0.)*viewMatrix).xyz,w=normalize((vec4(n,0.)*viewMatrix).xyz); if(w.y<.15)return; float dn=length(vp),nah=1.-smoothstep(25.,70.,dn);
  float ri=sn2(P.xz*.45)*.6+sn2(P.xz*2.1)*.3+sn2(P.xz*9.)*.1*nah; float k=uWinter.x*schneeK,s=smoothstep(1.22-.75*k,1.40-.75*k,w.y*.80+ri*.42); s*=smoothstep(.22,.72,unterDach(P)+(ri-.5)*.5); if(s<=0.)return;
  vec2 st=P.xz/${SPUR}; float da=1.-smoothstep(14.,19.5,max(abs(P.x-cameraPosition.x),abs(P.z-cameraPosition.z))); float t=0.; vec2 g=vec2(0.); if(da>0.&&w.y>.7){ float e=1./${SN}.; t=texture2D(tSpur,st).r; g=vec2(texture2D(tSpur,st+vec2(e,0.)).r-texture2D(tSpur,st-vec2(e,0.)).r,texture2D(tSpur,st+vec2(0.,e)).r-texture2D(tSpur,st-vec2(0.,e)).r)*da; t*=da; }
  vec3 weiss=mix(vec3(.70,.745,.83),vec3(.80,.74,.70),uWinter.w)*(.90+.16*ri); float fk=nah>0.?step(.9965,sh2(floor(P.xz*90.)+floor(cameraPosition.xz*3.)))*nah*.5:0.; weiss=mix(weiss,vec3(.50,.54,.61),t*.75)+fk; s*=1.-.45*t; schnee=s; farbe=mix(farbe,weiss,s);
  float a=sn2(P.xz*3.3),b=sn2(P.xz*3.3+vec2(.33,0.)),c=sn2(P.xz*3.3+vec2(0.,.33)); vec3 nw=normalize(vec3((a-b)*.35*nah+g.x*1.6,max(w.y,.35),(a-c)*.35*nah+g.y*1.6)+vec3(w.x,0.,w.z)*.55); n=normalize(mix(n,(viewMatrix*vec4(nw,0.)).xyz,s)); }
` + THREE.ShaderChunk.lights_pars_begin;
THREE.ShaderChunk.lights_physical_fragment = 'schneien(diffuseColor.rgb,normal,vViewPosition);if(schnee>0.){roughnessFactor=mix(roughnessFactor,.92,schnee);metalnessFactor*=1.-schnee;}\n' + THREE.ShaderChunk.lights_physical_fragment;
THREE.ShaderChunk.lights_lambert_fragment = 'schneien(diffuseColor.rgb,normal,vViewPosition);\n' + THREE.ShaderChunk.lights_lambert_fragment;

const hoehe = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying float vY;void main(){vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying float vY;void main(){gl_FragColor=vec4(vY,0.,0.,1.);}' });
const oben = new THREE.OrthographicCamera(-WEITE / 2, WEITE / 2, WEITE / 2, -WEITE / 2, 1, 900); oben.up.set(0, 0, -1); oben.layers.enable(1); /* auch was von hier gerade verdeckt ist (sicht.js) */ let altX = 1e9, altZ = 1e9, alter = 0;
/** Höchster fester Punkt rund um die Kamera, von oben gezeichnet. Bäume, Leute und Fahrzeuge zählen nicht */
export function deck({ renderer, scene, cam }, neu) {
  const p = cam.position; if (!neu && Math.hypot(p.x - altX, p.z - altZ) < 70 && ++alter < 900) return false; alter = 0; altX = Math.round(p.x / .75) * .75; altZ = Math.round(p.z / .75) * .75;
  oben.position.set(altX, 700, altZ); oben.lookAt(altX, 0, altZ); oben.updateMatrixWorld(); const zu = []; for (const o of scene.children) if (o.visible && (o.isBatchedMesh || o.isInstancedMesh || o.isLine || o.isSprite || o.isPoints || o.material?.isShaderMaterial || o.material?.transparent || o.userData.keinDach)) { o.visible = false; zu.push(o); }
  const alt = renderer.getRenderTarget(), bg = scene.background, sa = renderer.shadowMap.needsUpdate, auto = renderer.autoClear; scene.background = null; renderer.shadowMap.needsUpdate = false; scene.overrideMaterial = hoehe; renderer.setRenderTarget(ziel); renderer.setClearColor(0, 0); renderer.autoClear = true; renderer.render(scene, oben); renderer.autoClear = auto; scene.overrideMaterial = null; renderer.setRenderTarget(alt); scene.background = bg; renderer.shadowMap.needsUpdate = sa; for (const o of zu) o.visible = true;
  DECK.x = altX; DECK.y = altZ; return true; }

// ---------- Spuren: umlaufendes Feld von 8 cm je Punkt. Was aus dem Fenster fällt, wird gelöscht, bevor es auf der anderen Seite wieder auftaucht
const J = SN / SPUR; let mx = 0, mz = 0, warDa = false, schmutzig = false, takt = 0, zu = 0;
const wisch = (i0, n, quer) => { for (let k = 0; k < n; k++) { const i = ((i0 + k) % SN + SN) % SN; if (quer) feld.fill(0, i * SN, i * SN + SN); else for (let j = 0; j < SN; j++) feld[j * SN + i] = 0; } schmutzig = true; };
/** Drückt eine Ellipse in den Schnee: Ort, Richtung, halbe Länge und Breite in m, Tiefe 0 bis 1 */
export function druecke(x, z, dx, dz, l, b, tief) { if (WETTER.x < .1 || Math.abs(x - mx / J) > SPUR * .46 || Math.abs(z - mz / J) > SPUR * .46) return; const r = Math.ceil(Math.max(l, b) * J) + 1, cx = x * J, cz = z * J, L = Math.max(l * J, .7), B = Math.max(b * J, .7);
  for (let j = Math.floor(cz) - r; j <= cz + r; j++) for (let i = Math.floor(cx) - r; i <= cx + r; i++) { const u = i + .5 - cx, v = j + .5 - cz, a = (u * dx + v * dz) / L, c = (-u * dz + v * dx) / B, q = 1.25 - Math.sqrt(a * a + c * c); if (q <= 0) continue; const o = ((j % SN + SN) % SN) * SN + (i % SN + SN) % SN, w = Math.min(1, q * 2) * tief * 255; if (feld[o] < w) feld[o] = w; } schmutzig = true; }
export function spuren(dt, p) { const nx = Math.round(p.x * J), nz = Math.round(p.z * J), H = SN / 2; if (!warDa || Math.abs(nx - mx) >= H || Math.abs(nz - mz) >= H) { feld.fill(0); warDa = true; schmutzig = true; } else { if (nx > mx) wisch(mx + H, nx - mx); else if (nx < mx) wisch(nx - H, mx - nx); if (nz > mz) wisch(mz + H, nz - mz, true); else if (nz < mz) wisch(nz - H, mz - nz, true); } mx = nx; mz = nz;
  if (WETTER.z > .1 && (zu += dt * WETTER.z) > 1.2) { zu = 0; for (let i = 0; i < feld.length; i++) if (feld[i]) feld[i] -= Math.min(feld[i], 3); schmutzig = true; } if ((takt -= dt) <= 0 && schmutzig) { takt = .08; schmutzig = false; spur.needsUpdate = true; } }
export const spurfeld = feld;
