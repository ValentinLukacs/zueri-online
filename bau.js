// Lädt handgestaltete Abschnitte (glTF mit Instanzen) und fügt sie je Material zu wenigen Netzen zusammen.
import * as THREE from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { GLSL_LICHT } from './licht.js';
import { TUER_GLSL } from './flur.js';
import { kannLoch } from './ohneloch.js';
import { GLSL_NASS } from './regen.js';
import { GLSL_TAG } from './tageslauf.js';
import { GLSL_GLAS } from './glas.js';

const RAUSCH = /* glsl */`
float bh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float bn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bh(i),bh(i+vec2(1,0)),f.x),mix(bh(i+vec2(0,1)),bh(i+vec2(1,1)),f.x),f.y);}
`;
const LAMPEN = GLSL_LICHT + 'vec3 lampen(vec3 p,vec3 n){return lichtBei(p,n,step(abs(n.y),.7));}\n';
// Scheinwerfer am Fuss der Kirchen: hell unten, nach oben auslaufend, Fuss der Mauer bleibt dunkler
const STRAHLER = 'float anstrahlung(vec3 p,vec3 n){float y=p.y-14.;return (.10+.62*smoothstep(-6.,6.,y)*exp(-max(y,0.)/42.))*(.55+.45*abs(n.x*.8+n.z*.6))*(.85+.3*bn(p.xz*.11+p.y*.05));}\n';
// Kachelgrösse in Metern, Rauheit, Stärke der Normalen
const STEIN = { putz: [2.5, 1, 1], sandstein: [2, 1, 1], haustein: [2.4, 1, 1.2], quader: [3, 1, 1], pflaster: [1.6, 1, 1], platten: [3, 1, 1], asphalt: [2, 1, 1], holz: [1, 1, 1], ziegel: [1.8, 1, 1], granit: [1.3, .85, .6, 'sandstein'], bord: [1.3, .85, .6, 'sandstein'], bogen: [2.56, 1, 1], kies: [1.5, 1, 1], rasen: [2, 1, 1], kirchstein: [3, 1, 1, 'quader'], altziegel: [1.8, 1, 1, 'ziegel'], werkstein: [2.1, .95, .55, 'putz'], quaderwerk: [2.1, .95, .5, 'putz'] };
// Bodenbeläge des ganzen Zentrums: Material, Farbton
/** Was einen Belag alt macht: ausgebesserte Flächen mit Teerfuge, Risse, Schachtdeckel, Kaugummi. p läuft der Strasse entlang, q ist die Lage in der Stadt, art 1 = Fahrbahn, sonst Trottoir */
const ALTER = /* glsl */`
float zk(float y,float s){ float i=floor(y); return mix(bh(vec2(i,s)),bh(vec2(i+1.,s)),y-i)-.5; } /* Zickzack statt Welle */
float kante(vec2 d,float w,float px){ float m=max(d.x,d.y); return 1.-smoothstep(w,w+px,abs(m)); }
vec3 belagsalter(vec2 p,vec2 q,float art){
  float px=max(fwidth(p.x),fwidth(p.y)),nah=1.-smoothstep(.02,.09,px),mit=1.-smoothstep(.10,.45,px); vec3 f=vec3(1.); if(mit<.01)return f;
  // lange Bahnen vom Belagseinbau, eine Fuge alle paar Meter
  float bahn=art>.8?3.6:2.4,b=p.x/bahn,bi=floor(b); f*=1.+(bh(vec2(bi,floor(p.y/47.)))-.5)*(art>.8?.15:.11)*mit;
  if(art>.8){ float sp=abs(abs(fract(b)-.5)*bahn-.78); f*=1.-.085*mit*(1.-smoothstep(.10,.42,sp))*(.5+.5*bn(vec2(p.y*.12,bi*7.))); // Fahrspuren: von den Reifen dunkel poliert
    float oel=smoothstep(.74,.90,bn(q*1.5+17.)*.66+bn(q*5.3+5.)*.40); f*=1.-.17*oel*mit; } // Öl und Abrieb
  f*=1.-.10*mit*smoothstep(.52,.74,bn(vec2(p.x*1.3,p.y*.22)+bn(q*.6)*1.4)); /* Schmutz, vom Regen in Laufrichtung gezogen */ f*=1.-.22*nah*(1.-smoothstep(.008,.012+px,abs(fract(b)-.5+.5*(step(fract(b),.5)*2.-1.))*bahn))*step(.35,bh(vec2(bi,floor(p.y/31.)+5.)));
  // Flicken
  for(int i=0;i<2;i++){ vec2 z=i==0?vec2(11.,8.):vec2(5.3,19.),c=p/z+float(i)*.37,g=floor(c); float r=bh(g+float(i)*17.); if(r<.30){ vec2 m=vec2(bh(g+3.1),bh(g+7.7)),hs=i==0?vec2(.45+1.1*bh(g+1.3),.35+1.3*bh(g+2.9)):vec2(.30+.25*m.x,2.+4.5*bh(g+9.1)); vec2 d=abs((fract(c)-mix(vec2(.3),vec2(.7),m))*z)-hs; float k=max(d.x,d.y); float in_=1.-smoothstep(0.,.02+px,k); f*=mix(1.,(r<.17?.76:1.10)+.06*bh(g+4.),in_*mit); f*=1.-.42*nah*(1.-smoothstep(.012,.02+px,abs(k))); } }
  // Risse nur dort, wo der Belag müde ist
  if(nah>.01){ float mued=smoothstep(.50,.62,bn(q*.055+31.)); if(mued>.01){ float r=1.; for(int i=0;i<2;i++){ vec2 u=i==0?p:p.yx; float w=i==0?3.1:6.3,x=u.x+zk(u.y*.43,float(i)*9.)*1.3+zk(u.y*2.3,4.)*.26+zk(u.y*7.9,7.)*.085+zk(u.y*23.,8.)*.028,k=floor(x/w),da=smoothstep(.45,.55,bn(vec2(u.y*.16+k*3.7,k*5.1))),d=abs(fract(x/w)-.5)*w; r*=1.-.50*da*(1.-smoothstep(.0015,.006+px*.8,d+.004*bn(u*9.)))*(1.-.35*step(.5,bh(vec2(k,2.)))); }
      float ne=smoothstep(.66,.74,bn(q*.33+53.)); if(ne>.01){ vec2 v=p*3.4+vec2(zk(p.y*9.,1.),zk(p.x*9.,2.))*.35,g=floor(v),l=fract(v); float a=9.,c2=9.; for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){ vec2 o=vec2(float(i),float(j)),z=o+.12+.76*vec2(bh(g+o+81.),bh(g+o+87.))-l; float e=dot(z,z); if(e<a){c2=a;a=e;}else c2=min(c2,e); } r*=1.-.34*ne*(1.-smoothstep(.02,.05+px*6.,sqrt(c2)-sqrt(a))); } /* Netzrisse wie Elefantenhaut */ f*=mix(1.,r,mued*nah); } }
  // Schachtdeckel aus Guss im Betonkranz, auf dem Trottoir kleine eckige Kappen
  { vec2 z=art>.8?vec2(9.,17.):vec2(5.,13.),c=p/z,g=floor(c); if(bh(g+41.)<(art>.8?.42:.34)){ vec2 d=(fract(c)-mix(vec2(.3),vec2(.7),vec2(bh(g+43.),bh(g+47.))))*z; bool rund=art>.8||bh(g+53.)<.3; float r=rund?length(d):max(abs(d.x),abs(d.y)),R=rund?.33:.19; if(r<R+.12){ float kr=1.-smoothstep(R+.07,R+.07+px,r); f=mix(f,vec3(1.22,1.19,1.12),kr*mit*(rund?.75:0.)); float eis=1.-smoothstep(R,R+px,r); vec2 w=d*(rund?11.:16.); float mu=rund?step(.32,abs(fract(w.x)-.5)+abs(fract(w.y)-.5)-.18):step(.3,fract(w.x+w.y)); vec3 gu=vec3(.46,.44,.42)*mix(1.,.72+.42*mu,nah); f=mix(f,gu,eis*mit); f*=1.-.6*nah*(1.-smoothstep(.008,.014+px,abs(r-R))); } } }
  // Kaugummi und Tropfen auf dem Trottoir
  if(art<.8&&nah>.01){ vec2 c=q*1.7,g=floor(c); if(bh(g+61.)<.30){ vec2 d=(fract(c)-.2-.6*vec2(bh(g+67.),bh(g+71.)))/1.7; f*=1.-.30*nah*(1.-smoothstep(.014,.020+px,length(d*vec2(1.,.8+.5*bh(g+73.))))); } }
  return f; }`;
