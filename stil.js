// Stil der Spielwelt: Sommerabend in Zürich. Alle Farben, die das Gesamtbild prägen, stehen hier und sonst nirgends.
// Regel: Putz und Ziegel tragen warme, ruhige Töne. Schatten sind kühl, aber nie schwarz. Kräftige Farben gehören Trams, Läden, Blumen und Zielen.
import * as THREE from 'three';
const f3 = h => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const wahl = (n, x, l) => l.map(f3).reduceRight((r, c, i, a) => i === l.length - 1 ? c : `(${x}<${((i + 1) / l.length).toFixed(4)}?${c}:${r})`, '');

export const LICHT = {
  sonne: { hoch: [1, .93, .80], tief: [1, .62, .34], mond: 0x9db8ff }, // Sonnenfarbe mittags und am Horizont
  himmel: [.80, .89, 1], boden: [.86, .70, .52],                        // Aufhellung von oben und von unten
  dunst: { tag: [.58, .74, .93], abend: [.98, .66, .48], nacht: [.035, .055, .125] },
};
export const ZIEGEL = ['#9c5a41', '#8c4d3a', '#ab6a4a', '#7d483b', '#a4624a', '#6e453a', '#95594a', '#5f4640'];
export const FLACHDACH = ['#a39b8c', '#aea592', '#8c9276', '#9c9488', '#869470', '#a89e8e'];
export const LAUB = [[1.15, 1.2, .62], [.95, 1.18, .60], [1.3, 1.22, .50], [.82, 1.08, .64], [1.08, 1.2, .54], [1.2, 1.12, .48]];
// Laubtöne je Baumart: Linde, Kastanie, Platane, Ahorn, Robinie, Weide, Zierkirsche (auch Blutpflaume), Nadelbaum
export const BAUM = [[[1.12, 1, .95], [1.22, 1.04, .9], [1.04, .98, 1]], [[.95, 1, .9], [1.05, 1, .85]], [[1, .98, .86], [1.1, 1.02, .8]], [[1, 1, .9], [.9, 1, .92], [1.15, 1.02, .75]], [[1, 1, .85], [1.1, 1.05, .8]], [[1, 1, .85]], [[1, 1, .9], [1.05, 1.05, .85], [1.55, .52, .80], [.95, 1.02, .9]], [[1, 1, 1], [.85, .95, 1.05], [1.15, 1.1, .85]]];
export const LAUBFALL = [[.30, .17, .05], [.38, .25, .07], [.22, .12, .045], [.42, .33, .10], [.24, .27, .08], [.17, .10, .05]]; // welkes Laub am Boden
export const WIESE = { halm: [[.115, .205, .040], [.155, .245, .055], [.085, .165, .035], [.20, .25, .075]], blume: [[.92, .90, .82], [.90, .62, .06], [.36, .22, .62], [.80, .10, .08], [.88, .42, .58], [.20, .30, .72]], mitte: [.72, .45, .04], schilf: [[.20, .27, .075], [.27, .31, .10], [.15, .235, .06], [.36, .32, .14]] };
export const MARKISE = ['#a8493a', '#3f6e5c', '#cf9d4c', '#4a6a85', '#9c5d62', '#e6dcc6'];

