// Belebte Plätze: Marroni, Grillstand, Flohmarkt, freie Stühle, Schach, Malerei, Seifenblasen, Wasserspiel, Stadtführungen, Reisende.
// Standorte: pipeline/plaetze.py, Formen: bau/platz_teile.py. Markt und Kunst gibt es nur zu ihrer Zeit; Stände verschwinden und erscheinen nur weit weg von der Figur.
import * as THREE from 'three';
import { PREISE } from './arbeit.js';
import { franken } from './geld.js';
/** Name: Höchstzahl, Sichtweite, halbe Tiefe und Breite des festen Teils (0: nicht fest), offen von bis (null: immer) */
const ART = { p_marroni: [4, 190, .86, 1.1, null], p_grill: [2, 200, .98, 1.55, null], p_stehtisch: [6, 90, .22, .22, null], p_floh_0: [8, 120, .42, 1, 'markt'], p_floh_1: [8, 120, .42, 1, 'markt'], p_floh_2: [8, 120, .42, 1, 'markt'], p_decke: [7, 90, 0, 0, 'markt'],
  p_stuhl: [130, 105, .16, .16, null], p_schach: [6, 90, .42, .42, null], p_staffelei: [3, 80, .2, .25, 'kunst'], p_bilder: [3, 90, .28, 1.1, 'kunst'], p_koffer_0: [8, 70, .12, .2, 'reise'], p_koffer_1: [10, 70, .1, .16, 'reise'], p_hut: [4, 45, 0, 0, 'kunst'], p_eimer: [2, 60, .14, .14, 'kunst'], p_duese: [20, 70, 0, 0, null] };
export const ZEIT = { markt: [7.5, 19.2], kunst: [9, 20.5], reise: [5.2, 23.4], stand: [8.5, 22.5] };
const TUCH = ['#9c2f2a', '#2c5a7a', '#d8c9a4', '#4a6b4a', '#c98a2c', '#6a4a72', '#e6e0d2', '#38424c'], KOFFER = ['#c23b30', '#2b6ea8', '#22262b', '#e0a92e', '#3d7f63', '#8d97a0', '#7b3d63', '#d9d4c8'], WEG = 58;
export const offenUm = (art, h) => !art || (h = (h % 24 + 24) % 24, h > ZEIT[art][0] && h < ZEIT[art][1]);
// Züritüütsch, darunter Hochdeutsch
const SAGT = {
  marroni: [['Heissi Marroni! Hundert Gramm? Gern.', 'Heisse Marroni! Hundert Gramm? Gern.'], ['Obacht, die sind no heiss!', 'Vorsicht, die sind noch heiss!'], ['Es paar extra, wil’s so chalt isch.', 'Ein paar extra, weil es so kalt ist.']],
  wurst: [['Es Bürli und en Moscht, gern gscheh!', 'Ein Bürli und ein Most, gern geschehen!'], ['Mit Sänf? Zur Wurscht nimmt me doch kei Sänf!', 'Mit Senf? Zur Wurst nimmt man doch keinen Senf!']],
  blasen: [['Merci vilmal! Und jetzt e ganz e grossi!', 'Vielen Dank! Und jetzt eine ganz grosse!'], ['Danke! Lueg ue!', 'Danke! Schau nach oben!']],
  musik: [['Merci! S nächscht Lied isch für dich.', 'Danke! Das nächste Lied ist für dich.'], ['Oh, merci vilmal!', 'Oh, vielen Dank!']],
  bild: [['Das da isch de See am Morge früeh.', 'Das hier ist der See am frühen Morgen.'], ['D Türm vom Grossmünschter mal ich am liebschte.', 'Die Türme des Grossmünsters male ich am liebsten.'], ['Nimm der Ziit zum Luege.', 'Nimm dir Zeit zum Schauen.']],
};
/** Rede der Stadtführungen, in der Reihenfolge der Daten: Bahnhofplatz, Münsterhof, Lindenhof */
const TOUR = [[['Das da isch de Alfred Escher. Sis Dänkmal staht sit 1889 da.', 'Das hier ist Alfred Escher. Sein Denkmal steht seit 1889 hier.'], ['Er hät d Gotthardbahn vorabracht.', 'Er hat die Gotthardbahn vorangebracht.'], ['Mir gönd jetzt d Bahnhofstrass abe.', 'Wir gehen jetzt die Bahnhofstrasse hinunter.']],
  [['S Fraumünschter gaht uf s Jahr 853 zrugg.', 'Das Fraumünster geht auf das Jahr 853 zurück.'], ['Die farbige Fänschter sind vom Marc Chagall.', 'Die farbigen Fenster sind von Marc Chagall.'], ['Uf em Platz sind lang Autos parkiert gsi.', 'Auf dem Platz waren lange Autos parkiert.']],
  [['Da obe händ scho d Römer es Kastell gha.', 'Hier oben hatten schon die Römer ein Kastell.'], ['Uf de andere Siite gsehnd Si s Niederdorf.', 'Auf der anderen Seite sehen Sie das Niederdorf.'], ['Und da wird jede Tag Schach gspillt.', 'Und hier wird jeden Tag Schach gespielt.']]];