export const BELAG = { asphalt: ['asphalt', 0xfffdfa, 1.62], gehweg: ['asphalt', 0xfff9f2, 2.25], reihen: ['pflaster', 0xffecd4, 1.25], bogen: ['bogen', 0xffefd8, 1.22], platten: ['platten', 0xfff0d6, 1.3], kies: ['kies', 0xffecc8, 1.2], rasen: ['rasen', 0xe6e6a6, 1.02], hof: ['asphalt', 0xfff6ea, 1.95], platzkies: ['kies', 0xe6dfd4, .98], schotter: ['kies', 0xcdbfb2, .62], treppe: ['platten', 0xfffaf0, 1.15], gelb: ['asphalt', 0xffc21a, 3.4], weiss: ['asphalt', 0xf6f4ee, 4.3], blau: ['asphalt', 0x1f63d6, 3.2], bord: ['bord', 0xb4b2a9], rand: ['bord', 0x908f8b], mauer: ['quader', 0xd2cabb], stab: ['asphalt', 0x4a5154] };
const EINFACH = { patina: { roughness: .72, metalness: .12 }, gold: { color: 0xd9a441, metalness: .85, roughness: .34, emissive: 0xc98a30, emissiveIntensity: 0 }, messing: { color: 0xc79a4e, metalness: 1, roughness: .28 }, kupfer: { metalness: .75, roughness: .5 }, eisen: { metalness: .35, roughness: .48 }, lack: { roughness: .24, metalness: 0 }, auslage: { roughness: .99 }, stoff: { roughness: .95, side: THREE.DoubleSide }, blatt: { roughness: .7, side: THREE.DoubleSide }, gummi: { roughness: .85 }, stahl: { color: 0xb9b6b0, metalness: .7, roughness: .42 }, frontglas: { color: 0x0a0d11, roughness: .05, metalness: 0, vertexColors: false }, tramglas: { color: 0x0b0f13, roughness: .05, metalness: 0, vertexColors: false, emissive: 0xffd9a0, emissiveIntensity: 0 } };