// Töne für alles, was sich im Strassenbild wiederholt: gedeckte Grundfarben, dazu wenige kräftige Akzente
export const TOENE = {
  auto: ['#e9e7e1', '#c9ccce', '#2a2d31', '#5b6066', '#2f4a6b', '#8c2f2a', '#3d5a4c', '#d9c9a3', '#7f9fb5', '#f0efe9', '#1f2226', '#b86a3a'],
  velo: ['#b3322d', '#2a5f8f', '#26292c', '#2f7a5c', '#d8a63a', '#e8e4da', '#7f8a90', '#5c4a80'],
  boot: ['#1f3f63', '#e9e4d6', '#8c2f2a', '#2f6b57', '#3f7fa8', '#d8a63a', '#f2efe6', '#5a6a72'],
  markise: MARKISE,
  ober: ['#e9e4d8', '#3b5673', '#b5483a', '#d9a441', '#5f7f63', '#c98a92', '#2f3338', '#8fb0c2', '#a9745a', '#f3efe6', '#6b5a83', '#4c8c86'],
  hose: ['#2f3e55', '#23262b', '#8c7a5e', '#4f6076', '#c9bda3', '#5a4a40', '#3e4a3c'],
  haut: ['#f0c9a8', '#e2b08a', '#c98f68', '#9a6544', '#6b4430', '#f3d3b8'],
  haar: ['#2a1f1a', '#4a3324', '#7a5434', '#b98a4e', '#1a1716', '#8c8680', '#a2573a'],
  anzug: ['#2f3338', '#38435a', '#4a4f57', '#2b3447', '#6b6459'], jacke: ['#5f6b52', '#7a5a3c', '#3b5673', '#8c7a5e', '#4a4f57', '#8a4a3a'], tasche: ['#6b4630', '#2b2a2c', '#c9b48a', '#3b4a60', '#5c6a4a', '#8c3f35', '#d8cdb4', '#a9794a'],
  schirm: ['#23262b', '#2f4a6b', '#23262b', '#8c2f2a', '#3d5a4c', '#2a2d31', '#d8a63a', '#7f9fb5'],
  laden: ['#1f4a3a', '#6b2420', '#22405f', '#6e4524', '#2a2826', '#7d6a3c', '#4f6d6a', '#8c4a3a', '#151515', '#e6e3db', '#8d9196', '#3a3f45', '#a98f63', '#b8551a', '#8f1f27', '#00553b', '#1b2f52', '#c6b397', '#d9b53a', '#6f1d38', '#9db39f', '#dcc0bd', '#452b1d', '#4d97a6'], tuere: ['#5a3420', '#1f4a3a', '#6b2420', '#2f4a66', '#7a5230', '#40382f', '#5c6f5a', '#8a5a34'], erker: ['#d9cdb0', '#4d6b58', '#a8b8b4', '#8a4a38', '#c9a566', '#5f7488', '#b9a58a', '#6e4a30'],
  haarAlt: ['#b9b5ae', '#8c8680', '#d6d2ca', '#a39a90'], haarDunkel: ['#1a1716', '#2a1f1a', '#231a18'],
  wimpel: [['#2f63a8', '#f4f1e8'], ['#c8473a', '#f4f1e8', '#e0a83c', '#3f7a68'], ['#f4f1e8', '#e0a83c', '#4f86a8']],
};

export const GLSL_LADEN = `
vec3 ladenTon(float f){return ${TOENE.laden.map(f3).reduceRight((r, c, i, a) => i === a.length - 1 ? c : `(f<${i}.5?${c}:${r})`, '')};}
`;
// Wasser: klares Grün der Limmat, Blaugrün des Sees, am Ufer sieht man auf den kiesigen Grund
export const GLSL_WASSER = `
vec3 wasser(vec2 p,float ufer,float fluss,vec3 V,float dn,float t){
  vec3 tief=mix(vec3(.010,.066,.078),vec3(.016,.082,.066),fluss),seicht=mix(vec3(.050,.170,.150),vec3(.070,.185,.125),fluss); float d=mix(ufer*.16,min(ufer*.42,1.9),fluss)/max(V.y,.22); vec3 c=mix(seicht,tief,1.-exp(-d*.75));
  vec2 q=p-V.xz/max(V.y,.25)*min(ufer*.14,1.1)+.05*vec2(sin(t*1.3+p.y*2.),cos(t*1.1+p.x*2.)); float nah=1.-smoothstep(18.,60.,dn); vec2 z=q*2.3,i=floor(z),f=fract(z); float m1=9.,h=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)),o=vec2(h21(i+g),h21(i+g+17.3)); float l=length((g+o-f)*vec2(1.,1.25))*(.75+.6*o.y); if(l<m1){m1=l;h=o.x;} } float st=1.-smoothstep(.30,.52,m1);
  vec3 grund=mix(vec3(.125,.12,.078),vec3(.20,.19,.135)*(.55+.8*h),st*nah)*(.7+.5*vn(q*.6)); float ka=pow(1.-abs(vn(q*1.7+t*.35)*2.-1.),6.)*.55+pow(1.-abs(vn(q*2.9-t*.3)*2.-1.),6.)*.35; grund*=1.+ka*nah*1.6;
  c=mix(c,grund*vec3(.62,1.,.80),exp(-d*mix(1.05,1.5,fluss))*.85); float sa=smoothstep(.55,.0,ufer+.22*sin(t*.9+p.x*.7+p.y*.9)+.25*vn(p*2.+t*.2)); return mix(c,vec3(.55,.60,.56),sa*.5); }`;