const WAS = Object.fromEntries(Object.entries({ marroni: 'Marroni kaufen', wurst: 'Bürli und Most', blasen: 'Münze geben', musik: 'Münze geben', bild: 'Bild anschauen' }).map(([k, t]) => [k, PREISE[k] ? `${t}, ${franken(PREISE[k])}` : t]));

const VERT = /* glsl */`
attribute vec4 saat; attribute vec4 ort; uniform float uTime,uNight,uRegen; uniform vec4 uMehr; varying vec2 vU; varying float vArt,vA,vS;
float z(float n){return fract(sin(n*91.345+saat.x*47.13)*43758.5453);}
void main(){ vU=position.xy*2.; vArt=ort.w>9.5?0.:ort.w; vS=saat.y; vec3 p=ort.xyz; vec2 e=position.xy; float w=saat.x*6.2832,t; vA=1.;
  if(ort.w>9.5){ // Wasserspiel: jede Düse steigt nach ihrem Platz im Ring, in Wellen von innen nach aussen
    float nr=ort.w-10.,ring=nr<.5?0.:nr<6.5?1.:2.,q=uTime*.55; float h=1.+2.6*pow(.5+.5*sin(q*2.1-ring*1.25+sin(q*.31)*nr*.9),2.)+(ring<.5?1.5*smoothstep(.2,1.,sin(q*.7)):0.);
    float v=sqrt(19.62*h),d=2.*v/9.81; t=fract(uTime/d+saat.y)*d; p+=vec3(cos(w)*.10*saat.z*t,v*t-4.905*t*t+.02,sin(w)*.10*saat.z*t); float vy=v-9.81*t; e*=vec2(.11+.09*t,.20+.06*abs(vy)); vA=.9; }
  else if(ort.w<1.5){ // Seifenblasen
    float mehr=length(ort.xz-uMehr.xz)<6.?uMehr.w:0.; float d=6.5+saat.y*5.; float n=floor(uTime/d+saat.z); t=fract(uTime/d+saat.z); float a=z(n)*6.2832; float T=t*d; p+=vec3(cos(a)*.35*T*.45+sin(T*.9+w)*.22+.16*T,.15+T*.24+sin(T*1.3+w)*.12-T*T*.006,sin(a)*.35*T*.45+cos(T*.8+w)*.22); float g=(.07+.17*saat.w*saat.w)*(1.+mehr*.9)*smoothstep(0.,.03,t)*step(t,.55+.4*z(n+3.))*step(saat.y,.55+mehr); e*=g*vec2(1.+.06*sin(uTime*7.+w),1.-.06*sin(uTime*7.+w)); vS=z(n+7.); vA=1.-uRegen; }
  else { // Rauch aus dem Kamin
    float d=3.+saat.y*2.; t=fract(uTime/d+saat.z); p+=vec3(t*t*.9+sin(uTime*.7+w)*.12*t,t*2.1,t*.35+cos(w)*.12*t); e*=.16+t*.75; vA=.30*smoothstep(0.,.12,t)*(1.-t); }
  vec4 m=modelViewMatrix*vec4(p,1.); m.xy+=e; gl_Position=projectionMatrix*m; if(vA<.01||e==vec2(0.))gl_Position=vec4(2.,2.,2.,1.); }`;
