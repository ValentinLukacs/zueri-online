// Alles, was man durch eine Scheibe sieht: Wohnräume (bau/zimmer.py), Auslagen (bau/auslagen.py), Vorhänge und das Spiegelbild der Strasse.
// Gemeinsam für gerechnete Fassaden (facade.js) und Häuser von Hand (bau.js), damit jedes Fenster der Stadt gleich gut aussieht.
/** Strahl durch eine Tiefenkarte. Trifft er eine Fläche, wird die Stelle durch Halbieren genau gesucht. Taucht er weiter als dk hinter einem
    Ding durch, läuft er weiter, bis er wieder frei ist. So bleiben Ränder glatt und flache Böden dicht */
const strahl = (T, bild, uv, at, tief, n) => `float y=0.,y0=0.,h=0.,h0=.1; bool da=false; float n=schritte(${T},d,gx,${n}),dk=.05;
  for(float i=1.;i<=${n};i++){ if(i>n)break; y=${T}*i/n; h=textureLod(${bild},${at}(za,${uv}(p,d,y)),0.).r*${tief}-y;
    if(h<0.&&h0>=0.){ float a=y0,b=y,hb=h; for(int j=0;j<5;j++){ float m=(a+b)*.5,hm=textureLod(${bild},${at}(za,${uv}(p,d,m)),0.).r*${tief}-m; if(hm<0.){b=m;hb=hm;}else a=m; } if(hb>-dk){y=b;h=hb;da=true;break;} }
    y0=y; h0=h; }`;