export const GLSL_DACH = `
vec3 ziegelTon(float h){return ${wahl(8, 'h', ZIEGEL)};}
vec3 flachTon(float h){return ${wahl(6, 'h', FLACHDACH)};}
// Dachart berühmter Häuser: 0 Schiefer, 1 alte braune Biberschwänze, 2 Beton
vec3 dachArt(float k){return k<.5?vec3(.085,.080,.082):k<1.5?vec3(.120,.086,.063):vec3(.36,.35,.335);}`;

// Himmel: gemalter Verlauf mit grossen Haufenwolken über dem physikalischen Modell
export const GLSL_HIMMEL = `
  float hoch=max(direction.y,0.),so=vSunDirection.y,tag=smoothstep(-.06,.20,so),ab=1.-smoothstep(.02,.42,so); float zs=max(dot(direction,vSunDirection),0.);
  vec3 zen=mix(vec3(.055,.20,.56),vec3(.10,.17,.42),ab),mit=mix(vec3(.24,.52,.92),vec3(.42,.50,.74),ab),hor=mix(vec3(.72,.86,.98),vec3(1.10,.72,.46),ab*(.45+.55*pow(zs,1.5)));
  vec3 bild=mix(hor,mit,smoothstep(.0,.22,hoch)); bild=mix(bild,zen,smoothstep(.16,.85,hoch)); bild+=mix(vec3(1.,.86,.62),vec3(1.5,.62,.24),ab)*(pow(zs,12.)*.35+pow(zs,90.)*.8); bild*=tag*1.02;
  retColor=mix(retColor,bild,.88*tag+.0);
  if(direction.y>.004){ vec2 q=direction.xz/(direction.y+.21)*1.02+uTime*.0030; vec2 w=vec2(fb(q*1.2),fb(q*1.2+5.2)); float d=fb(q*.92+w*.62); float de=smoothstep(.49,.61,d); float li=fb((q+vSunDirection.xz*.20)*.92+w*.62);
    float hell=smoothstep(-.14,.16,d-li); vec3 sch=mix(vec3(.56,.67,.86),vec3(.52,.42,.55),ab),lic=mix(vec3(1.22,1.17,1.06),vec3(1.55,.92,.56),ab); vec3 wc=mix(sch,lic,hell)*(1.-.18*smoothstep(.62,.80,d))+lic*pow(zs,8.)*(1.-de)*.9; wc*=smoothstep(-.10,.14,so);
    float ci=smoothstep(.50,.95,fb(q*vec2(.42,2.1)+9.))*.42; float sicht=smoothstep(.004,.10,direction.y); retColor=mix(retColor,wc,max(de*.96,ci*(1.-de))*sicht); }
  // Abendrot: nach Sonnenuntergang bleibt ein warmes Band am Horizont, am stärksten dort, wo die Sonne unterging
  { float rot=smoothstep(-.17,-.03,so)*(1.-smoothstep(.02,.16,so)),zu=.5+.5*dot(normalize(direction.xz+1e-4),normalize(vSunDirection.xz)); retColor=mix(retColor,mix(vec3(1.05,.30,.10),vec3(.95,.52,.34),smoothstep(.0,.2,hoch)),rot*exp(-hoch*5.5)*(.18+.62*zu*zu)*(1.-uRegen)); }
  retColor=mix(retColor,retColor*vec3(1.06,.90,.96)+vec3(.10,.05,.09)*tag*(1.-smoothstep(.0,.45,hoch)),uMorgen);
  if(uNebel>.001){ float o=smoothstep(.02,.75,hoch); vec3 g=mix(vec3(.70,.74,.79),vec3(.80,.72,.68),ab*.5)*(.10+.90*tag); g*=1.+.22*o; g+=vec3(1.,.93,.80)*(pow(zs,24.)*.35+pow(zs,400.)*1.2)*tag; retColor=mix(retColor,g,uNebel*(1.-.12*o)); }
  if(uRegen>.001){ vec2 q=direction.xz/(max(direction.y,0.)+.16)*.55+uTime*.006; float d=fb(q+vec2(fb(q*1.7),fb(q*1.7+4.))*.5); vec3 g=mix(vec3(.30,.34,.40),vec3(.72,.76,.81),smoothstep(.25,.75,d)*.8+.2*(1.-hoch)); g=mix(g,vec3(.52,.57,.63),1.-smoothstep(.0,.22,hoch)); retColor=mix(retColor,g*(.10+.90*tag)*mix(1.,.72,ab),uRegen); }
  retColor+=vec3(.62,.68,1.)*uBlitz*(.35+.9*exp(-hoch*3.));`;