const FRAG = /* glsl */`
varying vec2 vU; varying float vArt,vA,vS; uniform float uNight;
void main(){ float r=length(vU),h=mix(1.,.30,uNight); if(r>1.)discard;
  if(vArt<.5){ float a=smoothstep(1.,.1,r)*vA; gl_FragColor=vec4(mix(vec3(.86,.94,1.),vec3(.45,.62,.95),uNight)*h*1.15*a+vec3(.02,.05,.12)*uNight*a,a*.8); return; }
  if(vArt<1.5){ float k=pow(r,5.),q=vS*6.28+vU.y*2.6+vU.x*1.4; vec3 f=.55+.45*cos(q+vec3(0.,2.1,4.2)); float g=smoothstep(.17,.0,length(vU-vec2(-.42,.46)))+.6*smoothstep(.10,.0,length(vU-vec2(.45,-.5))); float a=(.05+.62*k)*smoothstep(1.,.95,r); gl_FragColor=vec4((f*a*1.15+vec3(g*.95))*h*vA,(a*.55+g*.8)*vA); return; }
  float a=smoothstep(1.,.0,r)*vA; gl_FragColor=vec4(vec3(.80,.79,.78)*h*a,a); }`;

/** bauer für volk.wohnen(): bekommt die Daten W und die Werkzeuge aus leben.js, gibt über raus zurück, was main.js braucht */
export function plaetze({ W, S, neu, frisch, gruppe, lage, zufall, stell, NR, ich, V_, handOrt, D, scene, U, mobil, zelle, stein, pos, ctl, fig, ton, baenke, brunnen, neuZeichnen, raus }) {
  const farbe = l => l.map(c => new THREE.Color(c)), T = farbe(TUCH), K = farbe(KOFFER), stunde = () => ich.stunde ?? 12, alle = [];
  for (const n in ART) { const [max, weite, t, b, zeit] = ART[n], L = W[n] ?? []; neu(n, max);
    for (const p of L) { p.offen = offenUm(zeit, stunde()); if (zeit) alle.push(p); p.zeit = zeit; p.zellen = []; if (!t) continue; const c = Math.cos(p[3]), s = Math.sin(p[3]), nu = Math.max(1, Math.ceil(t * 2 / .2)), nv = Math.max(1, Math.ceil(b * 2 / .2)); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = -t + 2 * t * i / nu, v = -b + 2 * b * j / nv; p.zellen.push(zelle(p[0] + c * u + s * v, p[2] - s * u + c * v)); } if (p.offen) for (const z of p.zellen) stein(z, 1); }
    gruppe(L, weite, 0, 2, p => { if (!p.offen) return; const f = /floh|decke/.test(n) ? T[p[4]] : /koffer/.test(n) ? K[p[4]] : null; S[n].setze(lage(p[0], p[1], p[2], p[3]), f); }); }
  // ---------- Leute
  const LEUTE = {}; W.leute.forEach(([x, y, z, a, clip, wer, dach], i) => { const n = typeof wer === 'string' ? NR[wer] : -1, p = stell(n, x, y, z, a, clip, 12000 + i, /^sitz/.test(clip) ? .97 : 1, !!dach); LEUTE[i] = p; });
  const nahBei = (x, z, r) => Object.values(LEUTE).filter(p => Math.hypot(p[1] - x, p[3] - z) < r), klapp = (n, zeit, r) => { for (const q of W[n] ?? []) for (const p of nahBei(q[0], q[2], r)) { p.zeit = ZEIT[zeit]; p.sicher = true; } };
  for (const n of ['p_floh_0', 'p_floh_1', 'p_floh_2', 'p_decke']) klapp(n, 'markt', 1.5); for (const n of ['p_bilder', 'p_staffelei', 'p_eimer']) klapp(n, 'kunst', 3.4); for (const n of ['p_koffer_0', 'p_koffer_1']) klapp(n, 'reise', 1); klapp('p_marroni', 'stand', 1.2); klapp('p_grill', 'stand', 1.3);
  const hol = (x, z, r = .6) => Object.values(LEUTE).filter(p => Math.hypot(p[1] - x, p[3] - z) < r).sort((a, b) => Math.hypot(a[1] - x, a[3] - z) - Math.hypot(b[1] - x, b[3] - z))[0];
  const tour = W.tour.map((q, i) => { const p = hol(q[0], q[2]); for (const l of nahBei(q[0], q[2], 3.2)) { l.zeit = ZEIT.kunst; l.sicher = true; } return { p, t: 2 + i, i, n: 0 }; }), kuenstler = W.blasen.map(q => hol(q[0], q[2]));
  for (const h of W.handel) { const p = nahBei(h[1], h[2], 2.9).sort((a, b) => (b[9] ? 1 : 0) - (a[9] ? 1 : 0))[0]; h.wer = h[0] === 'marroni' || h[0] === 'wurst' ? nahBei(h[1], h[2], 2.6).find(p => p[9]) : h[0] === 'blasen' ? hol(h[1], h[2], 1.8) : nahBei(h[1], h[2], 4).find(p => p[5] === 'sitz_ruhig') ?? p; if (h.wer) h.wer.sicher = true; }
  if (raus.spiel) { const [x, y, z, a] = raus.spiel; W.handel.push(['musik', x + Math.cos(a) * 1.1, z - Math.sin(a) * 1.1, y]); const h = W.handel.at(-1); h.wer = raus.spielt; W.p_hut?.push(Object.assign([x + Math.cos(a) * .95, y, z - Math.sin(a) * .95, a], { offen: true, zellen: [] })); }
  frisch('p_tour', 4); frisch('p_stab', 3);
  // ---------- Freie Stühle: man kann sich auf jeden leeren setzen
  for (const p of W.p_stuhl) baenke.push([p[0], p[1], p[2], p[3], 1]);
  if (W.wasser[0]) brunnen.push([W.wasser[0][0], W.wasser[0][1], W.wasser[0][2]]); D.treff = [...['p_floh_0', 'p_floh_1', 'p_floh_2'].flatMap(n => W[n]), ...W.p_marroni, ...W.p_grill];
  // ---------- Wasser, Seifenblasen, Rauch: ein Aufruf
  const O = [], Z = [], je = (n, ort) => { for (let i = 0; i < n; i++) { O.push(...ort); Z.push(Math.random(), Math.random(), Math.random(), Math.random()); } }, m = mobil ? .5 : 1;
  W.p_duese.forEach(q => je(Math.round(44 * m), [q[0], q[1], q[2], 10 + q[4]])); W.blasen.forEach(q => je(Math.round(70 * m), [q[0] + Math.cos(q[3]) * .75, q[1] + 1.75, q[2] - Math.sin(q[3]) * .75, 1])); W.p_marroni.forEach(q => je(Math.round(12 * m), [q[0] + Math.cos(q[3]) * .16 - Math.sin(q[3]) * .52, q[1] + 3.05, q[2] - Math.sin(q[3]) * .16 - Math.cos(q[3]) * .52, 2]));
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0].map(v => v * .5), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('ort', new THREE.InstancedBufferAttribute(Float32Array.from(O), 4)); g.setAttribute('saat', new THREE.InstancedBufferAttribute(Float32Array.from(Z), 4)); g.instanceCount = O.length / 4;
  const u = { uTime: U.uTime, uNight: U.uNight, uRegen: U.uRegen, uMehr: { value: new THREE.Vector4(0, 0, 0, 0) } }, luft = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
  luft.frustumCulled = false; luft.renderOrder = 6; luft.userData.regt = true; luft.name = 'Plätze'; scene.add(luft); const warm = [...W.wasser, ...W.blasen, ...W.p_marroni], blasenAn = () => W.p_eimer[0]?.offen ?? true;
  // ---------- je Bild
  let takt = 0, vor = null, mehr = 0, isst = 0;
  const redet = (p, satz) => { if (p?.m && Math.hypot(p[1] - pos.x, p[3] - pos.z) < 14) { ich.sagt?.(p.m, satz); return true; } return false; };
  const wechsel = l => l[l.n = ((l.n ?? -1) + 1) % l.length];
  raus.zeichne = (cam, t, dt) => { const nass = U.uRegen.value > .35; luft.visible = warm.some(q => Math.abs(q[0] - cam.x) < 130 && Math.abs(q[2] - cam.z) < 130);
    if ((takt -= dt) < 0) { takt = .5; let um = false; for (const p of alle) { const o = offenUm(p.zeit, stunde()); if (o === p.offen || Math.hypot(p[0] - cam.x, p[2] - cam.z) < WEG && raus.bereit) continue; p.offen = o; um = true; for (const z of p.zellen) stein(z, o ? 1 : -1); } raus.bereit = true; if (um) neuZeichnen(); }
    if (mehr > 0) { mehr = Math.max(0, mehr - dt); u.uMehr.value.w = Math.min(1, mehr * .5); }
    if (isst > 0 && (isst -= dt) <= 0) fig.tue('trinken');
    if (nass) return;
    for (const q of tour) { const p = q.p; if (!p || p.da === false || Math.hypot(p[1] - cam.x, p[3] - cam.z) > 70) continue; const h = handOrt(p[0], 'steh_schirm', t + p[6]), a = p.m?.w ?? p[4], c = Math.cos(a), s = Math.sin(a); S.p_tour.setze(lage(p[1] + c * h[0] + s * h[2], p[2] + h[1], p[3] + c * h[2] - s * h[0], a)); if ((q.t -= dt) < 0) { q.t = redet(p, TOUR[q.i][q.n % 3]) ? (q.n++, 7.5) : 1; } }
    if (blasenAn()) for (const p of kuenstler) if (p && p.da !== false && Math.hypot(p[1] - cam.x, p[3] - cam.z) < 70) { const h = handOrt(p[0], p[5], t + p[6]), a = p.m?.w ?? p[4], c = Math.cos(a), s = Math.sin(a); S.p_stab.setze(lage(p[1] + c * h[0] + s * h[2], p[2] + h[1], p[3] + c * h[2] - s * h[0], a, 1, 1, 1, Math.sin(t * .9) * .12, 0)); } };
  const offen = h => h.wer && !h.wer.weg && h.wer.da !== false && (!h.wer.zeit || stunde() % 24 > h.wer.zeit[0] && stunde() % 24 < h.wer.zeit[1]) && (h.wer[9] || U.uRegen.value < .35);
  /** Wen man im Quartier kennt, der zahlt weniger. Münzen für Künstler bleiben Münzen */
  const ra = k => k === 'marroni' || k === 'wurst' ? ich.rabatt?.(PREISE[k]) ?? PREISE[k] : PREISE[k];
  raus.nah = () => { vor = null; if (ctl.fly || ctl.menu || ich.fahrt || fig.s.sitz) return null; for (const h of W.handel) if (Math.hypot(h[1] - pos.x, h[2] - pos.z) < 1.45 && Math.abs(h[3] + 1.7 - pos.y) < 1 && offen(h)) { vor = h; return { was: PREISE[h[0]] && ra(h[0]) !== PREISE[h[0]] ? `${WAS[h[0]].split(',')[0]}, ${franken(ra(h[0]))} für dich` : WAS[h[0]], vor: h }; } return null; };
  raus.tun = () => { const h = vor; if (!h || h.t && performance.now() - h.t < 2500) return !!h; h.t = performance.now(); const k = h[0], w = h.wer; fig.s.dahin = Math.atan2(-(w[3] - pos.z), w[1] - pos.x);
    if (PREISE[k] && ich.geld && !ich.geld.zahle(ra(k))) { redet(w, k === 'blasen' || k === 'musik' ? ['Macht nüt, lose choscht nüt.', 'Macht nichts, zuhören kostet nichts.'] : ['Das langt nöd ganz. Chunsch halt spöter nomal.', 'Das reicht nicht ganz. Komm später nochmals.']); return true; }
    redet(w, wechsel(SAGT[k])); ich.melde?.('stand', k);
    if (k === 'marroni' || k === 'wurst') isst = 1.1; if (k === 'blasen') { mehr = 9; u.uMehr.value.set(h[1], 0, h[2], 1); } if (w.m && !w.m.sitzt && !w[9]) ich.begegnung?.geste(w.m, 'nicken'); return true; };
  raus.amStand = () => !!vor && PREISE[vor[0]] > 0; raus.W = W; raus.offen = offen;
}