/** Strassenmöbel aus der Nähe: gestrichene Latten mit Maserung und blanken Sitzstellen, Eisen und Stahl mit Staub, Schlieren und Rost am Fuss. holz 1 = Latten, 0 = Metall und Stein. Ein Programm für alle */
export function abgenutzt(m, U, holz = 0) {
  const uHolz = { value: holz }; m.customProgramCacheKey = () => 'abgenutzt'; m.onBeforeCompile = s => { beleuchtet(s, U); s.uniforms.uHolz = uHolz;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;varying vec2 vSt;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vOb=position; vSt=vec2(0.);
      #ifdef USE_INSTANCING
      vSt=instanceMatrix[3].xz;
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;varying vec2 vSt;uniform float uHolz;' + RAUSCH).replace('#include <color_fragment>', `#include <color_fragment>
      { float nah=1.-smoothstep(8.,18.,length(vViewPosition)),px=length(fwidth(vOb)),fein=1.-smoothstep(.002,.012,px); vec2 st=fract(vSt*.137)*37.;
        if(nah>0.){ if(uHolz>.5){ float q=vOb.y-vOb.z,la=floor(q*9.5+.3); float ton=bh(vec2(la,floor(st.x*3.))); diffuseColor.rgb*=1.+(ton-.5)*.30*nah;
            float ma=bn(vec2(vOb.x*2.6+la*7.,q*95.)+st)*.6+bn(vec2(vOb.x*7.,q*210.)+st)*.4; diffuseColor.rgb*=mix(1.,.72+.50*ma,fein*nah);
            float sitz=smoothstep(.34,.02,abs(abs(vOb.x)-.38))*step(vOb.y,.5),ab=smoothstep(.68,.82,bn(vec2(vOb.x*9.,q*46.)+st*1.3)*.62+ma*.30+sitz*.16); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.25,.17)*(.7+.6*ma),ab*nah*.5); }
          else { float w=atan(vOb.z,vOb.x+.0001)*.3; vec2 q=vec2(w+vOb.x*.5,vOb.y); float fuss=smoothstep(.55,.02,vOb.y),sch=smoothstep(.48,.80,bn(vec2(q.x*30.,q.y*1.4)+st)); diffuseColor.rgb*=(.90+.22*bn(q*6.+st))*(1.-.18*sch*nah);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.135,.115),fuss*nah*(.25+.45*bn(q*vec2(14.,7.)+st))); float ro=smoothstep(.76,.83,bn(q*44.+st)*.55+bn(q*11.+st)*.35+fuss*.16); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.095,.045),ro*nah*fein*.8); } } }`); };
  return m;
}
/** Hängt das Nachtlicht der Stadt an einen Werkstoff ohne eigenen Umbau. */
export function beleuchtet(s, U) {
  s.uniforms.tLicht = U.tLicht; s.uniforms.uLM = U.uLM; s.uniforms.uNight = U.uNight;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWl,vNl;').replace('#include <project_vertex>', `#include <project_vertex>
    { vec4 w=vec4(transformed,1.); vec3 n=objectNormal;
    #ifdef USE_INSTANCING
    w=instanceMatrix*w; n=mat3(instanceMatrix)*n;
    #endif
    vWl=(modelMatrix*w).xyz; vNl=mat3(modelMatrix)*n; }`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWl,vNl;uniform float uNight;' + GLSL_LICHT).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 nl=normalize(vNl+1e-5); totalEmissiveRadiance+=diffuseColor.rgb*lichtBei(vWl,nl*.4,1.)*uNight*(.55+.45*nl.y)*(1.-metalness*.6)+diffuseColor.rgb*vec3(1.,.86,.66)*uNight*.62*step(.985,roughness); }');
}
// Nässe: Fugen und Senken zuerst. Rasen und Kies versickern, Asphalt und Pflaster glänzen, in Senken stehen Pfützen
const NASS = `film=uNass*smoothstep(.55,.95,normalize(vNW).y)*(1.-.75*uArt.w); float se=bn(vW.xz*.23+11.)*.62+bn(vW.xz*.9)*.28+gr*.10; pfu=film*smoothstep(.60-.13*uNass,.68-.13*uNass,se)*(1.-uArt.w); diffuseColor.rgb*=1.-(.40+.12*pfu)*uNass; roughnessFactor=mix(roughnessFactor,.30,film*.85);roughnessFactor=mix(roughnessFactor,.045,pfu);`;
export function materialien(U, tex, licht) {
  const M = {};
  // Kachelgrösse, Reliefstärke und Eigenheiten eines Belags sind Zahlen (Uniforms), kein eigener Shader: so teilen
  // sich 28 Werkstoffe 8 Programme. Unter Windows dauert das Übersetzen jedes Programms merklich lange.
  const patch = (m, art, kachel, st, stadt = '') => {
    const uBau = { value: new THREE.Vector3(1 / kachel, st, stadt === 'mauer' ? 1 : 0) }, uArt = { value: new THREE.Vector4({ asphalt: 1, gehweg: .6, hof: .6 }[stadt] || m.userData.lage || 0, +(stadt === 'rasen'), +(stadt === 'treppe'), +(stadt === 'rasen' || kachel === 1.5)) };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U); s.uniforms.uBau = uBau; s.uniforms.uArt = uArt;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec2 vM;varying vec3 vNW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;' + (stadt ? 'if(uBau.z>.5)vM=vec2(dot(vW.xz,normalize(vec2(normal.z,-normal.x)+1e-5)),vW.y);else{float wi=winkel*.15707963;vec2 en=vec2(vW.x+768.,1024.-vW.z);vM=vec2(-sin(wi)*en.x+cos(wi)*en.y,cos(wi)*en.x+sin(wi)*en.y);}' : 'vM=uv;') + 'vNW=normal;');
      if (stadt) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float winkel;uniform vec3 uBau;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec2 vM;varying vec3 vNW;uniform float uNight,uNass;uniform vec3 uBau;uniform vec4 uArt;' + LAMPEN + RAUSCH + (art === 'boden' ? GLSL_NASS + TUER_GLSL + ALTER : '') + (art === 'turm' ? STRAHLER : ''));
      if (!kachel) return;
      s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', /* glsl */`
        ${art === 'boden' ? 'offneTuere(vW);' : ''} vec2 kuv=vM*uBau.x; vec4 kc=texture2D(map,kuv); float gr=bn(vM*.33+7.)*.55+bn(vM*1.1)*.3+bn(vM*3.7)*.15;
        diffuseColor.rgb*=kc.rgb;
        ${art === 'wand' || art === 'turm' ? `float hoch=vW.y-8.2; float lauf=bn(vec2(vM.x*2.3,vM.y*.16))*bn(vec2(vM.x*7.,vM.y*.3));
        diffuseColor.rgb*=mix(1.,.95+.09*gr,.9)*(1.-.13*smoothstep(.35,.75,lauf))*(1.-.26*exp(-max(hoch,0.)*2.2)*(.5+.5*gr)); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.95,.96,.93),smoothstep(.5,.8,gr)*.3);
        // Steinlagen: ungleich lange Quader, jeder etwas anders im Ton, feine Fugen, die in der Ferne verschwinden
        if(uArt.x>.5){ float la=vM.y/.39,li=floor(la),br=.78+.34*bh(vec2(li,3.)),qx=vM.x/br+bh(vec2(li,9.))*7.,qi=floor(qx); float t=bh(vec2(qi,li)); vec2 pf=vec2(fwidth(qx),fwidth(la)); float na=1.-smoothstep(.10,.5,max(pf.x,pf.y)); vec2 fu=vec2(abs(fract(qx+.5)-.5)*br,abs(fract(la+.5)-.5)*.39),w=vec2(.006)+pf*vec2(br,.39)*.7; diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.90,.93,.94),vec3(1.09,1.01,.93),t)*(.92+.15*bh(vec2(li,qi+4.))),.30+.60*na); float fg=na*max(1.-smoothstep(w.x*.5,w.x*1.6,fu.x),1.-smoothstep(w.y*.5,w.y*1.6,fu.y))*min(1.,.019/w.y); diffuseColor.rgb*=1.-.34*fg; }` : ''}
        ${art === 'boden' ? (stadt ? 'diffuseColor.rgb*=.94+.12*gr;' : 'diffuseColor.rgb*=.86+.26*gr;') : ''}${stadt && art === 'boden' ? 'float fe=smoothstep(.004,.03,fwidth(vM.x)+fwidth(vM.y));vec2 gx=vW.xz;diffuseColor.rgb*=(.90+.20*bn(gx*.085+3.))*(.95+.10*bn(gx*.021));' : ''}
        ${stadt && art === 'boden' ? 'if(uArt.x>.5)diffuseColor.rgb*=belagsalter(vM,gx,uArt.x);if(uArt.y>.5)diffuseColor.rgb*=mix(vec3(.92,.98,.88),vec3(1.12,1.04,.94),bn(gx*.16));' : ''}
        ${stadt && art === 'boden' ? `/* Steile Stellen trägt niemand mit Pflaster: Dort steht eine Mauer aus Bruchstein, gerechnet aus Höhe und Richtung statt aus dem gestreckten Belag */
        vec3 ngS=normalize(cross(dFdx(vW),dFdy(vW))); float stl=(1.-uArt.z)*(uArt.y>.5?1.-smoothstep(.40,.50,abs(ngS.y)):1.-smoothstep(.68,.78,abs(ngS.y)));
        if(stl>.01){ float lx=abs(ngS.x)>abs(ngS.z)?vW.z:vW.x,la=vW.y/.31+.25*bn(vec2(lx*.5,vW.y)),li=floor(la),br=.42+.34*bh(vec2(li,3.)),qx=lx/br+bh(vec2(li,9.))*7.,qi=floor(qx); float t=bh(vec2(qi,li)); vec2 pf=vec2(fwidth(qx),fwidth(la)); float na=1.-smoothstep(.10,.6,max(pf.x,pf.y)); vec2 fu=vec2(abs(fract(qx+.5)-.5)*br,abs(fract(la+.5)-.5)*.31); float fg=na*(1.-smoothstep(.008,.026,min(fu.x,fu.y)));
          vec3 st=mix(vec3(.155,.135,.10),vec3(.27,.235,.175),mix(.5,t,na))*(.78+.34*bn(vec2(lx,vW.y)*3.1)+.26*na*bn(vec2(lx,vW.y)*23.)); st*=(1.-.50*fg)*(1.-.22*smoothstep(.5,.8,bn(vec2(lx*1.7,vW.y*.2)))); st=mix(st,vec3(.09,.105,.05),.40*smoothstep(.58,.78,bn(vec2(lx,vW.y)*.8+5.))); diffuseColor.rgb=mix(diffuseColor.rgb,st,stl); }` : art === 'boden' ? 'float stl=0.;' : ''}
        ${stadt && art === 'boden' ? 'float sh=fract(vW.y/.165),sp=fwidth(vW.y/.165);diffuseColor.rgb*=mix(1.,mix(.92,mix(1.05,.55,smoothstep(.70,.74,sh)),1.-smoothstep(.12,.45,sp)),uArt.z);' : ''}
        #ifdef USE_COLOR_ALPHA
        #endif`)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness*texture2D(normalMap,kuv).b;${art === 'boden' ? NASS + 'schneeK=mix(1.,.34,step(.9,uArt.x));' : art === 'wand' || art === 'turm' ? 'diffuseColor.rgb*=1.-.22*uNass;roughnessFactor*=1.-.2*uNass;' : ''}`)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>')
        .replace('#include <normal_fragment_maps>', /* glsl */`
        { vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition); vec2 s0=dFdx(vM),s1=dFdy(vM); vec3 S=normalize(normal),q1p=cross(q1,S),q0p=cross(S,q0); vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y; float dt=max(dot(T,T),dot(B,B)),sc=dt==0.?0.:inversesqrt(dt);
          vec2 nt=(texture2D(normalMap,kuv).xy*2.-1.)*uBau.y; ${art === 'boden' ? 'nt*=(1.-.55*film)*(1.-stl);nt=mix(nt,vec2(0.),pfu);' : ''} normal=normalize(T*sc*nt.x+B*sc*nt.y+S*sqrt(max(.05,1.-dot(nt,nt)))); ${art === 'boden' ? 'if(uRegen>.01&&film>.01){ float dn=length(vViewPosition); if(dn<18.){ vec2 rg=ringe(vW.xz,uTime)*uRegen*(.10+.16*pfu)*(1.-smoothstep(10.,18.,dn)); normal=normalize(normal+(viewMatrix*vec4(rg.x,0.,rg.y,0.)).xyz); } }' : ''} }`)
        .replace('#include <emissivemap_fragment>', art === 'turm' ? '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.70,.40)*uNight*anstrahlung(vW,normalize(vNW))+diffuseColor.rgb*lampen(vW,normalize(vNW))*uNight*.9;' : art === 'wand' ? '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.60,.28)*uNight*.05+diffuseColor.rgb*lampen(vW,normalize(vNW))*uNight*.9;' : art === 'boden' ? '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.60,.28)*uNight*' + '.018' + '+diffuseColor.rgb*lampen(vW,normalize(vNW))*uNight*.9;' : art === 'holz' ? '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*lampen(vW,normalize(vNW))*uNight*.9;' : '#include <emissivemap_fragment>');
      /* Boden im Schatten: In der Stadt kommt das Streulicht nicht nur vom blauen Himmel, sondern auch von den warmen Hauswänden ringsum */
      if (art === 'boden') s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{ float so=dot(reflectedLight.directDiffuse,vec3(.33))/(dot(diffuseColor.rgb,vec3(.33))+.02); reflectedLight.indirectDiffuse*=mix(mix(vec3(1.40,1.19,.90),vec3(1.12,1.04,.92),uNight),vec3(1.),smoothstep(.05,.45,so)); }');
      if (art === 'boden') s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `if(film>.02&&uSsr>.5&&uArt.y<.5){ float dn=length(vViewPosition); if(dn<95.){ vec3 V=normalize(vW-cameraPosition),wn=normalize((vec4(normal,0.)*viewMatrix).xyz); wn=normalize(mix(wn,vec3(0.,1.,0.),.35+.5*pfu)); vec3 R=reflect(V,wn); if(R.y>.004){ vec4 sp=spiegel(vW,R,dn,.8+.4*bh(gl_FragCoord.xy)); float F=.02+.98*pow(1.-clamp(-V.y,0.,1.),5.); float st=film*mix(.30,1.,pfu)*sp.a*(1.-smoothstep(60.,95.,dn)); outgoingLight+=(sp.rgb-reflectedLight.indirectSpecular/max(F,.02)*.6)*F*st; outgoingLight=max(outgoingLight,0.); } } }
      #include <opaque_fragment>`);
    };
    if (art === 'boden') kannLoch(m, 'tuer'); m.customProgramCacheKey = () => 'bau' + art + (stadt ? 1 : 0);
  };
  for (const [n, [k, r, st, von]] of Object.entries(STEIN)) {
    const f = tex[(von || n) + '_f'], nn = tex[(von || n) + '_n'];
    const m = M[n] = new THREE.MeshStandardMaterial({ map: f, normalMap: nn, roughness: r, vertexColors: true }); if (n === 'holz') m.side = THREE.DoubleSide; if (n === 'quaderwerk') m.userData.lage = 1;
    patch(m, ['pflaster', 'platten', 'asphalt'].includes(n) ? 'boden' : n === 'kirchstein' ? 'turm' : ['putz', 'sandstein', 'haustein', 'quader', 'werkstein', 'quaderwerk'].includes(n) ? 'wand' : 'holz', k, st);
  }
  M.belag = {};
  for (const [n, [von, farbe, hell = 1]] of Object.entries(BELAG)) {
    const [k, r, st, q] = STEIN[von], m = M.belag[n] = new THREE.MeshStandardMaterial({ map: tex[(q || von) + '_f'], normalMap: tex[(q || von) + '_n'], roughness: r, color: new THREE.Color(farbe).multiplyScalar(hell) });
    patch(m, n === 'mauer' ? 'wand' : 'boden', n === 'mauer' ? 1.9 : k, st, n === 'rand' ? 'mauer' : ['asphalt', 'gehweg', 'hof', 'rasen', 'treppe', 'mauer'].includes(n) ? n : 'stadt');
  }
  M.kirchstein.color.setRGB(1.50, 1.47, 1.41); M.altziegel.color.setRGB(1.75, 3.3, 3.9);
  for (const [n, o] of Object.entries(EINFACH)) { const m = M[n] = new THREE.MeshStandardMaterial({ vertexColors: true, ...o }); if (['frontglas', 'tramglas'].includes(n)) continue; m.onBeforeCompile = s => beleuchtet(s, U); m.customProgramCacheKey = () => 'einfach'; }
  M.tramglas.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;varying vec3 vP;').replace('#include <project_vertex>', '#include <project_vertex>\nvM=uv;vP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;varying vec3 vP;uniform float uNight;' + RAUSCH).replace('#include <emissivemap_fragment>', `float sx=vM.x*1.15,z=vM.y; float sitz=step(z,1.52)*step(abs(fract(sx)-.5),.30)*step(.2,bh(vec2(floor(sx),2.))); float stg=step(abs(fract(vM.x*.57+.2)-.5),.012); vec3 k=mix(vec3(.80,.74,.62),vec3(.52,.55,.58),smoothstep(1.2,2.0,z)); k=mix(k,vec3(.10,.20,.42),sitz); k=mix(k,vec3(.85,.62,.12),stg); k*=.55+.9*smoothstep(1.7,2.42,z)+.8*exp(-abs(z-2.3)*14.); float pers=step(length(vec2((fract(sx*.5+.1)-.5)*1.7,z-1.72)),.125)*step(.55,bh(vec2(floor(sx*.5+.1),7.))); pers=max(pers,step(abs(fract(sx*.5+.1)-.5)*1.7,.21-.35*max(0.,z-1.5))*step(z,1.62)*step(.55,bh(vec2(floor(sx*.5+.1),7.)))); k=mix(k,vec3(.10,.08,.08),pers*.9); totalEmissiveRadiance=k*(.055*(1.-uNight)+vec3(1.,.82,.58)*uNight*.62);`); };
  // Kirchenfenster: Bleiruten und farbige Gläser, nachts von innen beleuchtet. Farbe des Fensters steht in der Eckenfarbe.
  M.kirchglas = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .22, vertexColors: true, envMapIntensity: .8 });
  M.kirchglas.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;uniform float uNight;' + RAUSCH).replace('#include <emissivemap_fragment>', `vec2 gq=vec2(vM.x+vM.y*.62,vM.x-vM.y*.62)/.30,gz=floor(gq),gf=abs(fract(gq)-.5);float px=fwidth(gq.x)+fwidth(gq.y);float blei=smoothstep(.43,.47,max(gf.x,gf.y))*(1.-smoothstep(.3,1.2,px));float gr=bn(vM*vec2(.9,.55)+vColor.r*17.);vec3 bunt=mix(vColor.rgb*(.55+.9*mix(bh(gz),gr,smoothstep(.3,1.2,px))),vColor.gbr*1.05,smoothstep(.60,.72,gr)*.75);bunt=mix(bunt,vec3(.95,.72,.30),smoothstep(.74,.80,bn(vM*1.7+5.))*.6);diffuseColor.rgb=bunt*.16*(1.-blei*.8);totalEmissiveRadiance+=bunt*(1.-blei*.92)*(.05*(1.-uNight)+.95*uNight);`); };
  M.lampe = new THREE.MeshStandardMaterial({ color: 0xf6f1e4, roughness: .35, emissive: 0xffc27a, emissiveIntensity: 0 }); M.licht = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2dc, emissiveIntensity: 1.2 }); M.anzeige = new THREE.MeshBasicMaterial({ color: 0xffb21e });
  M.wasserb = new THREE.MeshStandardMaterial({ color: 0x3c6468, roughness: .04, transparent: true, opacity: .82 }); M.strahl = new THREE.MeshStandardMaterial({ color: 0xe6f2f5, roughness: .05, transparent: true, opacity: .55 }); M.glasklar = new THREE.MeshStandardMaterial({ color: 0xdfeceb, roughness: .03, transparent: true, opacity: .35 });
  // Fensterglas: gespiegelter Himmel, dahinter ein gerechneter Raum mit Möbeln, Vorhängen und Licht
  const g = M.glas = new THREE.MeshStandardMaterial({ color: 0x050607, roughness: .045, metalness: 0, vertexColors: true, envMapIntensity: .35 });
  g.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec2 vM;varying vec3 vNW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;vM=uv;vNW=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec2 vM;varying vec3 vNW;uniform float uNight;' + GLSL_TAG + GLSL_GLAS + 'const float LADENART[18]=float[18](0.,1.,2.,3.,4.,5.,8.,9.,10.,11.,14.,17.,18.,19.,20.,21.,25.,27.);\n').replace('#include <color_fragment>', '')
      .replace('#include <emissivemap_fragment>', /* glsl */`
      { vec3 N=normalize(vNW),R=normalize(vec3(N.z,0.,-N.x)),V=normalize(vW-cameraPosition); float id=vColor.r,id2=vColor.b,ta=max(-dot(V,N),.05),px=max(fwidth(vM.x),fwidth(vM.y))+1e-4; vec2 d=vec2(dot(V,R),V.y)/max(ta,.34); vec3 aus;
        if(vColor.g>.5){ // Laden: eine Auslage je Schaufenster, die Art gilt für ein ganzes Haus
          float hz=gh(floor(vW.xz/13.)+3.),k=LADENART[int(min(hz*18.,17.))]; k+=k<2.5&&k>.5?floor(id*1.99):0.; vec2 mm=vec2(id2>.5?1.:-1.,1.)/1.12; vec2 p=vec2(vM.x-floor(vM.x/3.3+.5)*3.3,vM.y+.05)*mm; float ti,offen=ladenAuf(k,id);
          vec3 b=auslage(k,p,clamp(d,-2.4,2.4)*mm,dFdx(vM)*mm,dFdy(vM)*mm,ti); float ob=smoothstep(2.05,2.40,p.y+max(d.y,0.)*ti*mm.y+.2*ti); b=mix(b,vec3(.62,.56,.46)*(1.-.35*exp(-ti)),ob); b*=1.-.16*ti*(1.-uNight*.5);
          float F=.04+.96*pow(1.-ta,5.); vec3 Rf=reflect(V,N); Rf.y+=(gn(vM*1.3+id*9.)-.5)*.03; aus=b*mix(.46,1.05,uNight)*mix(mix(.55,.60,uNight),1.,offen)*(1.-F)+spiegelbild(Rf,id,uNight,px)*(F*1.05+mix(.075,.035,uNight)); }
        else aus=hinterGlas(vec2(vM.x,vM.y),.62,1.9,.82,d,ta,reflect(V,N),id,id2,0.,step(1.-uTag.y*1.2,id),uNight,px,dFdx(vM),dFdy(vM));
        totalEmissiveRadiance=aus; diffuseColor.rgb=vec3(.008); }`);
  };
  g.customProgramCacheKey = () => 'bauglas';
  return M;
}
export const TEX = ['putz', 'sandstein', 'haustein', 'quader', 'pflaster', 'platten', 'asphalt', 'holz', 'ziegel', 'bogen', 'kies', 'rasen'];