// Stimmungen: Abweichungen vom Grundverlauf. Morgen kühl und rosig mit Nebel über der Limmat, blaue Stunde tief und klar, Regen grau und weich.
export const LAUNE = {
  morgen: { sonne: [1, .77, .60], himmel: [.74, .82, 1], dunst: [.86, .80, .86], nebel: 13 },
  blau: { himmel: [.34, .47, 1], dunst: [.13, .17, .36] },
  regen: { himmel: [.76, .84, .94], boden: [.52, .53, .55], dunst: [.44, .49, .55], nacht: [.050, .048, .064], nebel: 6.5 },
};
/** Sonne, Himmelslicht, Dunst und Belichtung. sa = Sinus der Sonnenhöhe, h = Uhrzeit, r = Regen von 0 bis 1. */
export function stimmung(sa, h, r, { nebel = 0, winter = false, smooth, sun, hemi, fog, renderer, scene }) {
  const day = smooth(-.10, .12, sa), night = 1 - smooth(-.02, .10, sa), low = 1 - smooth(.08, .62, sa), S = LICHT.sonne, L = LAUNE, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const frueh = h < 12 && h > 3 ? 1 : 0, morgen = frueh * low * (1 - night * .6), blau = smooth(-.20, -.07, sa) * (1 - smooth(-.03, .06, sa)) * (1 - r), tief = low * low;
  if (sa > -.03) sun.color.setRGB(...mix(mix(S.hoch, S.tief, tief * (1.35 - .35 * low)), L.morgen.sonne, morgen * .7)); else sun.color.set(S.mond);
  sun.intensity = (sa > -.03 ? 5.4 * smooth(-.03, .20, sa) + .02 : .42 + .34 * smooth(-.10, -.30, sa)) * (1 - .95 * r);
  hemi.color.setRGB(...mix(mix(mix(mix(LICHT.himmel, [.30, .44, .95], night), L.morgen.himmel, morgen * .5), L.blau.himmel, blau * .8), L.regen.himmel, r * (1 - night * .5)));
  hemi.groundColor.setRGB(...mix(mix(LICHT.boden, [.40, .36, .42], night), L.regen.boden, r * (1 - night))); hemi.intensity = .62 * night + .55 * blau + .15 + 1.85 * day + r * day * .15;
  const D = LICHT.dunst; let c = mix(mix(mix(D.tag, D.abend, tief * .72), L.morgen.dunst, morgen * .75), D.nacht, night); c = mix(c, L.blau.dunst, blau * .7); c = mix(c, mix(L.regen.dunst, L.regen.nacht, night), r); c = mix(c, mix(mix([.70, .74, .79], [.80, .72, .68], tief * .5), [.075, .080, .10], night), nebel); if (winter) c = mix(c, [.80, .86, .95], .35 * day * (1 - nebel)); fog.color.setRGB(...c); sun.intensity *= 1 - .93 * nebel; hemi.intensity *= 1 + .25 * nebel * day; if (winter) { hemi.groundColor.lerp(sun.color.clone().setRGB(.80, .86, .98), .6 * day); }
  fog.density = (.000125 + low * .00005) * (1 + L.morgen.nebel * morgen + L.regen.nebel * r + (winter ? 1.2 : 0)) + .0062 * nebel;
  renderer.toneMappingExposure = .66 + .24 * low * (1 - night) + .52 * night + .10 * r * day; scene.environmentIntensity = .12 + .24 * day; return { day, night, low, morgen, blau };
}
