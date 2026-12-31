import { GLSL_TAG } from './tageslauf.js';
import { GLSL_LADEN } from './stil.js';
import { GLSL_LICHT } from './licht.js';
import { GLSL_GLAS } from './glas.js';
// Prozedurale Fassaden: Lage, Breite, Traufhöhe, Stil und Farbe jeder Wand kommen aus den Daten,
// Fenster, Läden, Gesimse und Schaufenster werden daraus im Shader berechnet.
export const facadeVertexPars = /* glsl */`
attribute vec2 fuv; attribute float run;
uniform highp sampler2D tRuns;
varying vec2 vF; varying vec3 vW;
flat varying vec4 vR0; flat varying vec4 vR1;
`;
export const facadeNormal = /* glsl */`
int id=int(run+.5); ivec2 rc=ivec2((id%1024)*2,id/1024);
vR0=texelFetch(tRuns,rc,0); vR1=texelFetch(tRuns,rc+ivec2(1,0),0);
vF=fuv*.01;
vec3 objectNormal=vec3(cos(vR1.z),0.,-sin(vR1.z));
`;
export const facadeFragPars = GLSL_TAG + GLSL_LADEN + GLSL_LICHT + GLSL_GLAS + /* glsl */`
varying vec2 vF; varying vec3 vW;
flat varying vec4 vR0; flat varying vec4 vR1;
uniform float uNight,uNass,uTime;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 unp(float p){return pow(vec3(floor(p/65536.),mod(floor(p/256.),256.),mod(p,256.))/255.,vec3(2.2));}
float bx(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;return max(d.x,d.y);}
vec3 fC,fE; float fR; vec2 fN; // fN: Neigung der Oberfläche entlang der Wand und nach oben, nur aus der Nähe
// Putz als Höhenfeld: Kellenwurf mit feinem Korn. Gibt Neigung x, y und Höhe
float putzH(vec2 p,float g){ return vn(p*mix(26.,60.,g))*.62+vn(p*140.)*.30+vn(p*7.)*.5; }
vec3 putz(vec2 p,float g){ float h=putzH(p,g); vec2 e=vec2(.004,0.); return vec3(h-putzH(p+e.xy,g),h-putzH(p+e.yx,g),h); }
// Brandmauern (Paket 67, kahl/waehlen.py): t 1 Treppenhausfenster, 2 Abdruck des abgebrochenen Nachbarhauses, 3 Backstein unter dem Putz, 4 Efeu, 5 Schindeln, 6 nur Wasserläufe; ab: darunter steht ein Nachbar
vec3 kahl(vec3 c,vec3 base,float t,float ab,float W,float eave,float seed,float hs,float px,float nah){
  float u=vF.x,v=vF.y,h=eave-v,nz=1.-smoothstep(.015,.07,px);
  float la=vn(vec2(u*3.1+seed*61.,v*.22+seed*17.)),lb=vn(vec2(u*9.+seed*23.,v*.10)); // Wasserläufe unter der Dachkante
  c*=1.-.30*smoothstep(.52,.86,la*.65+lb*.45)*exp(-max(h,0.)*.30); c*=1.-.26*(1.-smoothstep(.04,.10+px,abs(h-.05))); c*=.90+.16*vn(vec2(u*.23+seed*7.,v*.31));
  if(t>1.5&&t<2.5){ // Abdruck: Giebel, Geschosse mit den alten Zimmerfarben, Balkenlöcher, Kaminzug
    float bw=min(W-.8,5.+W*.30),uc=mix(bw*.5+.3,W-bw*.5-.3,step(.5,fract(seed*7.7))),gi=ab+(eave-ab)*(.62+.16*fract(seed*13.)),x=u-uc,wob=(vn(vec2(u*2.1,v*2.1)+seed*31.)-.5)*.22,top=gi-abs(x)*.62-v+wob,dr=min(top,bw*.5-abs(x)+wob);
    float in0=smoothstep(0.,px+.03,dr); if(dr>-.2){ float fv=(v-ab)/2.55,fl=floor(fv),fy=fract(fv)*2.55,zb=bw/2.,zi=floor((x+bw*.5)/zb),zf=(fract((x+bw*.5)/zb)-.5)*zb,r=h21(vec2(zi*7.+seed*91.,fl*3.+hs*17.));
      vec3 w=r<.18?vec3(.42,.50,.44):r<.36?vec3(.55,.42,.32):r<.5?vec3(.36,.44,.52):r<.64?vec3(.60,.54,.36):r<.76?vec3(.54,.38,.36):vec3(.56,.53,.47); w=mix(w,base*.8,.30); 
      if(r<.36&&fy<1.45){ float ka=min(abs(fract(u/.15)-.5),abs(fract(v/.15)-.5))*.15; w=mix(vec3(.62,.63,.60),w*.75,(1.-smoothstep(.003,.006+px,.075-max(abs(fract(u/.15)-.5),abs(fract(v/.15)-.5))*.15))*nz); } // Küchenplättli
      else w*=1.+.07*sin(u*21.)*nz*step(.5,r);
      float ab2=smoothstep(.50,.66,vn(vec2(u*1.3+r*50.,v*1.5))*.65+vn(vec2(u*5.,v*5.)+r*9.)*.35); w=mix(w,vec3(.44,.41,.36)*(.8+.3*vn(vF*3.)),ab2);
      w*=1.-.45*(1.-smoothstep(.09,.13+px,min(fy,2.55-fy))); float bl=bx(vec2((fract(u/.78)-.5)*.78,fy),vec2(0.,.13),vec2(.09,.10)); w=mix(w,vec3(.07,.06,.05),(1.-smoothstep(0.,px+.01,bl))*.9); // Boden und Balkenlöcher
      w*=1.-.4*(1.-smoothstep(.05,.09+px,zb*.5-abs(zf)));
      float kx=abs(x-bw*.22*(seed>.5?1.:-1.))-.26-.05*vn(vec2(v*2.,seed*9.)); w=mix(w,vec3(.075,.068,.06),(1.-smoothstep(-.08,.05+px,kx))*.86);
      c=mix(c,w,in0); c=mix(c,vec3(.50,.48,.44),(1.-smoothstep(.05,.09+px,abs(dr)))*.8); if(nah>0.)fN*=1.+.6*in0; }
  } else if(t>2.5&&t<3.5){ // Putz blättert, darunter Backstein
    float f=vn(vec2(u*.55+seed*71.,v*.6+seed*19.))*.58+vn(vec2(u*1.9,v*2.1)+seed*41.)*.28+vn(vF*7.)*.14,q=f-(.60-.10*exp(-max(h,0.)*.5)),in0=smoothstep(0.,.012+px*.5,q);
    float ro=floor(v/.077),bu=u/.26+.5*mod(ro,2.),br=h21(vec2(floor(bu)+seed*50.,ro)),fu=min(.0385-abs(fract(v/.077)-.5)*.077,.13-abs(fract(bu)-.5)*.26);
    vec3 zi=mix(vec3(.30,.105,.062),vec3(.36,.19,.11),br)*(.72+.45*br); zi=mix(zi,vec3(.40,.36,.30),(1.-smoothstep(.005,.009+px,fu))*nz*.8); zi=mix(zi,base*.55,.22);
    c=mix(c,zi,in0); c*=1.-.45*in0*(1.-smoothstep(.0,.035+px,q)); c*=1.+.12*(1.-in0)*(1.-smoothstep(.0,.03+px,-q)); if(nah>0.&&in0>.5)fN=vec2(0.,sign(fract(v/.077)-.5)*.5*(1.-smoothstep(.005,.013,fu))*nah);
  } else if(t>4.5&&t<5.5){ // Schindeln aus Faserzement, je Haus ein Ton, einzelne ersetzt
    float g=.30,ro=floor(v/g),su=u/.40+.5*mod(ro,2.),br=h21(vec2(floor(su)+seed*50.,ro)),fy=fract(v/g)*g,fx=(.5-abs(fract(su)-.5))*.40; vec3 to=hs<.3?vec3(.30,.31,.30):hs<.55?vec3(.42,.40,.35):hs<.75?vec3(.26,.31,.29):vec3(.36,.27,.22);
    to=mix(to,base*.8,.35)*(.90+.20*mix(.5,br,nz)); if(br>.965)to*=1.28; float sch=1.-.42*(1.-smoothstep(.0,.030+px,fy))*nz; sch*=1.-.40*(1.-smoothstep(.002,.006+px,fx))*nz; to*=sch*mix(1.,.93+.10*fy/g,nz); to*=1.-.24*smoothstep(.55,.85,vn(vec2(u*1.1+seed*9.,v*.5)));
    float o=smoothstep(ab+.18-px,ab+.18,v)*step(.12,u)*step(u,W-.12); c=mix(c*.8,to,o); if(nah>0.)fN=mix(fN,vec2(0.,-.55*(1.-smoothstep(.0,.03,fy))),o*nah);
  } else if(t>3.5&&t<4.5){ // Efeu: zwei Lagen Blätter, wächst vom Fuss und an einer Kante hoch
    float s0=seed>.5?u:W-u,hr=(v-ab)/max(eave-ab,.1),d=hr+.62*(1.-exp(-s0/max(W*.40,1.)))-.42*(vn(vec2(u*.7+seed*33.,v*.5))-.5)-.30*(vn(vec2(u*2.6,v*2.2)+seed*13.)-.5),k=.86-d;
    if(k>-.12){ vec3 bl=vec3(.016,.034,.012); float da=smoothstep(-.02,.06,k)*.94; if(px<.062)for(int l=0;l<2;l++){ float g=l==0?.17:.125; vec2 p=vF/g+float(l)*7.3,ip=floor(p); float best=9.,rr=0.; vec2 bo=vec2(0.); for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){ vec2 q=ip+vec2(i,j); float r=h21(q+seed*50.+float(l)*31.); vec2 o=p-q-.5-.36*(vec2(r,fract(r*37.))-.5)*2.; float an=(r-.5)*2.2; o=vec2(o.x*cos(an)-o.y*sin(an),o.x*sin(an)+o.y*cos(an)); float a=atan(o.x,-o.y),m=length(o)/(.50+.13*cos(a*3.)+.06*cos(a*5.)); m+=step(k,(fract(r*91.)-.5)*.20)*9.; if(m<best){best=m;rr=r;bo=o;} }
        float f=1.-smoothstep(1.-px/g*1.2-.04,1.,best); vec3 fa=mix(vec3(.030,.072,.022),vec3(.085,.150,.040),fract(rr*13.)); fa=mix(fa,vec3(.16,.17,.05),step(.93,rr)); fa*=mix(1.,.72+.5*smoothstep(1.,.2,best)-.25*nz*(1.-smoothstep(.0,.05,abs(bo.x))),nz); if(l==0)fa*=.55; bl=mix(bl,fa,f); da=max(da,f*(l==0?.96:1.)); if(nah>0.&&l==1)fN=mix(fN,bo*1.5,f*nah); }
      float weit=smoothstep(.018,.06,px),dk=smoothstep(-.10,.06,k); c*=1.-.35*smoothstep(-.12,.05,k); c=mix(c,mix(bl,vec3(.052,.098,.030)*(.7+.6*vn(vF*2.3)),weit),mix(da,dk,weit)); fR=mix(fR,.62,dk*nz); }
  }
  if(t<1.5||t>4.5&&W>5.){ // kleine Fenster übereinander: Treppenhaus oder Bad
    float n=W>9.&&t<1.5?2.:1.,uc=n>1.5?W*(u<W*.5?.27:.73):W*(.32+.36*fract(seed*5.3)),fh=2.9,y0=max(ab,.9)+.9,fl=floor((v-y0)/fh+.18),fy=v-y0-fl*fh,r=h21(vec2(fl+seed*77.,uc)); bool gl=r>.86; vec2 q=vec2(u-uc,fy-.62),w=gl?vec2(.52,.50):vec2(.31,.55); if(t>4.5)w*=.9;
    if(fl>=0.&&y0+fl*fh+1.7<eave&&v>ab&&(t<1.5||mod(fl,2.)<.5||fract(seed*3.1)>.5)){ float d=bx(q,vec2(0.),w); vec3 sur=mix(base*1.1,vec3(.55,.52,.45),.5); c=mix(c,sur,1.-smoothstep(.09,.09+px,d)); c*=1.-.35*(1.-smoothstep(.0,.07+px,abs(q.y+w.y+.16)))*step(abs(q.x),w.x+.12);
      float in1=1.-smoothstep(-px,0.,d),ra=1.-smoothstep(.045,.045+px,min(-d,gl?9.:abs(q.y-.12))),li=step(.70,fract(r*31.))*uNight; vec3 g=mix(vec3(.030,.040,.050),vec3(.17,.21,.24),.35+.5*smoothstep(-w.y,w.y,q.y)); if(gl){ vec2 b=fract(q/.19)-.5; g=mix(vec3(.30,.37,.35),vec3(.17,.23,.22),step(.40,max(abs(b.x),abs(b.y)))); } else if(fract(r*7.)>.5)g=mix(g,vec3(.52,.50,.45),.55*step(q.y,-.02)); // Glasbausteine, Milchglas
      g=mix(g,vec3(.60,.58,.53),ra*(gl?.4:1.)); g*=1.-.45*(1.-smoothstep(.0,.10,w.y-q.y)); c=mix(c,g,in1); fR=mix(fR,.18,in1*(1.-ra)); fE+=vec3(1.,.70,.38)*li*in1*(1.-ra)*.42; fN*=1.-in1; }
  }
  if(t!=4.&&W>3.2){ float x=(seed<.5?u:W-u)-.34,ru=.055,m=abs(x)-ru; if(v>ab){ c*=1.-.38*(1.-smoothstep(0.,.07+px,x-ru))*step(ru,x)*step(x,.2); float p=1.-smoothstep(-px*.5,px*.5,m),s=clamp(x/ru,-1.,1.); vec3 me=(hs<.5?vec3(.27,.28,.27):vec3(.30,.17,.10))*(.62+.55*sqrt(max(0.,1.-s*s))+.2*s); me*=1.-.5*(1.-smoothstep(.02,.03+px,abs(fract(v/2.)-.5)*2.)); c=mix(c,me,p); fR=mix(fR,.5,p); fN=mix(fN,vec2(s*(seed<.5?1.:-1.),0.),p*nah); } } // Fallrohr
  return c;
}
void facade(){
  float W=vR0.x,eave=vR0.y,st=mod(vR0.z,16.),shop=floor(vR0.z/16.),seed=vR0.w; float lk=max(shop-2.,0.),lf=floor(lk/900.+1e-4),lab=mod(lk,900.),la=mod(lab,30.),lb=floor(lab/30.+1e-3); float gs=max(0.,st-7.); if(gs>.5)st=2.; float zg=step(3.5,gs),ohne=step(4.5,gs); if(zg>.5){gs=0.;st=3.;} float na=max(0.,mod(vR0.z,16.)-12.); {if(na>.5){zg=0.;ohne=0.;st=3.;gs=0.;}} /* na: 1 Siedlung 1920-1950, 2 Nachkriegszeit, 3 Neubau */ // gs: Geschäftshaus, 1 Neurenaissance, 2 Warenhaus mit Pfeilern, 3 Muschelkalk
  vec3 base=unp(vR1.x)*.86; float hs=h21(vec2(floor(vR1.x/4096.),mod(vR1.x,4096.))); /* hs: fester Zufallswert je Haus */ float u=vF.x,v=vF.y;
  vec2 gx=dFdx(vF),gy=dFdy(vF); float px=max(fwidth(u),fwidth(v))+1e-4;
  float dirt=vn(vec2(u*.35+seed*91.,v*.12))*.5+vn(vec2(u*2.3,v*.7+seed*37.))*.3+vn(vF*9.)*.2*(1.-smoothstep(.02,.12,px));
  vec3 c=base*(.86+.2*dirt); fE=vec3(0.); fR=.92;
  float nah=1.-smoothstep(.0045,.016,px),hell=1.; fN=vec2(0.);
  float pa=fract(hs*23.),sk_=fract(hs*41.),so=.42+.18*fract(hs*13.); // Putzart, Sockelart, Sockelhöhe: je Haus verschieden
  if(nah>0.){ float g=fract(hs*5.7),st_=1.; vec2 ps=vec2(1.); if(pa<.28){ g=.9; st_=.42; } /* fein verrieben */ else if(pa<.55){ g=0.; st_=1.25; } /* Kellenwurf */ else if(pa<.72){ ps=vec2(.10,.9); st_=.42; } /* waagrecht abgezogen */ else ps=vec2(1.);
    vec3 k=putz(vF*ps+seed*13.,g); fN=k.xy*ps*mix(1.6,.8,g)*st_*nah; c*=mix(1.,1.-(.10-.16*(k.z-.5))*st_,nah); if(pa>.72){ float lo=smoothstep(.62,.80,vn(vec2(u*.8+v*.6,v*.8-u*.6)*88.+seed*7.)); c*=1.-.13*lo*nah; fN.y+=lo*.35*nah; } /* Kratzputz mit ausgerissenen Körnern */
    c*=1.+nah*.10*(vn(vF*vec2(1.1,.8)+seed*51.)-.5)+nah*.07*(vn(vF*4.3+seed*21.)-.5); // Wolken im Anstrich
    // Risse: kurz, gezackt, laufen aus. Nur an einzelnen Stellen, nicht an jedem Haus
    { vec2 rz=vec2(u/3.4+seed*9.,v/2.9+seed*5.),ri=floor(rz),rf=(rz-ri-.5)*vec2(3.4,2.9); float ra=h21(ri+hs*70.); if(ra<.16&&v>so){ float le=.45+.8*fract(ra*61.),ne=(fract(ra*37.)-.5)*1.3,y=rf.y-(fract(ra*17.)-.5)*.6,x=rf.x-ne*y-(vn(vec2(y*2.3,ra*90.))-.5)*.34-(vn(vec2(y*13.,ra*50.))-.5)*.040-(vn(vec2(y*51.,ra*20.))-.5)*.014; float t_=1.-abs(y)/le,rw=.0022*t_+.0004; if(t_>0.){ float r_=1.-smoothstep(rw,rw+max(px,.0012),abs(x)); c*=1.-.50*r_*nah*smoothstep(0.,.25,t_); c*=1.-.10*nah*t_*(1.-smoothstep(.0,.05,abs(x))); } } }
    // Ausgebesserte Stelle: anderer Verputz, etwas heller oder dunkler
    { vec2 fz=vec2(u/5.3+seed*3.,v/4.1+seed*7.),fi=floor(fz),ff=(fz-fi-.5)*vec2(5.3,4.1); float fr_=h21(fi+hs*33.+4.); if(fr_<.22){ vec2 hb=vec2(.22+.5*fract(fr_*53.),.16+.35*fract(fr_*97.)); float fd=bx(ff,(vec2(fract(fr_*19.),fract(fr_*29.))-.5)*1.6,hb)+(vn(vF*5.)-.5)*.10+(vn(vF*21.)-.5)*.025,fm_=1.-smoothstep(0.,.012+px,fd); c*=1.+nah*fm_*(fract(fr_*71.)>.5?.09:-.09); c*=1.-.14*nah*(1.-smoothstep(.0,.012,abs(fd))); fN*=1.-.55*fm_; } }
    // Spritzwasser und Algen über dem Sockel, stellenweise abgeplatzte Farbe
    if(st>.5&&st<4.5&&v<so+1.1){ float hh_=(v-so)/1.1,al=vn(vec2(u*.8+seed*31.,v*1.4))*.6+vn(vF*6.)*.4; c=mix(c,c*vec3(.70,.74,.64),nah*(1.-smoothstep(0.,1.,hh_))*smoothstep(.35,.70,al)*.75); float ab_=vn(vF*3.1+seed*81.)*.62+vn(vF*17.)*.30-.30*max(hh_,0.); if(pa<.55&&v>so){ float am=smoothstep(.70,.715,ab_); c=mix(c,vec3(.43,.40,.35)*(.85+.3*vn(vF*60.)),am*nah*.85); c*=1.-.25*nah*smoothstep(.685,.70,ab_)*(1.-am); } } }
  c*=mix(.72,1.,smoothstep(0.,1.1,v));                       // Sockel
  if(v<so+.03&&st>.5&&st<4.5){ float o=1.-smoothstep(.0,.022,abs(v-so)),in_=1.-smoothstep(so-px,so,v); vec3 gk_;
    if(sk_<.42){ gk_=vec3(.235,.23,.215)*(.82+.36*dirt); if(nah>0.){ vec2 gd=vec2(u*.8+v*.6,v*.8-u*.6); float a=vn(gd*105.),b=vn(vF*71.+9.),d_=vn(gd.yx*170.+3.),fu=1.-smoothstep(.003,.007+px,abs(fract(u/1.15+seed)-.5)*1.15); vec3 kr=mix(vec3(.80),vec3(1.38,1.36,1.32),smoothstep(.45,.85,a)); kr=mix(kr,vec3(.45,.45,.47),smoothstep(.55,.90,b)); kr*=.90+.2*d_; gk_*=mix(vec3(1.),kr*(1.-.55*fu),nah); fN*=1.-in_; } } // Granit: Feldspat hell, Glimmer dunkel
    else if(sk_<.72){ float ro=floor(v/(so*.5)),qx=u/.86+.5*mod(ro,2.)+seed*3.,to=h21(vec2(floor(qx),ro+hs*40.)),jf=min(abs(fract(v/(so*.5)+.5)-.5)*so*.5,abs(fract(qx+.5)-.5)*.86); gk_=vec3(.36,.335,.27)*(.84+.24*to+.2*(dirt-.5)); if(nah>0.){ float sch=vn(vec2(u*38.+v*22.,v*9.-u*4.)); gk_*=mix(1.,(.86+.28*sch)*(.92+.16*vn(vF*110.)),nah); fN=mix(fN,vec2((sch-.5)*.9,(sch-.5)*.7),in_*nah); } gk_*=1.-.42*(1.-smoothstep(.004,.010+px,jf)); } // Sandstein, scharriert, zwei Lagen
    else { gk_=mix(base*.50,vec3(.27,.26,.24),.45)*(.86+.28*dirt); if(nah>0.)gk_*=mix(1.,.88+.24*vn(vF*70.),nah); } // gestrichener Zement
    gk_*=mix(.70,1.,smoothstep(0.,.22,v)); c=mix(c,gk_,in_); c*=1.-.30*nah*(1.-smoothstep(.0,.010+px,abs(v-so-.004))); fN.y+=o*step(v,so)*.9*nah; } // Granitsockel mit Fugen und Kante
  if(st>.5&&v<eave){
    vec3 T=vec3(-sin(vR1.z),0.,-cos(vR1.z)),N=vec3(cos(vR1.z),0.,-sin(vR1.z)),V=normalize(cameraPosition-vW);
    vec3 vt=vec3(dot(V,T),V.y,max(dot(V,N),.34));
    float spi=na>1.5&&na<2.5?step(1.5,seed):0.; /* Spital: enges Steinraster (kampus.py) */ float fh=3.1,sp=3.,ww=1.7,wh=1.5,si=.95; vec3 fr=vec3(.75),sur=c;
    if(st<1.5){fh=2.75;sp=2.15+seed*.5;ww=.95;wh=1.45;si=.8;sur=mix(base*1.12,vec3(.52,.47,.38),.55);}
    else if(gs>.5){ sur=base*1.10; if(gs<1.5){fh=3.7;sp=2.75+seed*.35;ww=1.15;wh=2.15;si=.72;}else if(gs<2.5){fh=3.85;sp=3.5+seed*.5;ww=9.;wh=2.55;si=.62;}else{fh=3.6;sp=2.5+seed*.3;ww=1.62;wh=1.95;si=.78;} }
    else if(st<2.5){fh=3.45;sp=2.6+seed*.7;ww=1.12;wh=2.05;si=.75;sur=mix(base*1.15,vec3(.60,.55,.45),.5);}
    else if(na>2.5){fh=3.02;sp=2.9+hs*1.2;ww=1.35+fract(hs*5.)*.8;wh=2.3;si=.14;fr=hs>.35?vec3(.06,.058,.055):vec3(.30,.21,.13);}
    else if(spi>.5){fh=3.5;sp=1.74;ww=1.18;wh=1.80;si=.98;fr=vec3(.24,.215,.18);sur=base*1.05;}
    else if(na>1.5){fh=2.8;sp=3.1+hs*1.1;ww=1.75+fract(hs*5.)*.8;wh=1.42;si=.88;fr=hs<.7?vec3(.72):vec3(.24,.17,.11);sur=mix(base,vec3(.58),.35);}
    else if(na>.5){fh=2.9;sp=2.75+hs*.6;ww=1.1+fract(hs*5.)*.15;wh=1.4;si=.85;fr=vec3(.74);sur=mix(base*1.12,vec3(.66,.63,.56),.5);}
    else if(st<3.5){sp=2.7+seed*1.4;ww=1.5+seed*.9;wh=1.55;}
    else if(st<4.5){fh=3.5;sp=1.55+seed*1.6;ww=sp-.22;wh=2.35;si=.7;fr=vec3(.16);}
    else if(st<5.5){fh=60.;sp=6.;ww=1.7;wh=min(eave-5.5,9.);si=3.4;}
    else if(st<6.5){fh=3.;sp=4.5;ww=1.0;wh=1.;si=1.1;}
    else {fh=60.;sp=7.6;ww=5.4;wh=max(eave-4.2,3.);si=.8;}
    float nf=max(1.,floor(eave/fh+.3)),gf=nf>1.5?min(fh*1.2,eave/nf*1.25):eave,fre=nf>1.5?(eave-gf)/(nf-1.):eave;
    if(st>4.5)gf=eave;
    float fl=v<gf?0.:1.+floor((v-gf)/fre),fy=v<gf?v:mod(v-gf,fre),FH=v<gf?gf:fre;
    bool sf=fl<.5&&(shop>.5||(st<4.5&&st>3.5));
    if(sf){sp=max(3.1,sp*1.45);ww=9.;si=.38;wh=min(gf,4.15)-1.15;} float luc=gs>1.5&&gs<2.5?.95:.55; if(gs>.5&&sf){sp=3.9;si=.30;wh=gf-.62-si;luc=.90;}
    float nc=max(1.,floor((W-.3)/sp)),cw=W/nc,ci=floor(clamp(u/cw,0.,nc-.01)),fx=u-(ci+.5)*cw;
    if(gs>.5&&sf&&W>9.&&ci==floor(nc*fract(seed*7.3)))sf=false; // eine Achse gehört der Haustüre
   
    if(na>2.5&&fract(hs*17.)>.4&&mod(ci,2.)>.5&&!sf)ww*=.58;
    float hw=min(ww,cw-(st>3.5&&st<4.5?.18:luc))*.5,hh=min(wh,FH-si-.3)*.5; float gk=gs>.5?gf-.62:min(gf,4.15); vec2 q=vec2(fx,fy),wc=vec2(0.,si+hh);
    float rn=h21(vec2(ci+seed*311.,fl*7.+seed*97.)),r2=h21(vec2(fl+seed*53.,ci*3.+1.));
    bool door=fl<.5&&!sf&&st<3.5&&W>3.4&&vR1.y>-.5&&ci==floor(nc*fract(seed*7.3));
    if(door){hh=min(2.35,gf-.5)*.5;wc.y=hh+.05;hw=.55;}
    bool tower=st>4.5&&st<5.5&&W<10.5&&eave>17.;
    if(tower){hh=1.9;wc.y=eave-3.4;hw=min(.8,cw*.28);}
    float mt=vR1.y>190.?vR1.y-200.:-99.; if(mt>-9.&&fl<.5){ door=false; } float ex=(st>4.5&&st<5.5&&eave<8.)?0.:1.; if(hh<.2||hw<.2||ohne>.5||mt>-9.&&fl<.5&&!sf&&abs((ci+.5)*cw-mt)<hw+.86||vR1.y<-9.5&&v-fy+si<-vR1.y-10.05)ex=0.; /* darunter steht ein Nachbar davor */
    float d=bx(q,wc,vec2(hw,hh));
    bool arch=(st>4.5&&st<5.5)||st>6.5||(gs<1.5&&st<2.5&&st>1.5&&fl<.5&&seed>.55&&!sf);
    if(arch){float ay=wc.y+hh-hw;if(q.y>ay)d=max(d,length(q-vec2(0.,ay))-hw);}
    float far=smoothstep(.22,.75,px);
    vec3 pat=c;
    if(gs>.5){                                                 // Naturstein: Quaderfugen, Bossen im Erdgeschoss, Eckquader, Gurten, Brüstungsfelder
      bool eg=fl<.5; float qh=eg?gf/9.:FH/(gs<1.5?9.:7.),ro=floor(fy/qh),fz=abs(fract(fy/qh)-.5)*qh,ql=eg?1.05:gs>2.5?1.55:.84,sx=(u+ql*.5*mod(ro,2.)+hs*3.)/ql,sf2=abs(fract(sx)-.5)*ql,to=h21(vec2(floor(sx)+ro*7.,fl+hs*31.));
      pat*=1.+(to-.5)*(gs>2.5?.11:.07)*(1.-smoothstep(.05,.3,px)); float jb=eg?.020:.005,jh=qh*.5-fz,jv=ql*.5-sf2,jo=min(jh,jv);
      pat*=1.-(eg?.38:.11)*(1.-smoothstep(jb,jb+px+.004,jo))*(1.-smoothstep(.10,.40,px)); if(nah>0.&&eg)fN.y+=sign(fract(fy/qh)-.5)*.8*(1.-smoothstep(.02,.05,jh))*nah;
      if(gs>2.5)pat*=1.-.16*nah*step(.63,vn(vF*vec2(17.,46.)+hs*9.))*vn(vF*130.);                    // Muschelkalk: kleine Löcher
      if(!eg&&gs<2.5&&W>6.){ float eu=min(u,W-u),er=mod(ro,2.)<.5?.62:.42; if(eu<er){ pat=mix(pat,sur*(.96+.10*to),.8); pat*=1.-.40*(1.-smoothstep(.012,.016+px,jh)); } pat*=1.-.34*(1.-smoothstep(.0,.03+px,abs(eu-er-.012)))*step(er,eu); }
      if(!eg&&gs<1.5){ float g1=fy-.02,g2=1.-smoothstep(.12,.12+px,g1); if(fl>1.5){pat=mix(pat,sur*1.05,g2);pat*=1.-.34*smoothstep(-.12,0.,fy-FH)*step(fy,FH);} }
      if(!eg&&gs>1.5&&gs<2.5&&abs(fx)<cw*.5-.475){ pat=mix(pat,sur*.80,.8); float rb=bx(vec2(fx,fy),vec2(0.,.31),vec2(cw*.5-.62,.17)); pat*=1.-.42*(1.-smoothstep(.0,.025+px,abs(rb))); pat*=1.+.10*step(rb,0.); }
    } else if(st>1.5&&st<2.5){                                        // Gurtgesimse, Rustika
      float b=abs(v-gf);pat=mix(pat,sur*1.05,1.-smoothstep(.13,.13+px,b));
      pat*=1.-.35*(1.-smoothstep(.0,.12,abs(v-gf+.22)));
      if(fl<.5&&!sf){float j=abs(fract(v/.46)-.5)*.46;pat*=1.-.28*(1.-smoothstep(.012,.02+px,.23-j)); fN.y+=sign(fract(v/.46)-.5)*.95*(1.-smoothstep(.010,.034,.23-j))*nah;}
    }
    if(na>2.5){ /* Klinker, wo die Farbe es verlangt, sonst glatter Putz mit Fugen je Geschoss */ if(base.r>base.b*2.1){ float ro=floor(v/.077),br=h21(vec2(floor(u/.29+.5*mod(ro,2.))+hs*50.,ro)),jh=abs(fract(v/.077)-.5)*.077,jv=abs(fract(u/.29+.5*mod(ro,2.))-.5)*.29,fu=min(.0385-jh,.145-jv),nz=1.-smoothstep(.012,.05,px); pat*=1.+(br-.5)*.55*nz; pat=mix(pat,vec3(.34,.31,.27),(1.-smoothstep(.004,.007+px,fu))*nz*.7); if(nah>0.)fN.y+=sign(fract(v/.077)-.5)*.4*(1.-smoothstep(.004,.012,.0385-jh))*nah; } else { pat*=1.-.25*(1.-smoothstep(.008,.012+px,min(fy,FH-fy))); } }
    if(spi>.5){ // Pfeiler, Brüstungsplatten, Deckenband, Quader im Erdgeschoss, dunkle Dachkante
      float pf=abs(fx)-(cw*.5-.15),bp=bx(vec2(fx,fy),vec2(0.,.50),vec2(cw*.5-.22,.36)); pat=mix(pat,sur*1.10,1.-smoothstep(0.,px,-pf)); pat*=1.-.30*(1.-smoothstep(.0,.03+px,abs(pf))); if(fl>.5||v>2.){ pat*=1.-.13*(1.-smoothstep(0.,px,bp)); pat*=1.-.34*(1.-smoothstep(.0,.022+px,abs(bp))); } float db=min(fy,FH-fy); pat=mix(pat,sur*.97,1.-smoothstep(.07,.07+px,db)); pat*=1.-.22*(1.-smoothstep(.0,.02+px,abs(db-.08))); fN.x+=sign(fx)*.5*nah*(1.-smoothstep(.0,.03,abs(pf)));
    }
    if(na>1.5&&na<2.5&&spi<.5){ float j=min(fy,FH-fy); if(fract(hs*7.)>.55){ /* sichtbare Decken */ float k=1.-smoothstep(.10,.10+px,j); pat=mix(pat,vec3(.47,.46,.43)*(.85+.25*dirt),k); pat*=1.-.3*k*(1.-smoothstep(.0,.03+px,abs(j-.10))); } if(fract(hs*11.)>.62&&fl>.5&&abs(fy-si-wh*.5)<wh*.5+.05&&W>6.&&min(u,W-u)>.35)pat=mix(pat,base*vec3(.62,.60,.58),.8); /* Fensterband */ }
    if(na<.5&&st>2.5&&st<4.5&&seed>.35){float j=min(fy,FH-fy);pat*=1.-.22*(1.-smoothstep(.01,.03+px,j));}
    if(zg>.5){ float eg=1.-smoothstep(gf-.02,gf+.02,v),ro=floor(v/.077),br=h21(vec2(floor(u/.26+.5*mod(ro,2.))+hs*50.,ro)),jh=abs(fract(v/.077)-.5)*.077,jv=abs(fract(u/.26+.5*mod(ro,2.))-.5)*.26,fu=min(.0385-jh,.13-jv),nz=1.-smoothstep(.012,.05,px); /* Backstein: rot, das Erdgeschoss hell gestrichen, dazwischen ein Band */
      vec3 zi_=mix(c*(.80+.40*br)*mix(vec3(1.),vec3(1.10,1.02,.92),step(.85,br)),vec3(.50,.49,.45)*(.86+.14*br)*(.80+.25*dirt),eg); pat=mix(mix(c,vec3(.47,.46,.42)*(.8+.25*dirt),eg),zi_,nz); pat=mix(pat,mix(vec3(.30,.27,.23),pat*.72,eg),(1.-smoothstep(.004,.004+px+.003,fu))*nz*.8); if(nah>0.)fN.y+=sign(fract(v/.077)-.5)*.5*(1.-smoothstep(.004,.012,.0385-jh))*nah;
      float li=abs(mod(u,3.6)-1.8); if(v>gf&&li>1.62)pat*=1.10; pat=mix(pat,vec3(.44,.42,.37)*(.85+.2*dirt),1.-smoothstep(.16,.16+px,abs(v-gf))); if(eave-v<.55)pat=mix(pat,vec3(.36,.11,.07)*(.8+.3*step(.5,fract(u/.32))),nz*.8); fr=vec3(.23,.035,.03); }
    if(px<.03&&fl<.5&&cw>2.6&&!sf&&(door||mt>-9.)){ vec2 bp=vec2(door?fx+hw+.55:u-mt+1.24,fy-1.12); float bd=bx(bp,vec2(0.),vec2(.17,.21)); if(cw>2.6&&bd<.03){ pat*=1.-.35*(1.-smoothstep(0.,.03,bd)); if(bd<0.){ float zk=fract((bp.y+.21)/.21); pat=(hs<.5?vec3(.42,.43,.42):vec3(.13,.17,.15))*(.92+.16*zk); pat*=1.-.6*(1.-smoothstep(.0,.006+px,min(zk,1.-zk)*.21)); if(zk>.72&&zk<.84&&abs(bp.x)<.13)pat*=.25; if(zk>.30&&zk<.46&&abs(bp.x+.05)<.06)pat=vec3(.82,.80,.74); fR=.45; fN*=0.; } } } // Briefkästen
    if(ex>.5){
      float sw=gs>1.5?(gs>2.5?.11:.03):st<1.5?.13:st<2.5?.2:st>4.5?.22:na>.5&&na<1.5?.085:.05;
      pat=mix(pat,sur,(1.-smoothstep(sw,sw+px,d))*(sf?0.:1.));
      if(nah>0.&&!sf){ float ge=(1.-smoothstep(sw,sw+px,d))*step(0.,d); float sk=vn(vF*85.)*.5+vn(vF*31.)*.5; pat*=mix(1.,.86+.26*sk,ge*nah); fN*=1.-.6*ge; float ra=1.-smoothstep(0.,.016,abs(d-sw)); pat*=1.-.42*nah*ra*step(sw,d); // Gewände: Steinkorn, Schattenfuge
        float un=wc.y-hh-.16-fy; if(un>0.&&un<1.3&&!door)pat*=1.-.20*nah*smoothstep(.45,.8,vn(vec2(fx*13.+rn*50.,fy*.8)))*(1.-smoothstep(.1,1.3,un))*(1.-smoothstep(hw,hw+.2,abs(fx))); }
      if((st<2.5||na>.5&&na<1.5)&&!sf&&!door){
        float sl=bx(q,vec2(0.,wc.y-hh-.09),vec2(hw+.17,.07));pat=mix(pat,sur*mix(1.2,1.32*smoothstep(-.10,.02,fy-(wc.y-hh-.09))+.55,nah),1.-smoothstep(0.,px,sl)); if(sl<0.)fN.y+=.7*nah*smoothstep(.035,.065,fy-(wc.y-hh-.09));
        float sh=bx(q,vec2(0.,wc.y-hh-.27),vec2(hw+.14,.10));pat*=1.-.3*(1.-smoothstep(0.,.08+px,sh));
        float hasS=gs>.5?0.:st<1.5?step(.15,hs):na>.5?step(.28,fract(hs*7.3)):step(.45,fract(hs*7.3));
        if(hasS>.5&&cw>hw*4.+.1){
          vec3 sc=hs<.34?vec3(.045,.105,.075):hs<.46?vec3(.125,.175,.205):hs<.62?vec3(.17,.066,.045):hs<.80?vec3(.17,.215,.155):hs<.9?vec3(.06,.10,.115):vec3(.40,.37,.30);
          float e=bx(vec2(abs(fx),fy),vec2(hw*1.5+.1,wc.y),vec2(hw*.5,hh));
          float lo=1.-.35*smoothstep(.3,.5,abs(fract(fy/.085)-.5))*(1.-smoothstep(.02,.05,px));
          pat*=1.-.3*(1.-smoothstep(.0,.1+px,e));
          if(nah>0.&&e<.0){ vec2 la=vec2(abs(fx)-hw*1.5-.1,fy-wc.y); float ra=min(hw*.5-abs(la.x),hh-abs(la.y)),rm=min(ra-.062,abs(la.y+hh*.12)-.045); float lf=fract(la.y/.058),lat=mix(.30,1.12,smoothstep(.02,.30,lf))*(1.-.30*smoothstep(.86,1.,lf));
            float fl2=rm<0.?1.:lat*(.55+.45*smoothstep(0.,.03,rm)); fl2*=1.+.10*(vn(vec2(la.x*60.,la.y*5.)+seed*70.)-.5); fl2*=1.-.35*(1.-smoothstep(.0,.007,ra)); fl2*=1.-.25*step(.72,vn(vF*21.+hs*50.))*step(rm,.0)*.6;
            lo=mix(lo,fl2,nah); if(rm>0.)fN=vec2(0.,mix(0.,.75,nah)*step(.06,lf)); else fN*=.2;
            float sr=max(abs(abs(la.y)-hh*.72)-.022,abs(la.x+hw*.5-.05)-.07); if(sr<0.){lo*=.45;sc=mix(sc,vec3(.10),.7);} } // Rahmen, schräge Lamellen, Beschläge
          pat=mix(pat,sc*lo,1.-smoothstep(0.,px,e));
        }
      }
      if(door&&px<.03&&cw>2.2){ vec2 kp=vec2(fx-hw-.38,fy-1.42); float kd=bx(kp,vec2(0.),vec2(.055,.13)); if(kd<.02){ pat*=.75; if(kd<0.){ float ze=fract((kp.y+.13)/.052); pat=kp.y>.085?vec3(.10,.10,.10)*(.6+.8*step(.5,fract(kp.x*160.))):mix(vec3(.55,.53,.48),vec3(.86,.84,.78),step(.25,ze)*step(ze,.80)*step(kp.x,.018)*step(-.045,kp.x)); if(length(vec2(kp.x-.036,(ze-.52)*.052))<.009)pat=vec3(.12); fR=.4; } }
        }
      if(na>1.5&&!sf&&!door){ float kb=bx(q,vec2(0.,wc.y+hh+.09),vec2(hw+.03,.085)); pat=mix(pat,na>2.5?fr*1.3:vec3(.52,.52,.50),1.-smoothstep(0.,px,kb)); float bk=bx(q,vec2(0.,wc.y-hh-.025),vec2(hw+.05,.025)); pat=mix(pat,vec3(.50,.50,.49),1.-smoothstep(0.,px,bk)); }
      float dep=sf?.28:st>3.5?.12:.2; vec2 q2=q-vt.xy/vt.z*dep;
      float d2=bx(q2,wc,vec2(hw,hh)); if(arch){float ay=wc.y+hh-hw;if(q2.y>ay)d2=max(d2,length(q2-vec2(0.,ay))-hw);}
      vec3 gt=mix(ladenTon(lf),vec3(.022,.021,.020),.55); float in1=1.-smoothstep(-px,0.,d);
      vec3 g=vec3(.018,.024,.028); float gr=.06; vec3 em=vec3(0.);
      float offen=sf?ladenAuf(la,h21(vec2(seed*77.,floor(vF.x/9.)))):1.; float lit=(sf?.85*mix(.12+.35*(1.-step(23.,uTag.x))*step(12.,uTag.x),1.,offen):step(1.-(st>3.5?uTag.z:uTag.y),r2))*uNight; vec3 warm=mix(vec3(1.,.56,.22),vec3(1.,.74,.44),rn); if(fract(rn*29.)>.93)warm=vec3(.45,.62,1.)*(.8+.3*sin(uTime*2.3+rn*90.)*sin(uTime*3.7+rn*40.));
      if(door){ vec3 tf=rn<.3?vec3(.10,.055,.03):rn<.55?vec3(.05,.09,.07):rn<.75?vec3(.13,.030,.028):vec3(.045,.065,.10); g=tf*(.8+.3*step(.06,abs(abs(q2.x)-.25))); gr=.5; lit=0.;
        if(px<.03){ float zo=2.*hh-.42,ty=q2.y-wc.y+hh; vec2 fp=vec2(abs(q2.x)-.27,ty-(ty<.86?.48:ty<1.62?1.24:1.5)); vec2 fh_=ty<.86?vec2(.17,.28):vec2(.17,min(.36,zo*.5-.5)); float fd=bx(fp,vec2(0.),fh_); g=tf*(1.+.10*(vn(vec2(q2.x*70.,q2.y*4.))-.5)); g*=1.-.45*(1.-smoothstep(.0,.012+px,abs(fd)))*step(ty,zo); g*=1.+.22*(1.-smoothstep(0.,.02,abs(fd+.03))); g*=1.-.55*(1.-smoothstep(.002,.005+px,abs(q2.x)));
          if(ty>zo){ float ob=min(min(ty-zo-.05,2.*hh-.05-ty),hw-.05-abs(q2.x)); ob=min(ob,abs(abs(q2.x)-.18)-.012); g=ob>0.?mix(vec3(.03,.035,.04),vec3(.20,.24,.27),smoothstep(zo,2.*hh,ty+.25*q2.x)):tf*1.25; gr=ob>0.?.06:.5; em+=ob>0.?warm*step(.45,r2)*uNight*.35:vec3(0.); }
          float kl=min(length(vec2(q2.x-.07,ty-1.04))-.022,bx(vec2(q2.x-.12,ty-1.04),vec2(0.),vec2(.055,.009))); if(kl<0.){ g=vec3(.62,.60,.55); gr=.25; } float bs=bx(vec2(q2.x+.27,ty-1.0),vec2(0.),vec2(.13,.022)); if(bs<0.&&rn>.4){ g=vec3(.50,.49,.46)*(bs>-.006?.6:1.); gr=.3; } } }
      else if(tower){g=vec3(.05)*(.5+smoothstep(.2,.5,abs(fract(q2.y/.28)-.5)));gr=.8;lit=0.;}
      else{ float panes=9.;
        bool wohn=!sf&&st<4.5; float nr=wohn?1.-smoothstep(.010,.030,px):0.;
        if(wohn&&in1>0.){ g=vec3(.004); em=hinterGlas(vec2(q2.x,q2.y-wc.y+hh),hw,2.*hh,clamp(si,.12,.9),-vt.xy/vt.z,max(abs(dot(V,N)),.05),reflect(-V,N),rn,r2,st>3.5||gs>.5?1.:0.,lit>0.?1.:0.,uNight,px,gx,gy); }
        if(sf&&in1>0.){ float m=clamp(wh/2.5,.86,1.2),G=2.*hw,np=max(1.,ceil(G/(3.2*m)*.86)),pw=G/np,pi=clamp(floor((q2.x+hw)/pw),0.,np-1.),px0=q.x+hw-(pi+.5)*pw,ze=max(1.,pw/(3.2*m)); float ha=mod(ci+pi,2.); vec2 sk=vec2(1./(m*ze),1./m); if(h21(vec2(ci*3.+pi,seed*51.))>.5)sk.x=-sk.x;
          float ti; vec2 pk=vec2(px0,q.y-si)*sk; vec3 b=auslage(ha<.5?la:lb,pk,clamp(-vt.xy/vt.z,-2.4,2.4)*sk,gx*sk,gy*sk,ti);
          b*=1.-.16*ti*(1.-uNight*.5); g=b*.26; em+=b*(.30*(1.-uNight)+1.05*uNight);
          float lk_=ha<.5?la:lb; offen=ladenAuf(lk_,h21(vec2(seed*77.,lk_))); float gz=h21(vec2(seed*31.,lk_)),gitter=step(4.5,lk_)*step(lk_,9.5)>.5||lk_>28.5?0.:lk_>17.5&&lk_<19.5?1.:step(gz,.46),spaet=max(step(22.8+gz,uTag.x),step(uTag.x,5.)); // Schmuck und Uhren immer hinter Gitter, Lokale nie
          float zu=1.-offen; em*=mix(1.,mix(mix(.34,.30,uNight),.05,spaet),zu); g*=mix(1.,.6,zu);
          float unterkante=si+2.*hh*(gitter>.5?offen*1.02:1.1); if(gitter>.5&&q2.y>unterkante){ float la2=fract(q2.y/.085),fe=smoothstep(.02,.05,px),hell=mix(.55+.55*smoothstep(0.,.5,la2)*(1.-smoothstep(.72,1.,la2)),.80,fe); vec3 gf=gz<.15||lk_>17.5?vec3(.30,.31,.32):gz<.32?vec3(.42,.41,.38):vec3(.20,.22,.23); float loch=step(.30,abs(fract(q2.x/.13)-.5))*step(.30,abs(la2-.5))*(1.-fe); g=gf*hell; em*=.30*(1.-loch)+.10*fe*loch; em*=step(.5,gz); if(q2.y<unterkante+.07)g=vec3(.07); }
          else if(zu>.5&&gitter<.5&&nah>0.){ vec2 sc=vec2(px0+pw*.5-.42,q.y-si-min(1.05,hh)); float ka=bx(sc,vec2(0.),vec2(.15,.10)); if(ka<0.&&pi<.5){ float ze=step(abs(sc.y-.03),.012)*step(abs(sc.x),.11)+step(abs(sc.y+.015),.007)*step(abs(sc.x),.08)+step(abs(sc.y+.05),.007)*step(abs(sc.x),.09); g=mix(vec3(.62,.58,.50),vec3(.45,.06,.05),clamp(ze,0.,1.)); em=g*.12*uNight; } }
          float fre2=pow(1.-clamp(dot(V,N),0.,1.),3.); g=mix(g,vec3(.46,.52,.58)*(1.-.92*uNight),.05+.72*fre2); em*=1.-.78*fre2; gr=.04;
          panes=min(abs(q2.x+hw-pi*pw),abs(q2.x+hw-(pi+1.)*pw)); }
        float sto=0.; if(na>1.5&&!sf&&!door){ float tl=r2<.24?.35+.6*fract(r2*37.):r2<.5?.10:0.,yo=wc.y+hh-2.*hh*tl; sto=step(yo,q2.y)*step(.001,tl); }
        float fw=sf?.05:.065,m=min(-d2,sf?min(panes,wh>2.7?abs(q2.y-si-2.35):9.):abs(q2.x));
        if(na>.5&&!sf&&!door){ if(na<1.5)m=min(m,min(abs(q2.y-wc.y-hh*.34)+.012,abs(q2.y-wc.y+hh*.34)+.012)); /* Sprossen */ else m=min(-d2,abs(q2.x-hw*(na>2.5?(hw<.6?9.:0.):.36))); }
        if(st<2.5&&!sf)m=min(m,abs(q2.y-wc.y-hh*(gs>1.5&&gs<2.5?.52:.38))); if(gs>1.5&&gs<2.5&&!sf)m=min(min(-d2,abs(q2.y-wc.y-hh*.52)),abs(abs(q2.x)-hw*.40));
        if(st>4.5)m=min(m,min(abs(fract(q2.x/.7)-.5)*.7,abs(fract(q2.y/.8)-.5)*.8)+.03);
        vec3 fc=sf?(gs>.5?gt:ladenTon(lf)):(gs>.5?(hs<.34?vec3(.028,.060,.048):hs<.62?vec3(.075,.050,.035):hs<.82?vec3(.05,.055,.06):vec3(.62,.60,.55)):st<2.5?(seed>.2?vec3(.72,.70,.65):vec3(.2,.11,.06)):fr*(st<3.5?1.:.5));
        float fm=1.-smoothstep(fw*.5,fw*.5+px,m); if(!sf)fc*=mix(1.,.70+.38*smoothstep(fw*.5,fw*.12,m)-.10*vn(vec2(q2.x*50.,q2.y*50.)),nah); g*=mix(1.,.45+.55*smoothstep(0.,.05,m-fw*.5),nr); em*=mix(1.,.5+.5*smoothstep(0.,.045,m-fw*.5),nr);g=mix(g,fc,fm);gr=mix(gr,.6,fm);em*=1.-fm; if(sto>.5){ float lf2=fract(q2.y/.075),far2=smoothstep(.02,.06,px); g=(hs<.6?vec3(.50,.50,.48):vec3(.36,.33,.28))*mix(.55+.5*lf2,.8,far2); gr=.55; fm=1.; em*=.0; } if(st>=4.5)em+=warm*lit*(1.-fm)*(.20+.42*rn)*(.55+.75*smoothstep(-hh,hh,q2.y-wc.y));
      }
      vec3 rv=(sf&&gs<.5?ladenTon(lf)*.8:mix(sur,c,.5))*(d2>0.&&q2.y>wc.y+hh?.35:.62);
      float in2=1.-smoothstep(-px,0.,d2);
      vec3 w=mix(rv,g,in2);
      if(gs>.5&&sf){ float kb=q2.y-(wc.y+hh); if(kb>-.60&&d2<0.){ w=gt*(.85+.3*step(.045,min(-kb,kb+.60)))*(1.-.5*smoothstep(-.10,0.,kb)); em*=0.; in2=0.; } } // Schriftband über dem Schaufenster, Glas bis auf den Granitsockel
      else if(sf&&fy>si-.02&&fy<gk-.12)pat=mix(pat,ladenTon(lf),.94); if(gs<.5&&sf&&fy<si)pat=mix(pat,ladenTon(lf)*.9,.9);
      pat=mix(pat,w,in1); fR=mix(fR,mix(.9,gr,in2),in1*(1.-far)); fE+=em*in1*in2*(1.-far); fN*=1.-in1;
      float cov=clamp(4.*hw*hh/(cw*FH),0.,.9);
      c=mix(pat,mix(c,vec3(.06,.07,.08),cov*.8),far); fE+=warm*lit*cov*far*.8; fR=mix(fR,.5,far*cov);
    } else c=pat;
    c*=1.-.38*(1.-smoothstep(0.,.9,eave-v))*(st<3.5?1.:.3);   // Schatten unter der Traufe
  }
  if(st<.5&&vR1.y<-99.&&v<eave+.4){ float t=floor(-vR1.y*.01+1e-4); c=kahl(c,base,t,-vR1.y-t*100.,W,eave,seed,hs,px,nah); }
  fC=c*(1.-.20*uNass);
}
`;
