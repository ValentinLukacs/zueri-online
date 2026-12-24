// Feuer, Rauch, Funken und Knall. Jedes Teilchen folgt allein aus Zeit und eigener Zufallszahl, gerechnet wird auf der Grafikkarte: ein Aufruf je Feuer.
import * as THREE from 'three';
const VERT = /* glsl */`
attribute vec4 saat; attribute float art; uniform float uTime,uKraft,uHoch,uRauch,uGlut,uKnall,uMass; varying vec2 vU; varying vec4 vF; varying float vArt,vS;
float z(float n){return fract(sin(n*91.345+saat.x*47.13)*43758.5453);}
void main(){ vU=position.xy*2.; vArt=art; vS=saat.w; vec3 p=vec3(0.); float g=0.; vF=vec4(0.); float w=saat.x*6.2832,t;
  if(art<.5){ // Flamme: steigt an der Aussenseite des Stosses auf
    float d=.55+saat.y*.6; t=fract(uTime/d+saat.z); float h=pow(saat.w,1.25)*uHoch,b=clamp(h/9.6,0.,1.),r=3.2-1.05*pow(b,.7)-.75*b*b*b; float hin=clamp((h-9.6)/1.5,0.,1.); r=mix(r+.12,r*saat.y,hin); float y=h+t*(1.5+1.9*uKraft); p=vec3(cos(w)*r,y,sin(w)*r); p.xz+=vec2(cos(w),sin(w))*.35*sin(t*3.14); p.x+=t*t*1.1; p+=vec3(sin(uTime*7.+saat.z*40.),0.,cos(uTime*6.+saat.y*50.))*.14*t;
    g=(.75+1.15*saat.y)*(1.-t*.65)*smoothstep(0.,.10,t)*step(saat.z,uKraft*1.05); vF=vec4(mix(mix(vec3(1.,.55,.10),vec3(1.,.25,.025),smoothstep(0.,.45,t)),vec3(.62,.07,.01),smoothstep(.45,1.,t)),1.-t*t); }
  else if(art<1.5){ // Rauch: steigt weit und zieht mit dem Wind seewärts
    float d=7.+saat.y*4.; t=fract(uTime/d+saat.z); p=vec3(cos(w)*(.8+t*3.),uHoch*.85+t*30.,sin(w)*(.8+t*3.)); p.x+=t*t*16.+sin(uTime*.5+w)*t; p.z+=t*t*7.; g=(2.2+t*9.)*step(saat.w,uRauch); float hell=mix(.10,.42,smoothstep(0.,.7,t)); vF=vec4(vec3(hell*1.02,hell,hell*.97)+vec3(.55,.18,.03)*uKraft*(1.-smoothstep(0.,.18,t)),.34*smoothstep(0.,.08,t)*(1.-t)*(1.-t*.3)); }
  else if(art<2.5){ // Funken
    float d=1.4+saat.y*1.8; t=fract(uTime/d+saat.z); p=vec3(cos(w)*(1.+t*3.*saat.w),uHoch*saat.w+t*(9.+8.*saat.y),sin(w)*(1.+t*3.*saat.w)); p.x+=sin(uTime*3.+w*5.)*t*1.2+t*t*4.; g=.10*(1.-t)*step(saat.z,uKraft); vF=vec4(1.,.55,.16,1.-t); }
  else if(art<3.5){ // Knall am Kopf: Fetzen und Funken fliegen in alle Richtungen
    t=uKnall; float a=saat.y*2.-1.,s=sqrt(1.-a*a),v=5.+11.*saat.w; float q=(1.-exp(-t*1.5))/1.5; p=vec3(0.,uMass,0.)+vec3(cos(w)*s,a*.8+.35,sin(w)*s)*v*q-vec3(0.,3.2*t*t,0.); bool fetzen=saat.z<.35; g=t<0.||t>3.2?0.:(fetzen?.26:.20)*(1.-t/3.4); vF=fetzen?vec4(.92,.90,.84,1.):vec4(mix(vec3(1.,.85,.45),vec3(1.,.30,.05),clamp(t,0.,1.)),1.-t/3.2); vArt=fetzen?4.:3.; }
  else if(art<5.5){ // Blitz und Rauchball
    t=uKnall; bool blitz=saat.z<.12; p=vec3(cos(w)*saat.y,uMass+(saat.w-.4)*1.6,sin(w)*saat.y)*vec3(1.+t*2.5,1.,1.+t*2.5)+vec3(t*1.4,t*1.6,t*.6)*(blitz?0.:1.); p.y=uMass+(p.y-uMass); g=t<0.?0.:blitz?(t<.22?7.*(1.-t/.22):0.):(t<5.?2.+t*1.5:0.); vF=blitz?vec4(1.,.88,.60,1.):vec4(vec3(.66,.64,.60),.42*max(0.,1.-t/5.)); vArt=blitz?0.:1.; }
  else { // Glut im Aschehaufen
    p=vec3(cos(w)*3.1*sqrt(saat.y),.15+.95*(1.-saat.y)*saat.w,sin(w)*3.1*sqrt(saat.y)); g=.22*uGlut*(.6+saat.z); vF=vec4(1.,.26,.04,(.55+.45*sin(uTime*(1.+saat.z*2.)+w*9.))*uGlut); }
  vec4 m=modelViewMatrix*vec4(p,1.); float sc=length(modelMatrix[0].xyz); vec2 e=position.xy; if(art<.5)e.y*=1.9; if(art<2.5&&art>.5&&art<1.5||vArt==1.){ float a=w+uTime*.12*(saat.y-.5); e=mat2(cos(a),sin(a),-sin(a),cos(a))*e; } m.xy+=e*g*sc; gl_Position=projectionMatrix*m; if(g<=.0001)gl_Position=vec4(2.,2.,2.,1.); }`;
