import { GLSL_LADEN } from './stil.js';
import { GLSL_LICHT } from './licht.js';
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
export const facadeFragPars = GLSL_LADEN + GLSL_LICHT + /* glsl */`
uniform sampler2D tAusl,tAuslT;
varying vec2 vF; varying vec3 vW;
flat varying vec4 vR0; flat varying vec4 vR1;
uniform float uNight,uNass,uTime;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 unp(float p){return pow(vec3(floor(p/65536.),mod(floor(p/256.),256.),mod(p,256.))/255.,vec3(2.2));}
float bx(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;return max(d.x,d.y);}
vec3 fC,fE; float fR;
// Schaufenster: Strahl durch die Tiefenkarte der Auslage (bau/auslagen.py). p Lage auf der Scheibe in Metern der Kachel, d Weg je Meter Tiefe
vec2 auslUv(vec2 p,vec2 d,float y){ vec2 q=p+d*y; return clamp(vec2(q.x/3.2+.5,(max(q.y,0.)+.2*y)/2.6667),vec2(.004,.006),vec2(.996,.994)); }
vec3 auslage(float k,vec2 p,vec2 d,vec2 gx,vec2 gy,out float tief){
  vec2 za=vec2(mod(k,5.),floor(k/5.+.01)),u=vec2(0.); float y=0.,y0=0.,h=0.,h0=.1; bool da=false; float dk=max(.058,.14/(1.+.7*abs(d.x)));
  for(int i=1;i<=46;i++){ y=2.5*float(i)/46.; u=auslUv(p,d,y); h=textureLod(tAuslT,vec2((za.x+u.x)/5.,1.-(za.y+1.-u.y)/6.),0.).r*2.5-y;
    if(h<.02&&h>-dk){da=true;break;} y0=y; h0=h; } // weiter hinten als dk: der Strahl geht hinter dem Gegenstand durch
  if(!da&&h>-.17)da=true; if(da&&h0>0.)y=mix(y0,y,clamp(h0/(h0-h+1e-4),0.,1.)); u=auslUv(p,d,y); tief=y;
  vec2 t=vec2((za.x+u.x)/5.,1.-(za.y+1.-u.y)/6.),sk=vec2(1./16.);
  return da?textureGrad(tAusl,t,gx*sk,gy*sk).rgb:textureLod(tAusl,vec2((za.x+mix(.5,u.x,.85))/5.,1.-(za.y+1.-mix(.5,u.y,.85))/6.),5.).rgb*.8; // verdeckt: weich und dunkler
}
void facade(){
  float W=vR0.x,eave=vR0.y,st=mod(vR0.z,16.),shop=floor(vR0.z/16.),seed=vR0.w; float lk=max(shop-2.,0.),lf=floor(lk/900.+1e-4),lab=mod(lk,900.),la=mod(lab,30.),lb=floor(lab/30.+1e-3);
  vec3 base=unp(vR1.x)*.86; float hs=h21(vec2(floor(vR1.x/4096.),mod(vR1.x,4096.))); /* hs: fester Zufallswert je Haus */ float u=vF.x,v=vF.y;
  float px=max(fwidth(u),fwidth(v))+1e-4;
  float dirt=vn(vec2(u*.35+seed*91.,v*.12))*.5+vn(vec2(u*2.3,v*.7+seed*37.))*.3+vn(vF*9.)*.2*(1.-smoothstep(.02,.12,px));
  vec3 c=base*(.86+.2*dirt); fE=vec3(0.); fR=.92;
  c*=mix(.72,1.,smoothstep(0.,1.1,v));                       // Sockel
  if(v<.55&&st>.5&&st<4.5) c=mix(c,vec3(.24,.23,.21)*(.8+.4*dirt),1.-smoothstep(.55-px,.55,v));
  if(st>.5&&v<eave){
    vec3 T=vec3(-sin(vR1.z),0.,-cos(vR1.z)),N=vec3(cos(vR1.z),0.,-sin(vR1.z)),V=normalize(cameraPosition-vW);
    vec3 vt=vec3(dot(V,T),V.y,max(dot(V,N),.34));
    float fh=3.1,sp=3.,ww=1.7,wh=1.5,si=.95; vec3 fr=vec3(.75),sur=c;
    if(st<1.5){fh=2.75;sp=2.15+seed*.5;ww=.95;wh=1.45;si=.8;sur=mix(base*1.12,vec3(.52,.47,.38),.55);}
    else if(st<2.5){fh=3.45;sp=2.6+seed*.7;ww=1.12;wh=2.05;si=.75;sur=mix(base*1.15,vec3(.60,.55,.45),.5);}
    else if(st<3.5){sp=2.7+seed*1.4;ww=1.5+seed*.9;wh=1.55;}
    else if(st<4.5){fh=3.5;sp=1.55+seed*1.6;ww=sp-.22;wh=2.35;si=.7;fr=vec3(.16);}
    else if(st<5.5){fh=60.;sp=6.;ww=1.7;wh=min(eave-5.5,9.);si=3.4;}
    else if(st<6.5){fh=3.;sp=4.5;ww=1.0;wh=1.;si=1.1;}
    else {fh=60.;sp=7.6;ww=5.4;wh=max(eave-4.2,3.);si=.8;}
    float nf=max(1.,floor(eave/fh+.3)),gf=nf>1.5?min(fh*1.2,eave/nf*1.25):eave,fre=nf>1.5?(eave-gf)/(nf-1.):eave;
    if(st>4.5)gf=eave;
    float fl=v<gf?0.:1.+floor((v-gf)/fre),fy=v<gf?v:mod(v-gf,fre),FH=v<gf?gf:fre;
    bool sf=fl<.5&&(shop>.5||(st<4.5&&st>3.5));
    if(sf){sp=max(3.1,sp*1.45);ww=9.;si=.38;wh=min(gf,4.15)-1.15;}
    float nc=max(1.,floor((W-.3)/sp)),cw=W/nc,ci=floor(clamp(u/cw,0.,nc-.01)),fx=u-(ci+.5)*cw;
    float hw=min(ww,cw-(st>3.5&&st<4.5?.18:.55))*.5,hh=min(wh,FH-si-.3)*.5; float gk=min(gf,4.15); vec2 q=vec2(fx,fy),wc=vec2(0.,si+hh);
    float rn=h21(vec2(ci+seed*311.,fl*7.+seed*97.)),r2=h21(vec2(fl+seed*53.,ci*3.+1.));
    bool door=fl<.5&&!sf&&st<3.5&&W>3.4&&ci==floor(nc*fract(seed*7.3));
    if(door){hh=min(2.35,gf-.5)*.5;wc.y=hh+.05;hw=.55;}
    bool tower=st>4.5&&st<5.5&&W<10.5&&eave>17.;
    if(tower){hh=1.9;wc.y=eave-3.4;hw=min(.8,cw*.28);}
    float ex=(st>4.5&&st<5.5&&eave<8.)?0.:1.; if(hh<.2||hw<.2)ex=0.;
    float d=bx(q,wc,vec2(hw,hh));
    bool arch=(st>4.5&&st<5.5)||st>6.5||(st<2.5&&st>1.5&&fl<.5&&seed>.55&&!sf);
    if(arch){float ay=wc.y+hh-hw;if(q.y>ay)d=max(d,length(q-vec2(0.,ay))-hw);}
    float far=smoothstep(.22,.75,px);
    vec3 pat=c;
    if(st>1.5&&st<2.5){                                        // Gurtgesimse, Rustika
      float b=abs(v-gf);pat=mix(pat,sur*1.05,1.-smoothstep(.13,.13+px,b));
      pat*=1.-.35*(1.-smoothstep(.0,.12,abs(v-gf+.22)));
      if(fl<.5&&!sf){float j=abs(fract(v/.46)-.5)*.46;pat*=1.-.28*(1.-smoothstep(.012,.02+px,.23-j));}
    }
    if(st>2.5&&st<4.5&&seed>.35){float j=min(fy,FH-fy);pat*=1.-.22*(1.-smoothstep(.01,.03+px,j));}
    if(ex>.5){
      float sw=st<1.5?.13:st<2.5?.2:st>4.5?.22:.05;
      pat=mix(pat,sur,(1.-smoothstep(sw,sw+px,d))*(sf?0.:1.));
      if(st<2.5&&!sf&&!door){
        float sl=bx(q,vec2(0.,wc.y-hh-.09),vec2(hw+.17,.07));pat=mix(pat,sur*1.2,1.-smoothstep(0.,px,sl));
        float sh=bx(q,vec2(0.,wc.y-hh-.27),vec2(hw+.14,.10));pat*=1.-.3*(1.-smoothstep(0.,.08+px,sh));
        float hasS=st<1.5?step(.15,hs):step(.45,fract(hs*7.3));
        if(hasS>.5&&cw>hw*4.+.1){
          vec3 sc=hs<.34?vec3(.045,.105,.075):hs<.46?vec3(.125,.175,.205):hs<.62?vec3(.17,.066,.045):hs<.80?vec3(.17,.215,.155):hs<.9?vec3(.06,.10,.115):vec3(.40,.37,.30);
          float e=bx(vec2(abs(fx),fy),vec2(hw*1.5+.1,wc.y),vec2(hw*.5,hh));
          float lo=1.-.35*smoothstep(.3,.5,abs(fract(fy/.085)-.5))*(1.-smoothstep(.02,.05,px));
          pat*=1.-.3*(1.-smoothstep(.0,.1+px,e)); pat=mix(pat,sc*lo,1.-smoothstep(0.,px,e));
        }
      }
      float dep=sf?.28:st>3.5?.12:.2; vec2 q2=q-vt.xy/vt.z*dep;
      float d2=bx(q2,wc,vec2(hw,hh)); if(arch){float ay=wc.y+hh-hw;if(q2.y>ay)d2=max(d2,length(q2-vec2(0.,ay))-hw);}
      float in1=1.-smoothstep(-px,0.,d);
      vec3 g=vec3(.018,.024,.028); float gr=.06; vec3 em=vec3(0.);
      float lit=step(1.-(sf?.85:.34),r2)*uNight; vec3 warm=mix(vec3(1.,.56,.22),vec3(1.,.74,.44),rn); if(fract(rn*29.)>.93)warm=vec3(.45,.62,1.)*(.8+.3*sin(uTime*2.3+rn*90.)*sin(uTime*3.7+rn*40.));
      if(door){g=mix(vec3(.10,.055,.03),vec3(.05,.09,.07),step(.5,rn))*(.8+.3*step(.06,abs(abs(q2.x)-.25)));gr=.5;lit=0.;}
      else if(tower){g=vec3(.05)*(.5+smoothstep(.2,.5,abs(fract(q2.y/.28)-.5)));gr=.8;lit=0.;}
      else{ float panes=9.;
        float cur=step(.45,rn)*step(hw*.5,abs(q2.x))+step(.82,rn)*step(wc.y,q2.y);
        if(!sf&&st<3.6)g=mix(g,vec3(.62,.57,.47)*(.8+.2*sin(q2.x*60.)),clamp(cur,0.,1.)*.75);
        if(sf){ float m=clamp(wh/2.5,.86,1.2),G=2.*hw,np=max(1.,ceil(G/(3.2*m)*.86)),pw=G/np,pi=clamp(floor((q2.x+hw)/pw),0.,np-1.),px0=q.x+hw-(pi+.5)*pw,ze=max(1.,pw/(3.2*m)); float ha=mod(ci+pi,2.); vec2 sk=vec2(1./(m*ze),1./m); if(h21(vec2(ci*3.+pi,seed*51.))>.5)sk.x=-sk.x;
          float ti; vec2 pk=vec2(px0,q.y-si)*sk; vec3 b=auslage(ha<.5?la:lb,pk,clamp(-vt.xy/vt.z,-2.4,2.4)*sk,dFdx(vF)*sk,dFdy(vF)*sk,ti);
          b*=1.-.16*ti*(1.-uNight*.5); g=b*.26; em+=b*(.30*(1.-uNight)+1.05*uNight);
          float fre2=pow(1.-clamp(dot(V,N),0.,1.),3.); g=mix(g,vec3(.46,.52,.58)*(1.-.92*uNight),.05+.72*fre2); em*=1.-.78*fre2; gr=.04;
          panes=min(abs(q2.x+hw-pi*pw),abs(q2.x+hw-(pi+1.)*pw)); }
        float fw=sf?.05:.065,m=min(-d2,sf?min(panes,wh>2.7?abs(q2.y-si-2.35):9.):abs(q2.x));
        if(st<2.5&&!sf)m=min(m,abs(q2.y-wc.y-hh*.38));
        if(st>4.5)m=min(m,min(abs(fract(q2.x/.7)-.5)*.7,abs(fract(q2.y/.8)-.5)*.8)+.03);
        vec3 fc=sf?(ladenTon(lf)):(st<2.5?(seed>.2?vec3(.72,.70,.65):vec3(.2,.11,.06)):fr*(st<3.5?1.:.5));
        float fm=1.-smoothstep(fw*.5,fw*.5+px,m);g=mix(g,fc,fm);gr=mix(gr,.6,fm);em*=1.-fm;em+=sf?vec3(0.):warm*lit*(1.-fm)*(.20+.42*rn)*(.55+.75*smoothstep(-hh,hh,q2.y-wc.y))*mix(1.,.62+.25*sin(q2.x*60.),clamp(cur,0.,1.))*(1.-.75*step(.80,r2)*step(.5,fract(rn*13.))*smoothstep(.03,.0,max(abs(q2.x-hw*.45)-.16-.10*step(q2.y,wc.y-hh*.15),q2.y-wc.y-hh*.25)));
      }
      vec3 rv=(sf?ladenTon(lf)*.8:mix(sur,c,.5))*(d2>0.&&q2.y>wc.y+hh?.35:.62);
      float in2=1.-smoothstep(-px,0.,d2);
      vec3 w=mix(rv,g,in2);
      if(sf&&fy>si-.02&&fy<gk-.12)pat=mix(pat,ladenTon(lf),.94); if(sf&&fy<si)pat=mix(pat,ladenTon(lf)*.9,.9);
      pat=mix(pat,w,in1); fR=mix(fR,mix(.9,gr,in2),in1*(1.-far)); fE+=em*in1*in2*(1.-far);
      float cov=clamp(4.*hw*hh/(cw*FH),0.,.9);
      c=mix(pat,mix(c,vec3(.06,.07,.08),cov*.8),far); fE+=warm*lit*cov*far*.8; fR=mix(fR,.5,far*cov);
    } else c=pat;
    c*=1.-.38*(1.-smoothstep(0.,.9,eave-v))*(st<3.5?1.:.3);   // Schatten unter der Traufe
  }
  fC=c*(1.-.20*uNass);
}
`;