export async function lese(buf) { return new Promise((ok, no) => new GLTFLoader().parse(buf, '', ok, no)); }

/** Fügt alle Knoten eines glTF je Material zu einem Netz zusammen. Knoten mit extras.vorlage kommen getrennt zurück. */
export function fuege(gltf, M) { const s = fuegeStueck(gltf, M); for (;;) { const r = s.next(); if (r.done) return r.value; } }
/** Dasselbe in Stücken: zwischen den Teilen darf ein Bild gezeichnet werden */
export async function fuegeSanft(gltf, M, ruhe) { const s = fuegeStueck(gltf, M); for (;;) { const r = s.next(); if (r.done) return r.value; await ruhe(); } }
function* fuegeStueck(gltf, M) {
  const eimer = new Map(), vor = {}, A = new THREE.Matrix4(), B = new THREE.Matrix4(), n3 = new THREE.Matrix3(), c = new THREE.Color();
  gltf.scene.updateMatrixWorld(true);
  const lege = (mesh, mat, col, ziel) => { const n = mesh.material.name; if (!ziel.has(n)) ziel.set(n, []); ziel.get(n).push([mesh.geometry, mat, col]); };
  gltf.scene.traverse(o => { if (!o.isMesh) return; let v = o; while (v && !v.userData?.vorlage) v = v.parent;
    if (v) { const k = v.name; vor[k] ||= new Map(); lege(o, new THREE.Matrix4(), null, vor[k]); return; }
    if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, A); B.multiplyMatrices(o.matrixWorld, A); let f = null; if (o.instanceColor) { o.getColorAt(i, c); f = [c.r, c.g, c.b]; } lege(o, B.clone(), f, eimer); } else lege(o, o.matrixWorld.clone(), null, eimer); });
  const baue = function* (L) { let nv = 0, ni = 0; for (const [g] of L) { nv += g.attributes.position.count; ni += g.index.count; }
    const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), T = new Float32Array(nv * 2), F = new Uint8Array(nv * 4), I = new Uint32Array(ni); let v0 = 0, i0 = 0;
    for (const [g, m, f] of L) { const p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv, k = g.attributes.color, e = m.elements; n3.getNormalMatrix(m); const q = n3.elements;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = (v0 + i) * 3, b = (v0 + i) * 4; P[a] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[a + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[a + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
        const u = n.getX(i), v = n.getY(i), w = n.getZ(i); let r = q[0] * u + q[3] * v + q[6] * w, s = q[1] * u + q[4] * v + q[7] * w, o = q[2] * u + q[5] * v + q[8] * w; const l = 127 / (Math.hypot(r, s, o) || 1); N[b] = r * l; N[b + 1] = s * l; N[b + 2] = o * l; T[(v0 + i) * 2] = t.getX(i); T[(v0 + i) * 2 + 1] = t.getY(i);
        for (let j = 0; j < 3; j++) F[b + j] = Math.min(255, k.getComponent(i, j) * (f ? f[j] : 1) * 255 + .5); F[b + 3] = 255; }
      const ix = g.index.array; for (let i = 0; i < ix.length; i++) I[i0 + i] = ix[i] + v0; v0 += p.count; i0 += ix.length; yield; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(T, 2)); g.setAttribute('color', new THREE.BufferAttribute(F, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); return g; };
  const netze = function* (e) { const R = []; for (const [n, L] of e) { const o = new THREE.Mesh(yield* baue(L), M[n] || M.lack); o.name = n; o.castShadow = !['glas', 'kirchglas', 'wasserb', 'strahl', 'glasklar', 'pflaster', 'platten', 'asphalt', 'anzeige'].includes(n); o.receiveShadow = true; R.push(o); } return R; };
  const vorlagen = {}; for (const k in vor) vorlagen[k] = yield* netze(vor[k]);
  return { netze: yield* netze(eimer), vorlagen };
}