const FRAG = /* glsl */`
varying vec2 vU; varying vec4 vF; varying float vArt,vS; uniform float uTime,uNight;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
void main(){ float r=length(vU),a; if(vArt==4.){ if(max(abs(vU.x),abs(vU.y))>.62+.3*n(vU*3.+vS*30.))discard; gl_FragColor=vec4(vF.rgb*mix(1.,.35,uNight),1.); return; }
  if(vArt<.5){ float q=n(vU*vec2(2.2,1.6)+vec2(vS*40.,-uTime*3.2+vS*9.)); a=smoothstep(1.,.15,length(vU*vec2(1.25-.3*vU.y,1.))+q*.75-.28); gl_FragColor=vec4(vF.rgb*(1.1+.9*a*a)*a*vF.a,a*vF.a*.72); return; }
  if(vArt<1.5){ float q=n(vU*1.7+vS*60.)*.6+n(vU*4.+vS*20.+uTime*.1)*.4; a=smoothstep(1.,.1,r+q*.7-.25)*vF.a; gl_FragColor=vec4(vF.rgb*mix(1.,.28,uNight)*a,a); return; }
  a=smoothstep(1.,.0,r)*vF.a; gl_FragColor=vec4(vF.rgb*2.6*a,a*.2); }`;
export class Feuer {
  /** n: Anzahl Teilchen je Art [Flamme, Rauch, Funke, Knall, Ball, Glut] */
  constructor(scene, U, n = [340, 90, 90, 130, 40, 70]) {
    const L = []; [1, 0, 5, 2, 3, 4].forEach(a => { const art = [0, 1, 2, 3, 5, 6][a]; for (let i = 0; i < n[a]; i++) L.push([art, Math.random(), Math.random(), Math.random(), Math.random()]); });
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('art', new THREE.InstancedBufferAttribute(Float32Array.from(L, q => q[0]), 1)); g.setAttribute('saat', new THREE.InstancedBufferAttribute(Float32Array.from(L.flatMap(q => q.slice(1))), 4)); g.instanceCount = L.length;
    this.u = { uTime: U.uTime, uNight: U.uNight, uKraft: { value: 0 }, uHoch: { value: 0 }, uRauch: { value: 0 }, uGlut: { value: 0 }, uKnall: { value: -1 }, uMass: { value: 13.6 } };
    this.o = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); this.o.frustumCulled = false; this.o.renderOrder = 6; this.o.userData.regt = true; scene.add(this.o);
    // Schein auf dem Boden ringsum: hellt auf, was da ist
    this.s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uNight: U.uNight, uK: { value: 0 } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform float uTime,uNight,uK;void main(){float r=length(v),f=.85+.15*sin(uTime*11.)*sin(uTime*7.3);gl_FragColor=vec4(vec3(1.,.42,.12)*uK*f*mix(.9,5.,uNight)*exp(-r*r*5.)*smoothstep(1.,.7,r),1.);}' })); this.s.renderOrder = 3; this.s.userData.regt = true; scene.add(this.s);
  }
  ort(x, y, z, g = 1) { this.o.position.set(x, y, z); this.o.scale.setScalar(g); this.s.position.set(x, y + .06, z); this.s.scale.setScalar(46 * g); return this; }
  setze({ kraft = 0, hoch = 0, rauch = 0, glut = 0, knall = -1 } = {}) { const u = this.u; u.uKraft.value = kraft; u.uHoch.value = hoch; u.uRauch.value = rauch; u.uGlut.value = glut; u.uKnall.value = knall; this.o.visible = kraft > .001 || rauch > .001 || glut > .01 || knall >= 0 && knall < 5.2; const k = Math.max(kraft, glut * .25, knall >= 0 ? Math.max(0, 1 - knall * 2) * 2 : 0); this.s.material.uniforms.uK.value = k; this.s.visible = k > .01; }
}