/** Spiegelbild der Strasse, gerechnet aus der Richtung: für Scheiben, Autolack und Metall */
export const GLSL_SPIEGELBILD = /* glsl */`
float gh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}
// Was sich in der Scheibe spiegelt: Himmel mit Wolken, darunter die Häuser gegenüber mit ihren Fenstern
vec3 spiegelbild(vec3 Rf,float s,float nacht,float px){
  float az=atan(Rf.z,Rf.x),ho=.34+.20*gn(vec2(az*4.,s*8.))+.05*step(.5,gh(vec2(floor(az*6.),s))),wi=.012+px*.6,hi=smoothstep(ho-wi,ho+wi,Rf.y);
  vec3 him=mix(vec3(.60,.70,.82),vec3(.25,.43,.72),clamp(Rf.y*1.25,0.,1.)); him=mix(him,vec3(.93,.95,.97),smoothstep(.46,.78,gn(Rf.xz/max(Rf.y,.15)*1.3))*.75);
  float hs=gh(vec2(floor(az*6.),s+3.)); vec3 wd=hs<.3?vec3(.46,.40,.30):hs<.55?vec3(.40,.33,.27):hs<.8?vec3(.42,.42,.39):vec3(.38,.27,.20);
  vec2 f=vec2(az*(11.+9.*hs),Rf.y*(7.+3.*fract(hs*9.))+hs); float vz=gh(floor(f)+s); f=fract(f); float fe=smoothstep(.45,.52,f.x)*smoothstep(.96,.89,f.x)*smoothstep(.38,.46,f.y)*smoothstep(1.,.92,f.y); /* jedes Haus mit eigenem Takt */
  vec3 geg=mix(wd,mix(vec3(.13,.13,.14),vec3(.34,.38,.43),step(.6,vz)*.8),fe*(1.-smoothstep(.02,.10,px)*.6)); geg*=.86+.24*gn(vec2(az*3.,Rf.y*5.)+s); geg=mix(geg,vec3(.17,.16,.155),smoothstep(.02,-.03,Rf.y));
  float an=step(.80,vz);
  return mix(mix(geg,him,hi),mix(mix(fe*an,.05,smoothstep(.02,.085,px))*vec3(.30,.19,.09),vec3(.030,.038,.066),hi),nacht);
}
`;
export const GLSL_GLAS = /* glsl */`
uniform sampler2D tAusl,tAuslT,tStub,tStubT;
${GLSL_SPIEGELBILD}// Schaufenster: Strahl durch die Tiefenkarte der Auslage. p Lage auf der Scheibe in Metern der Kachel, d Weg je Meter Tiefe
vec2 auslUv(vec2 p,vec2 d,float y){ vec2 q=p+d*y; return clamp(vec2(q.x/3.2+.5,(max(q.y,0.)+.2*y)/2.6667),vec2(.004,.006),vec2(.996,.994)); }
vec2 auslAt(vec2 za,vec2 u){ return vec2((za.x+u.x)/5.,1.-(za.y+1.-u.y)/6.); }
// Je schräger der Blick und je näher die Scheibe, desto feiner die Schritte
float schritte(float T,vec2 d,vec2 gx,float n){ return floor(clamp(T*sqrt(1.+dot(d,d))/clamp(length(gx)*9.,.045,.16),10.,n)); }
vec3 auslage(float k,vec2 p,vec2 d,vec2 gx,vec2 gy,out float tief){
  vec2 za=vec2(mod(k,5.),floor(k/5.+.01)),u; ${strahl('2.5', 'tAuslT', 'auslUv', 'auslAt', '2.5', '56.')}
  if(!da&&h>-.17)da=true; u=auslUv(p,d,y); tief=y; vec2 sk=vec2(1./16.);
  return da?textureGrad(tAusl,auslAt(za,u),gx*sk,gy*sk).rgb:textureLod(tAusl,auslAt(za,mix(vec2(.5),u,.85)),5.).rgb*.8; // verdeckt: weich und dunkler
}
// Wohnraum: 4,2 m breit, 2,6 m hoch, 3,4 m tief, 12 Räume. Decke und Seitenwände rechnet der Shader, alles andere steht im Bild. p.x Mitte 0, p.y ab Boden
const float SB=4.2,SH=3.1,ST=3.4,SS=.16;
vec2 stubUv(vec2 p,vec2 d,float y){ vec2 q=p+d*y; return clamp(vec2(q.x/SB+.5,(max(q.y,0.)+SS*y)/SH),vec2(.005,.006),vec2(.995,.992)); }
vec2 stubAt(vec2 za,vec2 u){ return vec2((za.x+u.x)/4.,1.-(za.y+1.-u.y)/3.); }
vec3 stube(float k,vec2 p,vec2 d,vec2 gx,vec2 gy,out float tief){
  vec2 za=vec2(mod(k,4.),floor(k/4.+.01)); float tx=((d.x>0.?2.08:-2.08)-p.x)/(abs(d.x)<.001?.001:d.x),ty=d.y>.001?(2.6-p.y)/d.y:99.,te=max(min(ST,min(tx,ty)),.02);
  vec2 u; ${strahl('te', 'tStubT', 'stubUv', 'stubAt', 'ST', '56.')}
  if(!da&&te>ST-.01)da=true; u=stubUv(p,d,y); tief=y;
  if(da)return textureGrad(tStub,stubAt(za,u),gx*vec2(1./(SB*4.),1./(SH*3.)),gy*vec2(1./(SB*4.),1./(SH*3.))).rgb;
  vec3 wa=textureLod(tStub,stubAt(za,vec2(d.x>0.?.97:.03,.80)),5.).rgb; vec2 q=p+d*te; // Tapete der Rückwand läuft um die Ecke
  if(ty<tx)return mix(vec3(.80,.77,.70),wa,.18)*(.55+.55*exp(-dot(vec2(q.x*.7,te-1.7),vec2(q.x*.7,te-1.7))*.7))*(1.-.22*smoothstep(ST-.5,ST,te));
  return wa*(.62+.28*smoothstep(0.,1.6,q.y))*(q.y<.11?1.25:1.);
}
// Vorhang: rgb Stoff, a Dichte. q Lage auf der Scheibe (x Mitte, y ab Sims), b halbe Breite, h Höhe
vec4 vorhang(vec2 q,float b,float h,float a,float c,float px){
  float na=1.-smoothstep(.012,.035,px),fo=.5+.5*sin(q.x*58.+2.6*gn(vec2(q.x*8.+c*40.,q.y*.8))+c*9.); fo=mix(.55,fo,na); vec3 w=mix(vec3(.80,.78,.72),vec3(.74,.72,.70),c);
  if(a<.26)return vec4(0.);
  if(a<.50){ float br=b*(.26+.24*c)*(1.+.10*sin(q.y*2.2+c*7.)),e=smoothstep(b-br-.02-px,b-br+px,abs(q.x)); vec3 f=c<.35?w:c<.5?vec3(.46,.20,.14):c<.62?vec3(.22,.32,.36):c<.76?vec3(.50,.42,.26):c<.88?vec3(.30,.36,.25):vec3(.56,.50,.44); return vec4(f*(.42+.70*fo),e*.97); }
  if(a<.70){ float sp=.030+.05*c,off=smoothstep(sp+px,sp-px,abs(q.x))*step(.5,c); return vec4(w*(.62+.46*fo),(.64+.24*fo)*(1.-off)); } // feine Tagvorhänge
  if(a<.82){ float ho=h*(.46+.10*c),sa=ho-.018*abs(sin(q.x*26.))*na,e=smoothstep(sa+px,sa-px,q.y),st=smoothstep(.010+px,.010,abs(q.y-ho-.012)); vec3 k=w*(.66+.40*fo); k*=1.-.20*na*step(.5,fract(q.y*9.))*step(sa-.13,q.y); return vec4(mix(k,vec3(.42,.30,.14),st),max(e*(.74+.16*fo),st)); } // Scheibengardine an der Messingstange
  if(a<.93){ float un=h*(.35+.5*c),e=smoothstep(un-px,un+px,q.y),la=fract(q.y/.05); return vec4(vec3(.72,.70,.64)*mix(.88,.70+.35*la,na*step(.5,c))*(1.-.4*smoothstep(un+.03,un,q.y)*step(un,q.y)),e*.96); }
  return vec4(w*(.50+.58*fo),.94);
}
// Ganzes Fenster. q wie oben, d Weg je Meter Tiefe, ta Winkel zur Scheibe, Rf Spiegelrichtung, w Art: 0 Wohnung, 1 Büro; an: Licht brennt
vec3 hinterGlas(vec2 q,float b,float h,float sims,vec2 d,float ta,vec3 Rf,float a,float c,float w,float an,float nacht,float px,vec2 gx,vec2 gy){
  float nr=1.-smoothstep(.014,.034,px),F=.04+.96*pow(1.-ta,5.); vec3 li=w>.5?vec3(1.,.90,.74):c>.955?vec3(.42,.60,1.)*(.75+.25*gh(vec2(c,floor(a*9.)))):mix(vec3(1.,.62,.30),vec3(1.,.76,.48),c); vec3 z=vec3(.34,.30,.25); float t=2.2;
  d.x=clamp(d.x,-2.6,2.6); d.y=clamp(d.y,-1.4,2.2);
  vec4 v=w>.5&&a<.82?vec4(0.):vorhang(q+d*.09,b,h,a,c,px); if(nr>0.&&v.a<.93){ float m=fract(a*17.3)>.5?1.:-1.,sk=min(1.,(2.52-sims)/h),k=w>.5?6.+floor(fract(c*7.7)*3.):floor(fract(c*13.7)*10.); if(w<.5&&k>7.5)k+=2.; if(w>.5&&k<6.5)k=9.; vec2 mm=vec2(m,sk);
    z=mix(z,stube(k,vec2(q.x*m+(fract(a*5.1)-.5)*1.7,sims+q.y*sk),d*mm,gx*mm,gy*mm,t),nr); }
  float ti=exp(-t*.55);
  vec3 tag=mix(z*(.07+.36*ti),v.rgb*.47,v.a),abend=mix(z*li*(.95+.25*c),v.rgb*li*.62,v.a);
  Rf.xz+=(gh(vec2(a,c*3.+step(0.,q.x)))-.5)*.16; Rf.y+=(gh(vec2(c,a*5.+step(0.,q.x)))-.5)*.07; Rf.xy+=(vec2(gn(q*2.1+a*30.),gn(q*1.7+c*50.))-.5)*.05; // jeder Flügel steht etwas anders, altes Glas zieht
  vec3 sp=spiegelbild(normalize(Rf),a,nacht,px);
  return mix(tag,abend*an,nacht)*(1.-F)+sp*(F*1.05+mix(.105,.05,nacht));
}
`;
