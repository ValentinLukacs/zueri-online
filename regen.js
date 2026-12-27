// Regen: fallende Tropfen, Spritzer am Boden, Ringe in Pfützen und nasser, spiegelnder Boden. Unter Dächern und Bäumen bleibt es trocken.
import * as THREE from 'three';
import { WETTER } from './winter.js';
const FELD = 44, HOCH = 13;
// Ringe von einschlagenden Tropfen: Neigung der Oberfläche am Ort p
export const GLSL_RINGE = `
float rh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 ringe(vec2 p,float t){ vec2 s=vec2(0.); for(int k=0;k<3;k++){ vec2 q=p*(3.1-.5*float(k))+float(k)*7.3,i=floor(q),f=fract(q)-.5; float h=rh(i+float(k)*3.),u=t*(1.1+.5*h)+h*9.,a=fract(u); vec2 o=(vec2(rh(i+floor(u)),rh(i+floor(u)+5.))-.5)*.5,d=f-o; float r=length(d),b=r-a*.42; s+=d/max(r,.02)*sin(b*52.)*exp(-b*b*420.)*(1.-a); } return s; }
`;
// Nasser Boden: Pfützen in flachen Senken, Spiegelung aus dem letzten Bild
export const GLSL_NASS = GLSL_RINGE + `
uniform float uRegen,uTime,uSsr;uniform sampler2D tVor;uniform mat4 uVP; float pfu=0.,film=0.;
vec4 spiegel(vec3 P0,vec3 R,float dn,float j){ float t=.25,ta=0.,z=0.; vec2 q=vec2(0.); bool da=false;
  for(int i=0;i<16;i++){ vec4 k=uVP*vec4(P0+R*t,1.); if(k.w<.3)break; q=k.xy/k.w*.5+.5; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)break; z=texture2D(tVor,q).a; if(z>.3&&k.w>z&&k.w-z<min(t*.34+.8,12.)){da=true;break;} ta=t; t=t*1.42+.16*j; }
  if(!da)return vec4(0.); float a=ta,b=t; for(int i=0;i<4;i++){ float m=(a+b)*.5; vec4 k=uVP*vec4(P0+R*m,1.); vec2 u=k.xy/k.w*.5+.5; if(k.w>texture2D(tVor,u).a){b=m;q=u;}else a=m; }
  if((P0+R*b).y-P0.y<.06+dn*.004)return vec4(0.); vec2 r=smoothstep(vec2(0.),vec2(.08),q)*smoothstep(vec2(0.),vec2(.08),1.-q); return vec4(min(texture2D(tVor,q).rgb,vec3(6.)),r.x*r.y); }
`;
export function regen({ scene, renderer, U, mobil }) {
  // Dachkarte: höchster Punkt über jedem Ort rund um die Kamera, gezeichnet von oben
  const N = mobil ? 160 : 256, ziel = new THREE.WebGLRenderTarget(N, N, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), oben = new THREE.OrthographicCamera(-FELD / 2, FELD / 2, FELD / 2, -FELD / 2, 1, 400);
  const hoehe = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying float vY;\n#include <common>\n#include <batching_pars_vertex>\nvoid main(){\n#include <batching_vertex>\n#include <begin_vertex>\nvec4 w=vec4(transformed,1.);\n#ifdef USE_BATCHING\nw=batchingMatrix*w;\n#endif\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nw=modelMatrix*w;vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying float vY;void main(){gl_FragColor=vec4(vY,0.,0.,1.);}' });
  const u = { ...U, tDach: { value: ziel.texture }, uDach: { value: new THREE.Vector3(1e6, 1e6, FELD) }, uKam: { value: new THREE.Vector3() }, uFall: { value: 0 }, uHell: { value: new THREE.Color(1, 1, 1) } };
  const kopf = 'uniform sampler2D tDach;uniform vec3 uDach,uKam;uniform float uTime,uRegen,uFall;attribute vec4 saat;varying float vA;varying vec2 vQ;varying vec3 vL;uniform sampler2D tLicht;uniform vec4 uLM;uniform float uNight;\nfloat dach(vec2 p){vec2 q=(p-uDach.xy)/uDach.z+.5;return texture2D(tDach,vec2(q.x,1.-q.y)).r;}\nvec3 lampe(vec2 p){vec2 k=texture2D(tLicht,(vec2(p.x,-p.y)+uLM.xy)*uLM.zw).rg;return vec3(1.,.66,.36)*dot(k*k,vec2(2.2))*uNight;}\n';
  const mat = (v, f) => new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: kopf + v, fragmentShader: 'varying float vA;varying vec2 vQ;varying vec3 vL;uniform vec3 uHell;\n' + f });
  const netz = (n, m) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const s = new Float32Array(n * 4); let z = 4711; for (let i = 0; i < s.length; i++) s[i] = (z = z * 16807 % 2147483647) / 2147483647; g.setAttribute('saat', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n; const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.visible = false; o.renderOrder = 5; scene.add(o); return o; };
  const tropfen = netz(mobil ? 1500 : 4200, mat(`void main(){ vec3 B=vec3(26.,${HOCH}.,26.); float v=8.2+saat.w*2.4; vec3 wind=vec3(1.1+.5*sin(uTime*.31),-v,.5); vec3 p=saat.xyz*B+wind*uTime; p=mod(p-uKam,B)-B*vec3(.5,.42,.5)+uKam;
      vec3 d=normalize(wind),s=normalize(cross(d,p-uKam)+1e-5); float e=distance(p,uKam),br=max(.0018+.0012*saat.w,e*.00095); vec3 w=p+s*position.x*br-d*position.y*(.42+.38*saat.w); vQ=vec2(position.x,position.y); vL=lampe(p.xz);
      vA=step(saat.w,uRegen*1.02)*smoothstep(1.2,4.,e)*(1.-smoothstep(9.,13.,e))*.24; if(w.y<dach(p.xz)+.02)vA=0.; gl_Position=vA<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.); }`,
    'void main(){float a=vA*(1.-abs(vQ.x))*smoothstep(0.,.25,vQ.y)*smoothstep(1.,.4,vQ.y);gl_FragColor=vec4(uHell+vL*.6,a);}'));
  const spritzer = netz(mobil ? 260 : 900, mat(`float h1(float n){return fract(sin(n*127.1)*43758.5453);} void main(){ float t=uTime*(2.2+saat.w)+saat.z*17.,n=floor(t),a=fract(t); vec2 k=vec2(h1(n+saat.x*91.),h1(n*1.7+saat.y*53.)); vec2 p=uKam.xz+(k-.5)*vec2(20.); float y=dach(p); vec3 o=vec3(p.x,y+.004,p.y); float e=distance(o,uKam); vec3 r=normalize(vec3(uKam.z-o.z,0.,o.x-uKam.x)); float g=.012+.034*a;
      vec3 w=o+r*position.x*g+vec3(0.,position.y*g*1.5*(1.-.4*a),0.); vQ=vec2(position.x,position.y); vL=lampe(p); vA=step(saat.w,uRegen)*(1.-a)*(1.-smoothstep(6.,10.,e))*step(y,uKam.y+3.)*step(.01,y)*.34; gl_Position=vA<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.); }`,
    'void main(){float r=length(vec2(vQ.x,vQ.y*.9));float a=smoothstep(.62,.80,r)*smoothstep(1.,.86,r)+.5*smoothstep(.28,.0,length(vec2(vQ.x*1.8,vQ.y-.55)));gl_FragColor=vec4(uHell+vL*.8,a*vA);}'));
  // Schneeflocken: langsam, taumelnd, in der Nähe gross und weich
  const flocken = netz(mobil ? 1700 : 5200, mat(`void main(){ vec3 B=vec3(24.,${HOCH}.,24.); float v=.95+saat.w*.8; vec3 p=saat.xyz*B+vec3(.55*uTime,-v*uTime,.25*uTime); p+=vec3(sin(uTime*(.7+saat.x)+saat.z*40.),0.,cos(uTime*(.6+saat.z)+saat.x*40.))*.34; p=mod(p-uKam,B)-B*vec3(.5,.42,.5)+uKam;
      vec3 d=p-uKam; float e=length(d); vec3 r=normalize(vec3(-d.z,0.,d.x)+1e-5),u=normalize(cross(r,d)); float g=max(.010+.013*saat.w,e*.0021); vec3 w=p+r*position.x*g+u*(position.y*2.-1.)*g; vQ=vec2(position.x,position.y*2.-1.); vL=lampe(p.xz);
      vA=step(saat.w*.5+saat.y*.5,uFall*1.05)*smoothstep(.5,1.8,e)*(1.-smoothstep(9.,12.,e))*.92; if(w.y<dach(p.xz)+.03)vA=0.; gl_Position=vA<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.); }`,
    'void main(){float r=length(vQ);gl_FragColor=vec4(uHell*2.3+vL*.9,vA*smoothstep(1.,.25,r));}'));
  const mitte = new THREE.Vector3(1e9, 0, 0), farbe = new THREE.Color();
  return { tropfen, spritzer, flocken, dach: () => ziel, step(cam, hemi) {
    const r_ = U.uRegen.value > .01, f_ = WETTER.z > .01, an = r_ || f_; tropfen.visible = spritzer.visible = r_; flocken.visible = f_; u.uFall.value = WETTER.z; if (!an) return; const p = cam.position; u.uKam.value.copy(p); u.uHell.value.copy(hemi.color).multiplyScalar(.16 + .30 * hemi.intensity * (1 - U.uNight.value * .7));
    if (mitte.distanceTo(p) > 5 || an !== this.war) { mitte.copy(p); this.war = an; oben.position.set(p.x, p.y + 90, p.z); oben.up.set(0, 0, -1); oben.lookAt(p.x, p.y - 100, p.z); oben.updateMatrixWorld(); u.uDach.value.set(p.x, p.z, FELD);
      const alt = renderer.getRenderTarget(), bg = scene.background, zu = []; for (const o of scene.children) if (o.visible && (o === tropfen || o === spritzer || o === flocken || o.isLine || o.material?.isShaderMaterial)) { o.visible = false; zu.push(o); }
      const sa = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false; scene.overrideMaterial = hoehe; renderer.setRenderTarget(ziel); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, oben); scene.overrideMaterial = null; renderer.setRenderTarget(alt); renderer.shadowMap.needsUpdate = sa; for (const o of zu) o.visible = true; }
  } };
}
