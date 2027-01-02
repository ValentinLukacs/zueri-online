import { fahrdraht } from './fahrdraht.js';
import { ueberfuehrung, ueberFelder, ueberSicht } from './ueberfuehrung.js';
import { imBand } from './ueberfuehrung_daten.js';
import { ladeQuartiere, ladeAussen, quartierBei, ZIEL as KASTEN } from './quartier.js';
import { viertel } from './viertel.js';
import * as THREE from 'three';
import { WETTER, deck, druecke, spuren, spurfeld } from './winter.js';
import { gewitter } from './gewitter.js';
import { gilt, SOLL, vorschau, grad } from './wetter.js';
import * as STIL from './stil.js';
import { Sky } from './lib/Sky.js';
import { materialien, lese, fuege, fuegeSanft, TEX, abgenutzt } from './bau.js';
import { Bild } from './bild.js';
import { leben } from './leben.js';
import { fussampeln, verkehrsbild } from './verkehrsbild.js';
import { lindenhof, platzAbtrennen } from './lindenhof.js';
import { fahren, MASS as AUTOMASS, autoArt } from './fahren.js';
import { streife } from './streife.js';
import { raeume } from './raeume.js';
import { wege as wegfeld } from './wege.js';
import { mitfahren, HILFE as TRAMHILFE, HILFE_PAD as TRAMHILFE_PAD } from './mitfahren.js';
import { ABFAHRTEN as ABFAHRT, lage as tramLage, plan as tramPlan } from './tram.js';
import { lege as tramLege, tramBild } from './trambild.js';
import { schiffe } from './schiffe.js';
import { ebene, promenade, schnitt } from './promenade.js';
import { gelaender, bruecken, uebergaenge, brueckenlampen, ohneAlte } from './bruecken.js';
import { tunnels, treppenloecher, alsWege, tunnelvelos, inGrube, roehre } from './tunnels.js';
import { schilder } from './schilder.js';
import { handarbeit } from './wollihood.js';
import { suedleben } from './suedleben.js';
import { durchgaenge, alsSchnitt, imWeg, ueber } from './durchgang.js';
import { velostreifen } from './markierung.js';
import { Unterlage } from './unterlage.js';
import { plaetze } from './plaetze.js';
import { strassenraum, markierungen } from './strasse.js';
import { wohnhaeuser } from './wohnen.js';
import { suedstrasse, orteSued } from './suedstrasse.js';
import { suedquartier } from './suedquartier.js';
import { hoefe } from './hoefe.js';
import { spital } from './spital.js';
import { hochstrasse } from './hochstrasse.js';
import { schiffsstege } from './stege.js';
import { stegwasser, ohneDamm } from './stegwasser.js'; import { stegfeld, stegnetz, stegebene, treppenfelder, treppennetz, bootsraum } from './bootsstege.js';
import { mittagsplatzBau, terrasseBau } from './verweilen.js';
import { seebadBau } from './seebad.js'; import { hafenenge } from './hafenenge.js';
import { suedrandBau } from './suedrand.js'; import { wandbilder } from './kahl.js';
import { unterdeck } from './unterdeck.js';
import { bahnHoehe } from './hochstrassenfeld.js';
import { baustelle, bauzone } from './baustelle.js';
import { stadtrand, GLSL_RAND } from './rand.js';
import { autobahn } from './autobahn.js';
import { bahnhof, flicken, beimLeu } from './bahnhof.js';
import { untergrund } from './untergrund.js';
import { untergrundleben } from './untergrundleben.js';
import { lage as bahnhofLage } from './bahnplan.js';
import { zugverkehr, modelle as zugmodelle } from './zuege.js';
import { mauerfrei, uebergangsfelder, aufStrasse } from './bruecken_daten.js';
import { anheben, gehwegWeinplatz, rathausbruecke, waendeKuerzen } from './rathausbruecke.js';
import { natur } from './natur.js';
import { gebiet as aussenGebiet, BOX as GEBIET } from './gebiet.js';
import { lichtkarte, seilleuchten, wegleuchten, quailampen, lichtpunkte } from './licht.js';
import { klang } from './klang.js';
import { regen, GLSL_RINGE } from './regen.js';
import { menue, ladung, BLICK } from './start.js';
import { aktionen } from './aktionen.js';
import { radio } from './radio.js';
import { tramabstand } from './tramabstand.js';
import { schlank } from './schlank.js';
import { winterlicht } from './winterlicht.js';
import { handy } from './handy.js';
import { einstieg } from './einstieg.js';
import { NAME as RAUMNAME } from './waren.js';
import { figur } from './figur.js';
import { flur, TUER_GLSL } from './flur.js'; import { wegfuehrung } from './wegfuehrung.js';
import { tuergang, stufen as tritte } from './tuergang.js'; import * as Stiegen from './stiegen.js';
import { OhneLoch, vonVorn, kannLoch } from './ohneloch.js';
import { eingaben } from './eingaben.js';
import { auftraege } from './auftraege.js';
import { rennen } from './rennen.js';
import { sparen } from './sparen.js';
import { heute } from './heute.js';
import { schwimmen } from './schwimmen.js';
import { einstieg as steigwerk } from './aufsteigen.js';
import { brunnenwelt } from './brunnen.js';
import { arbeitswelt } from './arbeitswelt.js';
import { geldbeutel, franken } from './geld.js';
import { Schatten } from './schatten.js';
import { buehne } from './seenacht.js';
import { SPOST, SREIHE } from './seenachtregeln.js';
import { POST as UPOST, REIHE as UREIHE } from './uhrregeln.js';
import { POST as TPOST, REIHE as TREIHE } from './tramregeln.js';
import { POST as ZPOST, REIHE as ZREIHE, DREI as ZDREI } from './zimmerregeln.js';
import { POST as FPOST, REIHE as FREIHE } from './uferregeln.js';
import { POST as WPOST, REIHE as WREIHE } from './waschregeln.js';
import { POST as LPOST, REIHE as LREIHE } from './leuregeln.js';
import { POST as GPOST, REIHE as GREIHE } from './fundregeln.js';
import { POST as APOST, offen as alleOffen } from './zaemeregeln.js';
import { START as AUF_START, NAME as AUF_NAME } from './auftrag.js';
import { Sicht } from './sicht.js';
import { regler } from './stufen.js';
import * as Ferne from './ferne.js';
import { Buendel } from './buendel.js';
import * as Enger from './enger.js';
import { auspacken } from './auspacken.js';
import { oeffne, nimm } from './vorrat.js';
import { inhalt, netz, auffuellen, BEETE } from './boden.js';
import { anzeige, leistungstest } from './messung.js'; import { admin, adminAn, adminGleich } from './admin.js'; let adm = null, admDa; const admKommt = new Promise(r => admDa = r);
import { setzeTag } from './tageslauf.js';
import { facadeVertexPars, facadeNormal, facadeFragPars } from './facade.js';

const $ = id => document.getElementById(id);
const mobile = matchMedia('(pointer:coarse)').matches;
const V3 = THREE.Vector3, rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);

// ---------- Laden ----------
let got = 0; const TOTAL = 40e6;
// Was erst später gebraucht wird, holt der Browser schon, während die ersten Teile gebaut werden
const vorab = {}; const voraus = l => { for (const n of l) (vorab[n] = gz(n)).catch(() => { }); };
async function gz(url, zeile) { // gzip als Base64-Text. Manche Dateien enthalten mehrere Teile, je Zeile einen
  if (!zeile && vorab[url]) { const v = vorab[url]; delete vorab[url]; return v; }
  const t = (await load(url, 'text')).split('\n')[zeile || 0]; let u; if (Uint8Array.fromBase64) u = Uint8Array.fromBase64(t); else { const a = atob(t); u = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); }
  if (u[0] !== 31 || u[1] !== 139) return u; // schon fertig gepackt, etwa ein Bild
  return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
async function load(url, type) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  const rd = r.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; got += value.length; if (!ready) ladung(Math.min(1, got / TOTAL) * .5); }
  if (type === 'json') return JSON.parse(await new Blob(parts).text());
  if (type === 'text') return new Blob(parts).text();
  if (type === 'blob') return new Blob(parts);
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
}
async function pixels(url) {
  const bmp = await createImageBitmap(await load(url, 'blob'), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const c = new OffscreenCanvas(bmp.width, bmp.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bmp, 0, 0);
  return x.getImageData(0, 0, bmp.width, bmp.height);
}
// Zuerst kommt jedes Bild in halber Grösse, damit das Spiel rasch startet. Am Computer folgen danach die vollen.
const gross = [];
async function klein(url, o = {}) { const t = await tex('data/klein/' + url.replace(/\//g, '_'), o); if (!mobile) gross.push([t, 'data/' + url, o]); return t; }
async function schaerfen() { for (const [t, url, o] of gross.splice(0)) try { const g = await tex(url, { ...o, still: 1 }); const s = [t.wrapS, t.wrapT]; t.dispose(); t.image = g.image; [t.wrapS, t.wrapT] = s; t.needsUpdate = true; await naechstesBild(); } catch (e) { console.warn('Bild bleibt klein:', url, e.message); } }
/** Wartet das nächste Bild ab. Beim Laden dürfen alle zugleich weiter; im Spiel stellen sich die Arbeiten im Hintergrund an, und je Bild kommt nur dran, was in wenige Millisekunden passt */
const reihe = []; const kanal = new MessageChannel(); /* gibt ohne Wartezeit zurück, setTimeout wartet mindestens 4 ms */ let reiheLaeuft = false, reiheZeit = 0;
const naechstesBild = () => new Promise(r => { reihe.push(r); if (!reiheLaeuft) reiheWeiter(); });
function reiheWeiter() {
  reiheLaeuft = true; let los = false; const dran = () => { if (los) return; los = true; if (!window.__ready) { reiheLaeuft = false; for (const r of reihe.splice(0)) r(); return; }
    const t = performance.now(), seit = t - reiheZeit, frei = ctl.menu ? Math.max(8, Math.min(40, seit * .4)) : Math.max(3, Math.min(25, seit * .2)) /* ein Fünftel der Zeit, im Menü mehr */, naechster = () => { if (!reihe.length) reiheLaeuft = false; else if (performance.now() - t > frei) reiheWeiter(); else { reihe.shift()(); kanal.port2.postMessage(0); } }; kanal.port1.onmessage = naechster; reiheZeit = t; naechster(); };
  requestAnimationFrame(() => setTimeout(dran, 0)); setTimeout(dran, 50); // auch im verdeckten Fenster geht es weiter
}
async function tex(url, o = {}) {
  const b = url instanceof Blob ? url : await load(url, 'blob');
  const opt = { imageOrientation: o.flip === false ? 'none' : 'flipY', colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
  const t = new THREE.Texture(await createImageBitmap(b, opt)); t.flipY = false;
  t.colorSpace = o.raw ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t;
}

// ---------- Szene ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance', logarithmicDepthBuffer: false }); renderer.debug.checkShaderErrors = /[?&]frisch\b|localhost|127\.0/.test(location.href); /* das Nachfragen hält das Bild an */
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(62, 1, .25, 16000);
scene.fog = new THREE.FogExp2(0xb8c8d8, .00016);
const sun = new THREE.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.bias = -.0004; sun.shadow.normalBias = .25;
const hemi = new THREE.HemisphereLight(0xcfe0ff, 0x6b6255, 1); scene.add(sun, sun.target, hemi);
const sky = new Sky(); sky.scale.setScalar(15000); sky.material.uniforms.turbidity.value = 3.2; sky.material.uniforms.rayleigh.value = 1.3; sky.material.uniforms.mieCoefficient.value = .004; sky.material.uniforms.mieDirectionalG.value = .8; scene.add(sky);
const U = { tRand: { value: null }, uRand: { value: new THREE.Vector4(0, 0, 1, 1) }, uRandDa: { value: 0 }, uNight: { value: 0 }, uTag: { value: new THREE.Vector3(12, .3, .6) }, uTime: { value: 0 }, uNass: { value: 0 }, uRegen: { value: 0 }, uMorgen: { value: 0 }, uTrueb: { value: 0 }, uNebel: { value: 0 }, uBlitz: { value: 0 }, uWinter: { value: WETTER }, tLicht: { value: null }, uLM: { value: new THREE.Vector4(768, 1024, 1 / 1536, 1 / 2048) }, tMaske: { value: null }, tUferG: { value: null }, uTor: { value: new THREE.Vector4() }, uTorB: { value: new THREE.Vector4() }, uSicht: { value: new THREE.Vector4() }, uSsr: { value: 1 } };
sky.material.uniforms.uNight = U.uNight;
for (const k of ['uTime', 'uMorgen', 'uNebel', 'uBlitz']) sky.material.uniforms[k] = U[k]; sky.material.uniforms.uRegen = U.uTrueb;
sky.material.fragmentShader = 'uniform float uNight,uTime,uRegen,uMorgen,uNebel,uBlitz;\n' + `float sh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh(i),sh(i+vec2(1,0)),f.x),mix(sh(i+vec2(0,1)),sh(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*sn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}\n` + sky.material.fragmentShader.replace('gl_FragColor = vec4( retColor, 1.0 );', `
${STIL.GLSL_HIMMEL}
  vec3 nh=mix(vec3(.10,.085,.10),vec3(.010,.020,.055),smoothstep(-.02,.35,direction.y)); { vec3 md=normalize(vec3(.4,.50,.5)); float mz=dot(direction,md); vec2 mq=(direction-md*mz).xz*52.; float sch=smoothstep(.999800,.999835,mz); nh+=sch*vec3(2.6,2.7,2.9)*(.62+.38*sn(mq*2.2+3.))+vec3(.10,.13,.22)*pow(max(mz,0.),260.)*.9+vec3(.03,.04,.07)*pow(max(mz,0.),18.); if(direction.y>.004){ vec2 q=direction.xz/(direction.y+.21)*1.02+uTime*.0030; float d=smoothstep(.50,.66,fb(q*.92+fb(q*1.2)*.62)); nh=mix(nh,vec3(.034,.038,.062)+vec3(.05,.06,.09)*pow(max(mz,0.),9.),d*.75*(1.-sch*.4)); } } nh=mix(nh,mix(vec3(.085,.072,.075),vec3(.034,.036,.050),smoothstep(-.02,.5,direction.y)),uRegen);
  gl_FragColor=vec4(mix(retColor,nh+vec3(.75,.85,1.)*smoothstep(.9972,1.,sh(floor(direction.xz/(direction.y+.35)*260.)))*step(.05,direction.y)*.8*smoothstep(.85,1.,uNight)*(1.-uRegen)*(1.-uNebel),uNight*.94*(1.-.75*uNebel))+vec3(.62,.68,1.)*uBlitz*uNight*(.12+.5*exp(-max(direction.y,0.)*3.)),1.);`);
const GL_N = /* glsl */`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;

const bild = new Bild(renderer, scene, cam, mobile); bild.taa = !/[?&]taa=0/.test(location.search);
let C, buf, walk, block, near = new Map(), tiles = [], ready = false, routes = [], trams, treeMats = [];
const arr = (T, r) => new T(buf, r[0], r[1]); let baumL = null; const baumListe = () => baumL ??= arr(Float32Array, C.trees).slice(); /* eigenes Exemplar, damit der grosse Puffer weg darf */
const W = 1536, H = 2048;
// Karte: x = Ost - 2683328, z = -(Nord - 1247424), y = Höhe - 400
const en = (e, n) => [e - 2683328, -(n - 1247424)];
// Feine Höhen an Treppen und Mauern, gleich gerechnet wie `stufe` im Spielkern
let flick = null; const stufen = new Map();
function stufe(p, f, k) {
  const u = f * 4 + .5, v = k * 4 + .5, i = Math.min(4, Math.floor(u)), j = Math.min(4, Math.floor(v)), q = j * 6 + i, a = p[q], b = p[q + 1], c = p[q + 6], d = p[q + 7]; f = u - i; k = v - j;
  return (Math.max(a, b, c, d) - Math.min(a, b, c, d) > 40 ? k < .5 ? f < .5 ? a : b : f < .5 ? c : d : (a * (1 - f) + b * f) * (1 - k) + (c * (1 - f) + d * f) * k) / 100 - 10;
}
let unterlage = null, seeHoehe = null, gebiet = null, gebietDa = null, lebenDort = null; // Enge und Wollishofen (gebiet.js), kommt nach dem Start
function groundAt(x, z) { // bilinear, null = Wasser oder ausserhalb
  if (z > H / 2 - .5 || x < -W / 2 + .5) return gebiet ? gebiet.hoehe(x, z) : null; const u = x + W / 2 - .5, v = H / 2 - z - .5, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= W - 1 || j >= H - 1) return null;
  const g = (a, b) => walk[b * W + a], f = u - i, k = v - j, a = g(i, j), b = g(i + 1, j), c = g(i, j + 1), d = g(i + 1, j + 1); if (!a || !b || !c || !d) return null;
  if (flick) { const n = j * W + i; if (flick[n >> 3] >> (n & 7) & 1) return stufe(stufen.get(n), f, k); }
  return ((a * (1 - f) + b * f) * (1 - k) + (c * (1 - f) + d * f) * k) / 100 - 10;
}
// Feste Dinge in 25 cm, ein Bit je Feld (kollision/kollision.py). fein0 bleibt, wie es geladen wurde; fein ändert sich mit Fahrzeugen und Türen
let fein = null, fein0 = null, block0 = null, feinP = 0;
const feinSetze = (n, v) => { const b = 1 << (n & 7), q = n >> 3; if (v < 0) v = fein0[q] & b; v ? fein[q] |= b : fein[q] &= ~b; new Uint8Array(kern.k.memory.buffer, feinP + q, 1)[0] = fein[q]; };
/** Ein Feld von 50 cm ändern: 0 öffnet auch Wände, sonst gilt wieder das Geladene */
const setzeBlock = (i, v) => { if (!kern) return; kern.k.kern_setze_block(kern.stadt, i, v); if (!fein || i < 0 || i >= block.length) return; const a = (i % (W * 2)) * 2, j = (i / (W * 2) | 0) * 2; for (const k of [0, 1, W * 4, W * 4 + 1]) feinSetze(j * W * 4 + a + k, v > 200 ? (block0[i >> 3] >> (i & 7) & 1 ? -1 : 1) : block0[i >> 3] >> (i & 7) & 1 ? 0 : -1); };
const setzeHoehe = (i, v, zurueck) => { kern.k.kern_setze_hoehe(kern.stadt, i, v); if (flick) for (const n of [i, i - 1, i - W, i - W - 1]) if (stufen.has(n)) { kern.k.kern_flick(kern.stadt, n, zurueck ? 1 : 0); if (zurueck) flick[n >> 3] |= 1 << (n & 7); else flick[n >> 3] &= ~(1 << (n & 7)); } };
let arb = null; // Kehrichtwagen und Dreiräder, siehe arbeiter.js
const blocked = (x, z) => { if (arb !== null && arb.fest(x, z)) return true; if (z > H / 2 || x < -W / 2) return gebiet ? gebiet.fest(x, z) : true; if (fein) { const i = Math.floor((x + W / 2) * 4), j = Math.floor((H / 2 - z) * 4), n = j * W * 4 + i; return i < 0 || j < 0 || i >= W * 4 || j >= H * 4 || (fein[n >> 3] >> (n & 7) & 1) === 1; } const i = Math.floor((x + W / 2) * 2), j = Math.floor((H / 2 - z) * 2); return i < 0 || j < 0 || i >= W * 2 || j >= H * 2 || block[j * W * 2 + i] > 200; };
// Zweite Ebene (unter Brücken, am Schanzengraben): welche gilt, entscheidet die Höhe der Füsse
let hb = null, zug = null, tief = null, wege = [], schere = null, haus = null, torweg = null, torDecke = null;
const aussen = (x, z) => gebiet && (z > H / 2 || x < -W / 2), bodenBei = (x, z, y) => aussen(x, z) ? gebiet.bodenBei(x, z, y) : tief ? tief.boden(x, z, y) : groundAt(x, z), festBei = (x, z, y) => aussen(x, z) ? gebiet.festBei(x, z, y) : tief ? tief.fest(x, z, y) : blocked(x, z);
const free = (x, z) => { if (z > H / 2 - 3 || x < -W / 2 + 3) { for (let a = -1.5; a <= 1.5; a += .5) for (let b = -1.5; b <= 1.5; b += .5) if (blocked(x + a, z + b)) return false; return groundAt(x, z) !== null; } for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const i = Math.floor((x + a + W / 2) * 2), j = Math.floor((H / 2 - z - b) * 2); if (i < 0 || j < 0 || i >= W * 2 || j >= H * 2 || block[j * W * 2 + i]) return false; } const t = C && baumListe(); for (let i = 0; t && i < t.length; i += 6) if (Math.hypot(t[i] - x, t[i + 2] - z) < Math.max(1.2, t[i + 3] < 11 ? t[i + 4] + 1 : 1.2)) return false; return groundAt(x, z) !== null; };

function tileMaterial(shared, base, xf) {
  const m = new THREE.MeshStandardMaterial({ roughness: .93, metalness: 0, side: THREE.DoubleSide });
  m.userData.u = { tMap: { value: base }, uXf: { value: xf } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u, shared, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float flag;varying float vFl;varying vec3 vW;varying vec3 vWN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFl=flag;vW=(modelMatrix*vec4(position,1.)).xyz;vWN=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFl;varying vec3 vW;varying vec3 vWN;uniform sampler2D tMap,tSurf,tGround,tZieg;uniform vec3 uXf;uniform float uNight,uNass;uniform vec4 uKapp[3];uniform vec2 uKappL[3];' + GL_N + STIL.GLSL_DACH)
      .replace('#include <map_fragment>', /* glsl */`
      for(int i=0;i<3;i++){vec2 r=vW.xz-uKapp[i].xy,n=uKapp[i].zw;float w=dot(r,n),u=dot(r,vec2(n.y,-n.x));if(w>-.45&&w<3.&&abs(u-uKappL[i].x*.5)<uKappL[i].x*.5+.05&&vW.y<uKappL[i].y)discard;}
      // Farbe aus dem Farbplan, aus dem Luftbild kommen nur Helligkeitsunterschiede (Kamine, Fenster, Flecken)
      vec2 en=vec2(vW.x+768.,1024.-vW.z),tq=(en-uXf.xy)/uXf.z; vec3 a=texture2D(tMap,tq).rgb; float la=dot(a,vec3(.333)),lb=dot(textureLod(tMap,tq,6.).rgb,vec3(.333)),fl=clamp(la/max(lb,.03),.45,1.5);
      float px=max(fwidth(en.x),fwidth(en.y)),h=fract(vFl/256.+.002),h2=fract(h*37.);
      vec2 sl=normalize(vWN.xz+1e-5); float steep=clamp(length(vWN.xz)/max(vWN.y,.2),0.,3.);
      vec3 z=(vFl>999.5?dachArt(vFl-1000.):ziegelTon(h))*(.92+.16*h2); float gr=vn(en*.16)*.6+vn(en*.9)*.4; z=mix(z,z*vec3(.72,.76,.66),smoothstep(.55,.85,gr)*.55);
      float t=dot(vW.xz,sl)*sqrt(1.+steep*steep),r=dot(vW.xz,vec2(-sl.y,sl.x)); float ro=floor(t/.34),nah=1.-smoothstep(.05,.22,px),mit=1.-smoothstep(.2,.6,px);
      vec2 zf=vec2(r/.24+.5*mod(ro,2.),t/.34); vec2 zg=fract(zf); z*=mix(1.,.80+.40*h21(floor(zf)),mit*.8); z*=mix(1.,(1.-.42*smoothstep(.80,.98,zg.y))*(1.-.30*smoothstep(.36,.5,abs(zg.x-.5)))*(1.06-.16*zg.y),nah);
      z*=1.+.10*(vn(vec2(r*.8,t*.12))-.5); z*=mix(1.,fl,.42);
      vec3 f=flachTon(h2)*(.88+.24*vn(en*.5))*mix(1.,.75+.5*vn(en*9.),1.-smoothstep(.03,.12,px)); f*=mix(1.,fl,.55);
      vec3 s=mix(a,vec3(la)*vec3(1.05,.98,.92),.5)*1.15;
      a=mix(mix(f,z,smoothstep(.14,.22,steep)),s,vFl>999.5?0.:smoothstep(2.0,2.5,steep));
      diffuseColor.rgb=a*(1.-.35*uNass);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.42,uNass);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.62,.30)*uNight*.05;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif(dot(vWN,cameraPosition-vW)<0.)diffuseColor.rgb=vec3(.115,.070,.045)*(.75+.5*vn(vec2(dot(vW.xz,vec2(.7,.71))*9.,vW.y*1.3)));');
  };
  m.customProgramCacheKey = () => 'tile'; return kannLoch(m, 'kapp');
}
function wallMaterial(tRuns) {
  const m = new THREE.MeshStandardMaterial({ roughness: .9, metalness: 0, side: THREE.FrontSide, shadowSide: THREE.DoubleSide, emissive: 0xffffff });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { tRuns: { value: tRuns } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + facadeVertexPars).replace('#include <beginnormal_vertex>', facadeNormal)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + facadeFragPars + TUER_GLSL)
      .replace('#include <map_fragment>', 'offneTuere(vW);facade();diffuseColor.rgb=fC;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=fR;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(dot(fN,fN)>0.)normal=normalize(normal+(viewMatrix*vec4(-sin(vR1.z)*fN.x,fN.y,-cos(vR1.z)*fN.x,0.)).xyz);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance=fE*1.0+fC*uNight*(vec3(1.,.66,.38)*.095+1.1*lichtBei(vW,vec3(cos(vR1.z),0.,-sin(vR1.z)),1.));');
  };
  m.customProgramCacheKey = () => 'wand'; return kannLoch(m, 'tuer');
}
function add(g, m, cast = false, recv = true) { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; scene.add(o); return o; }
function sektoren(g, m, f = 1, n = 20) { // grosses Netz in Winkelsektoren teilen
  const p = g.attributes.position, ix = g.index.array, L = Array.from({ length: n }, () => []); for (let i = 0; i < ix.length; i += 3) { const a = Math.atan2(p.getZ(ix[i]), p.getX(ix[i])); L[Math.min(n - 1, (a / 6.28319 + .5) * n | 0)].push(ix[i], ix[i + 1], ix[i + 2]); }
  for (const [nr, l] of L.entries()) { if (!l.length) continue; const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex(new THREE.BufferAttribute(new Uint32Array(l), 1)); let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (const i of l) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    o.boundingSphere = new THREE.Sphere(new V3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2); const q = add(o, m, false, false); q.scale.setScalar(f); sicht.sektor(q, nr); }
}
function soup(r) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(r instanceof Float32Array ? r : arr(Float32Array, r), 3)); g.computeVertexNormals(); return g; }
function sphere(g, r, y0, y1) { g.boundingSphere = new THREE.Sphere(new V3(0, (y0 + y1) / 2 * 100, 0), Math.hypot(r * 1.42, (y1 - y0) / 2 + 4) * 100); }

// ---------- Handgestaltete Abschnitte ----------
let bau, bauM; const vorlagen = {}, handbau = [];
const inPoly = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > z) !== (r[j + 1] > z) && x < (r[j] - r[i]) * (z - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
const inHaus = (x, z) => bau.haus.some(r => inPoly(r, x, z));
// Boden des ganzen Zentrums: je 128-m-Kachel und Belag ein Netz. Ecken und Dreiecke liegen als Differenzen in getrennten Bytes vor.
const randNetze = [];
// Feine Teile der Häuser von Hand sind weitab kleiner als ein Bildpunkt; Unterführungen sieht man nur von nahe. [Netz, x, z, Halbmesser, Weite bei Stufe Hoch]
const fernNetze = [], FEINTEILE = new Set(['gold', 'lack', 'gummi', 'stoff', 'eisen', 'stahl', 'holz', 'auslage', 'messing']);
// Randsteine, Stäbe und Linien sind aus 250 m schmaler als ein Bildpunkt
const feinNetze = [], FEIN = 250;
const bodenBauen = b => { const { B, liste } = inhalt(b); return liste.map(g => () => bodenNetz(netz(B, g))); };
/** Höfe und Winkel der Altstadt sind gepflastert, nicht geteert: Bögen im Quartier Rathaus, Reihen im Quartier Lindenhof. Nimmt diese Dreiecke aus g heraus und gibt sie je Belag zurück */
const HOFPFLASTER = { 11: 'bogen', 13: 'reihen' };
function altstadthoefe(g, ox, oz) {
  const P = g.attributes.position, I = g.index.array, L = {}, rest = []; for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2], art = HOFPFLASTER[quartierBei(ox + (P.getX(a) + P.getX(b) + P.getX(c)) / 384, oz + (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 384)]; (art ? L[art] ??= [] : rest).push(a, b, c); }
  if (rest.length === I.length) return []; const neu = l => new THREE.BufferAttribute(I.constructor.from(l), 1); g.setIndex(neu(rest));
  return Object.entries(L).map(([art, l]) => { const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(neu(l)); h.boundingSphere = g.boundingSphere.clone(); return [art, h]; });
}
function bodenNetz({ name, x, y, P, N, I, lo, hi, winkel, gefuellt, geschnitten, frei }) {
  let g = new THREE.BufferGeometry(); const ox = x * 256 + 128 - W / 2, oz = H / 2 - y * 256 - 128; if (!gefuellt) auffuellen(P, ox, oz);
  if (frei) { g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('winkel', new THREE.BufferAttribute(winkel, 1)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); } /* im eigenen Faden schon geschnitten */
  else { const ib = new THREE.InterleavedBuffer(P, 4); g.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0)); g.setAttribute('winkel', new THREE.InterleavedBufferAttribute(ib, 1, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N, 4), 3, 0, true)); } g.setIndex(new THREE.BufferAttribute(I, 1));
  g.boundingSphere = new THREE.Sphere(new V3(0, (lo + hi) / 2, 0), Math.hypot(128 * 1.42 * 128, (hi - lo) / 2 + 128));
  if (name === 'mauer') anheben(g, ox, oz); if (schere && !geschnitten) g = schere.boden(g, ox, oz, 128, [['winkel', 1], ['normal', 3]], name === 'mauer');
  const kies = ['rand', 'stab', 'mauer', 'treppe', 'rasen'].includes(name) ? null : platzAbtrennen(g, ox, oz);
  if (kies) { const k = add(kies, bauM.belag.platzkies); k.scale.setScalar(1 / 128); k.position.set(ox, 30, oz); sicht.netz(k, ox - 128, oz - 128, ox + 128, oz + 128, 't'); }
  if (name === 'hof') for (const [art, l] of altstadthoefe(g, ox, oz)) { const k = add(l, bauM.belag[art]); k.scale.setScalar(1 / 128); k.position.set(ox, 30, oz); sicht.netz(k, ox - 128, oz - 128, ox + 128, oz + 128, 't'); }
  const o = add(g, bauM.belag[name], name === 'mauer' || name === 'stab'); o.scale.setScalar(1 / 128); o.position.set(ox, 30, oz); if (name === 'rand' || name === 'stab') randNetze.push(o); if (['rand', 'stab', 'bord', 'gelb'].includes(name)) feinNetze.push([o, ox, oz, 128]); sicht.netz(o, ox - 128, oz - 128, ox + 128, oz + 128, name === 'stab' || name === 'mauer' ? 'h' : 't');
}
/** Entpackt in einem eigenen Faden und stellt je Bild nur so viele Netze auf, wie in 4 ms passen. Ohne Worker (gesperrt oder alt): hier, in Stücken */
async function bodenNebenher(b) {
  let w; try { w = new Worker(new URL('./boden.js', import.meta.url), { type: 'module' }); } catch { }
  const da = []; let n = -1, ruf = null, tot = !w; const weck = () => { ruf?.(); ruf = null; };
  if (w) { w.onmessage = e => { if (typeof e.data === 'number') n = e.data; else da.push(e.data); weck(); }; w.onerror = e => { e.preventDefault?.(); tot = true; weck(); }; const k = b.slice(); w.postMessage({ b: k.buffer, schnitt: schere?.daten }, [k.buffer]); await new Promise(r => { ruf = r; setTimeout(r, 6000); }); if (n < 0) { tot = true; w.terminate(); } }
  if (!tot) { let t = performance.now(); for (let i = 0; i < n; i++) { while (!da.length && !tot) await new Promise(r => ruf = r); if (tot) throw new Error('Boden unterbrochen'); bodenNetz(da.shift()); if (performance.now() - t > 4) { await naechstesBild(); t = performance.now(); } } w.terminate(); return; }
  let t = performance.now(); for (const f of bodenBauen(b)) { f(); if (performance.now() - t > 5) { await naechstesBild(); t = performance.now(); } }
}
/** Boden ausserhalb des Startgebiets: lädt, während man schon spielt, und baut sich Stück für Stück auf */
/** Treppen an Geländestufen, wo ein Gehweg eingezeichnet ist (stiegen.js) */
function stiege(T) { const oben = Stiegen.lege(T, { boden: groundAt, setze: (x, z, y) => { const i = Math.floor(H / 2 - z) * W + Math.floor(x + W / 2), v = Math.round((y + 10) * 100); walk[i] = v; setzeHoehe(i, v); }, oeffne: (x, z) => { const i = Math.floor((H / 2 - z) * 2) * W * 2 + Math.floor((x + W / 2) * 2); block[i] = 0; setzeBlock(i, 0); } }); if (oben === null) return null; const o = add(Stiegen.netz(T, oben), stiege.m ??= Object.assign(bauM.werkstein.clone(), { side: THREE.DoubleSide, onBeforeCompile: bauM.werkstein.onBeforeCompile, customProgramCacheKey: bauM.werkstein.customProgramCacheKey }), true); o.name = 'Stiege'; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; sicht.netz(o, b.min.x, b.min.z, b.max.x, b.max.z, 'h'); return oben; }
/** Undurchsichtiges von vorne nach hinten, Wände ohne Löcher (ohneloch.js) */ renderer.setOpaqueSort(vonVorn); let ohneLoch = null;
/** Ist alles da, entstehen nebenher die einfacheren Formen für die Ferne (ferne.js): erst die grossen Häuser, dann Züge und Fahrzeuge, dann der Boden */
const fernListe = () => { const L = new Set(handbau); for (const o of scene.children) if (o.isMesh && o.castShadow && !o.isInstancedMesh && !o.isBatchedMesh && (o.geometry.index?.count ?? o.geometry.attributes.position?.count) > 15000 && !o.geometry.attributes.winkel && !o.geometry.attributes.fuv && !o.geometry.attributes.flag) L.add(o); return L; }; // Häuser, Brücken, Bahnhof: was viel wiegt und stehen bleibt
async function ferneFormen() { const vor = /[?&]formen\b/.test(location.href); if (!vor) await uebersetzen(); Ferne.ruhe(() => !!probe); while (!volk || !zug || !handbau.length) await new Promise(r => setTimeout(r, 1000)); size(); const t = performance.now(); for (const o of fernListe()) { await Ferne.netz(o); if (o.userData.ferne) await naechstesBild(); } await zug.vereinfache(); await volk.vereinfache(); for (const o of scene.children.filter(o => o.isMesh && o.geometry.attributes.winkel)) { await Ferne.netz(o, true); if (o.userData.ferne) await naechstesBild(); } ferneFormen.ms = performance.now() - t; if (vor) window.__formen = await Ferne.alles(); Ferne.aufraeumen(); }
if (mobile) renderer.domElement.addEventListener('webglcontextrestored', () => location.reload()); // Hat das Gerät die Grafik verworfen, ist neu laden sicherer als eine halbe Stadt
/** Danach braucht die Stadt weniger Speicher (schlank.js): zuerst, was keine einfacheren Formen bekommt, dann der Rest, später auch neue Kacheln */
async function schlankMachen() { const w = { frei: mobile, warte: naechstesBild, formen: Ferne.formen }, l = alles => { const L = []; scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isBatchedMesh && !o.isSkinnedMesh && !buendel.drin.has(o) && !o.userData.istBuendel && (alles || !o.geometry.index)) L.push(o); }); return L; }; const S = schlankMachen.stand = []; { const vor = /[?&]formen\b/.test(location.href); if (vor) Ferne.eilig(true); else Ferne.liefere(() => gz('data/formen.txt')); size(); for (const o of fernListe()) { await Ferne.netz(o, false, !vor); if (o.userData.ferne) await naechstesBild(); } if (!vor) for (const o of scene.children.filter(o => o.isMesh && o.geometry.attributes.winkel)) { await Ferne.netz(o, true, true); if (o.userData.ferne) await naechstesBild(); } schlankMachen.fern = performance.now(); } { const fern = new Set(fernListe()); await buendel.sammle(o => !(fern.has(o) || o.geometry.attributes.winkel) || !Ferne.offen(o)); geladen.buendel = true; } S.push(await schlank(l(false), w)); geladen.schlank = true; await ferneFormen(); await buendel.sammle(); baumListe(); buf = null; for (; ;) { await buendel.sammle(); const r = await schlank(l(true), w); if (r.vorher) S.push(r); await new Promise(r => setTimeout(r, 20000)); } }
let ganz = null; const bodenRest = () => ganz ??= orteBauen().then(() => gz('data/boden1.txt')).then(async b => { await bodenNebenher(b); for (const T of Stiegen.STIEGEN) stiege(T); ruhen(); ganz.da = true; gebietLaden(); schlankMachen(); }).catch(e => { ganz = null; throw e; });
const imStart = o => o[5] ? false : Math.hypot(...en(o[1], o[2]).map((v, i) => v - [87, 210][i])) < 210;
async function abschnittLaden() {
  const t = {}, l = TEX.flatMap(n => [[n + '_f', 0], [n + '_n', 1]]), [h, st, ...kir] = await Promise.all([gz('data/bau/haeuser.txt'), gz('data/bau/strasse.txt'), ...['gross', 'frau', 'peter', 'zeiger'].map(n => gz(`data/bau/kirche_${n}.txt`)), ...l.map(async ([n, raw]) => { const x = t[n] = await klein(`tex/${n}.webp`, { raw }); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; })]);
  bauM = materialien(U, t); for (const g of [h, st, ...kir.slice(0, 4)]) { const f = fuege(await lese(g.buffer), bauM); Object.assign(vorlagen, f.vorlagen); for (const o of f.netze) { scene.add(o); handbau.push(o); } }
}
// Turmuhren: goldene Zeiger, sie zeigen die Uhrzeit der Spielwelt
const zeiger = [];
let uhrenListe = [], peterNach = 0; // Minuten, um die St. Peter falsch geht: «D verloreni Minute»
function uhrenBauen(liste) {
  uhrenListe = liste;
  for (const q of liste) for (const art of ['h', 'm']) {
    const a = new THREE.Group(), b = new THREE.Group(); a.position.set(...q.p); a.rotation.y = q.r; b.position.z = art === 'm' ? .1 : 0; a.add(b);
    for (const v of vorlagen[q.k + '_' + art]) { const m = v.clone(); m.rotation.x = Math.PI / 2; b.add(m); } scene.add(a); zeiger.push([b, art, q.k]);
  }
}
/** Der grosse Zeiger von St. Peter springt von Minute zu Minute, wie in Wirklichkeit */
const uhrzeit = h => { for (const [b, art, k] of zeiger) { let u = h; if (k === 'peter') { u = (h * 60 + peterNach) / 60; if (peterNach === Math.round(peterNach)) u = Math.floor(u * 60 + 1e-4) / 60; u += 24; } b.rotation.z = -Math.PI * 2 * (art === 'm' ? u % 1 : u % 12 / 12); } };
// Spielkern (Rust als WebAssembly): dieselben Bewegungsregeln laufen später auf dem Server und auf anderen Plattformen.
let kern = null, stegT = null;
async function kernLaden() {
  try {
    const { instance: { exports: k } } = await WebAssembly.instantiate(await gz('data/kern.txt')), h = k.kern_speicher(W * H * 2), b = k.kern_speicher(W * H * 4);
    new Uint8Array(k.memory.buffer, h, W * H * 2).set(new Uint8Array(walk.buffer)); new Uint8Array(k.memory.buffer, b, W * H * 4).set(block);
    const karte = k.kern_karte(W, H, h, b); { const d = await gz('data/fest.txt'); feinP = k.kern_speicher(d.length); new Uint8Array(k.memory.buffer, feinP, d.length).set(d); k.kern_fein(karte, feinP); fein0 = d; block0 = new Uint8Array(W * H / 2); for (let i = 0; i < block.length; i++) if (block[i] > 200) block0[i >> 3] |= 1 << (i & 7); fein = d.slice(); }
    { const d = await gz('data/stufen.txt'), m = new DataView(d.buffer, d.byteOffset).getUint32(0, true), nr = new Uint32Array(d.slice(4, 4 + m * 4).buffer), o = 4 + m * 4, h = new Uint16Array(m * 36); for (let i = 1; i < m; i++) nr[i] += nr[i - 1];
      for (let i = 0; i < m; i++) for (let j = 0, v = 0; j < 36; j++) { v = v + (d[o + j * m + i] | d[o + (j + 36) * m + i] << 8) & 65535; h[i * 36 + j] = v; }
      const p = k.kern_speicher(m * 76); new Uint32Array(k.memory.buffer, p, m).set(nr); new Uint16Array(k.memory.buffer, p + m * 4, m * 36).set(h); k.kern_stufen(karte, p, p + m * 4, m); k.kern_frei(p, m * 76);
      flick = new Uint8Array(W * H / 8); nr.forEach((n, i) => { flick[n >> 3] |= 1 << (n & 7); stufen.set(n, h.subarray(i * 36, i * 36 + 36)); }); }
    { const lagen = []; for (const datei of ['data/tief.txt', 'data/unten.txt']) { const d = await gz(datei); let n = new DataView(d.buffer, d.byteOffset).getUint32(0, true), nr = new Uint32Array(d.slice(4, 4 + n * 4).buffer), h = new Uint16Array(d.slice(4 + n * 4, 4 + n * 6).buffer), art = d.slice(4 + n * 6); for (let i = 1; i < n; i++) nr[i] += nr[i - 1]; if (datei === 'data/unten.txt' && stegT) { ({ nr, h, art } = stegebene(stegT, { nr, h, art }, W, H, blocked, treppenfelder(groundAt))); n = nr.length; }
      const p = k.kern_speicher(n * 7); new Uint32Array(k.memory.buffer, p, n).set(nr); new Uint16Array(k.memory.buffer, p + n * 4, n).set(h); new Uint8Array(k.memory.buffer, p + n * 6, n).set(art); k.kern_unten(karte, p, p + n * 4, p + n * 6, n); k.kern_frei(p, n * 7); lagen.push({ nr, h, art }); } tief = ebene({ lagen, W, H, groundAt, blocked }); }
    kern = { k, karte, stadt: karte, figur: k.kern_figur(), rest: 0, vor: new Float32Array(3), letzt: new V3(1e9, 0, 0) };
  } catch (e) { console.error('Spielkern nicht verfügbar, einfache Bewegung aktiv:', e.message); }
}
function gehe(dt, w, tasten) { // feste Schritte von 1/60 s, dazwischen wird das Bild interpoliert
  if (gebiet) kern.karte = gebiet.karteBei(pos.x, pos.z) || kern.stadt;
  const { k } = kern, f = new Float32Array(k.memory.buffer, kern.figur, 6), p = pos; if (!p.equals(kern.letzt)) { f.set([p.x, p.y - 1.7, p.z, 0, 0, 0]); kern.vor.set(f.subarray(0, 3)); kern.rest = 0; }
  const x = Math.round(w.x * 127), z = Math.round(w.z * 127); kern.rest += dt; const nd = fz ? fz.dingeUm(p.x, p.z, volk.ich.festNah || volk.fest, p.y - 1.7) : null; while (kern.rest >= 1 / 60) { kern.vor.set(f.subarray(0, 3)); nd ? k.kern_schritt_mit(kern.karte, kern.figur, x, z, tasten, nd[0], nd[1]) : k.kern_schritt(kern.karte, kern.figur, x, z, tasten); tuer?.halte(f); { const r = ug?.trage(f[0], f[1], f[2]); if (r && !tief.fest(f[0] + r[0] / 60, f[2] + r[2] / 60, f[1])) { f[0] += r[0] / 60; f[2] += r[2] / 60; } } kern.rest -= 1 / 60; }
  const a = kern.rest * 60, v = kern.vor; p.set(v[0] + (f[0] - v[0]) * a, v[1] + (f[1] - v[1]) * a + 1.7, v[2] + (f[2] - v[2]) * a); kern.letzt.copy(p); ctl.v.set(f[3], 0, f[5]); ctl.vy = f[4] > .5 || f[1] - (tuer?.boden(f[0], f[2]) ?? bodenBei(f[0], f[2], f[1]) ?? f[1]) > .12 ? f[4] : 0;
}
/** Berühmte Häuser kommen nach dem Start, die nächsten zuerst: Vor dem Menü würden sie jeden Start um mehrere Megabyte verlängern */
let orteBauen = async () => { }, orte_ = null; const nachgebaut = []; // was jedes Netz nach dem Laden braucht: Durchgänge öffnen, Sichtkarte
async function orteLaden(O) {
  const fern = o => Math.min(...o.ring.map(r => Math.hypot(r[0] - pos.x, r[1] - pos.z))), L = O.map(([n, o]) => [n, fern(o)]).sort((a, b) => a[1] - b[1]).map(([n]) => n); let i = 0;
  const einer = async () => { while (i < L.length) { const n = L[i++], f = await fuegeSanft(await lese((await gz(`data/bau/${n}.txt`)).buffer), bauM, luft); for (const o of f.netze) { for (const g of nachgebaut) g(o); o.updateMatrix(); o.matrixAutoUpdate = false; scene.add(o); handbau.push(o); await naechstesBild(); } schatten.dirty = true; } };
  await Promise.all([einer(), einer()]);
}
const aussen_ = {}; let gruen, nass, ton, sicht, ug, ugl, ugBauen = null; // der Untergrund des Bahnhofs entsteht nach dem Menü, vor den Zügen
let luftT = 0; const luft = async () => { if (window.__ready) { if (performance.now() - luftT > 4) { await naechstesBild(); luftT = performance.now(); } } else if (performance.now() - luftT > 40) { await new Promise(r => setTimeout(r, 0)); luftT = performance.now(); } }; // kurz Luft holen, damit das Menü beim Laden auf Klicks reagiert
const abschnitt = a => { ladung(a); return naechstesBild(); }; // Balken zeichnen lassen, bevor weitergerechnet wird
/** auslagen.txt enthält vier WebP-Bilder hintereinander: Auslagen, Wohnräume, Tiefe der Räume, Tiefe der Auslagen. Die Länge steht je im RIFF-Kopf */
async function bilderAus(url) {
  const a = await gz(url), b = a.buffer.slice(a.byteOffset, a.byteOffset + a.byteLength), v = new DataView(b), L = []; for (let o = 0; o + 12 < b.byteLength;) { const n = v.getUint32(o + 4, true) + 8; L.push(new Blob([new Uint8Array(b, o, n)], { type: 'image/webp' })); o += n + (n & 1); }
  return Promise.all(L.map(async q => { const t = new THREE.Texture(await createImageBitmap(q, { imageOrientation: 'flipY', colorSpaceConversion: 'none', premultiplyAlpha: 'none' })); t.flipY = false; t.needsUpdate = true; return t; }));
}
async function build() {
  setTimeout(() => voraus(['data/kern.txt', 'data/fest.txt', 'data/stufen.txt', 'data/tief.txt', 'data/unten.txt', 'data/trottoir.txt', 'data/gehwege.txt', 'data/wege.txt', 'data/quartiere.txt']), 0);
  const vr = oeffne(gz), hbRoh = gz('data/bahnhof.txt'), ugRoh = gz('data/untergrund.txt'), veloRoh = gz('data/velo.txt');
  const sz_ = gz('data/schrift.txt'), sb_ = tex('data/schrift.webp', { raw: true, flip: false });
  const [si_, vo_, nd_, nb_, nf_, nn_, wi_, uf_, ga_, gt_, au_, , mn_, mb_, ld_, lt_, bo_, abs, bj, j, p0, wp, bp, surf, gmap, farT, ...base] = await Promise.all([gz('data/sicht.txt'), gz('data/vogel.txt'), gz('data/natur.txt'), gz('data/baeume.txt'), tex('data/laub.webp', { flip: false }), tex('data/laub_n.webp', { flip: false, raw: true }), pixels('data/wiese.png'), tex('data/ufer.png', { raw: true, flip: false }), gz('data/gassen.txt'), gz('data/gassen_teile.txt'), bilderAus('data/auslagen.txt'), null, gz('data/menschen.txt'), null, gz('data/leben.txt'), gz('data/leben_teile.txt'), gz('data/boden0.txt'), abschnittLaden(), load('data/bau/bau.json', 'json'), load('data/stadt.json', 'json'), gz('data/stadt.txt'), pixels('data/walk.png'), pixels('data/block.png'),
    tex('data/surf.webp', { raw: 1, flip: false }), tex('data/ground.webp', { flip: false }), klein('far.webp'), ...Array.from({ length: 12 }, (_, i) => klein(`base_${i % 3}_${i / 3 | 0}.webp`))]);
  await vr?.liste; await abschnitt(.52); sicht = new Sicht(si_); streuen.sicht = sicht;
  const gassen = JSON.parse(new TextDecoder().decode(ga_)); for (const t of [au_[0], au_[1]]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = mobile ? 2 : 6; } for (const t of [au_[2], au_[3]]) { t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; } Object.assign(U, { tAusl: { value: au_[0] }, tAuslT: { value: au_[3] }, tStub: { value: au_[1] }, tStubT: { value: au_[2] } }); signs.daten = gassen; signs.satz = JSON.parse(new TextDecoder().decode(await sz_)); signs.tex = await sb_;
  C = j; bau = bj; bau.set = new Set(bj.weg);
  // Berühmte Häuser von Hand (bau/ort_*.py): je Ort ein Netz, die alten Wände und alles, was daran hing, fallen weg
  { const O = Object.entries(bj.orte || {}); for (const [, o] of O) { for (const w of o.weg) bau.set.add(w); bau.haus.push(...o.ring); }
    const neu = O.flatMap(([, o]) => o.ring), drin = q => neu.some(r => inPoly(r, q[0], q[2])); for (const k in gassen) if (Array.isArray(gassen[k]?.[0]) && !['entwurf', 'laden', 'fassade', 'hausfarbe'].includes(k)) gassen[k] = gassen[k].filter(q => !drin(q)); bau.neu = drin; bau.frei = (x, z) => O.some(([, o]) => o.frei?.some(f => Math.hypot(x - f[0], z - f[1]) < f[2])); C.baumscheibe = C.baumscheibe.filter(q => !bau.frei(q[0], q[2]));
    orteBauen = () => orte_ ??= orteLaden(O).catch(e => { orte_ = null; throw e; }); }
  hb = JSON.parse(new TextDecoder().decode(await hbRoh)); hb.lage = bahnhofLage(hb); for (const k of ['schilder', 'nase']) gassen[k] = gassen[k].filter(q => !inHaus(q[0], q[2]) && !hb.lage.drin(q[0], q[2], 1.5)); for (const k of ['stuetze', 'bench', 'street_lamp', 'fountain', 'waste_basket', 'traffic_signals', 'drinking_water', 'baumscheibe']) C[k] &&= C[k].filter(q => !hb.lage.drin(q[0], q[2], .5)); for (const k in gassen) if (Array.isArray(gassen[k]?.[0]) && !['entwurf', 'laden', 'fassade', 'hausfarbe'].includes(k)) gassen[k] = gassen[k].filter(q => !hb.lage.drin(q[0], q[2], 1)); C.rail = C.rail.flatMap(l => { const T = [[]]; for (let i = 0; i + 2 < l.length; i += 3) if (hb.lage.drin(l[i], l[i + 2], 1)) T.push([]); else T[T.length - 1].push(l[i], l[i + 1], l[i + 2]); return T.filter(t => t.length > 3); }); for (const k of ['bench', 'street_lamp', 'fountain', 'waste_basket', 'traffic_signals']) C[k] = C[k].filter(q => !inPoly(bau.weg_moebel, q[0], q[2])); buf = auspacken(p0, j.ablage); delete j.ablage;
  walk = new Uint16Array(W * H); for (let i = 0; i < W * H; i++) walk[i] = wp.data[i * 4] << 8 | wp.data[i * 4 + 1];
  stegT = ohneDamm(arr(Float32Array, C.jetty)); stegfeld(stegT, walk, W, H); stegT = stegT.slice();
  block = new Uint8Array(W * H * 4); for (let i = 0; i < block.length; i++) block[i] = bp.data[i * 4];
  await luft(); const shared = { tSurf: { value: surf }, tGround: { value: gmap }, tZieg: { value: bauM.ziegel.map }, uKapp: { value: [0, 1, 2].map(i => new THREE.Vector4(...(bau.kapp[i] || [0, -999, 1, 0]).slice(0, 4))) }, uKappL: { value: [0, 1, 2].map(i => new THREE.Vector2(bau.kapp[i]?.[4] || 0, bau.kapp[i]?.[5] ?? 999)) } };
  { const K = C.street_lamp.map(q => [q[0] + Math.cos(q[3]) * .65, q[1] + 5.9, q[2] - Math.sin(q[3]) * .65, 1.05]); for (const q of gassen.laterne) K.push([q[0] + Math.cos(q[3]) * .55, q[1] - .3, q[2] - Math.sin(q[3]) * .55, .95]); for (const q of bau.lampen) K.push([...q, 1.15]); K.push(...brueckenlampen(groundAt)); for (let i = K.length; i--;) if (hb.lage.drin(K[i][0], K[i][2])) K.splice(i, 1); { const l = (u, v, y, g) => { const [x, z] = hb.lage.welt(u, v); K.push([x, y, z, g]); }; for (const v of hb.PV) for (let u = 6; u < 272; u += 14) l(u, v, 14, .5); for (let u = -150; u < -30; u += 14) for (const v of [52, 64, 76]) l(u, v, 15, .5); for (let v = -6; v < 132; v += 12) l(-16, v, 14, .5); for (let v = 8; v < 42; v += 9) l(-96.8, v, 14, .5); for (let v = 90; v < 124; v += 9) l(-96.8, v, 13, .5); }
    const Lj = JSON.parse(new TextDecoder().decode(ld_)), kt = Lj.kette; for (const [a, b, c, d, e, f] of kt) for (const u of [.2, .5, .8]) K.push([a + (d - a) * u, b + (e - b) * u - .5, c + (f - c) * u, .30]);
    const seil = nimm('seil', () => seilleuchten({ strassen: [...C.roads.filter(r => r.length > 5), ...Lj.gang.map(l => [0, 0, ...l])], lampen: K.filter(q => q[3] > .5), block, groundAt }).filter(s => !hb.lage.quert([s[3], s[5]], [s[6], s[8]]))); await luft(); C.seil = seil; for (const q of seil) K.push([q[0], q[1], q[2], 1.1]);
    // Quais: Kandelaber an der Uferkante, abseits von Fahrbahn und Gleis
    const spur = [...Lj.fahrt.map(l => [l, 3]), ...C.tram.map(l => [l.pts || l, (l.pts || l).length % 3 ? 2 : 3])], raster = new Map(); for (const [l, st] of spur) for (let i = 0; i + 2 * st - 1 < l.length; i += st) { const q = [l[i], l[i + st - 1], l[i + st] - l[i], l[i + 2 * st - 1] - l[i + st - 1]], x1 = q[0] + q[2], z1 = q[1] + q[3]; for (let a = Math.floor((Math.min(q[0], x1) - 2.4) / 16); a <= Math.floor((Math.max(q[0], x1) + 2.4) / 16); a++) for (let b = Math.floor((Math.min(q[1], z1) - 2.4) / 16); b <= Math.floor((Math.max(q[1], z1) + 2.4) / 16); b++) { const k = a * 4096 + b; raster.get(k)?.push(q) ?? raster.set(k, [q]); } }
    const fern = (x, z) => !raster.get(Math.floor(x / 16) * 4096 + Math.floor(z / 16))?.some(([ax, az, ux, uz]) => { const t = Math.max(0, Math.min(1, ((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1))); return Math.hypot(ax + ux * t - x, az + uz * t - z) < 2.4; });
    const leer = (x, z) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (block[Math.floor((1024 - z) * 2 + b) * W * 2 + Math.floor((x + 768) * 2 + a)] > 200) return false; return true; };
    const quai = nimm('quai', () => quailampen({ ufer: C.waterpoly.flat(), lampen: K.filter(q => q[3] > .5), groundAt, frei: (x, z) => leer(x, z) && fern(x, z) }));
    for (const q of quai) { C.street_lamp.push(q); K.push([q[0] + Math.cos(q[3]) * .65, q[1] + 5.9, q[2] - Math.sin(q[3]) * .65, 1.1]); block[Math.floor((1024 - q[2]) * 2) * W * 2 + Math.floor((q[0] + 768) * 2)] = 220; } C.quai = quai.length;
    await luft(); // Gehwege, die noch dunkel sind
    C.trottoir = JSON.parse(new TextDecoder().decode(await gz('data/trottoir.txt'))); const stamm = baumListe(), baumfrei = (x, z) => { for (let i = 0; i < stamm.length; i += 6) if (Math.abs(stamm[i] - x) < 1.3 && Math.abs(stamm[i + 2] - z) < 1.3) return false; return true; };
    const tueren = [...gassen.tuer || [], ...gassen.ladentuer || []], tw = performance.now();
    const wegl = nimm('wegl', () => wegleuchten({ wege: C.trottoir, lampen: K.filter(q => q[3] > .5), groundAt, frei: (x, z) => leer(x, z) && fern(x, z) && !hb.lage.drin(x, z, 1) && baumfrei(x, z) && !tueren.some(q => Math.abs(q[0] - x) < 1.8 && Math.abs(q[2] - z) < 1.8) }));
    for (const q of wegl) { C.street_lamp.push(q); K.push([q[0] + Math.cos(q[3]) * .65, q[1] + 5.9, q[2] - Math.sin(q[3]) * .65, 1.1]); block[Math.floor((1024 - q[2]) * 2) * W * 2 + Math.floor((q[0] + 768) * 2)] = 220; } C.wegl = [wegl.length, Math.round(performance.now() - tw)];
    await luft(); scene.add(lichtpunkte(K.filter(q => q[3] > .5), U));
    U.tLicht.value = lichtkarte({ fertig: await vr?.licht, lampen: K, fenster: [...gassen.sims, ...gassen.front || []].map(q => [q[0], q[1] - 1.6, q[2], q[3], q[4]]), block, groundAt }); }
  await luft(); const sichtbar = o => { o.updateMatrixWorld(); const b = new THREE.Box3().setFromObject(o); sicht.netz(o, b.min.x, b.min.z, b.max.x, b.max.z, 'h'); if (FEINTEILE.has(o.name)) fernNetze.push([o, (b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2, Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2, 640]); }; nachgebaut.push(sichtbar); handbau.forEach(sichtbar);
  await abschnitt(.58); await kernLaden(); await abschnitt(.64); if (tief) { const d = JSON.parse(new TextDecoder().decode(await gz('data/wege.txt'))); wege = d.wege; wege.bruecken = d.bruecken; wege.tunnel = d.tunnel; schere = schnitt([...wege, ...alsWege(d.tunnel)], [...d.bruecken, ...mauerfrei()], [...uebergangsfelder(), ...ueberFelder(), ...Object.values(bau.orte || {}).flatMap(o => o.boden || []), ...hb.lage.bodenfelder, ...hb.lage.dreieckfelder(R => THREE.ShapeUtils.triangulateShape(R[0].map(p => new THREE.Vector2(...p)), R.slice(1).map(q => q.map(p => new THREE.Vector2(...p)))))]); await luft(); haus = JSON.parse(new TextDecoder().decode(await gz('data/durchgang.txt'))); torweg = imWeg(haus); torDecke = ueber(haus); sicht.verbinde(haus); sicht.verbinde(ueberSicht()); { const t = baumListe(); for (let i = 0; i < t.length; i += 6) if (imBand(t[i], t[i + 2], 1.8)) t[i + 1] = -400; else for (let r = .5; r < 6 && schere.drin(t[i], t[i + 2], .5); r += .5) for (let a = 0; a < 6.28; a += .5) { const x = t[i] + Math.cos(a) * r, z = t[i + 2] + Math.sin(a) * r, g = groundAt(x, z); if (g !== null && g > t[i + 1] - .3 && !schere.drin(x, z, .5)) { t[i] = x; t[i + 1] = g - .05; t[i + 2] = z; for (const [u, v] of [[0, 0], [.2, 0], [-.2, 0], [0, .2], [0, -.2]]) feinSetze(Math.floor((H / 2 - z - v) * 4) * W * 4 + Math.floor((x + u + W / 2) * 4), 1); break; } } } await luft(); const platz_ = (x, z) => Object.values(bau.orte || {}).some(o => (o.boden || []).some(b => inPoly(b.p.flat(), x, z))); for (const k of ['bench', 'waste_basket', 'street_lamp', 'drinking_water', 'traffic_signals']) C[k] = C[k]?.filter(q => k === 'street_lamp' && platz_(q[0], q[2]) || !schere.drin(q[0], q[2], .3) && !torweg(q[0], q[2])); for (const k of ['tuer', 'pfeiler', 'sims', 'sockel', 'ladentuer', 'laterne', 'stufe', 'tafel', 'postkarten', 'buchkiste', 'blumenstand', 'zeichen']) gassen[k] = gassen[k].filter(q => { if (k !== 'sims' && k !== 'sockel') return !torweg(q[0], q[2], k === 'tuer' ? .9 : .35, q[1]); const n = Math.ceil(q[4] / .5), a = q[3]; for (let i = 0; i <= n; i++) for (const w of [1]) { const t = (i / n - .5) * q[4]; if (torweg(q[0] + Math.cos(a) * t * w, q[2] - Math.sin(a) * t * w, 0, q[1])) return false; } return true; }); C.signs = C.signs.filter(q => !torweg(q[1], q[3], .2, q[2])); } uhrenBauen(bau.uhren || []);
  QU = ladeQuartiere(JSON.parse(new TextDecoder().decode(await gz('data/quartiere.txt')))); /* zuerst: Der Belag der Höfe hängt vom Quartier ab */ for (const f of bodenBauen(bo_)) { await luft(); f(); }
  // Dächer, Kacheln à 128 m. Der Hauptbahnhof kommt aus bahnhof.js, sein altes Modell fällt weg
  await luft(); const altHb = schnitt([], [], hb.lage.dachfelder);
  const dachRing = Object.values(bau.orte || {}).flatMap(o => (o.dach || []).map(([k, ...R]) => [k, R, Math.min(...R.flat().filter((_, i) => !(i & 1))), Math.max(...R.flat().filter((_, i) => !(i & 1)))]));
  // Dachart eines berühmten Hauses: Kennzahl ab 1000 an die Ecken seiner Dachflächen schreiben, unter 0: Dach entfällt
  const dachArten = t => { const p = arr(Int16Array, t.p).slice(), ix = arr(t.b ? Uint32Array : Uint16Array, t.i).slice(), ox = t.x * 128 + 64 - W / 2, oz = H / 2 - t.y * 128 - 64, L = dachRing.filter(q => q[3] > ox - 70 && q[2] < ox + 70); if (L.length) for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i] * 4, ix[i + 1] * 4, ix[i + 2] * 4], x = (p[a] + p[b] + p[c]) / 300 + ox, z = (p[a + 2] + p[b + 2] + p[c + 2]) / 300 + oz; for (const [k, R] of L) if (inPoly(R, x, z)) { if (k < 0) ix[i + 1] = ix[i + 2] = ix[i]; else p[a + 3] = p[b + 3] = p[c + 3] = k; } } return [p, ix]; };
  const dachStoff = []; // Dächer desselben Luftbilds teilen den Werkstoff, das genaue Bild aus der Nähe hat jede Kachel für sich
  for (const t of C.tiles) {
    await luft();
    const g = new THREE.BufferGeometry(), [ecken, ix] = dachArten(t), ib = new THREE.InterleavedBuffer(ecken, 4), nb = new THREE.InterleavedBuffer(arr(Int8Array, t.n), 4);
    g.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0)); g.setAttribute('flag', new THREE.InterleavedBufferAttribute(ib, 1, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(nb, 3, 0, true));
    g.setIndex(new THREE.BufferAttribute(ix, 1)); sphere(g, 72, ...t.h);
    const bx = t.x >> 2, by = t.y >> 2, xf = new V3(bx * 512, by * 512, 512), bt = base[by * 3 + bx], m = tileMaterial(shared, bt, xf), dm = dachStoff[by * 3 + bx] ??= tileMaterial(shared, bt, xf), o = add(altHb.netzGeo(g, .01, t.x * 128 + 64 - W / 2, 0, H / 2 - t.y * 128 - 64), dm, true);
    o.position.set(t.x * 128 + 64 - W / 2, 0, H / 2 - t.y * 128 - 64); o.scale.setScalar(.01); sicht.netz(o, o.position.x - 72, o.position.z - 72, o.position.x + 72, o.position.z + 72, 'h'); tiles.push({ ...t, o, m, dm, bt, bxf: xf, cx: o.position.x, cz: o.position.z });
  }
  // Fassaden
  const ru = arr(Float32Array, C.runs).slice(); for (let i = 2; i < ru.length; i += 8) ru[i] %= 16; for (const [i, v] of gassen.laden) ru[i * 8 + 2] = ru[i * 8 + 2] % 16 + 16 * (2 + v);
  for (const [i, st, f, s] of gassen.fassade || []) { ru[i * 8 + 2] = st + 16 * Math.floor(ru[i * 8 + 2] / 16); ru[i * 8 + 4] = f; if (s >= 0) ru[i * 8 + 3] = s; } // Bahnhofstrasse
  for (const [a, b, f] of gassen.hausfarbe || []) for (let i = a; i <= b; i++) ru[i * 8 + 4] = f; // Farben je Quartier (scripts/quartierhaus.py)
  /* Runde Hausecken (pipeline/rundungen.py): schmale Streifen tragen zusammen ein Fenstermuster, das der nächsten grossen Wand des Hauses */
  rund = JSON.parse(new TextDecoder().decode(await gz('data/rund.txt'))); const versatz = new Map(); for (let i = 0; i < rund.w.length; i += 4) versatz.set(rund.w[i], [rund.w[i + 2], rund.w[i + 3]]); runden(ru);
  const tr = new THREE.DataTexture(ru, 2048, C.nruns / 1024, THREE.RGBAFormat, THREE.FloatType); tr.needsUpdate = true; laeufe = tr;
  const wm = wallMaterial(tr); aussen_.shared = shared;
  const tore = haus && schnitt(alsSchnitt(haus)); if (tore) { const auf = o => { if (!['pflaster', 'platten', 'asphalt'].includes(o.name)) o.geometry = tore.netzGeo(o.geometry); }; nachgebaut.unshift(auf); handbau.forEach(auf); }
  for (const t of C.walls) {
    await luft();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(waendeKuerzen(arr(Int16Array, t.p), t.x * 256 + 128 - W / 2, H / 2 - t.y * 256 - 128, arr(Int16Array, t.u)), 4), 3, 0));
    g.setAttribute('fuv', new THREE.BufferAttribute(arr(Int16Array, t.u), 2)); g.setAttribute('run', new THREE.BufferAttribute(arr(Float32Array, t.r), 1));
    { const u = g.attributes.fuv.array, w = g.attributes.run.array; for (let i = 0; i < w.length; i++) { const v = versatz.get(w[i]); if (v) { u[i * 2] += v[0]; u[i * 2 + 1] += v[1]; } } }
    let ix = arr(t.b ? Uint32Array : Uint16Array, t.i); { const r = g.attributes.run.array; let weg = 0; for (let i = 0; i < ix.length; i += 3) if (bau.set.has(r[ix[i]])) weg++; if (weg) { const n = new ix.constructor(ix.length - weg * 3); let k = 0; for (let i = 0; i < ix.length; i += 3) if (!bau.set.has(r[ix[i]])) { n[k++] = ix[i]; n[k++] = ix[i + 1]; n[k++] = ix[i + 2]; } ix = n; } }
    g.setIndex(new THREE.BufferAttribute(ix, 1)); sphere(g, 150, ...t.h);
    const o = add(tore ? tore.netzGeo(altHb.netzGeo(g, .01, t.x * 256 + 128 - W / 2, 0, H / 2 - t.y * 256 - 128), .01, t.x * 256 + 128 - W / 2, 0, H / 2 - t.y * 256 - 128) : g, wm, true); o.position.set(t.x * 256 + 128 - W / 2, 0, H / 2 - t.y * 256 - 128); o.scale.setScalar(.01); sicht.netz(o, o.position.x - 150, o.position.z - 150, o.position.x + 150, o.position.z + 150, 'h');
  }
  // Mauern, Brücken, Stege
  const stone = (col, sc) => { const m = new THREE.MeshStandardMaterial({ color: col, roughness: .92, side: THREE.DoubleSide }); m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;' + GL_N).replace('#include <map_fragment>', `float hh=(vW.x+vW.z)*.8;float ro=floor(vW.y/${sc});vec2 q=vec2(hh/${sc * 1.9}+.5*mod(ro,2.),vW.y/${sc});vec2 f=abs(fract(q)-.5);float px=fwidth(vW.y)+fwidth(hh);diffuseColor.rgb*=mix(1.,(.8+.35*h21(floor(q)))*(1.-.45*smoothstep(.44,.49,max(f.x,f.y))),1.-smoothstep(.05,.3,px))*(.8+.35*vn(vec2(hh*.3,vW.y)));`); }; m.customProgramCacheKey = () => 'st' + sc; return m; };
  await luft(); add(soup(schere ? schere.liste(ohneDamm(ohneAlte(arr(Float32Array, C.deckside)))) : ohneDamm(C.deckside)), stone(0x9a958a, '0.60'), true); add(...stegnetz(schere ? schere.liste(ohneDamm(arr(Float32Array, C.jetty))) : ohneDamm(arr(Float32Array, C.jetty)), U), true); add(...treppennetz(U), true);
  // Wasser
  const wmat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .07, metalness: .0, envMapIntensity: .85 });
  Object.assign(U, { tVor: { value: bild.vor.texture }, uVP: { value: bild.vp } }); uf_.anisotropy = 4;
  wmat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', 'schneeK=0.;\n#include <lights_physical_fragment>'); Object.assign(s.uniforms, U, { tG: { value: gmap }, tUfer: { value: uf_ } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uTime,uSsr,uRegen,uNight;uniform sampler2D tG,tUfer,tUferG,tVor,tLicht;uniform vec4 uLM;uniform mat4 uVP;vec3 wN;' + GLSL_RINGE + GL_N + STIL.GLSL_WASSER)
      .replace('#include <map_fragment>', `float dn=distance(cameraPosition,vW); vec2 en=vec2(vW.x+768.,1024.-vW.z); float ufer=(vW.z>1024.?texture2D(tUferG,vec2((vW.x+1792.)/2048.,(vW.z-1024.)/3840.)).r:texture2D(tUfer,en/vec2(1536.,2048.)).r)*51.,fluss=smoothstep(650.,540.,vW.z);
        diffuseColor.rgb=wasser(vW.xz,ufer,fluss,normalize(cameraPosition-vW),dn,uTime);`)
      .replace('#include <normal_fragment_maps>', `vec2 st=vec2(0.,1.)*uTime*fluss*.85,w=vW.xz*mix(1.,.9,fluss)+st; float e=.10,fd=1./(1.+dn*.018),am=mix(.17,.105,fluss)*mix(.45,1.,smoothstep(.3,5.,ufer));
      #define WV(p) (vn((p)*.38+uTime*vec2(.30,.17))*.75+vn((p)*1.3-uTime*vec2(.42,-.35))*.26+vn((p)*vec2(3.9,3.1)+uTime*vec2(.8,.6))*.085)
      float a0=WV(w),ax=WV(w+vec2(e,0.)),ay=WV(w+vec2(0.,e)); wN=normalize(vec3(-(ax-a0)/e*am*fd,1.,-(ay-a0)/e*am*fd)); if(uRegen>.01&&dn<45.){ vec2 rg=ringe(vW.xz*.8,uTime)*uRegen*.30*(1.-smoothstep(14.,45.,dn)); wN=normalize(wN+vec3(rg.x,0.,rg.y)); } normal=normalize((viewMatrix*vec4(wN,0.)).xyz);`)
      .replace('#include <opaque_fragment>', `{ vec3 V=normalize(vW-cameraPosition),sn=normalize(vec3(wN.x*.8,1.,wN.z*.8)),R=reflect(V,sn); R.y=abs(R.y)+.004; R=normalize(R); float F=.02+.98*pow(1.-clamp(dot(-V,sn),0.,1.),5.); F=min(F,mix(.84,.50,smoothstep(120.,620.,dn)));
        vec3 c=vec3(0.); float g=0.; if(uSsr>.5){ float t=.35,ta=0.,z=0.; vec2 q=vec2(0.); bool da=false; float j=.85+.3*h21(gl_FragCoord.xy);
          for(int i=0;i<26;i++){ vec3 P=vW+R*t; vec4 k=uVP*vec4(P,1.); if(k.w<.3)break; q=k.xy/k.w*.5+.5; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)break; z=texture2D(tVor,q).a; if(z>.3&&k.w>z&&k.w-z<min(t*.32+1.2,16.)){da=true;break;} ta=t; t=t*1.27+.12*j; }
          if(da){ float a=ta,b=t; for(int i=0;i<5;i++){ float m=(a+b)*.5; vec4 k=uVP*vec4(vW+R*m,1.); vec2 u=k.xy/k.w*.5+.5; if(k.w>texture2D(tVor,u).a){b=m;q=u;}else a=m; } vec3 Q=vW+R*b; if(Q.y-vW.y<dn*.006-.12)da=false; }
          { vec2 e=q; vec4 k=uVP*vec4(vW+R*6000.,1.); q=k.xy/k.w*.5+.5; vec2 h=clamp(q,vec2(.01),vec2(.99)); if(k.w>0.&&texture2D(tVor,h).a>300.){ float w=smoothstep(50.,160.,dn)*.05; c=(texture2D(tVor,h).rgb*2.+texture2D(tVor,min(h+vec2(0.,w),.99)).rgb+texture2D(tVor,min(h+vec2(w*.3,w*2.),.99)).rgb)*.25; g=smoothstep(1.5,1.,q.y); } q=e; }
          vec2 r=smoothstep(vec2(0.),vec2(.07),q)*smoothstep(vec2(0.),vec2(.07),1.-q); if(da){ float a=r.x*r.y; vec3 hc=texture2D(tVor,q).rgb; c=g>0.?mix(c,hc,a):hc; g=max(g,a); } }
        outgoingLight=totalDiffuse*(1.-F*.6)+reflectedLight.directSpecular*.8+mix(reflectedLight.indirectSpecular,c*F,g);
        // Lichtsäulen: das bewegte Wasser zieht den Schein der Uferleuchten in die Länge
        if(uNight>.05){ vec2 w=vW.xz-cameraPosition.xz; float dl=length(w); w/=max(dl,.01); float s0=clamp(7.5*dl/max(cameraPosition.y-vW.y,1.2),4.,150.),jl=h21(gl_FragCoord.xy+fract(uTime)*7.),ls=0.; vec2 qu=vec2(-w.y,w.x)*(dot(wN.xz,vec2(-w.y,w.x))*3.);
          for(int i=0;i<9;i++){ float f=(float(i)+jl)/9.,s=s0*exp(mix(-1.9,.55,f)); if(s>150.)break; vec2 p=vW.xz+(w+qu*.35)*s; vec2 r=texture2D(tLicht,(vec2(p.x,-p.y)+uLM.xy)*uLM.zw).rg; ls+=(pow(r.x,3.6)+pow(r.y,3.)*.8)*exp(-pow(f*2.-1.35,2.)*1.6-s*.012); }
          outgoingLight+=vec3(1.,.60,.26)*ls*uNight*(.55+.45*smoothstep(-.05,.10,wN.x+wN.z))*pow(1.-clamp(dot(-V,vec3(0.,1.,0.)),0.,1.),2.)*2.4; } }
      #include <opaque_fragment>`); };
  aussen_.wasser = wmat; await luft(); C.water = stegwasser(C.water); add(soup(schere ? schere.liste(arr(Float32Array, C.water), false) : C.water), wmat); if (tief) { hb.loch = treppenloecher(wege.tunnel, hb.lage.uv); hb.lochTief = treppenloecher(wege.tunnel, hb.lage.uv, 7.45); await luft(); ueberfuehrung({ scene, U, GL_N, groundAt, belag: bauM.belag.asphalt, sichtbar }); await luft(); const roehren = tunnels({ scene, U, GL_N, tunnel: wege.tunnel, tafel: hb.schild ??= [] }); ugBauen = async () => { ug = await untergrund({ ruhe: luft, scene, U, J: JSON.parse(new TextDecoder().decode(await ugRoh)), satz: signs.satz, bild: signs.tex, mobil: mobile, hb, tunnel: wege.tunnel, boden: groundAt }); }; for (const m of roehren.netze) { m.layers.enable(1); if (/^(Stadttunnel|Treppen Bahnhof .*)$/.test(m.name)) { m.geometry.computeBoundingSphere(); const { center: c, radius: r } = m.geometry.boundingSphere; feinNetze.push([m, c.x, c.z, r]); } } await luft(); durchgaenge({ scene, U, GL_N, liste: haus, sicht }); } await luft(); if (tief) promenade({ scene, U, GL_N, wege, bruecken: wege.bruecken, wasser: wmat }); await luft(); bruecken({ scene, U, GL_N, groundAt }); await luft(); Object.assign(hb, bahnhof({ scene, U, GL_N, sicht, daten: hb, mobil: mobile })); await luft(); { const o = add(flicken(hb, groundAt), bauM.belag.gehweg); o.name = 'Boden am Bahnhof'; o.scale.setScalar(1 / 128); o.position.set(0, 30, 0); } { const o = add(velostreifen(new Int16Array((await veloRoh).slice().buffer), groundAt), bauM.belag.gelb); o.name = 'Velostreifen'; o.scale.setScalar(1 / 128); o.position.set(0, 30, 0); } for (const g of uebergaenge(groundAt)) { const o = add(g, bauM.belag.asphalt); o.scale.setScalar(1 / 128); o.position.set(0, 30, 0); } await luft(); rathausbruecke({ add, stein: stone(0x9a958a, '0.60'), wasser: wmat }); gehwegWeinplatz({ add, gehweg: bauM.belag.gehweg, stein: stone(0x9a958a, '0.60') });
  // Umland
  const fg = new THREE.BufferGeometry(), fv = arr(Float32Array, C.farv), fuv = new Float32Array(fv.length / 3 * 2), fb = C.farbox;
  for (let i = 0, k = 0; i < fv.length; i += 3) { fuv[k++] = (fv[i] - fb[0]) / fb[2]; fuv[k++] = (-fv[i + 2] - fb[1]) / fb[3]; }
  fg.setAttribute('position', new THREE.BufferAttribute(fv, 3)); fg.setAttribute('uv', new THREE.BufferAttribute(fuv, 2)); fg.setIndex(new THREE.BufferAttribute(arr(Uint32Array, C.fari), 1)); fg.computeVertexNormals();
  const fm = new THREE.MeshStandardMaterial({ map: farT, color: 0xffffff, roughness: 1 }); fm.onBeforeCompile = s => { for (const k of ['tMaske', 'tRand', 'uRand', 'uRandDa']) s.uniforms[k] = U[k]; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=vec4(position,normal.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vL;uniform sampler2D tMaske;' + GLSL_RAND).replace('#include <map_fragment>', '#include <map_fragment>\n{ivec2 mk=ivec2(floor((vec2(vL.xz)-vec2(-1792.,512.))/256.)); if(mk.x>=0&&mk.y>=0&&mk.x<8&&mk.y<17&&texelFetch(tMaske,mk,0).r>.5)discard;}\nfloat see=step(vL.y,5.9)*step(5.0,vL.y)*step(.9995,vL.w)*step(600.,vL.z);{float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));vec3 k=mix(vec3(l),diffuseColor.rgb,1.9);float gruen=smoothstep(-.012,.03,diffuseColor.g-max(diffuseColor.r,diffuseColor.b)*.98);k=mix(k*vec3(1.12,1.0,.84),mix(vec3(.075,.15,.05),vec3(.26,.37,.11),smoothstep(.03,.22,l)),gruen*.75);diffuseColor.rgb=mix(randFarbe(max(k,0.),vL.xyz),mix(vec3(.010,.066,.078),vec3(.026,.088,.112),smoothstep(300.,2600.,vFogDepth)),see);}').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(1.,.09,see);').replace('#include <opaque_fragment>', '{ /* wie das nahe Wasser, sonst sieht man die Grenze als Kante */ float F=.02+.98*pow(1.-clamp(dot(normalize(cameraPosition-vL.xyz),vec3(0.,1.,0.)),0.,1.),5.);outgoingLight=mix(outgoingLight,totalDiffuse*(1.-F*.6)+reflectedLight.directSpecular*.8+reflectedLight.indirectSpecular*.85,see);}\n#include <opaque_fragment>'); };
  { const G = new Map(); for (let i = 0; i < fv.length; i += 3) G.set(Math.round((fv[i] + 768) / 32) * 1000 + Math.round((1024 - fv[i + 2]) / 32), fv[i + 1]); /* Raster 32 m, siehe farbuild.py; Dreiecke wie dort */
    umlandHoehe = (x, z) => { const a = (x + 768) / 32, b = (1024 - z) / 32, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, h = (m, n) => G.get((i + m) * 1000 + j + n), p = h(0, 0), q = h(1, 0), r = h(0, 1), t = h(1, 1); if (p === undefined || q === undefined || r === undefined || t === undefined) return null; return u > v ? p + (q - p) * u + (t - q) * v : p + (r - p) * v + (t - r) * u; }; }
  await luft(); sektoren(fg, fm);
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(arr(Int16Array, C.fbv), 3)); { /* Tiefgaragen und Häuser im Hang lägen als oranges Dach im Boden: was in der Nähe keine 2,2 m herausschaut, fällt weg */ const V = arr(Int16Array, C.fbv), I = arr(Uint32Array, C.fbi), n = V.length / 3, tief = new Uint8Array(n), o = new Uint32Array(I.length); let m = 0;
    for (let i = 0; i < n; i++) { const x = V[i * 3] / 5, z = V[i * 3 + 2] / 5; if (x < -2400 || x > 1600 || z < -1900 || z > 5400) continue; const h = umlandHoehe(x, z); if (h !== null && V[i * 3 + 1] / 5 < h + 2.2) tief[i] = 1; }
    /* ferne Häuser, die auf der Grenze in einem nahen stecken (kahl/randhaus.py) */ for (let i = 0; i < (rund?.fern?.length || 0); i += 2) tief.fill(1, rund.fern[i], rund.fern[i + 1]);
    for (let i = 0; i < I.length; i += 3) { if (tief[I[i]] && tief[I[i + 1]] && tief[I[i + 2]]) continue; o[m++] = I[i]; o[m++] = I[i + 1]; o[m++] = I[i + 2]; } bg.setIndex(new THREE.BufferAttribute(o.slice(0, m), 1)); }
  const bm = new THREE.MeshStandardMaterial({ roughness: .95, flatShading: true }); bm.onBeforeCompile = s => { Object.assign(s.uniforms, U, { tFar: { value: farT }, uFb: { value: new THREE.Vector4(...fb) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform sampler2D tFar,tMaske;uniform vec4 uFb;uniform float uNight;' + GL_N + STIL.GLSL_DACH)
      .replace('#include <map_fragment>', `{ivec2 mk=ivec2(floor((vec2(vW.xz)-vec2(-1792.,512.))/256.)); if(mk.x>=0&&mk.y>=0&&mk.x<8&&mk.y<17&&texelFetch(tMaske,mk,0).r>.5)discard;}vec3 gn=normalize(cross(dFdx(vW),dFdy(vW)));float up=abs(gn.y);vec3 rf=texture2D(tFar,(vec2(vW.x,-vW.z)-uFb.xy)/uFb.zw).rgb;
      float s=abs(gn.x)>abs(gn.z)?vW.z:vW.x;vec2 q=vec2(s/2.8,vW.y/3.1);vec2 f=abs(fract(q)-.5);float px=max(fwidth(q.x),fwidth(q.y));float wi=step(f.x,.22)*step(f.y,.27)*(1.-smoothstep(.2,.7,px));
      float hz=h21(floor(vW.xz/24.));vec3 wl=mix(vec3(.58,.45,.29),vec3(.70,.61,.47),hz);wl=mix(wl,vec3(.56,.30,.20),step(.86,hz));wl=mix(wl,vec3(.36,.44,.36),step(hz,.10));wl=mix(wl*.85,vec3(.07,.08,.09),wi);diffuseColor.rgb=mix(wl,ziegelTon(hz)*(.75+1.1*dot(rf,vec3(.333))),step(.3,up));float lt=wi*step(.7,h21(floor(q)))*uNight*step(up,.3)*1.6;`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(1.,.72,.4)*lt;'); };
  await luft(); sektoren(bg, bm, .2); await luft();
  { const w = new Uint8Array(wi_.width * wi_.height); C.wiese = (x, z) => w[Math.floor((1024 - z) * 2) * 3072 + Math.floor((x + 768) * 2)] > 0; for (let i = 0; i < w.length; i++) w[i] = wi_.data[i * 4]; gruen = await natur({ sicht, scene, U, buf: (T => { const o = []; for (let i = 0; i < T.length; i += 6) if (!hb.lage.drin(T[i], T[i + 2], .5)) o.push(...T.subarray(i, i + 6)); return new Float32Array(o); })(baumListe()), daten: nd_, baeume: nb_, farbe: nf_, normale: nn_, wiese: w, groundAt, mobil: mobile, weg: bau.frei }); }
  await luft(); lindenhof({ scene, groundAt });
  nass = regen({ scene, renderer, U, mobil: mobile });
  C.tram = C.tram.map(l => aufStrasse(l, groundAt)); rails(); await luft(); furniture(); await luft(); signs(); await luft(); tramCars(); mapBase(); await luft();
  const leute = bahnhofLeute(hb, groundAt);
  await abschnitt(.84); volk = await leben({ ruhe: luft, ruecke: tramabstand(C.routes.filter(l => l !== 2), (x, z, h) => !blocked(x, z) && (groundAt(x, z) ?? 1e9) < h), wege2: QU.gang, trottoir: C.trottoir, gehwege: JSON.parse(new TextDecoder().decode(await gz('data/gehwege.txt'))), dazu: { ...leute, beet: [...leute.beet || [], ...BEETE.flatMap(([x, z, b, t, h]) => { const l = [], n = Math.max(1, Math.round(t / .8)), m = Math.max(1, Math.round(b / .8)); for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) l.push([x - b + b * (2 * i + 1) / m, h, z - t + t * (2 * j + 1) / n, i * 1.7 + j, .9]); return l; })] }, frei: (x, z, r, y) => beimLeu(x, z, r) || torweg(x, z, r, y) || hb.lage.drin(x, z, r || 0), weg: (x, z, r) => hb.lage.drin(x, z, r) || bau.neu([x, 0, z]), gaenge: (haus || []).map(d => { const n = d.x.length, o = []; for (const i of [0, n >> 2, n >> 1, n * 3 >> 2, n - 1]) o.push(d.x[i], d.z[i]); return o; }), bodenBei, tunnel: wege.tunnel, velos: wege.tunnel ? tunnelvelos(wege.tunnel) : [], sitzend: wege.flatMap(w => (w.bank || []).filter((_, i) => i % 3 !== 1).map(([i, v], k) => { const a = Math.max(0, i - 1), b = i + 1, dx = w.x[b] - w.x[a], dz = w.z[b] - w.z[a], l = Math.hypot(dx, dz), nx = -dz / l * v, nz = dx / l * v, q = w.hw - .36, u = (k % 2 ? .38 : -.34); return [w.x[i] + nx * q + dx / l * u, w.y[i], w.z[i] + nz * q + dz / l * u, Math.atan2(nz, -nx)]; })), drin: (x, z, r) => !!schere?.drin(x, z, r), loch: (x, z) => !!tief?.loch(x, z), sicht, scene, U, daten: ld_, teile: lt_, groundAt, trams: () => TA, mobil: mobile, gassen: { daten: gassen, teile: gt_ }, vogel: vo_, enten: gruen.D.ente, figuren: mn_, renderer, ziele: [[167, 222], [-34, 288], [-70, 141]] }); arb = volk.ich.arbeit; volk.ich.zu = blocked;
}

// ---------- Schienen, Fahrdraht ----------
function ribbon(list, off, w, lift) {
  const P = [];
  for (const l of list) { const n = l.length / 3, N = []; // Normale je Ecke, damit in Kurven keine Fugen bleiben
    for (let i = 0; i < n; i++) { const r = (a, b) => { const x = l[b * 3] - l[a * 3], z = l[b * 3 + 2] - l[a * 3 + 2], d = Math.hypot(x, z); return d < 1e-4 ? null : [-z / d, x / d]; }, A = i ? r(i - 1, i) : null, B = i + 1 < n ? r(i, i + 1) : null, a = A || B || [1, 0], b = B || a, x = a[0] + b[0], z = a[1] + b[1], q = x * x + z * z; N.push(q < .8 ? b : [2 * x / q, 2 * z / q]); }
    for (let i = 0; i + 1 < n; i++) { const [x, y, z, a, b, c] = l.slice(i * 3, i * 3 + 6); if (z > 24 && z < 261 && inPoly(bau.weg_moebel, (x + a) / 2, (z + c) / 2)) continue;
      for (const s of [-off, off]) { const p = (X, Y, Z, k, [nx, nz]) => [X + nx * (s + k * w), Y + lift, Z + nz * (s + k * w)]; const A = p(x, y, z, -1, N[i]), B = p(x, y, z, 1, N[i]), D = p(a, b, c, -1, N[i + 1]), E = p(a, b, c, 1, N[i + 1]); P.push(...A, ...B, ...E, ...A, ...E, ...D); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const n = new Float32Array(P.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); return g;
}
let schienenArt = null; const schienen = (tram, bahn) => { const [steel, groove] = schienenArt, O = [], neu = (g, q) => { const o = new THREE.Mesh(g, q); o.receiveShadow = true; O.push(o); }; if (tram.length) { neu(ribbon(tram, .488, .048, .038), groove); neu(ribbon(tram, .5, .027, .046), steel); } if (bahn.length) neu(ribbon(bahn, .72, .05, .16), steel); return O; };
function rails() {
  for (const l of C.tram) for (let i = 0; i < l.length; i += 3) { const g = groundAt(l[i], l[i + 2]); if (g != null && Math.abs(l[i + 1] - g) > .35) l[i + 1] = g; } // unter Brücken lag das Gleis auf der alten Dammhöhe
  const steel = new THREE.MeshStandardMaterial({ color: 0xa4a6a6, roughness: .42, metalness: .55, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), groove = new THREE.MeshStandardMaterial({ color: 0x33312f, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -4 });
  for (const q of [steel, groove]) q.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', 'schneeK=0.;\n#include <lights_physical_fragment>'); }; // Räder und Schneepflug halten die Schienen blank
  schienenArt = [steel, groove]; add(ribbon(C.tram, .488, .048, .038), groove); add(ribbon(C.tram, .5, .027, .046), steel); add(ribbon(C.rail, .72, .05, .16), steel);
  const P = fahrdraht(C.tram, C.stuetze);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x15171a, transparent: true, opacity: .75 })));
}
// Leuchten, Bänke, Ampeln: je Art ein Aufruf. Gezeigt wird, was nah genug ist, um es zu erkennen, und nicht hinter Häusern steht
const streu = [];
function inst(geo, mat, pts, f, hoch, weit = 170) {
  inst.rezept.push({ geo, mat, pts, f, weit }); if (!pts.length) return; const n = pts.length, A = new Float32Array(n * 16), M = new THREE.Matrix4(), S = new V3(); pts.forEach((p, i) => { M.makeRotationY(f ? f(p, i) : 0); if (hoch) M.scale(S.set(1, hoch(p), 1)); M.setPosition(p[0], p[1], p[2]); M.toArray(A, i * 16); });
  const o = new THREE.InstancedMesh(geo, mat, n); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.count = 0; scene.add(o); streu.push({ o, A, n, weit }); return o;
}
inst.rezept = [];
/** Möbel der Aussenquartiere: gleiche Formen wie in der Stadt, die Plätze wechseln mit den geladenen Kacheln. L: { leuchte, bench, … } je [x, y, z, Winkel] */
const gebietMoebel = (() => { const F = []; return L => { if (!F.length) for (const [k, q] of [['leuchte', C.street_lamp], ['bench', C.bench], ['waste_basket', C.waste_basket]]) for (const r of inst.rezept.filter(r => r.pts === q)) { const o = new THREE.InstancedMesh(r.geo, r.mat, 1200); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.count = 0; scene.add(o); const s = { o, A: new Float32Array(16 * 4000), n: 0, weit: r.weit }; streu.push(s); F.push([k, r, s]); }
  const M = new THREE.Matrix4(); for (const [k, r, s] of F) { s.n = Math.min(4000, L[k].length); for (let i = 0; i < s.n; i++) { const p = L[k][i]; M.makeRotationY(r.f ? r.f(p, i) : 0); M.setPosition(p[0], p[1], p[2]); M.toArray(s.A, i * 16); } } streuen.p.set(1e9, 0, 0); }; })();
function streuen(p, neu) { // Füllt neu, wenn man das Sichtfeld wechselt oder sich merklich bewegt hat
  if (!neu && p.distanceToSquared(streuen.p) < 100) return; streuen.p.copy(p); const { sicht } = streuen, k = streuen.k, luft = Math.max(0, p.y - 40) * .5;
  for (const { o, A, n, weit } of streu) { const B = o.instanceMatrix.array, R = weit * k; let m = 0; if (luft < R) for (let i = 0; i < n; i++) { const a = i * 16, x = A[a + 12], z = A[a + 14], d = Math.hypot(x - p.x, z - p.z) + luft; if (d < R && (d < 40 || sicht.hoch(x, z)) && m * 16 < B.length) { for (let q = 0; q < 16; q++) B[m * 16 + q] = A[a + q]; m++; } } o.count = m; o.visible = m > 0; o.instanceMatrix.clearUpdateRanges(); if (m) { o.instanceMatrix.addUpdateRange(0, m * 16); o.instanceMatrix.needsUpdate = true; } }
}
streuen.p = new V3(1e9, 0, 0); streuen.k = 1;
function merge(...gs) { const P = [], N = []; for (let g of gs) { g = g.toNonIndexed(); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return o; }
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), cyl = (a, b, h, y, n = 12) => new THREE.CylinderGeometry(a, b, h, n).translate(0, y, 0);
let lampMat, volk;
// Turmspitzen, die im Gebäudemodell fehlen, auf die Höhe aus dem Laserscan ergänzt: x, z, von, bis, Radius
const SPITZEN = [[237.25, -174.25, 95.6, 100.3, 0.32], [147.25, 232.25, 71.6, 75.4, 0.3], [136.75, 246.75, 71.6, 75.2, 0.3], [-34.75, 287.25, 84, 87.9, 0.3], [-69.75, 141.25, 77.9, 82.5, 0.3]];
function furniture() {
  for (const [x, z, a, b, r] of SPITZEN) add(new THREE.CylinderGeometry(.04, r, b - a, r > 1 ? 4 : 6).translate(x, (a + b) / 2, z), new THREE.MeshStandardMaterial({ color: r > 1 ? 0x5a4a40 : 0x9a8a5a, roughness: .6, metalness: r > 1 ? 0 : .5 }), true);
  const iron = new THREE.MeshStandardMaterial({ color: 0x2b2f33, roughness: .55, metalness: .6 }), wood = new THREE.MeshStandardMaterial({ color: 0x7c2f22, roughness: .8 }), steel = new THREE.MeshStandardMaterial({ color: 0xa3a8ab, roughness: .4, metalness: .8 }), st = new THREE.MeshStandardMaterial({ color: 0xa39c8c, roughness: .9 }); abgenutzt(iron, U); abgenutzt(steel, U); abgenutzt(st, U); abgenutzt(wood, U, 1);
  lampMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e6, emissive: 0xffc98a, emissiveIntensity: 0 });
  inst(cyl(.07, .07, 1, .5, 8), iron, C.stuetze.filter(q => { const [u, v] = hb.lage.uv(q[0], q[2]); return !inGrube(wege.tunnel, q[0], q[2]) && !(u > -171.5 && u < 440 && v > 3 && v < 135); }), null, p => p[3], 300);
  // Vierter Wert je Punkt: Richtung zur Fahrbahn bzw. Blickrichtung der Bank (Ost = 0, gegen den Uhrzeigersinn)
  const zu = p => p[3], vor = p => p[3] + Math.PI / 2, sb = (w, h, d, x, y, z, rx) => new THREE.BoxGeometry(w, h, d).rotateX(rx).translate(x, y, z), lat = (y, z, rx = 0) => sb(1.9, .035, .085, 0, y, z, rx);
  inst(merge(cyl(.05, .09, 6, 3, 8), cyl(.12, .13, .9, .45, 8), box(.9, .06, .1, .4, 6, 0)), iron, C.street_lamp, zu, null, 240); inst(box(.55, .1, .26, .65, 5.93, 0), lampMat, C.street_lamp, zu, null, 260);
  { inst(merge(cyl(.05, .05, .5, .34, 6), new THREE.CylinderGeometry(.06, .27, .20, 14, 1, true).translate(0, .06, 0)), iron, C.seil, null, null, 150); inst(new THREE.SphereGeometry(.17, 12, 8).scale(1, .72, 1).translate(0, -.03, 0), lampMat, C.seil, null, null, 200); const P = []; for (const [x, y, z, ax, ay, az, bx, by, bz] of C.seil) P.push(x, y + .58, z, ax, ay, az, x, y + .58, z, bx, by, bz); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x15171a, transparent: true, opacity: .8 }))); }
  inst(merge(lat(.45, .19), lat(.46, .085), lat(.455, -.02), lat(.445, -.125), lat(.6, -.215, 1.35), lat(.71, -.24, 1.35), lat(.82, -.265, 1.35)), wood, C.bench, vor, null, 130);
  inst(merge(...[-.72, .72].flatMap(x => [box(.05, .42, .05, x, .21, .17), box(.05, .42, .05, x, .21, -.14), box(.05, .04, .42, x, .42, .01), sb(.05, .46, .035, x, .64, -.245, -.22)])), iron, C.bench, vor, null, 100);
  inst(merge(cyl(.23, .21, .86, .47, 18), cyl(.12, .12, .06, .03, 12)), steel, C.waste_basket, null, null, 110); inst(new THREE.SphereGeometry(.235, 18, 7, 0, 6.2832, 0, Math.PI / 2).scale(1, .8, 1).translate(0, .93, 0), iron, C.waste_basket, null, null, 80); inst(new THREE.CylinderGeometry(.236, .236, .13, 10, 1, true, -.75, 1.5).translate(0, .8, 0), new THREE.MeshStandardMaterial({ color: 0x0c0e10, roughness: 1, side: THREE.DoubleSide }), C.waste_basket, vor, null, 40);
  /* Brunnen: brunnen.js, 22 berühmte von Hand und fünf gewöhnliche Formen */
  /* Ampeln: verkehrsbild.js, sie schalten mit dem Verkehr */
  // Baumscheiben: Rost im Belag um den Stamm
  const rost = document.createElement('canvas'); rost.width = rost.height = 128; { const x = rost.getContext('2d'); x.fillStyle = '#4b4844'; x.fillRect(0, 0, 128, 128); x.translate(64, 64); x.fillStyle = '#121110'; for (let r = 0; r < 24; r++) { x.rotate(Math.PI / 12); for (const [a, b] of [[24, 12], [40, 16]]) x.fillRect(a, -1.6, b, 3.2); } x.beginPath(); x.arc(0, 0, 20, 0, 7); x.fillStyle = '#2a221a'; x.fill(); }
  const rt = new THREE.CanvasTexture(rost); rt.colorSpace = THREE.SRGBColorSpace; rt.anisotropy = 8; const ro = inst(new THREE.PlaneGeometry(1.3, 1.3).rotateX(-Math.PI / 2).translate(0, .018, 0), new THREE.MeshStandardMaterial({ map: rt, roughness: .75, metalness: .3, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -4 }), C.baumscheibe, p => Math.floor(p[0]) * .3, null, 70); ro.castShadow = false;
}

// ---------- Schilder mit echten Namen ----------
function signs() { const s = schilder({ scene, satz: signs.satz, bild: signs.tex, gassen: signs.daten }); signs.m = s.m; signs.bild = s.bild; // Schilder und Hausnummern aus dem Register (site/schilder.js)
}

// ---------- Trams ----------
function tramCars() {
  routes = C.routes.map(l => { if (l === 2) return null; l = aufStrasse(l, groundAt); const n = l.length / 3, d = [0]; for (let i = 1; i < n; i++) d.push(d[i - 1] + Math.hypot(l[i * 3] - l[i * 3 - 3], l[i * 3 + 2] - l[i * 3 - 1])); const r = { l, d, L: d[n - 1] }; r.plan = tramPlan(r); return r; }).map((r, i, l) => r || { ...l[C.routes[i]] }); /* eine Zahl steht für dieselbe Strecke mit einem weiteren Tram */
}
const TA = [], at = (r, s) => { s = Math.max(0, Math.min(r.L, s)); let a = r.zuletzt || 0, b = r.d.length - 1; if (!(r.d[a] <= s && s < r.d[a + 1])) { a = 0; while (b - a > 1) { const m = a + b >> 1; r.d[m] <= s ? a = m : b = m; } r.zuletzt = a; } b = a + 1; const f = (s - r.d[a]) / (r.d[b] - r.d[a] || 1), g = 1 - f, l = r.l; a *= 3; b *= 3; return [l[a] * g + l[b] * f, l[a + 1] * g + l[b + 1] * f, l[a + 2] * g + l[b + 2] * f]; };
let trambild = null, flotte = null; // Bild der Trams und Kursschiffe, kommt mit den Fahrzeugen
// Trams halten vor Hindernissen: der Fahrplan läuft für dieses Tram langsamer, danach holt es die Verspätung mit etwas mehr Tempo auf
const ABF = ABFAHRT.slice(), brems = ABFAHRT.map(() => ({ k: 0, laeut: 0 })); let tramT = 0; const tramWeg = [];
function tramBremse(t) {
  const dt = t - tramT; tramT = t; if (!(dt > 0 && dt < .5)) return; const hind = []; if (!ctl.fly && !ctl.menu) { const a = fz?.an; if (a) { if (a.art !== 'boot') for (const u of a.art === 'velo' ? [0] : [-1.6, 0, 1.6]) hind.push([a.x + (a.dx || 0) * u, a.z + (a.dz || 0) * u, 2]); } else if (!bahn?.an) hind.push([pos.x, pos.z, 1.35]); }
  const alle = tramWeg; alle.length = 0; if (volk?.ich.verkehr) { for (const c of volk.wagen) if (!c.weg) alle.push(c); for (const c of volk.ich.suedwagen || []) alle.push(c); for (const c of volk.ich.velofahrer?.velos || []) if (!c.weg) alle.push(c); }
  /* Tramdienst: Die anderen lassen das selbst geführte Tram vor, auch wo Gleise zusammenkommen. Wer schon auf der Kreuzung steht, fährt zuerst weg */
  const ei = routes.findIndex(r => r.eigen && !r.eigen.nur), E = ei >= 0 ? routes[ei] : null, leib = [], voraus = []; if (E) { const s = E.eigen.s; for (let u = 0; u < 43; u += 3) leib.push([...at(E, s - u), 2.2]); for (let u = 3; u < 27; u += 3) voraus.push([...at(E, s + u), 2.2]); }
  routes.forEach((r, i) => { const q = r.jetzt, b = brems[i]; b.laeut -= dt; let frei = 99; if (q && q.s < r.L) { const a = at(r, q.s);
      if (E && r !== E && Math.hypot(a[0] - leib[0][0], a[2] - leib[0][2]) < 90) { let drauf = false; const mein = []; for (let u = 0; u < 43 && !drauf; u += 4) { const p = at(r, q.s - u); drauf = voraus.some(v => Math.hypot(v[0] - p[0], v[2] - p[2]) < 2.4); } for (const v of drauf ? leib : [...leib, ...voraus]) if (Math.hypot(v[0] - a[0], v[2] - a[2]) < 34) mein.push(v); if (mein.length) for (let u = .4; u < 26; u += 1) { const p = at(r, q.s + u); if (mein.some(v => Math.hypot(v[0] - p[0], v[2] - p[2]) < 2.2)) { frei = u; break; } } }
      if (r === E) for (const o of routes) { const k = o.jetzt; if (o === r || !k) continue; for (let w = 0; w < 43; w += 3) { const p = at(o, k.s - w), d = Math.hypot(p[0] - a[0], p[2] - a[2]); if (d > 75) continue; for (let u = 1; u < Math.min(frei, 75); u += 2) { const m = at(r, q.s + u); if (Math.hypot(m[0] - p[0], m[2] - p[2]) < 2.2) { frei = u; r.eigen.vor = o; break; } } } } for (const [x, z, br] of hind) if (Math.hypot(x - a[0], z - a[2]) < 40) for (let u = .4; u < 30; u += .8) { const p = at(r, q.s + u); if (Math.hypot(x - p[0], z - p[2]) < br) { frei = u; break; } }
      /* Ein verspätetes Tram vor mir oder quer auf der Weiche: dahinter warten. Warten zwei aufeinander, fährt das mit der kleineren Nummer */
      b.auf = -1; if (r !== E) for (let j = 0; j < routes.length; j++) { const o = routes[j], k = o.jetzt; if (j === i || !k || k.s >= o.L || o === E || brems[j].auf === i && i < j) continue; const h = at(o, k.s - 21); if (Math.abs(h[0] - a[0]) > 48 || Math.abs(h[2] - a[2]) > 48 || Math.abs(h[1] - a[1]) > 4) continue; for (let w = 0; w < 43; w += 2.5) { const p = at(o, k.s - w); for (let u = .4; u < Math.min(frei, 24); u += 1.6) { const m = at(r, q.s + u); if (Math.hypot(m[0] - p[0], m[2] - p[2]) < 2) { frei = u; b.auf = j; break; } } } }
      /* Autos auf den Schienen: warten, bis sie geräumt haben. Die Grenze ist nur ein Notausgang, falls sich etwas ganz verkeilt */
      if (volk?.ich.verkehr && (b.auto || 0) < 60) for (const c of alle) { if (Math.abs(c.x - a[0]) > 24 || Math.abs(c.z - a[2]) > 24 || Math.hypot(c.x - a[0], c.z - a[2]) > 24) continue; { const n = at(r, q.s + 2); if ((c.x - a[0]) * (n[0] - a[0]) + (c.z - a[2]) * (n[2] - a[2]) < 3) continue; } for (let u = .4; u < Math.min(frei, 20); u += 1.2) { const p = at(r, q.s + u), n = at(r, q.s + u + 1); if ([-1.4, 0, 1.4].some(k => Math.hypot(c.x + c.dx * k - p[0], c.z + c.dz * k - p[2]) < 1.95)) { const l = Math.hypot(n[0] - p[0], n[2] - p[2]) || 1, vz = c.v * (c.dx * (n[0] - p[0]) + c.dz * (n[2] - p[2])) / l; if (vz < q.v * .7) frei = u; break; } } } }
    if (r.eigen) r.eigen.frei = frei;
    b.auto = frei < 20 ? (b.auto || 0) + dt : Math.max(0, (b.auto || 0) - dt * .5);
    
    const v = q?.v || 0, spaet = ABFAHRT[i] - ABF[i], soll = frei < 30 ? Math.min(1, Math.sqrt(2 * 1.9 * Math.max(0, frei - 2.2)) / Math.max(v, .6)) : spaet > .05 ? 1.12 : 1, ist = 1 - b.k; b.k = 1 - (ist + Math.max(-dt * 3.2 / Math.max(v, 1.5), Math.min(dt * .45, soll - ist))); if (frei < 30 && v * ist > 1 && b.laeut < 0) { b.laeut = 5; const a = at(r, q.s); ton?.einmal('tramglocke', { x: a[0], y: a[1] + 1, z: a[2], ref: 9, g: .8, hall: .3 }); }
    /* seit Köbis letzter Fahrt: steht ein Tram am Halt und jemand rennt darauf zu, lässt es die Türen offen */
    if (q?.hier && q.rest < 1.4 && !r.eigen && auf?.tg?.wartetAufDich() && !fz?.an && !bahn?.an && !ctl.fly && (b.geduld = (b.geduld ?? 0) + dt) < 12 && fig?.s.v > 3.2) { const a = at(r, q.s - 21); if (Math.hypot(pos.x - a[0], pos.z - a[2]) < 48) { ABF[i] -= dt; return; } } else if (!q?.hier) b.geduld = 0;
    ABF[i] = Math.min(ABFAHRT[i], ABF[i] - b.k * dt); });
}
function moveTrams(t) {
  if (!routes.length) return; tramBremse(t); const nur = routes.some(r => r.eigen?.nur); routes.forEach((r, i) => { const q = r.jetzt = r.eigen || (nur || r.ruht ? null : tramLage(r.plan, t + ABF[i])); tramLege(TA, i, r, q ? q.s : -99, at); });
}

// ---------- Tageszeit ----------
const pm = new THREE.PMREMGenerator(renderer), envS = new THREE.Scene(); let env;
const smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function setTime(h) { // Sonnenstand Zürich, 1. Juni in Sommerzeit, im Winter 21. Dezember
  uhrzeit(h); setTime.h = h;
  hellV = 0; const lat = .8268, W = welt.jahr === 'winter', dec = W ? -.4091 : .3846, ha = (h - (W ? 12.40 : 13.43)) * Math.PI / 12, sa = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha), el = Math.asin(sa);
  const e = -Math.cos(dec) * Math.sin(ha), n = Math.cos(lat) * Math.sin(dec) - Math.sin(lat) * Math.cos(dec) * Math.cos(ha), dir = new V3(e, sa, -n).normalize();
  const { night, morgen } = STIL.stimmung(W && sa > 0 ? sa * 1.45 : sa, h, U.uTrueb.value, { nebel: welt.nebel, winter: W, smooth, sun, hemi, fog: scene.fog, renderer, scene });
  setTime.dir = sa > -.03 ? dir : new V3(.4, .5, .5).normalize(); U.uNight.value = night; U.uMorgen.value = morgen; WETTER.w = night;
  sky.material.uniforms.sunPosition.value.copy(dir); sky.material.uniforms.rayleigh.value = 1.3;
  if (lampMat) { lampMat.emissiveIntensity = 6 * night; if (bauM) { bauM.lampe.emissiveIntensity = 7 * night; bauM.gold.emissiveIntensity = .55 * night; bauM.patina.emissive.set(0x3f8a76); bauM.patina.emissiveIntensity = .16 * night; } signs.m.emissiveIntensity = .55 * night; bauM.tramglas.emissiveIntensity = .55 * night; }
  envS.add(sky); const o = env; env = pm.fromScene(envS, 0, 1, 20000); scene.add(sky); scene.environment = env.texture; o?.dispose(); schatten.dirty = true;
}
// Uhr und Wetter der Spielwelt. Das Wetter folgt allein aus der Weltzeit, damit später alle Mitspielenden denselben Regen sehen.
const welt = { h: BLICK.zeit, lauf: true, wetter: 'auto', jahr: 'sommer', art: 'klar', nebel: 0, liegt: 0, soll: 0, regen: 0, nass: 0, t: 0, env: 9 };
try { welt.lauf = localStorage.getItem('uhr') !== 'steht'; welt.wetter = localStorage.getItem('wetter') || 'auto'; welt.jahr = localStorage.getItem('jahreszeit') === 'winter' ? 'winter' : 'sommer'; } catch { }
function weltSchritt(dt) {
  if (welt.lauf && !ctl.menu) { const h = welt.h % 24; welt.h += dt / 180 * (h > 22.5 || h < 4.5 ? 1.6 : 1); }
  const W = welt.jahr === 'winter', S = SOLL[welt.art = gilt(welt.wetter, welt.h, W)] || SOLL.klar, n0 = welt.nebel, w0 = WETTER.y; welt.soll = S.regen; const r0 = welt.regen, d = dt / (ctl.menu ? 1.5 : 14); welt.regen += Math.max(-d, Math.min(d, welt.soll - welt.regen)); welt.nass += Math.max(-dt / 80, Math.min(dt / (ctl.menu ? 2 : 16), (W ? .62 : welt.regen > .05 ? 1 : 0) - welt.nass)); if (ctl.menu && !welt.soll) welt.nass = Math.min(welt.nass, welt.regen);
  { const e = dt / (ctl.menu ? 1.5 : 22); welt.nebel += Math.max(-e, Math.min(e, S.nebel - welt.nebel)); const z = W ? welt.regen > .3 ? 1 : .66 : 0; if (w0 !== +W) welt.liegt = z; else welt.liegt += Math.max(-dt / 900, Math.min(dt / 110, z - welt.liegt)); WETTER.x = welt.liegt; WETTER.y = +W; WETTER.z = W ? welt.regen : 0; if (w0 !== +W) { schatten.dirty = true; welt.alt = -1; } }
  U.uRegen.value = W ? 0 : welt.regen; U.uTrueb.value = W ? welt.regen * .9 : welt.regen; U.uNebel.value = welt.nebel; U.uNass.value = welt.nass; if ((welt.t += dt) > (welt.regen !== r0 || welt.nebel !== n0 || w0 !== +W ? .5 : grafik.STUFE.licht)) { welt.t = 0; if (welt.lauf || welt.regen !== r0 || welt.nebel !== n0 || welt.alt !== welt.h) { welt.alt = welt.h; setTime(welt.h % 24); } }
}
/** Was das Wetter je Bild zeichnet: Dachkarte, Spuren im Schnee, Blitz */
let sturm = null, winterL = null, trittV = 0, hellV = 0; const trittO = [0, 0];
function wetterBild(dt) {
  if (WETTER.x > .02 && !raum?.drin) { deck({ renderer, scene, cam }, wetterBild.neu); wetterBild.neu = false; const n = fig.s.tritte; if (n !== trittV && !fz?.an && !bahn?.an && !ctl.fly) { const s = n & 1 ? .10 : -.10, u = pos.x - trittO[0], v = pos.z - trittO[1], l = Math.hypot(u, v), a = l > .05 ? u / l : -Math.sin(ctl.yaw), b = l > .05 ? v / l : -Math.cos(ctl.yaw); trittO[0] = pos.x; trittO[1] = pos.z; druecke(pos.x - b * s, pos.z + a * s, a, b, .15, .058, 1); } trittV = n;
    for (const c of volk?.wagen || []) if (!c.weg && Math.abs(c.x - cam.position.x) < 19 && Math.abs(c.z - cam.position.z) < 19 && c.v > .3) for (const s of c.rad ? [0] : [-.74, .74]) druecke(c.x - c.dz * s, c.z + c.dx * s, c.dx, c.dz, c.v * dt * .6 + .15, c.rad ? .035 : .10, .9);
    spuren(dt, cam.position); } else if (!WETTER.x) wetterBild.neu = true;
  volk?.ich.winter?.(WETTER.y > .5);
  if (WETTER.y && !winterL && C && block) scene.add((winterL = winterlicht({ roads: C.roads, groundAt, U, haus: (x, z) => block[Math.floor((H / 2 - z) * 2) * W * 2 + Math.floor((x + W / 2) * 2)] > 230 })).o); winterL?.step(dt, WETTER.y > .5 && !raum?.drin);
  sturm ||= gewitter({ scene, U, renderer, donner: (x, y, z, g, d) => { if (!ctl.menu) ton?.einmal('donner', { x, y, z, ref: 180, g, ton: d < 900 ? 1 : .8, tief: d < 900 ? 1400 : 520, hall: .5 }); } });
  const e = sturm.step(dt, welt.art === 'gewitter' && !raum?.drin && !ctl.menu ? welt.regen : 0, cam.position) * (.4 + .6 * U.uNight.value); if (e || hellV) { renderer.toneMappingExposure *= (1 + 1.1 * e) / (1 + 1.1 * hellV); hellV = e; } }
/** Feste Netze gleicher Art in einem Zeichenaufruf (buendel.js) */ const buendel = new Buendel({ renderer, scene, formen: Ferne.formen, warte: naechstesBild, frei: mobile });
const schatten = new Schatten({ renderer, scene, sun }); schatten.buendel = buendel; let shKey = null;
function shadow() { // shKey = '' verlangt eine sofort vollständige Karte
  const alt = Math.max(0, cam.position.y - (groundAt(cam.position.x, cam.position.z) ?? 6)), R = alt < 12 ? 95 : Math.min(620, 110 + alt * 2.2), f = new V3(); cam.getWorldDirection(f); f.y = 0; f.normalize().multiplyScalar(R * .62);
  schatten.schritt({ x: cam.position.x + f.x, y: 8, z: cam.position.z + f.z, R, dir: setTime.dir, sofort: shKey === '', bewegtes: alt < 60 }); shKey = null;
}

// ---------- Bildkacheln in 12,5 cm Auflösung nachladen ----------
let randT = 0;
function stream() {
  if (raum?.drin) return;
  if (performance.now() - randT > 400) { randT = performance.now(); for (const o of randNetze) o.visible = Math.hypot(o.position.x - cam.position.x, o.position.z - cam.position.z) + cam.position.y < grafik.STUFE.rand + 90; }
  const alt = cam.position.y - 8, p = cam.position; if (alt > 260) return;
  const want = tiles.map(t => [Math.hypot(Math.max(0, Math.abs(t.cx - p.x) - 64), Math.max(0, Math.abs(t.cz - p.z) - 64)) + Math.max(0, alt - 40) * .5, t]).filter(a => a[0] < 190).sort((a, b) => a[0] - b[0]).slice(0, grafik.STUFE.kacheln).map(a => a[1]);
  for (const t of want) { t.used = performance.now(); if (!near.has(t) && stream.busy < 4) { near.set(t, null); stream.busy++; nah(t.x, t.y).then(x => { t.near = x; t.m.userData.u.tMap.value = x; t.m.userData.u.uXf.value = new V3(t.x * 128, t.y * 128, 128); dachWechsel(t, t.m); near.set(t, x); }).catch(() => near.delete(t)).finally(() => stream.busy--); } }
  if (near.size > grafik.STUFE.kacheln * 1.8) { const o = [...near.keys()].filter(t => t.near && !want.includes(t)).sort((a, b) => a.used - b.used)[0]; if (o) { o.m.userData.u.tMap.value = o.bt; o.m.userData.u.uXf.value = o.bxf; dachWechsel(o, o.dm); o.near.dispose(); o.near = null; near.delete(o); } }
}
stream.busy = 0;
function dachWechsel(t, m) { t.o.userData.stoff = t.o.material = m; ohneLoch?.stelle(); }
// je 16 Nahkacheln liegen in einem Paket, der Index nennt Anfang und Länge
const nah = (x, y) => tex(`data/nah/${x}_${y}.webp`);

// ---------- Steuerung ----------
// pos: Augen der eigenen Figur. Die Kamera folgt ihr (figur.js); wird cam.position von aussen gesetzt, springt die Figur dorthin.
const pos = new V3(), camAlt = new V3(1e9, 0, 0), fuesse = new V3(), vorher = new V3(), lauf = new V3(); let fig = null, akt = null, tuer = null, vorTuer = null, vorFz = null, vorTram = null, vorAkt = null, vorBad = null, anprobe = null, druck = 1;
function folgen(dt, ziel) {
  fuesse.copy(pos); if (tg) { fuesse.x += tg.versatz.x; fuesse.z += tg.versatz.z; } lauf.copy(fuesse).sub(vorher).divideScalar(Math.max(dt, .001)); if (lauf.length() > 12) lauf.set(0, 0, 0); vorher.copy(fuesse); fuesse.y -= 1.7; { const h = tuer?.boden(pos.x, pos.z); if (h != null && fuesse.y < h + .12) fuesse.y = h; const t = h == null && tritt ? tritt(pos.x, pos.z, fuesse.y) ?? -1e9 : -1e9; trittH += (Math.max(0, t - fuesse.y) - trittH) * Math.min(1, dt * 14); fuesse.y += trittH; } if (!fig) { cam.position.copy(pos); cam.rotation.set(ctl.pitch, ctl.yaw, 0, 'YXZ'); camAlt.copy(pos); return; }
  fig.s.schau = undefined; const K = tel?.kamera; if (K?.selbst) ziel = ctl.yaw - Math.PI / 2; fig.ablauf(dt, fuesse, lauf, ctl.vy, ziel); ctl.schritte = fig.s.tritte; fig.s.sichtbar = true; const fov = fig.kamera(dt, cam, pos, ctl.yaw, ctl.pitch); if (K?.an) K.stelle(dt); else if (Math.abs(fov - cam.fov) > .05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 6); cam.updateProjectionMatrix(); } camAlt.copy(cam.position); volk.ich.ort = fuesse; volk.ich.hinten = !fig.s.ego; U.uSicht.value.set(fuesse.x, fuesse.y + 1.05, fuesse.z, fig.s.ego ? 0 : 1);
}
const inHaltung = () => ctl.yaw + Math.PI / 2;
/** Vorschau im Menü: Kamera steht vor der Figur, daneben liegt das Blatt mit der Auswahl */
function anproben(an) {
  if (an && !raum?.drin) verlassen();
  if (!an) { if (anprobe) { anprobe = null; cam.fov = menu.begonnen ? 62 : 68; cam.updateProjectionMatrix(); shKey = ''; } return; }
  if (!menu.begonnen || ctl.fly) { const o = ORTE[7], y = ctl.yaw; goto(...en(o[1], o[2]), 0, ...en(o[3], o[4])); pos.copy(cam.position); camAlt.copy(cam.position); fig.neu(inHaltung()); if (menu.begonnen) ctl.yaw = y; }
  let b = -1, a0 = fig.s.a; for (let i = 0; i < 16; i++) { const a = fig.s.a + i * .3927, c = Math.cos(a), s = -Math.sin(a); let d = .6; while (d < 11 && !blocked(pos.x + c * d, pos.z + s * d) && groundAt(pos.x + c * d, pos.z + s * d) !== null) d += .3; const q = Math.min(d, innerHeight > innerWidth ? 9.5 : 6) * 3 - Math.min(i, 16 - i) * .2; if (q > b) { b = q; a0 = a; } }
  anprobe = { a: a0, dreh: 0, nah: 0, soll: 0, w: 0 };
}
function anprobeBild(dt) {
  const hoch = innerWidth < 760 && innerHeight > innerWidth, h = fig.gross(), n = (anprobe.nah += (anprobe.soll - anprobe.nah) * (1 - Math.exp(-dt * 7))), d = h * (hoch ? 5.3 : 3.05) * (1 - n) + (hoch ? 2.3 : 1.45) * n, ah = 1.25 * (1 - n) + (h - .10) * n, zh = h * .5 * (1 - n) + (h - .15) * n, c = Math.cos(anprobe.a), s = -Math.sin(anprobe.a), fov = 26, th = Math.tan(fov * Math.PI / 360); fuesse.copy(pos); fuesse.y = bodenBei(pos.x, pos.z, pos.y - 1.7) ?? pos.y - 1.7; vorher.copy(pos);
  fig.s.schau = anprobe.a; fig.ablauf(dt, fuesse, lauf.set(0, 0, 0), 0, anprobe.a + (anprobe.w += (anprobe.dreh - anprobe.w) * (1 - Math.exp(-dt * 16)))); fig.s.sichtbar = true; cam.position.set(pos.x + c * d, fuesse.y + ah, pos.z + s * d); const blatt = Math.min(560, innerWidth) / innerWidth;
  cam.rotation.set(-Math.atan((ah - zh) / d) - (hoch ? Math.atan(th * .52) : 0), Math.atan2(c, s) + (hoch ? 0 : Math.atan(blatt * th * cam.aspect)), 0, 'YXZ'); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } camAlt.copy(cam.position); volk.ich.ort = fuesse;
}
const key = {}, ctl = { yaw: 0, pitch: 0, fly: true, vy: 0, v: new V3(), jx: 0, jy: 0, idle: true, bob: 0 };
const ORTE = [['Übersicht vom See', 2683395, 1246560, 2683400, 1247300, 95], ['Bahnhofplatz', 2683222, 1247928, 2683185, 1248010], ['Bahnhofstrasse', 2683140, 1247560, 2683080, 1247250], ['Paradeplatz', 2683105, 1247085, 2683160, 1247180], ['Lindenhof', 2683268, 1247505, 2683480, 1247420], ['Münsterhof', 2683225, 1247150, 2683290, 1247140], ['Rathausbrücke', 2683370, 1247362, 2683440, 1247190], ['Limmatquai', 2683415, 1247214, 2683413, 1247262], ['Grossmünster', 2683398, 1247128, 2683476, 1247184], ['Niederdorf', 2683478, 1247620, 2683500, 1247500], ['Polyterrasse', 2683712, 1247700, 2683300, 1247400], ['Sechseläutenplatz', 2683640, 1246780, 2683720, 1246640], ['Bürkliplatz', 2683310, 1246795, 2683500, 1246300], ['Flug über die Altstadt', 2683180, 1247750, 2683450, 1247150, 110], ['Hauptbahnhof', 2683215.7, 1248024.1, 2683113.3, 1248064.3], ['Strandbad Mythenquai', 2682858, 1245344, 2682908, 1245314], ['Landiwiese', 2682858, 1245134, 2682928, 1245004], ['Bahnhof Wollishofen', 2682848, 1244434, 2682828, 1244524], ['Rote Fabrik', 2682936, 1244234, 2682968, 1244184], ['Morgental', 2682460, 1244254, 2682478, 1244194], ['Hafen Wollishofen', 2683138, 1243634, 2683218, 1243664], ['Manegg', 2681758, 1243834, 2681768, 1243924]];
function face(x, z) { ctl.yaw = Math.atan2(-(x - cam.position.x), -(z - cam.position.z)); }
/** Ziel südlich der Innenstadt: abblenden, Kacheln holen, dann erst hinstellen */
let reist = false;
async function dorthin(x, z, ...r) {
  if (reist) return; reist = true; try { const g = await gebietLaden(); if (!g) { hint('Dieses Quartier liess sich gerade nicht laden. Versuch es gleich noch einmal.', 1, 5); return; } await Promise.race([g.bereit(x, z, 170), new Promise(f => setTimeout(f, 30000))]); if (!g.da(x, z)) { hint('Dieses Quartier liess sich gerade nicht laden. Versuch es gleich noch einmal.', 1, 5); return; } reist = false; goto(x, z, ...r); } finally { reist = false; }
}
function goto(x, z, alt, tx, tz) {
  if (!alt && (z > H / 2 - 4 || x < -W / 2 + 4) && !gebiet?.da(x, z)) { dorthin(x, z, alt, tx, tz); return; }
  verlassen();
  if (!alt) { let b = null; for (let r = 0; r < 60 && !b; r += 1) for (let a = 0; a < 6.28; a += .4) { const X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (free(X, Z) && !(volk?.D.auto || []).some(q => Math.abs(q[0] - X) < 7 && Math.abs(q[2] - Z) < 7) && !(volk?.D.fahrt || []).some(l => { for (let i = 0; i + 5 < l.length; i += 3) { const ux = l[i + 3] - l[i], uz = l[i + 5] - l[i + 2], t = Math.max(0, Math.min(1, ((X - l[i]) * ux + (Z - l[i + 2]) * uz) / (ux * ux + uz * uz || 1))); if (Math.hypot(l[i] + ux * t - X, l[i + 2] + uz * t - Z) < 2.6) return true; } })) { b = [X, Z]; break; } } if (!b) return; cam.position.set(b[0], groundAt(...b) + 1.7, b[1]); mode(false); ctl.pitch = .05; }
  else { cam.position.set(x, alt + 8, z); mode(true); ctl.pitch = -.22; }
  if (tx !== undefined) face(tx, tz);
  if (!alt && tx !== undefined) { const p = cam.position, y0 = ctl.yaw; let best = -1e9; for (let a = -1.4; a <= 1.4; a += .1) { const s = -Math.sin(y0 + a), c = -Math.cos(y0 + a); let d = 1; while (d < 90 && !blocked(p.x + s * d, p.z + c * d)) d += 1; const q = Math.min(d, 60) - Math.abs(a) * 26; if (q > best) { best = q; ctl.yaw = y0 + a; } } } ctl.v.set(0, 0, 0); ctl.vy = 0; ctl.idle = false; shKey = '';
}
function mode(fly) { ctl.fly = fly; $('modus').hidden = !fly; cam.fov = fly ? 58 : fig && !fig.s.ego ? 62 : 70; cam.updateProjectionMatrix(); if (fly) camAlt.set(1e9, 0, 0); hint(fly ? '<b>W A S D</b> fliegen, <b>Leertaste / C</b> hoch und runter, <b>Umschalt</b> schneller, <b>Maus ziehen</b> umsehen, <b>F</b> landen, <b>M</b> Karte' : hand.da ? '<b>Linker Stick</b> gehen, <b>RT</b> rennen, <b>A</b> springen, <b>X</b> ansprechen und öffnen, <b>R3</b> Ansicht, <b>Kreuz links</b> Handy' : '<b>W A S D</b> gehen, <b>Umschalt</b> rennen, <b>Leertaste</b> springen, <b>E</b> ansprechen und öffnen, <b>V</b> Ansicht, <b>Klick</b> fängt die Maus, <b>F</b> Drohne, <b>M</b> Karte'); }
let menu = null, ht; const gelernt = {}; /* Steuerungshinweise kommen zweimal, danach stehen sie nur noch im Menü */
function hint(s, fest, dauer = 9) { const h = $('hilfe'); if (fest !== 1) { const k = 'hinweis_' + (fest || (ctl.fly ? 'flug' : 'fuss')); let n = gelernt[k]; if (n === undefined) try { n = +localStorage.getItem(k) || 0; } catch { n = 0; } if (ctl.menu && !menu?.begonnen) return; if (n >= 2) { h.style.opacity = 0; return; } gelernt[k] = n + 1; try { localStorage.setItem(k, n + 1); } catch { } } if (mobile && !fest) s = ctl.fly ? 'Links fliegen, rechts wischen zum Umsehen' : 'Links gehen, ganz nach aussen rennt. Rechts wischen zum Umsehen'; h.innerHTML = s; h.style.opacity = 1; clearTimeout(ht); ht = setTimeout(() => h.style.opacity = 0, dauer * 1000); }
function toggle() { if (ctl.fly) { const p = cam.position, y = ctl.yaw; goto(p.x, p.z, 0); ctl.yaw = y; } else { verlassen(); cam.position.y += 22; mode(true); } ctl.idle = false; }
addEventListener('keydown', e => { if (e.target.matches('input,select') && e.code !== 'Escape') return; if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; } key[e.code] = 1; ctl.idle = false; if (e.code === 'Space' && !e.target.matches('button')) e.preventDefault(); if (e.code === 'KeyT') tel?.auf(); if (e.code === 'KeyR' && !ctl.menu && funk && (fz?.an?.art === 'auto' || funk.stand.an)) funk.weiter(); if (e.code === 'KeyF') toggle(); if (e.code === 'KeyM') big(); if (e.code === 'KeyV') ansicht(); if (auf?.wahl && !ctl.menu) { const n = /^(?:Digit|Numpad)([1-3])$/.exec(e.code); if (n) return void auf.antworte(n[1] - 1); if (e.code === 'ArrowUp' || e.code === 'ArrowDown') { key[e.code] = 0; auf.waehle(e.code === 'ArrowUp' ? -1 : 1); return; } } if (akt && !ctl.menu && !ctl.fly) { if (e.code === 'KeyQ') akt.auf(); const n = /^(?:Digit|Numpad)([1-8])$/.exec(e.code); if (n) akt.tue(n[1] - 1); } if (e.code === 'KeyE' && !ctl.fly) tun(); if (e.code === 'Escape') { if (akt?.offen) akt.auf(false); else if ($('gross').classList.contains('an')) $('gross').classList.remove('an'); else menu?.auf(); } });
function ansicht() { if (!fig || ctl.fly) return; if (bahn?.an) { bahn.sicht(); return; } fig.s.ego = !fig.s.ego; try { localStorage.setItem('ego', fig.s.ego ? 1 : ''); } catch { } }
const neuerGang = () => tuergang({ zu: q => { q.abgeschlossen = 1; }, fig, pos, tuer: () => tuer, ton: (n, q, spaet) => ton?.einmal(n, { x: q[0], y: q[1] + 1, z: q[2], ref: 3, g: .3, spaet }) });
/** Türe öffnen oder schliessen; 'zu' heisst abgeschlossen */
function tueAuf(q) { const a = tuer.tun(q); if (a === 'zu') q.abgeschlossen = 1; tuerHinweis(); return a; }
function tun() {
  if (stg?.an) { stgSofort = true; return; } if (wf?.an || wfDunkel) { wfSofort = true; return; }
  if (auf?.frei_?.B) { auf.frei_.will(); return; } if (schwi?.an) { schwi.tun(); tuerHinweis(); return; } if (auf?.tun()) { tuerHinweis(); return; } if (raum?.tun()) { tuerHinweis(); return; } if (spar?.tun()) { fig.greifen(); tuerHinweis(); return; } if (ort_?.nah()) { fig.greifen(); ort_.tun(); tuerHinweis(); return; } if (fz?.an) { fz.will(); return; } if (bahn?.an) { bahn.will(); tuerHinweis(); return; } if (vorTram) return einsteigenTram(vorTram); if (vorFz) return einsteigen(vorFz); if (vorAkt && akt.tun()) { tuerHinweis(); return; } if (vorBad) { const n = vorBad; vorBad = null; schwi.ein(n); tuerHinweis(); return; }
  if (tg?.an) { const { q, ph } = tg.an; tg.aus(); if (ph === 'hin') tueAuf(q); return; } // nochmals E: ohne Handgriff
  if (!vorTuer) return; const q = vorTuer.q, o = tuer.offen; tg ??= neuerGang();
  if (o?.q === q && o.soll && tuer.lokal(q, pos.x, pos.z)[0] > -.3) return tueAuf(q); // von der Strasse aus: der Türschliesser macht es
  if (!tg.beginne(q, o?.q === q && o.soll ? 'zu' : tuer.lokal(q, pos.x, pos.z)[0] < 0 ? 'innen' : 'auf', () => tueAuf(q))) { const n = Math.hypot(q[0] - pos.x, q[2] - pos.z); fig.greifen(); if (n > .2) fig.s.dahin = Math.atan2(-(q[2] - pos.z), q[0] - pos.x); tueAuf(q); }
}
/** Hinweis vor einer Haustüre. Er liegt nur dann auf dem Bild, wenn man dort etwas tun kann */
function tuerHinweis() {
  if (stg?.an || tg?.an || auf?.hr.an || raum?.laeuft || wf?.an || wfDunkel) { $('tun').hidden = true; return; }
  if (schwi?.an || auf?.frei_?.B) { const b = $('tun'), t = ctl.menu ? null : auf?.frei_?.B ? 'Aufhören' : schwi.was(), k = hand.da ? 'X' : 'E'; vorBad = null; b.hidden = !t; if (t && b.dataset.t !== t + k) { b.dataset.t = t + k; b.innerHTML = `<kbd>${k}</kbd><span>${t}</span>`; } return; }
  const b = $('tun'), v = !ctl.fly && !ctl.menu && tuer ? tuer.nah(pos, { x: -Math.sin(ctl.yaw), z: -Math.cos(ctl.yaw) }) : null; vorTuer = v; const ta = auf?.nah() || raum?.nah() || spar?.nah() || ort_?.nah(); const frei = !v && !fz?.an && !bahn?.an && !ctl.fly && !ctl.menu && !tuer?.eng(); vorTram = frei ? bahn?.nah(pos) : null; vorFz = frei && !vorTram && fz && !fz.an && !ctl.fly && !ctl.menu && !tuer?.eng() ? fz.nah(pos, { x: -Math.sin(ctl.yaw), z: -Math.cos(ctl.yaw) }) : null; if (vorFz?.art === 'auto' && vorFz.i !== tuerVor) { tuerVor = vorFz.i; const a = vorFz.q.typ ?? autoArt(vorFz.i); setTimeout(() => fz.tuerBereit(a), 60); }
  vorAkt = frei && !ta && !vorTram && !vorFz || fig?.s.sitz ? akt?.nah() : null; vorBad = frei && !ta && !vorTram && !vorFz && !vorAkt && schwi && !raum?.drin ? schwi.nah(pos, { x: -Math.sin(ctl.yaw), z: -Math.cos(ctl.yaw) }) : null; const am = fz?.an, raus = am && !ctl.menu && (Math.abs(am.v) < 1.2 && am.zeit > 1.5 || mobile) && !fz.wartet; if (!vorBad && !vorAkt && !ta && !v && !vorFz && !raus && !vorTram && (!bahn?.an || ctl.menu || bahn.an.zug && !bahn.an.q.hier)) { b.hidden = true; return; }
  if (ta?.rede || raum?.offen || !mobile && bahn?.an?.fahr && (!bahn.an.fahr.tuer || bahn.an.fahr.dienst)) { b.hidden = true; return; } const t = vorBad ? vorBad.was : vorAkt ? vorAkt.was : ta ? ta.was : bahn?.an ? bahn.an.fahr ? bahn.an.fahr.tuer ? bahn.an.fahr.dienst ? 'Dienst beenden' : 'Aussteigen' : 'Läuten' : bahn.an.q?.hier ? 'Aussteigen' : bahn.wartet ? 'Halt verlangt' : 'Halt verlangen' : vorTram ? vorTram.was : raus ? am.art === 'velo' ? 'Absteigen' : 'Aussteigen' : vorFz ? vorFz.was : v.q.abgeschlossen ? 'Abgeschlossen' : v.was, k = hand.da ? 'X' : 'E'; if (b.dataset.t !== t + k) { b.dataset.t = t + k; b.innerHTML = `<kbd>${k}</kbd><span>${t}</span>`; } b.hidden = false;
}
$('tun').onclick = e => { tun(); e.currentTarget.blur(); };
addEventListener('keyup', e => key[e.code] = 0); addEventListener('blur', () => { for (const k in key) key[k] = 0; });
let padWar = false; const hand = eingaben({ menue: () => menu, ctl, karte: () => big(), drohne: () => toggle() });
const cv = $('c'); let drag = null, moved = 0;
cv.addEventListener('pointerdown', e => { drag = [e.pointerId, e.clientX, e.clientY]; moved = 0; cv.setPointerCapture(e.pointerId); document.activeElement?.blur(); ctl.idle = false; });
const tempo = { wert: 1 }; try { tempo.wert = +localStorage.getItem('tempo') || 1; } catch { }
const look = (dx, dy, k) => { k *= tempo.wert; ctl.yaw -= dx * k; ctl.pitch = Math.max(-1.5, Math.min(1.5, ctl.pitch - dy * k)); };
cv.addEventListener('pointermove', e => { if (document.pointerLockElement === cv) return look(e.movementX, e.movementY, .0022); if (!drag || drag[0] !== e.pointerId) return; const dx = e.clientX - drag[1], dy = e.clientY - drag[2]; moved += Math.abs(dx) + Math.abs(dy); look(dx, dy, mobile ? .0055 : .0038); drag[1] = e.clientX; drag[2] = e.clientY; });
cv.addEventListener('pointerup', () => { if (drag && moved < 4 && !ctl.fly && !mobile) { try { cv.requestPointerLock()?.catch?.(() => {}); } catch { } } drag = null; });
cv.addEventListener('wheel', e => { e.preventDefault(); if (!ctl.fly) return; const d = new V3(); cam.getWorldDirection(d); cam.position.addScaledVector(d, -e.deltaY * .12); ctl.idle = false; }, { passive: false });
{ const s = $('stick'), k = s.firstChild; let id = null; const mv = e => { const r = s.getBoundingClientRect(); let x = (e.clientX - r.left - 60) / 50, y = (e.clientY - r.top - 60) / 50; const l = Math.max(1, Math.hypot(x, y)); ctl.jx = x / l; ctl.jy = y / l; hand.rand = Math.hypot(x, y) > 1.12; k.style.transform = `translate(${ctl.jx * 38}px,${ctl.jy * 38}px)`; }; s.onpointerdown = e => { id = e.pointerId; s.setPointerCapture(id); ctl.idle = false; mv(e); }; s.onpointermove = e => { if (id === e.pointerId) mv(e); }; s.onpointerup = s.onpointercancel = () => { id = null; ctl.jx = ctl.jy = 0; hand.rand = false; k.style.transform = ''; }; }
// ---------- Am Steuer ----------
let fz = null, bahn = null, auf = null; const geld = geldbeutel({ ton: () => ton });
const tacho = $('tacho'), hupeKnopf = $('hupe');
function steuern(dt, pad) {
  if (pad.sicht) ansicht(); if (pad.tun) { tun(); if (!fz.an) return; } const an = (...l) => l.some(c => key[c]) ? 1 : 0;
  const e = { gas: klemme(an('KeyW', 'ArrowUp') - an('KeyS', 'ArrowDown') - (Math.abs(ctl.jy) > .18 ? ctl.jy * 1.15 : 0) + (pad.gas || 0) - (pad.brems || 0) + (fz.an?.art === 'velo' && !fz.an.tf && pad.y < -.25 && !pad.brems ? -pad.y : 0)), lenk: klemme(an('KeyD', 'ArrowRight') - an('KeyA', 'ArrowLeft') + weich(ctl.jx) + weich(pad.x)), hand: !!(key.Space || pad.hoch || hand.hops), hupe: !!(key.KeyH || pad.hupe || hand.hupe) };
  if (rundi) Object.assign(e, rundi.steuer(e)); { const s = fz.an?.q.schaden?.wert || 0; if (s > .7) e.gas *= 1 - Math.min(1, (s - .7) / .3) * .35; } if (fz.wartet && Math.abs(e.gas) > .5) fz.will(false);
  if (gebiet) kern.karte = gebiet.karteBei(pos.x, pos.z) || kern.stadt;
  const r = fz.schritt(dt, e); if (r?.raus) return ausgestiegen(r.raus); const q = fz.an, fov = fz.kamera(dt); if (Math.abs(fov - cam.fov) > .05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); }
  camAlt.copy(cam.position); vorher.copy(pos); fuesse.set(q.x, q.y, q.z); volk.ich.ort = fuesse; U.uSicht.value.set(q.x, q.y + 1.05, q.z, fig.s.ego ? 0 : 1); ton?.fahrzeug?.(q, dt, e);
  const v = Math.round(Math.abs(q.v) * 3.6); if (tacho.dataset.v !== '' + v) { tacho.dataset.v = v; tacho.firstChild.textContent = v; }
}
const klemme = v => Math.max(-1, Math.min(1, v)), weich = v => Math.abs(v) < .1 ? 0 : Math.sign(v) * Math.min(1, (Math.abs(v) - .1) / .8) ** 1.5;
function amSteuer(art) { document.body.classList.toggle('faehrt', !!art); tacho.hidden = !art; tacho.dataset.v = ''; hupeKnopf.setAttribute('aria-label', art === 'velo' ? 'Klingel' : 'Hupe'); const h = $('hops'); h.setAttribute('aria-label', art ? 'Bremse' : 'Springen'); h.querySelector('path').setAttribute('d', art ? 'M8 5v14M16 5v14' : 'M12 20V5M6 11l6-6.500 6 6.500'); }
/** Aufsteigen und Einsteigen mit Bewegung (aufsteigen.js); wo kein Platz ist oder man aus den Augen schaut, sofort */
let stg = null, stgSofort = false, tuerVor = -1, tg = null, tritt = null, trittH = 0; const stgKam = { p: new THREE.Vector3(), q: new THREE.Quaternion(), u: 0 }; /* Blick beim Aussteigen: weich vom Fahren zum Gehen */ const fzTon = art => ton?.einmal?.(art === 'auto' ? 'tuer_zu' : 'gras1', { g: .5 });
function einsteigen(n, sofort) { const q = fz.ein({ ...n, leise: true }); stgSofort = false; if (sofort !== true && stg?.hinein(q)) { stgKam.y = ctl.yaw; stgKam.r = 0; fig.s.sichtbar = true; tuerHinweis(); return; } if (q.art === 'boot') kurzDunkel(); fzTon(q.art); losfahren(); }
/** Wo eine Bewegung nicht geht: aus dem Dunkel statt harter Schnitt */ function kurzDunkel() { const b = blendeEl(); if (!b) return; b.style.transition = 'none'; b.classList.add('an'); void b.offsetWidth; b.style.transition = ''; b.classList.remove('an'); }
function losfahren() { const q = fz.an; amSteuer(q.art); camAlt.copy(cam.position); hint(mobile ? 'Links Gas geben und lenken, rechts bremsen' : (hand.da ? fz.HILFE_PAD : fz.HILFE)[q.tf ? 'toeffli' : q.art], q.tf ? 'toeffli' : q.art); tuerHinweis(); }
function ausgestiegen(r) { if (typeof r === 'string') { hint(r, 1); return; } amSteuer(null); stgSofort = false; if (r.z && r.p) { if (stg?.hinaus(r.z, r.p)) { stgKam.p.copy(cam.position); stgKam.q.copy(cam.quaternion); stgKam.u = 1; stgKam.y = ctl.yaw; stgKam.r = 0; fig.s.h = null; fig.s.q = undefined; fig.s.dist = 3; steigen(0, {}); tuerHinweis(); return; } if (r.art === 'boot') kurzDunkel(); fzTon(r.art); } if (r.p && r.tuer && !fig.s.ego) { hinausgehen(r.tuer); return; } if (r.p) { cam.position.copy(camAlt); vorher.copy(pos); fig.s.dist = 4; folgen(.016, null); ctl.v.set(0, 0, 0); ctl.vy = 0; } tuerHinweis(); }
/** Ohne Suche nach Platz: Karte, Drohne oder Menü springen anderswohin */
function verlassen() { wf?.aus(); if (wfDunkel) { wfDunkel = null; blendeEl()?.classList.remove('an'); } raum?.hinaus(true); if (auf?.frei_?.B) auf.frei_.aufgeben(); stg?.aus(); if (schwi?.an) { schwi.aus(); fig.neu(inHaltung()); } if (fz?.an) { fz.aus(true); amSteuer(null); } if (bahn?.an) { bahn.aus(true); tafel.hidden = true; } }
const tafel = $('tafel');
function mitgefahren(dt, pad) {
  if (pad.sicht) ansicht(); if (pad.tun) tun(); if (!bahn.an) return; const am = (...l) => l.some(c => key[c]) ? 1 : 0, r = bahn.schritt(dt, bahn.an.fahr ? { hebel: auf?.rede || tel?.offen ? 0 : klemme(am('KeyW', 'ArrowUp') - am('KeyS', 'ArrowDown') - (key.Space ? 1 : 0) - (Math.abs(ctl.jy) > .14 ? ctl.jy * 1.1 : 0) + (pad.gas || 0) - (pad.brems || 0) - (Math.abs(pad.y || 0) > .1 ? pad.y : 0)), glocke: !!(key.KeyH || pad.hupe || hand.hupe) } : undefined); if (r?.raus) { tafel.hidden = true; ausgestiegen(r.raus); if (r.rand) hint(pos.z > 500 ? 'Hinter der Stadtgrenze geht es noch nicht weiter. Du bist mit dem Gegenzug zurück nach Wollishofen gefahren.' : 'In diese Richtung endet die Stadt hier. Du bist mit dem Gegenzug zurückgekommen. An den See fahren S 2, S 8 und S 24.', 1, 7); return; }
  const zg = bahn.an.zug; if (zg) { const h = zg.q.art === 'halt', m = Math.ceil(zg.q.rest / 60), s = `<b>${zg.f.linie}</b><span>${zg.f.ziel}</span><b>${zg.f.see && !h ? 'Nächster Halt: ' + zug.see.danach(zg.q) : h ? zg.q.rest < 60 ? 'fährt gleich ab' : `ab in ${m} Min.` : ''}</b>`; if (tafel.dataset.t !== s) { tafel.dataset.t = s; tafel.innerHTML = s; } tafel.hidden = false; if (!zg.f.see) abblenden(Math.max(zug.blende, Math.min(1, (zg.q.s - (zg.f.tief ? 1e9 : 425)) / 60))); else abblenden(zug.blende); if (cam.fov !== 66) { cam.fov = 66; cam.updateProjectionMatrix(); } camAlt.copy(cam.position); vorher.copy(pos); volk.ich.ort = null; ctl.v.set(0, 0, 0); ctl.vy = 0; return; }
  const q = bahn.an.q, s = q.hier ? `<b>${q.hier}</b>` : q.n ? `<span>Nächster Halt</span><b>${q.n}</b>` : '<span>Endstation</span><b>Stadtgrenze</b>'; if (tafel.dataset.t !== s) { tafel.dataset.t = s; tafel.innerHTML = s; } tafel.hidden = false;
  if (cam.fov !== 66) { cam.fov = 66; cam.updateProjectionMatrix(); } camAlt.copy(cam.position); vorher.copy(pos); volk.ich.ort = null; ctl.v.set(0, 0, 0); ctl.vy = 0; }
/** Geführter Weg durch eine Türe (wegfuehrung.js), dann ein kurzer dunkler Augenblick, dann der Sitzplatz. Aus den Augen gesehen oder auf der falschen Seite: sofort wie bisher */
let wf = null, wfSofort = false, wfDunkel = null; const blendeEl = () => $('blende');
function bahnWeg(t, hinein, fertig) {
  wf ??= wegfuehrung({ fig, pos, strasse: (x, z) => !blocked(x, z) }); const { x, s, p, boden: b, wand: w, tief } = t, g = p[1], vor = [x, g, s * (w + .42)], tritt = [x, b, s * (w - .08)], drin = [x, b, s * tief]; wfSofort = false; wfDunkel = null; stgKam.r = 0; stgKam.y = ctl.yaw;
  return wf.beginne({ m: t.m, P: hinein ? [[p[0], g, p[2]], ...(Math.abs(p[2]) < w + .35 && Math.abs(p[0] - x) > .3 ? [[p[0], g, s * (w + .5)]] : []), vor, tritt, drin] : [drin, tritt, vor, p], v0: hinein ? Math.min(2, Math.hypot(ctl.v.x, ctl.v.z)) : .6, tempo: hinein ? undefined : 1.55, tuer: [x, t.b, t.oben], wand: w, innen: t.innen, raum: t.raum, boden: b, seite: s, hinein, fertig });
}
function gefuehrt(dt, pad) {
  if (pad.tun) tun(); if (pad.sicht) ansicht(); ctl.yaw += ((key.ArrowLeft ? 1 : 0) - (key.ArrowRight ? 1 : 0)) * dt * 1.6; ctl.v.set(0, 0, 0); ctl.vy = 0;
  if (wfDunkel) { wfDunkel.t -= dt; if (wfDunkel.t <= 0) { const f = wfDunkel.f; wfDunkel = null; f(); return; } folgen(dt, null); return; }
  const f = (key.KeyW || key.ArrowUp ? 1 : 0) - (key.KeyS || key.ArrowDown ? 1 : 0) - ctl.jy - (pad.y || 0), r = (key.KeyD ? 1 : 0) - (key.KeyA ? 1 : 0) + ctl.jx + (pad.x || 0), sn = Math.sin(ctl.yaw), cs = Math.cos(ctl.yaw);
  stgKam.r = Math.abs(ctl.yaw - stgKam.y) > .002 ? .9 : (stgKam.r || 0) - dt; if (stgKam.r <= 0) { const y = wf.blick(ctl.yaw); if (y !== null) ctl.yaw += (y - ctl.yaw) * (1 - Math.exp(-dt * 3.2)); } stgKam.y = ctl.yaw;
  wf.schritt(dt, [-sn * f + cs * r, -cs * f - sn * r], wfSofort); wfSofort = false; if (!bahn?.an) folgen(dt, null); if (!wf.an) tuerHinweis();
}
/** Aussteigen: die Figur steht in der Türe und geht auf den Perron oder das Trottoir */
function hinausgehen(t) { bahnWeg(t, false); const e = t.m.elements, s = t.s, a = Math.atan2(-e[10] * s, e[8] * s); ctl.yaw = stgKam.y = a - Math.PI / 2; wf.schritt(0, [0, 0]); vorher.copy(pos); fig.neu(a); fig.s.h = null; fig.s.q = undefined; fig.s.dist = 1; kurzDunkel(); folgen(.016, null); tuerHinweis(); }
function einsteigenTram(n) {
  const t = fig.s.ego || tg?.an ? null : bahn.tuerWeg(n, pos); if (!t) return insTram(n);
  bahnWeg(t, true, () => { blendeEl()?.classList.add('an'); wfDunkel = { t: .24, f: () => { blendeEl()?.classList.remove('an'); insTram(n); if (bahn.an) { const z = bahn.an.zug || bahn.an; z.blend = 0; } } }; }); tuerHinweis();
}
function insTram(n) { if (!bahn.ein(n)) return; camAlt.copy(cam.position); hint(mobile ? 'Wischen zum Umsehen' : (hand.da ? TRAMHILFE_PAD : TRAMHILFE).replace('am Halt', n.q ? 'vor der Abfahrt' : 'am Halt'), 1); tuerHinweis(); }
let sprungAlt = false;
/** Beim Auf- und Absteigen: aufsteigen.js führt die Figur, die Kamera folgt wie zu Fuss. E oder Aktionsknopf überspringt, Gas fährt los, sobald man sitzt */
function steigen(dt, pad) {
  if (pad.tun) tun(); ctl.yaw += ((key.ArrowLeft ? 1 : 0) - (key.ArrowRight ? 1 : 0)) * dt * 1.6; if (gebiet) kern.karte = gebiet.karteBei(pos.x, pos.z) || kern.stadt; const vor = Math.max(key.KeyW || key.ArrowUp ? 1 : 0, -ctl.jy, pad.gas || 0, -(pad.y || 0)), a = stg.schritt(dt, { sofort: stgSofort, gas: vor, lauf: vor > .5 || Math.hypot(ctl.jx, ctl.jy, pad.x || 0) > .5 || !!(key.KeyA || key.KeyD || key.KeyS) }); stgSofort = false; vorher.copy(pos); ctl.v.set(0, 0, 0); ctl.vy = 0;
  if (a?.drin) { stgKam.u = 0; fz.los(); losfahren(); return; } if (a?.raus) { const q = a.raus; pos.set(q.x, q.y + 1.7, q.z); vorher.copy(pos); fig.neu(q.a); folgen(dt, null); tuerHinweis(); return; }
  fuesse.copy(fig.s.ort); volk.ich.ort = fuesse; volk.ich.hinten = true; fig.s.sichtbar = true; stgKam.r = Math.abs(ctl.yaw - stgKam.y) > .002 ? .9 : (stgKam.r || 0) - dt; if (stgKam.r <= 0) { const y = stg.blick(ctl.yaw); if (y !== null) ctl.yaw += (y - ctl.yaw) * (1 - Math.exp(-dt * 3.2)); } stgKam.y = ctl.yaw; /* wer selbst umherschaut, behält seinen Blick */ const fov = fig.kamera(dt, cam, pos, ctl.yaw, ctl.pitch); if (stgKam.u > 0) { stgKam.u = Math.max(0, stgKam.u - dt / .8); const u = stgKam.u * stgKam.u * (3 - 2 * stgKam.u); cam.position.lerp(stgKam.p, u); cam.quaternion.slerp(stgKam.q, u); fig.s.sichtbar = true; } if (Math.abs(fov - cam.fov) > .05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 6); cam.updateProjectionMatrix(); } camAlt.copy(cam.position); U.uSicht.value.set(fuesse.x, fuesse.y + 1.05, fuesse.z, 1);
}
/** Im Wasser oder auf dem Weg hinein: schwimmen.js führt die Figur, die Kamera folgt wie zu Fuss */
function baden(dt, pad) {
  if (pad.sicht) ansicht(); const ruhe = tel?.offen || tel?.kamera.an; ctl.yaw += ((key.ArrowLeft ? 1 : 0) - (key.ArrowRight ? 1 : 0)) * dt * 1.6;
  const f = ruhe ? 0 : klemme((key.KeyW || key.ArrowUp ? 1 : 0) - (key.KeyS || key.ArrowDown ? 1 : 0) - ctl.jy - (pad.y || 0)), r = ruhe ? 0 : klemme((key.KeyD ? 1 : 0) - (key.KeyA ? 1 : 0) + ctl.jx + (pad.x || 0)), sn = Math.sin(ctl.yaw), cs = Math.cos(ctl.yaw), h = !ruhe && !!(key.Space || pad.hoch || hand.hops);
  if (pad.tun && !ruhe) tun(); const e = { x: -sn * f + cs * r, z: -cs * f - sn * r, vor: f, renn: !!(key.ShiftLeft || key.ShiftRight || pad.renn || hand.rand), sprung: h && !sprungAlt }; sprungAlt = h; if (!schwi.an) return;
  if (gebiet) kern.karte = gebiet.karteBei(pos.x, pos.z) || kern.stadt; const a = schwi.schritt(dt, e); if (a?.raus) { const q = a.raus; pos.set(q.x, q.y + 1.7, q.z); vorher.copy(pos); fig.neu(q.a); ctl.v.set(0, 0, 0); ctl.vy = 0; folgen(dt, null); tuerHinweis(); return; }
  fuesse.copy(fig.s.ort); vorher.copy(pos); volk.ich.ort = fuesse; volk.ich.hinten = !fig.s.ego; fig.s.sichtbar = true; const fov = fig.kamera(dt, cam, pos, ctl.yaw, ctl.pitch); if (tel?.kamera.an) tel.kamera.stelle(dt); else if (Math.abs(fov - cam.fov) > .05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 6); cam.updateProjectionMatrix(); } camAlt.copy(cam.position); ctl.v.set(0, 0, 0); ctl.vy = 0; U.uSicht.value.set(fuesse.x, fuesse.y + 1.05, fuesse.z, fig.s.ego ? 0 : 1);
}
/** Pétanque: Blick zielt, gehaltene Sprungtaste lädt den Wurf. Alles andere macht freizeit.js */
function kugeln(dt, pad) {
  const ruhe = tel?.offen || tel?.kamera.an; if (pad.sicht) ansicht(); ctl.yaw += ((key.ArrowLeft || key.KeyA ? 1 : 0) - (key.ArrowRight || key.KeyD ? 1 : 0)) * dt * .35; if (pad.tun && !ruhe) { tun(); if (!auf.frei_.B) return; }
  ctl.v.set(0, 0, 0); ctl.vy = 0; const a = auf.frei_.spiele(dt, { halt: !ruhe && !!(key.Space || pad.hoch || hand.hops) }); folgen(dt, a); if (!tel?.kamera.an) { auf.frei_.kamera(cam); camAlt.copy(cam.position); } tuerHinweis();
}
function move(dt, t) {
  if (reist) { abblenden(Math.min(1, (+dunkel.dataset.w || 0) + dt * 5)); return; }
  if (!cam.position.equals(camAlt) && !ctl.fly && !fz?.an && !bahn?.an && !schwi?.an && !stg?.an && !wf?.an && !wfDunkel) { pos.copy(cam.position); vorher.copy(pos); fig?.neu(inHaltung()); }
  if (ctl.menu) { if (anprobe) return anprobeBild(dt); if (menu?.begonnen && bahn?.an) { bahn.schritt(dt); camAlt.copy(cam.position); return; } if (menu?.begonnen && fz?.an) { ton?.fahrzeug?.(null); return; } if (menu?.begonnen && !ctl.fly) { folgen(dt, null); return; } if (volk) { volk.ich.ort = null; if (fig) fig.s.sichtbar = false; } if (!menu?.begonnen) { const a = t * .05; cam.position.set(BLICK.x + Math.sin(a) * 1.6, BLICK.y + Math.sin(a * .7) * .35, BLICK.z + Math.sin(a) * 1.2); face(BLICK.zx, BLICK.zz); ctl.yaw += Math.sin(a * .8) * .018; ctl.pitch = BLICK.neigung; } cam.rotation.set(ctl.pitch, ctl.yaw, 0, 'YXZ'); return; }
  if (tg?.an && (ctl.fly || stg?.an || schwi?.an || fz?.an || bahn?.an || auf?.frei_?.B)) tg.aus(); if (auf?.hr.an && (ctl.fly || stg?.an || schwi?.an || fz?.an || bahn?.an || wf?.an || tg?.an)) auf.hr.aus();
  let pad = hand.lies(dt, look); if (padWar !== hand.da) { padWar = hand.da; $('handyauf').querySelector('kbd').textContent = padWar ? '◂' : 'T'; $('menuauf').querySelector('kbd').textContent = padWar ? 'Start' : 'Esc'; } if (auf?.wahl && pad.wahl) { auf.waehle(pad.wahl); pad = { ...pad, wahl: 0, geste: false }; } if (tel) { hand.sperre = tel.offen || tel.kamera.an; if (!tel.offen && !tel.kamera.an && hand.da && (fz?.an ? pad.geste : pad.wahl === -1 && !akt?.offen && !raum?.offen)) { tel.auf(); pad = { ...pad, kreuz: null, geste: false, wahl: 0 }; } else if (fz?.an?.art === 'auto' && pad.wahl && !tel.offen) funk.weiter(pad.wahl); pad = tel.pad(pad); } if (raum?.offen) { raum.stick(pad.y || pad.wahl || 0, dt); if (pad.hupe) raum.schliesse(); if (pad.tun) raum.tun(); pad = { ...pad, x: 0, y: 0, tun: false, geste: false, wahl: 0, hoch: false }; } if (auf?.frei_?.B) { kugeln(dt, pad); return; } if (stg?.an) { steigen(dt, pad); return; } if (wf?.an || wfDunkel) { gefuehrt(dt, pad); return; } if (schwi?.an) { baden(dt, pad); return; } if (fz?.an) { steuern(dt, pad); return; } if (bahn?.an) { mitgefahren(dt, pad); return; } if (akt && !ctl.fly) { if (pad.geste) akt.offen ? akt.tue(akt.wo) : akt.auf(); if (pad.wahl && akt.offen) akt.waehle(pad.wahl); } if (pad.sicht) ansicht(); if (pad.tun && !ctl.fly) tun();
  const f = (key.KeyW || key.ArrowUp ? 1 : 0) - (key.KeyS || key.ArrowDown ? 1 : 0) - ctl.jy - pad.y, r = (key.KeyD ? 1 : 0) - (key.KeyA ? 1 : 0) + ctl.jx + pad.x; ctl.yaw += ((key.ArrowLeft ? 1 : 0) - (key.ArrowRight ? 1 : 0)) * dt * 1.6;
  const sh = key.ShiftLeft || key.ShiftRight || pad.renn || hand.rand, hops = key.Space || pad.hoch || hand.hops, sn = Math.sin(ctl.yaw), cs = Math.cos(ctl.yaw), steht = tel?.kamera.selbst, p = ctl.fly ? cam.position : pos, w = new V3(-sn * f + cs * r, 0, -cs * f - sn * r); if (steht) w.set(0, 0, 0); if (w.lengthSq() > 1) w.normalize();
  if (ctl.fly) {
    volk.ich.ort = null; if (fig) fig.s.sichtbar = false; const g = groundAt(p.x, p.z) ?? 6, sp = Math.max(14, Math.min(130, (p.y - g) * .75)) * (sh ? 3 : 1); w.y = (hops || key.KeyE ? 1 : 0) - (key.KeyC || key.KeyQ ? 1 : 0) + f * Math.sin(ctl.pitch); ctl.v.lerp(w.multiplyScalar(sp), 1 - Math.exp(-dt * 5)); p.addScaledVector(ctl.v, dt);
    p.y = Math.max(g + 1.8, Math.min(1500, p.y)); p.x = Math.max(-3500, Math.min(3500, p.x)); p.z = Math.max(-3800, Math.min(5200, p.z));
  } else if (kern) {
    const sa = akt?.sitzt(dt, w.lengthSq() > .1 || hops); if (sa !== undefined) { ctl.v.set(0, 0, 0); ctl.vy = 0; folgen(dt, sa); return; }
    const fuehrt = auf?.hr.an ? auf.hr.schritt(dt, [w.x, w.z]) : tg?.schritt(dt, [w.x, w.z]); if (fuehrt) w.set(fuehrt[0], 0, fuehrt[1]); { const y = auf?.hr.blick(ctl.yaw, dt) ?? null; if (y !== null) ctl.yaw = y; } if (tg?.an) { stgKam.r = Math.abs(ctl.yaw - stgKam.y) > .002 && stgKam.y !== undefined ? .9 : (stgKam.r || 0) - dt; const y = stgKam.r <= 0 ? tg.blick(ctl.yaw) : null; if (y !== null) ctl.yaw += (y - ctl.yaw) * (1 - Math.exp(-dt * 3.2)); stgKam.y = ctl.yaw; } gehe(dt, w, fuehrt ? 0 : (sh ? 1 : 0) | (hops ? 2 : 0)); const r = zug?.rette(pos); if (r) { pos.set(r[0], r[1] + 1.7, r[2]); fig?.neu(inHaltung()); hint('Vorsicht, Zug! Zurück auf den Perron.', 1, 4); }
  }
  else {
    ctl.v.lerp(w.multiplyScalar(sh ? 5.6 : 2.2), 1 - Math.exp(-dt * 10)); const n = Math.max(1, Math.ceil(ctl.v.length() * dt / .2)), g0 = groundAt(p.x, p.z), R = .35;
    const ok = (x, z) => { const g = groundAt(x, z); return g !== null && g - (p.y - 1.7) < .75 && !blocked(x + R, z) && !blocked(x - R, z) && !blocked(x, z + R) && !blocked(x, z - R); };
    for (let i = 0; i < n; i++) { const X = p.x + ctl.v.x * dt / n, Z = p.z + ctl.v.z * dt / n; if (ok(X, p.z)) p.x = X; if (ok(p.x, Z)) p.z = Z; }
    const g = (groundAt(p.x, p.z) ?? g0 ?? 8) + 1.7; if (hops && p.y <= g + .02) ctl.vy = 4.6; ctl.vy -= 12 * dt; p.y += ctl.vy * dt; if (p.y <= g) { p.y += (g - p.y) * Math.min(1, dt * 14 + (g - p.y > .5 ? 1 : 0)); ctl.vy = Math.max(0, ctl.vy); } else if (ctl.vy < 0 && p.y - g < .35) { p.y = g; ctl.vy = 0; }
  }
  if (ctl.fly) cam.rotation.set(ctl.pitch, ctl.yaw, 0, 'YXZ'); else folgen(dt, fig?.s.ego ? inHaltung() : w.lengthSq() > .02 ? Math.atan2(-w.z, w.x) : null);
}

// ---------- Karte ----------
const mc = document.createElement('canvas');
/** Leben im Bahnhof: Laufwege, Wartende, Sitzende und ein Café in der Haupthalle, von Hand gesetzt (u, v wie in bahnhof.js) */
function bahnhofLeute(hb, groundAt) {
  const w = (u, v) => hb.lage.welt(u, v), weg = (...l) => l.flatMap(q => w(...q)), dir = (a, b) => { const x = hb.U[0] * a + hb.V[0] * b, z = hb.U[1] * a + hb.V[1] * b; return Math.atan2(-z, x); }, o = { gang: [], steht: [], sitz: [], cafe: [] }, z = i => { const s = Math.sin(i * 71.7 + 3.1) * 43758.5453; return s - Math.floor(s); }, punkt = (u, v, a) => { const [x, y] = w(u, v), h = groundAt(x, y); return h === null || Math.abs(h - 8.2) > .4 || beimLeu(x, y, .7) ? null : [x, h, y, a]; };
  o.gang.push(weg([-158.5, 48.9], [-140, 48], [-30, 47.5], [-18, 40]), weg([-158.5, 64.4], [-140, 57], [-60, 57], [-36, 57], [-17, 45]), weg([-158.5, 80], [-120, 75.5], [-40, 76], [-18, 88]), weg([-96.8, -4], [-96.8, 30], [-94, 56], [-44, 60], [-16, 66]), weg([-98.4, -9], [-98.4, 40], [-112, 58], [-158.5, 64.4]), weg([-95, 40], [-95, 84], [-96, 123]), weg([-17, -9], [-17, 60], [-17.5, 132]), weg([-9.7, 131], [-9.7, 60], [-9.7, -8]), weg([-20.5, 130], [-22, 96], [-60, 70], [-94, 62], [-97.6, 20], [-97.6, -5]), weg([-26, 88], [-90, 80], [-150, 73], [-158.5, 80]), weg([-10.8, 100], [-20, 74], [-70, 52], [-140, 52]));
  hb.PV.forEach((v, i) => { o.gang.push(weg([-9, v + 2.1], [30 + 30 * i, v + 2.1], [235, v + 2.1])); if (i % 2) o.gang.push(weg([180, v - 2.1], [60, v - 2.1], [-10, v - 2.1], [-20, v - 6])); for (let k = 0; k < 7; k++) { const u = 8 + z(i * 13 + k) * 165, s = z(i * 7 + k * 3) < .5 ? -1 : 1, p = punkt(u, v + s * (1.7 + z(k + i) * .7), dir(z(k * 5 + i) < .3 ? 1 : 0, s)); if (p) o.steht.push(p); } for (const u of [24.6, 99.6, 174.6]) for (const s of [-1, 1]) for (const d of [-.7, .1, .75]) if (z(u + s * 3 + d * 11 + i) < .45) { const p = punkt(u + d, v + s * 1.22, dir(0, s)); if (p) o.sitz.push(p); } });
  for (let i = 0; i < 9; i++) { const s = i % 3 ? 1 : -1, p = punkt(-24.5 + z(i) * 7, 58 - s * (4.5 + z(i + 9) * 4), dir(0, s)); if (p) o.steht.push(p); } for (const [u, v, a, b] of [[-52.6, 61.6, 1, 0], [-51.6, 61.7, -1, 0], [-49.6, 65, 0, -1], [-49.7, 64.1, 0, 1], [-54.8, 66.2, 1, .3], [-44.6, 53.1, -1, 0], [-44.5, 77.2, -1, 0], [-98.2, 62, 0, 1], [-97.3, 62.9, 0, -1]]) { const p = punkt(u, v, dir(a, b)); if (p) o.steht.push(p); }
  for (const [u, v] of [[-13, 19.4], [-13, 36.5], [-13, 71.1], [-13, 88.4], [-13, 105.5]]) for (const s of [-1, 1]) for (const d of [-.8, 0, .8]) if (z(v + d * 7 + s) < .5) { const p = punkt(u + d, v + s * .58, dir(0, s)); if (p) o.sitz.push(p); }
  for (let i = 0; i < 12; i++) { const p = punkt(-128 + (i % 6) * 2.9 + z(i) * .5, 64.4 + (i < 6 ? -1.6 : 1.6) + z(i + 5) * .5, z(i + 2) * 6); if (p) o.cafe.push([...p, 0, 0, 700 + i]); } return o; }
function mapBase() {
  mc.width = W; mc.height = H; const x = mc.getContext('2d'); x.fillStyle = '#2f343c'; x.fillRect(0, 0, W, H); x.translate(W / 2, H / 2);
  x.fillStyle = '#4f9cc9'; for (const p of C.waterpoly) { x.beginPath(); for (const r of p) { for (let i = 0; i < r.length; i += 2) i ? x.lineTo(r[i], r[i + 1]) : x.moveTo(r[i], r[i + 1]); x.closePath(); } x.fill('evenodd'); }
  x.lineCap = x.lineJoin = 'round'; const road = (k, w, c) => { x.lineWidth = w; x.strokeStyle = c; for (const r of C.roads) if (r[1] === k) { x.beginPath(); for (let i = 2; i < r.length; i += 2) x.lineTo(r[i], r[i + 1]); x.stroke(); } };
  road(0, 3, '#59606b'); road(1, 6, '#aab1bb'); road(2, 9, '#d8dce2'); road(3, 12, '#ffffff'); x.lineWidth = 1.5; x.strokeStyle = '#3f63d8'; for (const l of C.tram) { x.beginPath(); for (let i = 0; i < l.length; i += 3) x.lineTo(l[i], l[i + 2]); x.stroke(); }
  x.lineWidth = 2.6; x.strokeStyle = '#e8c48e'; for (const w of wege) { x.beginPath(); for (let i = 0; i < w.x.length; i += 4) i ? x.lineTo(w.x[i], w.z[i]) : x.moveTo(w.x[i], w.z[i]); x.stroke(); }
  // Hauptbahnhof: Gleise, Perrons, Hallen
  const ring = (r, c) => { x.fillStyle = c; x.beginPath(); r.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fill(); }, feld = (d, c) => ring([[d[0], d[2]], [d[1], d[2]], [d[1], d[3]], [d[0], d[3]]].map(p => hb.lage.welt(...p)), c); ring(hb.feld[0], '#4a4540'); x.lineWidth = 1.1; x.strokeStyle = '#a9a196'; for (const l of hb.schienen) { x.beginPath(); l.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); } for (const p of hb.perrons) ring(p, '#c9c3b6'); for (const d of [[-162, -28, 44, 86], [-31, -3, -11, 134], [-101.6, -92, 1, 44], [-101, -92.6, 86, 125]]) feld(d, '#efe3c2'); for (const d of hb.wand) if ((d[1] - d[0]) * (d[3] - d[2]) > 60) feld(d, '#746a60');
  // Tunnels: unterirdisch gestrichelt, offene Rampen ausgezogen
  for (const t of wege.tunnel || []) for (const offen of [0, 1]) { x.lineWidth = t.stil === 'auto' ? 5 : 3; x.strokeStyle = t.stil === 'auto' ? '#ffffff' : '#e8c48e'; x.setLineDash(offen ? [] : [5, 6]); x.beginPath(); let an = 0; for (let i = 0; i < t.x.length; i += 4) { if (!t.d[i] === !!offen) { an ? x.lineTo(t.x[i], t.z[i]) : x.moveTo(t.x[i], t.z[i]); an = 1; } else an = 0; } x.stroke(); } x.setLineDash([]);
  x.setTransform(1, 0, 0, 1, 0, 0); const im = x.getImageData(0, 0, W, H), d = im.data; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (block[(H - 1 - j) * 2 * W * 2 + i * 2] > 230) { const k = (j * W + i) * 4; d[k] = 116; d[k + 1] = 106; d[k + 2] = 96; } x.putImageData(im, 0, 0);
}
const mini = $('map').firstChild, mx = mini.getContext('2d');
let ort_ = null, QU = null;
function drawMini() {
  const p = ctl.fly ? cam.position : pos, s = ctl.fly ? Math.max(.5, 1.6 - (p.y - 10) / 260) : 2.6; mx.setTransform(1, 0, 0, 1, 0, 0); mx.fillStyle = '#23272e'; mx.fillRect(0, 0, 528, 352); mx.translate(264, 230); mx.rotate(ctl.yaw); mx.scale(s, s); mx.translate(-p.x, -p.z); mx.drawImage(mc, -W / 2, -H / 2); if (aussen_.bild && (p.z > 700 || p.x < -500)) aussenKarte(mx); ort_?.grenzen(mx, s);
  mx.fillStyle = '#ffd23c'; for (const o of ORTE) { if (o[5]) continue; const [x, z] = en(o[1], o[2]); mx.beginPath(); mx.arc(x, z, 7 / s, 0, 7); mx.fill(); }
  fz?.karte(mx, s, p); auf?.aufKarte(mx, s, ctl.fly); volk?.ich.polizei?.karte(mx, s); rundi?.karte(mx, s); raum?.karte(mx, s); mx.setTransform(1, 0, 0, 1, 264, 230); mx.fillStyle = '#fff'; mx.strokeStyle = '#0a0d16'; mx.lineWidth = 4; mx.beginPath(); mx.moveTo(0, -20); mx.lineTo(14, 16); mx.lineTo(0, 8); mx.lineTo(-14, 16); mx.closePath(); mx.stroke(); mx.fill();
  const a = -Math.PI / 2 + ctl.yaw, nx = Math.max(24, Math.min(504, 264 + Math.cos(a) * 400)), ny = Math.max(24, Math.min(328, 230 + Math.sin(a) * 400)); mx.setTransform(1, 0, 0, 1, 0, 0); mx.font = '700 28px "Archivo Narrow",Arial'; mx.textAlign = 'center'; mx.textBaseline = 'middle'; mx.strokeText('N', nx, ny); mx.fillText('N', nx, ny);
}
/** Ausschnitt der grossen Karte: Innenstadt oder die Quartiere südlich davon */
/** Kartenbild der Aussenquartiere und des Quartiers beim Bahnhof Enge */
function aussenKarte(x) { if (aussen_.west?.complete && aussen_.west.naturalWidth) x.drawImage(aussen_.west, -1280, 512, 512, 512); if (aussen_.bild) x.drawImage(aussen_.bild, GEBIET.x0, GEBIET.z0, 2048, 3840); }
const FELD = { stadt: { x: -W / 2, z: -H / 2, b: W, h: H }, sued: { x: GEBIET.x0, z: 500, b: 2048, h: 4364 } }; let feld = FELD.stadt;
$('grosszu').onclick = e => { e.stopPropagation(); $('gross').classList.remove('an'); };
function big(teil) {
  $('hin').hidden = true; const g = $('gross'); if (!teil) { g.classList.toggle('an'); if (!g.classList.contains('an')) return; } document.exitPointerLock?.(); const wo = raum?.ort || (ctl.fly ? cam.position : pos); feld = teil || (aussen_.bild && (wo.z > H / 2 || wo.x < -W / 2) ? FELD.sued : FELD.stadt);
  const kt = $('kartenteil'); kt.hidden = !aussen_.bild; kt.textContent = feld === FELD.stadt ? 'Zur Wollihood' : 'Zur Innenstadt'; kt.onclick = e => { e.stopPropagation(); big(feld === FELD.stadt ? FELD.sued : FELD.stadt); };
  const c = g.firstChild, f = feld.h / H; c.width = Math.round(feld.b / f); c.height = H; const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#2f343c'; x.fillRect(0, 0, c.width, c.height); x.setTransform(1 / f, 0, 0, 1 / f, -feld.x / f, -feld.z / f); x.drawImage(mc, -W / 2, -H / 2); aussenKarte(x);
  if (ort_) { ort_.grenzen(x, 1 / f, true); ort_.namen(x); ort_.stadt(g.querySelector('aside canvas')); $('passtext').textContent = `Quartierpass: ${ort_.pass.da.length} von ${KASTEN} Stempeln. Die Kästen sind als Quadrate eingezeichnet.`; }
  x.font = `700 ${26 * f}px "Archivo Narrow",Arial`; x.textAlign = 'center'; x.lineWidth = 7 * f; x.strokeStyle = '#0a0f1e'; for (const o of ORTE) { if (o[5]) continue; const [a, b] = en(o[1], o[2]); x.fillStyle = '#ffd23c'; x.beginPath(); x.arc(a, b, 9 * f, 0, 7); x.fill(); x.fillStyle = '#fff'; x.strokeText(o[0], a, b - 18 * f); x.fillText(o[0], a, b - 18 * f); }
  auf?.aufKarte(x, 1 / f, true); volk?.ich.polizei?.karte(x, 1 / f); rundi?.karte(x, 1 / f); raum?.karte(x, 1 / f); x.fillStyle = '#ff4a3c'; x.beginPath(); x.arc(wo.x, wo.z, 13 * f, 0, 7); x.fill();
}
$('map').onclick = () => { if (mobile && tel) tel.auf('Karte'); else big(); };
{ let t; const w = $('wo'); new MutationObserver(() => { w.classList.toggle('an', !!$('str').textContent); clearTimeout(t); t = setTimeout(() => w.classList.remove('an'), 6000); }).observe($('str'), { childList: true, characterData: true, subtree: true }); } $('gross').onclick = e => { const c = $('gross').firstChild; if (e.target.closest('#hin')) return; if (e.target === c) { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * feld.b + feld.x, z = (e.clientY - r.top) / r.height * feld.h + feld.z; if (!tel) { goto(x, z, 0); } else { hinWahl(tel.benenne(x, z), e.clientX, e.clientY); return; } } $('hin').hidden = true; $('gross').classList.remove('an'); };
/** Auf der grossen Karte: Weg zeigen lassen oder gleich dorthin */
function hinWahl(o, px, py) { const h = $('hin'), [b, w, d] = h.children, zu = () => { h.hidden = true; $('gross').classList.remove('an'); }; b.textContent = o.name; w.onclick = () => { auf.setzeZiel(tel.frei(o)); zu(); }; d.onclick = () => { zu(); goto(o.x, o.z, 0, o.x + 3, o.z + 3); }; h.hidden = false; h.style.left = Math.max(10, Math.min(innerWidth - h.offsetWidth - 10, px - h.offsetWidth / 2)) + 'px'; h.style.top = (py + h.offsetHeight + 24 > innerHeight ? py - h.offsetHeight - 14 : py + 14) + 'px'; w.focus({ preventScroll: true }); }
const strassenBei = p => p.z > H / 2 ? aussen_.strassen || [] : C.roads;
/** Steht man am Rand der begehbaren Aussenquartiere? */
const amRand = p => (p.z > H / 2 || p.x < -W / 2) && !!gebiet && [[9, 0], [-9, 0], [0, 9], [0, -9]].some(([a, b]) => p.x + a < GEBIET.x1 && !gebiet.drin(p.x + a, p.z + b)); amRand.box = [-1536, H / 2, 1536, 3840];
/** Strasse, die einem Punkt am nächsten liegt */
function strasseBei(p) { let b = 26 * 26, n = ''; for (const r of strassenBei(p)) { if (!r[0] || /^Hilfsbrücke/.test(r[0])) continue; for (let i = 2; i + 3 < r.length; i += 2) { const dx = r[i + 2] - r[i], dz = r[i + 3] - r[i + 1], k = Math.max(0, Math.min(1, ((p.x - r[i]) * dx + (p.z - r[i + 1]) * dz) / (dx * dx + dz * dz || 1))), d = (r[i] + dx * k - p.x) ** 2 + (r[i + 1] + dz * k - p.z) ** 2; if (d < b) { b = d; n = r[0]; } } } return n; }
function where() {
  if (raum?.drin) return;
  const p = ctl.fly ? cam.position : pos; let b = 26 * 26, n = ''; for (const r of strassenBei(p)) { if (!r[0] || /^Hilfsbrücke/.test(r[0])) continue; for (let i = 2; i + 3 < r.length; i += 2) { const dx = r[i + 2] - r[i], dz = r[i + 3] - r[i + 1], k = Math.max(0, Math.min(1, ((p.x - r[i]) * dx + (p.z - r[i + 1]) * dz) / (dx * dx + dz * dz || 1))), d = (r[i] + dx * k - p.x) ** 2 + (r[i + 1] + dz * k - p.z) ** 2; if (d < b) { b = d; n = r[0]; } } }
  $('str').textContent = p.y < 90 ? ug?.ort(p.x, p.y - 1.7, p.z) || n : '';
  // Letzten Ort merken, aber nur zu Fuss und im Freien, damit man beim nächsten Mal sicher wieder dort stehen kann
  if (n && ready && !ctl.menu && !ctl.fly && !fz?.an && !bahn?.an && !zug?.an && !tuer?.innen(p.x, p.z) && Math.abs(p.y - 1.7 - (groundAt(p.x, p.z) ?? 1e9)) < .4 && performance.now() - merkT > 3000) { merkT = performance.now(); try { localStorage.setItem('ort', JSON.stringify([n, +p.x.toFixed(1), +p.z.toFixed(1), +ctl.yaw.toFixed(2)])); } catch { } }
}
let merkT = 0;
/** Gemerkter Ort in derselben Form wie ORTE, oder null */
function letzterOrt() { try { const [n, x, z, a] = JSON.parse(localStorage.getItem('ort')); if (![x, z, a].every(Number.isFinite) || !(Math.abs(x) <= W / 2 && Math.abs(z) <= H / 2 || x > GEBIET.x0 && x < GEBIET.x1 && z > H / 2 && z < GEBIET.z1)) return null; const e = [x + 2683328, 1247424 - z]; return [String(n), ...e, e[0] + Math.sin(a) * 30, e[1] + Math.cos(a) * 30]; } catch { return null; } }

// ---------- Start ----------
const grafik = regler({ renderer, mobil: mobile, anwenden: () => { size(); const S = grafik.STUFE; bild.stufe = S.bild; bild.glaette(S.glatt); bild.spiegel = U.uSsr.value = S.spiegel; schatten.stelle({ groesse: S.schatten, scheiben: S.scheiben, takt: S.takt }); streuen.k = S.k; if (volk) volk.stufe(S); gruen?.stufe(S); streuen.p.set(1e9, 0, 0); } });
function size() { const S = grafik.STUFE; const fl = innerWidth * innerHeight, aus = Math.min(devicePixelRatio, Math.sqrt(S.aus * 1e6 / fl)); bild.mass = Math.min(1, Math.sqrt(S.px * 1e6 / fl) / aus) * grafik.mass * (probe?.mass ?? 1); renderer.setPixelRatio(aus); renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); Ferne.stelle(cam.projectionMatrix.elements[5] * innerHeight * aus / 2 * Math.sqrt(bild.mass) * Math.max(.6, Math.min(1, S.k))); } addEventListener('resize', size);
$('modus').onclick = e => { toggle(); e.currentTarget.blur(); };
let last = 0, T = 0, probe = null; const tempoanzeige = anzeige();
/** Ist im Hintergrund alles gebaut? Erst dann misst der Leistungstest, sonst misst er das Laden mit */
const geladen = { figuren: false, schlank: false, buendel: false }, allesDa = () => geladen.figuren && geladen.schlank && geladen.buendel && !!gebiet?.ausgebaut && !!zug && reihe.length < 2;
function testen(fertig, stand) { probe = leistungstest({ allesDa, neueGroesse: () => size(), orte: ORTE, reise: o => { menu.begonnen = true; ctl.menu = false; goto(...en(o[1], o[2]), 0, ...en(o[3], o[4])); }, ctl, grafik, renderer, ladezeit: bereitNach, menuzeit: menuNach, info: () => ({ dreiecke: bild.info?.[0] ?? 0, aufrufe: bild.info?.[1] ?? 0 }) }, e => { probe = null; size(); ctl.menu = true; fertig(e); }, stand); return probe; }
let bereitNach = 0, menuNach = 0;
/** Übersetzt alle Shader im Hintergrund, bevor sie gebraucht werden. Sonst steht das Bild beim ersten Boot, Regen oder Auto kurz still */
async function uebersetzen(hoechstens = 25000) { renderer.setRenderTarget(bild.A); const w = renderer.compileAsync(scene, cam).catch(() => { }); renderer.setRenderTarget(null); await Promise.race([w, new Promise(r => setTimeout(r, hoechstens))]); }
/** Gleichmässige Schritte: Ein verpasstes Bild zeigt 33 statt 17 ms, die Welt soll deswegen nicht springen. Der Schritt folgt dem Mittel, der Rest wird über die nächsten Bilder nachgeholt */
const takt = { m: 0, rest: 0, schritt(ms) { if (ms > 90 || !this.m) { this.m = Math.min(ms, 50); this.rest = 0; return ms; } this.m += (ms - this.m) * .12; this.rest += ms - this.m; const n = this.rest * .15; this.rest -= n; return Math.max(1, this.m + n); } };
let beruehrt = 0; for (const k of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchmove']) addEventListener(k, () => { beruehrt = performance.now(); }, { passive: true, capture: true });
function frame(now) {
  requestAnimationFrame(frame); if (window.__hold || !probe && grafik.warten(now, mobile && ctl.menu && menu?.begonnen && performance.now() - beruehrt > 3000 ? 30 : 0 /* Pause: Akku schonen */)) return; const ms = now - last; last = now; const dt = Math.min(.05, takt.schritt(ms) / 1000 || .016); T += dt; const a = performance.now(); if (probe) probe.vor(dt); step(dt); const r = performance.now() - a; if (probe) probe.bild(ms, r, now); else if (!ctl.menu) grafik.bild(ms, now, r); tempoanzeige.bild(ms);
}
// Stehendes braucht je Bild keine neue Lage
function ruhen() { for (const o of scene.children) if (o.isMesh && !o.userData.regt && !o.material.isMeshBasicMaterial) { o.updateMatrix(); o.matrixAutoUpdate = false; } }
function umsehen() { const p = cam.position, g = groundAt(p.x, p.z) ?? groundAt(pos.x, pos.z), neu = sicht.schritt(p.x, p.z, ctl.fly || !!tief && tief.ist(pos.x, pos.z, pos.y - 1.7) !== undefined || g === null || p.y - g > 3.6 || fz?.an?.art === 'boot' || !menu?.begonnen && ctl.menu); streuen(p, neu); brunnen_?.bild(cam); for (const [o, x, z, r] of feinNetze) o.visible = Math.hypot(Math.max(0, Math.abs(x - p.x) - r), Math.max(0, Math.abs(z - p.z) - r), Math.max(0, p.y - 30)) < FEIN; const fern = Math.max(.5, grafik.STUFE.k); for (const [o, x, z, r, w] of fernNetze) o.visible = Math.hypot(x - p.x, z - p.z) - r < w * fern; Ferne.waehle(p); return neu; }
const zugPunkt = new THREE.Matrix4();
/** Tram und Zug hinter einer gemeinsamen Tür: gefahren wird immer nur mit einem von beiden */
function schiene(tram, zug) { const o = () => zug.an ? zug : tram; return { tuerWeg: (n, p) => n.warte ? null : n.q ? zug.tuerWeg(n, p) : tram.tuerWeg(n, p), nah: p => tram.nah(p) || zug.nah(p), ein: n => n.q ? zug.ein(n) : tram.ein(n), aus: h => o().aus(h), schritt: (dt, e) => o().schritt(dt, e), fuehre: v => zug.an ? null : tram.fuehre(v), ort: s => tram.ort(s), matrix: () => tram.matrix(), will: () => o().will(), get wartet() { return o().wartet; }, sicht: () => o().sicht(), get an() { return zug.an ? { zug: zug.an, i: -1, q: { hier: zug.an.q.art === 'halt' && !zug.reist ? zug.an.q.hier || 'Zürich HB' : null, n: zug.an.f.ziel, v: zug.an.v } } : tram.an; }, get tramAn() { return tram.tram.an; }, zeichne(c, t) { trambild?.menschen(t); if (Math.hypot(c.x + 330, c.z + 620) < 420 || zug.an || c.z > 500) zug.menschen(c, t); volk.ich.unten = c.y < 6.9 && c.z < 300 && !!ug; if (volk.ich.unten || c.y < 14 && Math.hypot(c.x + 330, c.z + 620) < 300) ugl?.zeichne(c, zug.uhr()); else ugl?.ruhe(); } }; }
const dunkel = document.createElement('div'); dunkel.id = 'dunkel'; document.body.append(dunkel);
const abblenden = w => { const v = w.toFixed(2); if (dunkel.dataset.w !== v) { dunkel.dataset.w = v; dunkel.style.opacity = v; } };
function step(dt) { setzeTag(U.uTag.value, welt.h); if (ganz?.da) (ohneLoch ??= new OhneLoch({ renderer, scene, cam, U, kapp: () => bau.kapp, ziel: () => bild.A })).schritt(); if (gebiet) gebiet.schritt(cam.position, pos); randWald?.schritt(cam.position); if (ganz?.da) (unterlage ??= new Unterlage({ scene, hoehe: groundAt, unten: bodenBei, fest: blocked })).schritt(pos); hof?.schritt(cam.position, () => { schatten.dirty = true; }); signs.bild?.(cam.position); usz?.schritt(dt, T, cam); bauplatz?.schritt(dt, cam); hochbau?.schritt(cam); unten64?.schritt(dt, cam); bad?.schritt(cam); hafen?.schritt(cam.position); landung?.schritt(cam); terrasse?.schritt(cam); mittag?.schritt(cam); suedrand?.schritt(dt, cam); zug?.takt(dt); U.uTime.value = T; U.uSicht.value.w = 0; if (!window.__hold) weltSchritt(dt); if (raum?.drin) U.uRegen.value = 0; suedLicht?.licht(); ampelBild?.(); lebenDort?.schritt(Math.min(dt, .1), cam.position, welt.h, { x: -Math.sin(ctl.yaw), z: -Math.cos(ctl.yaw) }); moveTrams(T); /* vor der Kamera: wer mitfährt, sitzt im Tram dieses Bildes, nicht des letzten */ move(dt, T); trambild?.zeichne(T, bahn?.tramAn); flotte?.bild(T); if (zug) { zug.bild(dt, zug.an || cam.position.y > 34 || Math.hypot(cam.position.x + 330, cam.position.z + 620) < 460, zug.see && (cam.position.z > 480 && (cam.position.y > 34 || cam.position.x < 0))); const w = Math.max(zug.blende, zug.an ? 0 : +dunkel.dataset.w - dt * 1.1); if (!reist && (zug.blende || !zug.an && +dunkel.dataset.w)) abblenden(Math.max(0, w)); } tuer?.step(dt, pos, cam); const neu = umsehen(); auf?.step(dt, T); if (auf && (auf.uhr.S.ziel || auf.uhr.peter !== peterNach)) { peterNach = auf.uhr.peter; uhrzeit(welt.h % 24); } volk?.ich.polizei?.step(dt, T); if (rundi && !ctl.menu) { rundi.step(dt); panne(dt); } heut?.step(dt); spar?.step(dt); geld.step(dt, ctl.menu); if (volk) volk.ich.stunde = welt.h % 24, volk.ich.zeit = welt.h, volk.ich.kalt = welt.jahr === 'winter'; volk?.step(dt, T, cam, neu); raum?.step(dt, T); akt?.step(dt); if (tel && !probe) { funk.step(dt, { fz: fz?.an, aussen: !fig.s.ego, still: ctl.menu, rede: !!auf.rede }); tel.step(dt); adm?.step(dt); { const v = blickweg, a = tel.offen ? 1 : 0; if (v.k !== a) { v.k += (a - v.k) * Math.min(1, dt * 9); if (Math.abs(a - v.k) < .004) v.k = a; const hoch = mobile && innerHeight > innerWidth; if (v.k) cam.setViewOffset(innerWidth, innerHeight, hoch ? 0 : v.k * Math.min(innerWidth * .16, 190), hoch ? v.k * innerHeight * .25 : 0, innerWidth, innerHeight); else cam.clearViewOffset(); } } erste.step(dt); postGang(dt); } gruen?.step(cam.position, neu); wetterBild(dt); shadow(); nass?.step(cam, hemi); if (!window.__hold) ton?.step(dt); if ((step.n = (step.n | 0) + 1) % 12 === 1) { stream(); where(); } if (!raum?.drin) ort_?.step(dt); if (step.n % 6 === 2) tuerHinweis(); if (step.n % (mobile ? 4 : 2) === 1) drawMini(); { const b = renderer.getDrawingBufferSize(new THREE.Vector2()); bild.size(b.x, b.y, bild.mass); const o = volk?.ich.ort, a = bild.fig; bild.leute = volk?.V_.bewegte; bild.fig = o ? { x: o.x, y: o.y, z: o.z, x0: a?.x ?? o.x, y0: a?.y ?? o.y, z0: a?.z ?? o.z, r: fz?.an ? 2.4 : .75 } : null; if (o) { const h = (a, b) => bodenBei(o.x + a, o.z + b, o.y) ?? o.y, g = v => Math.abs(v) < .5 ? v : 0; bild.fig.sx = g((h(.7, 0) - h(-.7, 0)) / 1.4); bild.fig.sz = g((h(0, .7) - h(0, -.7)) / 1.4); } } const u = ug?.bild(cam, T, renderer.toneMappingExposure); if (u?.stadtweg) cam.layers.set(1); const weit = cam.far; if (u?.weit) { cam.far = u.weit; cam.updateProjectionMatrix(); } const zurueck = auf?.uhr.schau(cam); Enger.enger(scene, cam); buendel.vor(cam); buendel.ohneTeile(() => bild.render(U.uNight.value)); Enger.frei(); buendel.danach(); zurueck?.(); tel?.kamera.nachBild(renderer.domElement); cam.layers.set(0); if (u?.weit) { cam.far = weit; cam.updateProjectionMatrix(); } }
/** Balkone, Erker und Vorgärten der Wohnquartiere (wohnen.js); einige kahle Wände bekommen dabei die Fassade ihres Hauses */
async function wohnhaeuserLaden() {
  const [d, t] = await Promise.all([gz('data/wohnhaus.txt'), gz('data/wohnhaus_teile.txt')]), W_ = await volk.wohnen(d, t, festeZelle,
    (q, n) => bau.neu?.(q) || hb.lage.drin(q[0], q[2], 1) || ['dach', 'post', 'busch', 'zaun'].includes(n) && torweg(q[0], q[2], .9, q[1] + .5));
  const ru = laeufe.image.data; for (const [i, st, f, s] of W_.fassade) { ru[i * 8 + 2] = st + (s >= 2 ? 0 : 16 * Math.floor(ru[i * 8 + 2] / 16)); /* ab 2: Spital, keine Schaufenster */ ru[i * 8 + 4] = f; ru[i * 8 + 3] = s; } runden(ru); laeufe.needsUpdate = true;
}
/** Schilder, Hydranten, Sammelstellen, Plakate, Baustellen und Farbe auf der Fahrbahn (strasse.js) */
async function strassenraumLaden() {
  const [d, t] = await Promise.all([gz('data/strassenraum.txt'), gz('data/strassen_teile.txt')]), W_ = await volk.wohnen(d, t, festeZelle, q => { const g = groundAt(q[0], q[2]); if (g === null || Math.abs(g - q[1]) > .8 || bau.neu?.(q) || hb.lage.drin(q[0], q[2], .6) || torweg(q[0], q[2], .7, q[1] + .5) || schere?.drin(q[0], q[2], .4)) return true; q[1] = g - .01; return false; }, strassenraum);
  for (const k of ['weiss', 'gelb']) { const o = add(markierungen(W_[k], groundAt), bauM.belag[k]); o.name = 'Markierung ' + k; o.scale.setScalar(1 / 128); o.position.set(0, 30, 0); await naechstesBild(); }
}
/** Einrichtung der Höfe (hoefe.js), nach dem Strassenraum */
let hof = null;
/** Strassen, Gärten und Bäume gleich ausserhalb der begehbaren Karte (rand.js) */
let umlandHoehe = null, randWald = null; async function randLaden() { randWald = await stadtrand({ U, hoehen: umlandHoehe, wald: gruen.wald, mobil: mobile }); }
async function hoefeLaden() { hof = hoefe({ scene, volk, groundAt, belag: bauM.belag, fest: festeZelle, falsch: q => { const g = groundAt(q[0], q[2]); return g === null || Math.abs(g - q[1]) > .6 || bau.neu?.(q) || hb.lage.drin(q[0], q[2], .6) || torweg(q[0], q[2], .9, q[1] + .5) || schere?.genau(q[0], q[2], 1) || bauzone(q[0], q[2]); } }); schatten.dirty = true; }
/** Unispital: Vorfahrt, Notaufnahme, Landeplatz, Park (spital.js) */
let usz = null, bauplatz = null, hochbau = null, unten64 = null, bad = null, hafen = null, landung = null, terrasse = null, mittag = null, suedrand = null; async function spitalLaden() { usz = spital({ scene, volk, groundAt, belag: bauM.belag, fest: festeZelle, nacht: () => U.uNight.value }); await naechstesBild(); bauplatz = await baustelle({ ruhe: luft, scene, fest: festeZelle, nacht: () => U.uNight.value }); await naechstesBild(); landung = schiffsstege({ scene, volk, U, nacht: () => U.uNight.value }); bootsraum(volk.D.boot); await naechstesBild(); terrasse = terrasseBau({ scene, volk, U, nacht: () => U.uNight.value }); if (rund?.bild) wandbilder(scene, rund.bild, tex).catch(e => console.error('Wandbilder fehlen:', e.message)); schatten.dirty = true; }
/** Marroni, Flohmarkt, freie Stühle, Strassenkunst, Wasserspiel und die Leute dazu (plaetze.js) */
async function plaetzeLaden() {
  const [d, t] = await Promise.all([gz('data/platz.txt'), gz('data/platz_teile.txt')]), raus = {}, zelle = (x, z) => Math.floor((H / 2 - z) * 4) * W * 4 + Math.floor((x + W / 2) * 4); volk.ich.platz = raus;
  await volk.wohnen(d, t, festeZelle, (q, n) => { if (n === 'handel' || n === 'tour' || n === 'blasen' || n === 'wasser') return false; const g = groundAt(q[0], q[2]); if (g === null || Math.abs(g - q[1]) > .8 || bau.neu?.(q) || hb.lage.drin(q[0], q[2], .4) || torweg(q[0], q[2], .5, q[1] + .5) || schere?.drin(q[0], q[2], .4)) return true; q[1] = g; return false; },
    w => plaetze({ ...w, zelle, stein: feinSetze, pos, ctl, fig, ton: () => ton, baenke: C.bench, brunnen: C.fountain, neuZeichnen: () => volk.neuZeichnen(), raus: Object.assign(raus, { spiel: w.spiel, spielt: w.spielt }) }));
  if (ort_) { const { nah, tun } = ort_; const fs = () => volk?.ich.arbeit?.feste, stand = () => fig && !fig.s.sitz && !fz?.an && !ctl.fly ? fs()?.nah(pos) : null; ort_.nah = () => nah() || raus.nah() || stand(); ort_.tun = () => nah() ? tun() : raus.nah() ? raus.tun() : !!stand() && fs().kauf(fig, pos); }
}
const festeZelle = (x, z) => feinSetze(Math.floor((H / 2 - z) * 4) * W * 4 + Math.floor((x + W / 2) * 4), 1);
/** Büsche und Hecken halten auf. Der Rand gibt nach: gesperrt ist nur der Kern, damit man sie streifen kann */
function buescheFest() { const zellen = (x, z, r, trifft) => { for (let u = -r; u <= r; u += .25) for (let v = -r; v <= r; v += .25) if (trifft(u, v) && !blocked(x + u, z + v)) festeZelle(x + u, z + v); };
  for (const [x, , z, , s] of gruen.buesche) { const r = .55 * s; zellen(x, z, r, (u, v) => u * u + v * v <= r * r); }
  for (const [x, , z, a, l] of gruen.hecken) { const c = Math.cos(a), n = Math.sin(a); zellen(x, z, .75, (u, v) => Math.abs(u * c - v * n) < .55 * l && Math.abs(u * n + v * c) < .2); } }
let laeufe = null, rund = null;
const runden = ru => { for (let i = 0; i < rund.w.length; i += 4) { const r = rund.w[i] * 8, [b, e, n, z, y] = rund.k[rund.w[i + 1]]; ru[r] = b; ru[r + 1] = e; ru[r + 2] = ru[n * 8 + 2] % 16; ru[r + 3] = ru[n * 8 + 3]; ru[r + 4] = ru[n * 8 + 4]; ru[r + 5] = -1; /* keine Haustüre */ ru[r + 7] = y; }
  /* hohe freie Wände, die als Brandmauer galten */ for (let i = 0; i < rund.f.length; i += 2) { const r = rund.f[i] * 8, n = rund.f[i + 1] * 8; ru[r + 2] = ru[n + 2] % 16; ru[r + 3] = ru[n + 3]; ru[r + 5] = -1; }
  /* kahle Wände (kahl/waehlen.py): Fenster wie am übrigen Haus oder eine Brandmauer mit Spuren */ if (rund.kahl) for (let i = 0; i < rund.kahl.length; i += 3) { const r = rund.kahl[i] * 8, n = rund.kahl[i + 1] * 8; if (ru[r + 2] % 16) continue; if (n >= 0) { ru[r + 2] = ru[n + 2] % 16; ru[r + 3] = ru[n + 3]; } ru[r + 5] = rund.kahl[i + 2]; }
  /* Haustüren aus dem Modell (nah/tueren_wand.py): dahinter bleibt die Wand glatt */ const tu = rund.tuer || []; for (let i = 0; i < tu.length; i += 2) if (ru[tu[i] * 8 + 5] > -9.5) ru[tu[i] * 8 + 5] = 200 + tu[i + 1] / 100; };

async function verkehrLaden() {
  const [R, Qu, Sp] = (await Promise.all([gz('data/regeln.txt'), gz('data/querung.txt'), gz('data/velospur.txt')])).map(d => JSON.parse(new TextDecoder().decode(d))), platzfrei = q => !hb.lage.drin(q[0], q[2], .5) && !inPoly(bau.weg_moebel, q[0], q[2]) && !schere?.drin(q[0], q[2], .3) && !torweg(q[0], q[2]), richt = (r, s) => { const a = at(r, s - 1), b = at(r, s + 1), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [(b[0] - a[0]) / l, (b[2] - a[2]) / l]; };
  const teileV = () => { const o = []; TA.forEach((m, i) => { const e = m.elements; if (e[15] && (e[0] || e[2])) o.push([e[12], e[14], e[0], e[2], e[13], routes[i / 7 | 0]?.jetzt?.v || 0]); }); return o; };
  /* Tramspitze und der Weg der nächsten 3.5 Sekunden */
  const tramVor = () => routes.flatMap((r, i) => { const q = r.jetzt; if (!q || q.s >= r.L || q.s < 0) return []; const p = at(r, q.s), [dx, dz] = richt(r, q.s), v = q.v * (1 - brems[i].k), vor = []; for (let u = 2; u < v * 3.5; u += 2.4) vor.push(at(r, q.s + u)); return [{ x: p[0], y: p[1], z: p[2], dx, dz, v, vor }]; });
  await naechstesBild(); volk.ich.verkehr = volk.ich.regeln({ R, trams: teileV, tramVor, signale: R.signale.filter(platzfrei), fest: festeZelle, masse: AUTOMASS, blocked, hupe: (c, x) => { if (Math.hypot(c.x - cam.position.x, c.z - cam.position.z) < 120) ton?.hupe(c.x + c.dx * 1.8, c.y + .7, c.z + c.dz * 1.8, x ? .55 : .22, .92 + (c.id * 7 % 10) * .02); } });
  await naechstesBild(); buescheFest(); await naechstesBild(); volk.ich.radeln(Sp); volk.ich.queren(Qu); await naechstesBild(); fussampeln({ scene, F: volk.ich.fussgang, licht: Qu.licht.filter(platzfrei), fest: festeZelle, ich: volk.ich });
}
let teileFertig, suedLicht, arbeitDa; const arbeitDaten = new Promise(f => arbeitDa = f);
/** Adressen und Läden im Süden kommen zur Arbeit dazu, sobald beides geladen ist */
const arbeitSued = w => arbeitDaten.then(d => { const k = d.str.length; d.str.push(...w.str); for (const q of w.adr) q[0] += k; d.adr.push(...w.adr); d.abholen.push(...w.abholen); }); const teileDa = new Promise(f => teileFertig = f); // Vorlagen für Häuser und Strassenraum sind geladen
let brunnen_ = null, brunnenSued = [];
/** Alle 150 Brunnen der Innenstadt: berühmte nach Fotos, die übrigen in fünf gewöhnlichen Formen. Auch der Klang braucht ihre Plätze */
async function brunnenLaden() { const d = (await gz('data/brunnen.txt')).slice().buffer; brunnen_ = brunnenwelt({ scene, daten: d, U, mobil: mobile, groundAt, blocked, fest: festeZelle, punkte: [...C.fountain.map(q => [...q.slice(0, 3), q[3] || 0, 'f']), ...(C.drinking_water || []).map(q => [...q.slice(0, 3), q[3] || 0, 'd'])] }); C.fountain.splice(0, C.fountain.length, ...brunnen_.alle.map(q => [q.x, q.y, q.z, q.a])); if (brunnenSued.length) brunnen_.neueKacheln(brunnenSued); brunnen_.stoffe(); }
async function fahrzeugeLaden() { if (!kern) return teileFertig(); await verkehrLaden().catch(e => console.error('Verkehrsregeln fehlen:', e.message)); await naechstesBild(); await wohnhaeuserLaden().catch(e => console.error('Wohnhäuser fehlen:', e.message)); await naechstesBild(); await strassenraumLaden().catch(e => console.error('Strassenraum fehlt:', e.message)); await naechstesBild(); await randLaden().catch(e => console.error('Stadtrand fehlt:', e.message)); await naechstesBild(); await hoefeLaden().catch(e => console.error('Höfe fehlen:', e.message)); try { await spitalLaden(); } catch (e) { console.error('Spital fehlt:', e.message); } teileFertig(); await naechstesBild(); await plaetzeLaden().catch(e => console.error('Plätze fehlen:', e.message)); await naechstesBild(); await ugBauen?.(); ugBauen = null; await naechstesBild(); const [vk, zk, f, rq, wh, us] = await Promise.all([gz('data/verkehr.txt'), gz('data/zugkoepfe.txt'), gz('data/fahrzeuge.txt'), gz('data/requisiten.txt'), pixels('data/wasser.png'), pixels('data/ufersperre.png')]), qt = {}, hoehe = new Uint16Array(W * H), sperre = new Uint8Array(W * H * 4), teile = {}; await naechstesBild(); for (let i = 0; i < hoehe.length; i++) hoehe[i] = wh.data[i * 4] << 8 | wh.data[i * 4 + 1]; await naechstesBild(); for (let i = 0; i < sperre.length; i++) sperre[i] = us.data[i * 4];
  (await lese(rq.buffer)).scene.traverse(o => { if (o.isMesh) qt[o.name] = qt[o.parent?.name] = o.geometry; }); for (const b of [f, vk, zk]) { (await lese(b.buffer)).scene.traverse(o => { if (o.isMesh) teile[o.name] = teile[o.parent?.name] = o.geometry; }); await naechstesBild(); } const zugM = await zugmodelle(teile, luft); await naechstesBild(); if (ug && !ugl) { ugl = untergrundleben({ scene, ug, volk, fest: festBei, mobil: mobile }); await naechstesBild(); } fz = fahren({ scene, U, volk, kern, teile, wasser: { hoehe, sperre }, W, H, groundAt, bodenBei, festBei, block, feinSetze, blocked, fig, ctl, cam, pos, trams: () => TA, zuege: () => zug, schiffe: () => flotte, ton: () => ton, mobil: mobile, tunnel: wege.tunnel, aussen: () => gebiet }); volk.ich.fz = fz; for (const t of gebiet?.K.values() || []) if (t.fertig) fz.kachelDa(t.c, t.r); trambild = tramBild({ scene, U, volk, teile, routes, TA, glas: fz.glas, cam, mobil: mobile, tuerTon: (i, auf) => { const e = TA[i * 7 + 2].elements; if (bahn?.tramAn?.i !== i) ton?.einmal(auf ? 'tuer_auf' : 'tuer_zu', { x: e[12], y: e[13] + 1.4, z: e[14], ref: 8, g: .5, hall: .2, ton: .8 }); } }); flotte = schiffe({ scene, U, volk, teile, glas: fz.glas, cam, mobil: mobile, wasserAt: fz.wasserAt }); zug = zugverkehr({ ug, bodenBei, festBei, modelle: zugM, scene, U, hb, volk, ctl, cam, pos, fig, welt, groundAt, blocked, mobil: mobile, ton: () => ton, laut: () => ton?.laut?.wert ?? 0, hinweis: (s, d) => hint(s, 1, d) }); bahn = volk.ich.tram = schiene(mitfahren({ volk, teile, routes, TA, U, groundAt, blocked, fig, ctl, cam, pos, ton: () => ton }), zug); for (const q of START) { const e = fz.stelle(...q); if (e && q[0] === 'auto') Object.assign(e, { typ: 'klein', farbe: volk.F.auto[5] }); }
  await brunnenLaden().catch(e => console.error('Brunnen fehlen:', e.message)); await naechstesBild();
  auftraegeLaden({ ...teile, ...qt }); }
const belohnt = () => auf?.belohnt();
function auftraegeLaden(teile) {
  const abseits = (x, z) => ![...C.tram.map(l => [l, 3]), ...volk.D.fahrt.map(l => [l, 3])].some(([l, n]) => { for (let i = 0; i + 2 * n - 1 < l.length; i += n) { const ux = l[i + n] - l[i], uz = l[i + 2 * n - 1] - l[i + 2], k = Math.max(0, Math.min(1, ((x - l[i]) * ux + (z - l[i + 2]) * uz) / (ux * ux + uz * uz || 1))); if (Math.hypot(l[i] + ux * k - x, l[i + 2] + uz * k - z) < 2.9) return true; } return false; });
  auf = auftraege({ welt_: () => brunnen_, schreibt: (...a) => tel?.schreibt(...a), hb: () => hb, neuesBild: () => { schatten.dirty = true; }, kies: bauM?.belag?.platzkies, bad: () => schwi, scene, U, volk, teile, W, H, walk, block, fein: () => fein, setzeBlock, groundAt, blocked, frei: free, abseits, fig, ctl, cam, pos, welt, routes, baenke: C.bench, abfahrt: ABF, blende: f => { abblenden(1); f?.(); }, knopfNeu: () => tuerHinweis(), trams: () => TA, zeit: () => T, mobil: mobile, uhren: () => uhrenListe, fz: () => fz, bahn: () => bahn, ton: () => ton, laut: ton.laute, pad: () => hand.da, hinweis: (s, d) => hint(s, 1, d), still: () => !!probe, aussen: () => gebiet?.ausgebaut ? gebiet : null, raum: () => raum?.offen || raum?.drin }); volk.ich.auftrag = auf; auf.belohnt(); ort_?.hindernisse(); ort_?.belohnt(); handyLaden().then(arbeitLaden).then(polizeiLaden).then(raeumeLaden).catch(e => console.error('Arbeit fehlt:', e.message)); }
/** Kurier, Taxi, Limmatputzete und Gelegenheiten. Adressen: scripts/adressen.py */
/** Schwarzweissbild aus einem Blitzer: von a nach b geschaut */
function blitzbild(ax, ay, az, bx, by, bz) { const b = 384, h = 256, c = new THREE.PerspectiveCamera(46, b / h, .2, 260), z = new THREE.WebGLRenderTarget(b, h, { type: THREE.HalfFloatType }); c.position.set(ax, ay, az); c.lookAt(bx, by, bz); c.updateMatrixWorld(); const s = renderer.shadowMap.needsUpdate; renderer.setRenderTarget(z); renderer.clear(); renderer.render(scene, c); const d = new Uint16Array(b * h * 4); renderer.readRenderTargetPixels(z, 0, 0, b, h, d); renderer.setRenderTarget(null); renderer.shadowMap.needsUpdate = s; z.dispose();
  const l = new Float32Array(b * h), f = THREE.DataUtils.fromHalfFloat; let m = 0; for (let i = 0; i < l.length; i++) { const v = f(d[i * 4]) * .3 + f(d[i * 4 + 1]) * .59 + f(d[i * 4 + 2]) * .11; l[i] = Number.isFinite(v) ? Math.max(0, v) : 1; m += Math.min(l[i], 1.5); } m /= l.length; const k = document.createElement('canvas'); k.width = b; k.height = h; const x = k.getContext('2d'), I = x.createImageData(b, h); for (let j = 0; j < h; j++) for (let i = 0; i < b; i++) { const v = l[(h - 1 - j) * b + i] * .42 / Math.max(.02, m), r = Math.hypot(i / b - .5, j / h - .5), g = (1 - Math.exp(-v * 1.5)) ** .6 * (1.08 - r * r * 1.1) * 255 + (Math.random() - .5) * 16, o = (j * b + i) * 4; I.data[o] = I.data[o + 1] = I.data[o + 2] = g; I.data[o + 3] = 255; } x.putImageData(I, 0, 0); return k; }
async function polizeiLaden() { if (!volk.ich.verkehr) return; const daten = JSON.parse(new TextDecoder().decode(await gz('data/streife.txt'))); await naechstesBild();
  volk.ich.polizei = streife({ scene, U, volk, teile: fz.teile, fig, ctl, cam, pos, W, H, groundAt, blocked, fz: () => fz, bahn: () => bahn, ton: (n, o) => n === 'stempel' ? ton?.stempel?.() : n === 'ausloeser' ? ton?.ausloeser?.() : ton?.einmal(n, o), sirene: q => ton?.sirene?.(q), daten, sprich: auf.sprich, sage: auf.sage, rede: () => auf.rede, geld, franken, mobil: mobile, welt, wege: () => wegfeld({ W, H, walk, block }), strasse: strassenRaster, fest: festeZelle, foto: (...a) => { const k = blitzbild(...a); try { localStorage.setItem('blitzfoto', k.toDataURL('image/jpeg', .82)); } catch { } return k; }, art: autoArt, gesperrt: (x, z) => hb.lage.drin(x, z, .5) || inPoly(bau.weg_moebel, x, z) || !!schere?.drin(x, z, .3) || !!torweg(x, z) }); }
let strassenRaster = null, raum = null;
/** Café, Laden, Hutladen und die eigene Wohnung (raeume.js). Die Räume selbst laden erst, wenn man hineingeht */
async function raeumeLaden() { if (!fein) return; await naechstesBild();
  volk.ich.raum = raum = raeume({ griff: (q, f) => { tg ??= neuerGang(); return !!tuer && !tg.an && tg.beginne(q, 'laden', f); }, tier: (...a) => ton?.tier(...a), musikAn: () => !!funk?.stand.an, musik: () => funk?.waehle(funk.stand.an ? -1 : funk.stand.s), musikWas: () => { const s = funk.stand.s; return `<b>${funk.SENDER[s].name}</b>: ${funk.jetzt(s).q[1]}`; }, scene, U, volk, pos, ctl, cam, fig, W, H, walk, block, feinSetze, setzeBlock, setzeHoehe, lade: gz, bild: async u => createImageBitmap(await (await fetch(u)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), renderer, geld, franken, welt, sage: auf.sage, mobil: mobile, baenke: C.bench, fz: () => fz, bahn: () => bahn, ton: (n, o) => n === 'stempel' ? ton?.stempel?.() : ton?.einmal(n, o), setTime, uhr: h => { welt.h = Math.floor(welt.h / 24) * 24 + h + (h <= welt.h % 24 ? 24 : 0); welt.alt = welt.h; setTime(h); }, gestellt: () => camAlt.copy(cam.position), umziehen: () => menu.zeige('Figur'),
    licht: tag => { sun.intensity = .35 * tag; hemi.intensity = 1.9 / renderer.toneMappingExposure; hemi.color.set(0xffecd2); hemi.groundColor.set(0xb58f6c); scene.environmentIntensity = .35 / renderer.toneMappingExposure; }, wo: n => { $('str').textContent = n || ''; } }); }
let funk = null, tel = null, erste = null; const blickweg = { k: 0 }; /* Handy offen: das Bild rückt, damit die Figur daneben oder darüber frei steht */
/** Autoradio, Handy und die Führung für neue Spieler */
async function handyLaden() { await naechstesBild();
  const tuerZiel = n => { const t = raum?.tueren.find(t => t.n === n); return t && { x: t.x + t.c * 1.4, z: t.z + t.s * 1.4, name: RAUMNAME[n] }; }, wo = () => raum?.ort || (ctl.fly ? cam.position : pos), frei = q => { for (let r = 0; r < 45; r += 1.5) for (let a = 0; a < 6.28; a += r ? 1.6 / r + .1 : 7) { const x = q.x + Math.cos(a) * r, z = q.z + Math.sin(a) * r; if (free(x, z)) return { ...q, x, z }; } return q; };
  const feste = ORTE.filter(o => !o[5]).map(o => { const [x, z] = en(o[1], o[2]); return { x, z, name: o[0] }; }), orte = () => [...['wohnung', 'cafe', 'laden', 'kleider'].map(tuerZiel).filter(Boolean), ...feste];
  const ziele = { wohnung: () => tuerZiel('wohnung'), cafe: () => tuerZiel('cafe'), arbeit: () => { const A = auf?.gast, d = o => Math.hypot(o.x - pos.x, o.z - pos.z), q = A?.laden?.filter(p => p.da && p.angebot !== null && d(p) < 130).sort((a, b) => d(a) - d(b))[0] || A?.liste?.().find(q => q.id === 'kurier')?.ort, t = (!q || d(q) > 400) && A?.taxis?.filter(t => !t.weg).map(t => ({ x: t[0], z: t[2], taxi: true })).sort((a, b) => d(a) - d(b))[0]; return t && !(q && d(q) < d(t)) ? { ...t, name: 'Taxi' } : q && { x: q.x, z: q.z, name: 'Laden' }; }, velo: () => { let b = null, g = 1e9; for (const q of volk.D.velo) { if (q.kurier || q.weg) continue; const d = Math.hypot(q[0] - pos.x, q[2] - pos.z); if (d < g) { g = d; b = q; } } return b && { x: b[0], y: b[1] + 1.7, z: b[2], name: 'Dein Velo' }; } };
  funk = radio({ ton: () => ton, mobil: mobile, pad: () => hand.da });
  const w_ = { get sued() { return aussen_.bild ? GEBIET : null; }, baeume: baumListe(), ctl, fig, cam, pos, welt, W, H, mobil: mobile, geld, franken, radio: funk, ziele, wo, orte, ton: () => ton, pad: () => hand.da, nummer: n => volk.V_.figuren.findIndex(f => f.name === n), auftraege: () => auf, sage: auf.sage, heute: () => volk?.ich.arbeit?.feste.heute(pos, welt.h, !!aussen_.bild), ziel: () => auf.eigen, setzeZiel: q => auf.setzeZiel(q && frei(q)), groundAt, haus: (x, z) => block[Math.floor((H / 2 - z) * 2) * W * 2 + Math.floor((x + W / 2) * 2)] > 230,
    reise: o => { goto(o.x, o.z, 0, o.x + 3, o.z + 3); }, ort: () => $('str').textContent, stunde: () => welt.h % 24, jahreszeit: j => { welt.jahr = j; try { localStorage.setItem('jahreszeit', j); } catch { } }, nass: () => U.uRegen.value > .1 && !raum?.drin, zuFuss: () => !stg?.an && !schwi?.an && !auf?.frei_?.B && !ctl.fly && !fz?.an && !bahn?.an, kameraOk: () => !ctl.fly && !fz?.an && !bahn?.an && !raum?.offen && !auf.rede, ruf: v => { if (v === 'ende') erste?.ende(); else if (v === 'panne') flicke(); }, rundi: () => rundi, jetzt: () => auf.jetzt, gross: big, drohne: toggle, heut: () => heut, spar: () => spar, gemacht: (f, neu, m) => { if (m) volk.ich.melde('foto', m); }, fliegt: () => ctl.fly, figur: () => menu.zeige('Figur'), kreis: () => ort_?.lage(pos) ?? $('kreis').textContent,
    benenne: (x, z) => { let b = null, g = 22; for (const o of orte()) { const d = Math.hypot(o.x - x, o.z - z); if (d < g) { g = d; b = o; } } return b || { x, z, name: strasseBei({ x, z }) || 'Punkt auf der Karte' }; },
    male: (x, s) => { x.drawImage(mc, -W / 2, -H / 2); aussenKarte(x); ort_?.grenzen(x, s, true); auf.aufKarte(x, s, true); volk.ich.polizei?.karte(x, s); rundi?.karte(x, s); raum?.karte(x, s); spar?.karte(x, s); x.font = `700 ${24 / s}px "Archivo Narrow",Arial`; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 6 / s; x.strokeStyle = '#0a0f1e'; for (const o of feste) { x.fillStyle = '#ffd23c'; x.beginPath(); x.arc(o.x, o.z, 7 / s, 0, 7); x.fill(); if (s > 1.1) { x.fillStyle = '#fff'; x.strokeText(o.name, o.x, o.z - 14 / s); x.fillText(o.name, o.x, o.z - 14 / s); } } } }; tel = handy(w_); const admHolen = () => admin({ ...w_, reise: q => { if (ctl.menu) menu.spielen(); w_.reise(q); } }, () => gz('data/admin.txt').then(u => JSON.parse(new TextDecoder().decode(u)), () => null)).then(a => adm = a); let admLauf = null; admDa(() => adm || (admLauf ??= admHolen().finally(() => admLauf = null))); if (adminAn()) admKommt.then(f => f()).then(a => { if (adminGleich && ctl.menu) a?.auf(); });
  rundi = volk.ich.rennen = rennen({ scene, U, volk, fz: () => fz, auf: () => auf, pos, ctl, ton: () => ton, geld, franken, groundAt, blocked, frei: free, bereit: () => !!fz?.teile && !raum?.drin && !bahn?.an }); volk.ich.rundiAus = () => erste?.an || (volk.ich.polizei?.F.phase ?? 'ruhe') !== 'ruhe';
  stg = steigwerk({ fz: () => fz, fig, pos, ctl, volk, ton: () => ton, boden: (x, z, y) => bodenBei(x, z, y), frei: (x, z, y, eng) => { const g = bodenBei(x, z, y); return g !== null && Math.abs(g - y) < .6 && !(eng ? [[0, 0]] : [[.3, 0], [-.3, 0], [0, .3], [0, -.3], [0, 0]]).some(([a, b]) => festBei(x + a, z + b, y)); } });
  schwi = schwimmen({ volk, gelaender: () => gelaender(groundAt), fig, pos, ctl, groundAt, free, blockiert: blocked, haus: w_.haus, W, H, welt, mobil: mobile, fz: () => fz, ton: () => ton, pad: () => hand.da, sage: (s, d) => hint(s, 1, d) });
  heut = heute({ bad: () => schwi, volk, pos, ctl, fig, geld, franken, ziele, frei, auf: () => auf, fz: () => fz, bahn: () => bahn, rundi: () => rundi, tel: () => tel, neu: () => !!erste?.an, lose: () => !!erste?.lose, halte: () => routes.flatMap(r => r.plan.ab.filter(q => q.hier && q.s < r.L).map(q => { const p = at(r, q.s); return { x: p[0], z: p[2] }; })) });
  spar = volk.ich.spar = sparen({ scene, U, volk, pos, ctl, fig, geld, groundAt, frei: free, fest: (x, z) => z > H / 2 ? gebiet?.setze?.(x, z, 1) : festeZelle(x, z), abseits: (x, z) => auf.abseits(x, z), baenke: C.bench, auf: () => auf, fz: () => fz, raum: () => raum, tel: () => tel, ton: () => ton, zuFuss: w_.zuFuss, neuesBild: () => { schatten.dirty = true; } });
  tel.frei = frei; tel.benenne = w_.benenne;
  erste = einstieg({ pos, ctl, auf, handy: tel, fz: () => fz, raum: () => raum, hinweis: (s, d) => hint(s, 1, d), mobil: mobile, pad: () => hand.da, geld, ziele, spar: () => spar, belegt: () => rundi?.an || !!bahn?.an });
  document.body.classList.add('mithandy'); }
/** Nach einem Auftrag meldet sich, wem man geholfen hat; dazu ein paar Hinweise, wenn sie passen */
const DANACH = { znueni: ['rosmarie', 'Merci nomal für s Usträge! Alli händ gschwärmt. Wenn d öfter so liefere wettsch: D Kurierzentrale suecht immer öpper.', [['Arbeit ansehen', 'app', 'Aufträge']]], boeoegg: ['ruedi', 'De Böögg isch gsund am Platz, und ich au. Das vergisst dir d Zunft nie!', null], giige: ['mira', 'D Giige isch wider da und tönt schöner als vorher. Am Abig spiel ich für dich.', null] };
const wegZu = id => { const q = AUF_START[id]; return [['Weg zeigen', 'ziel', { x: q.x, z: q.z, name: AUF_NAME[id] }]]; };
for (const k of SREIHE) { const n = SREIHE[SREIHE.indexOf(k) + 1]; DANACH[k] = [...SPOST[k], n ? wegZu(n) : null]; }
for (const k of ZREIHE) { const n = ZREIHE[ZREIHE.indexOf(k) + 1]; DANACH[k] = [...(n ? ZPOST[k] : ZPOST[k].selma), n ? wegZu(n) : null]; }
let spaeterT = 0;
for (const k of UREIHE) { const n = UREIHE[UREIHE.indexOf(k) + 1]; DANACH[k] = [...(n ? UPOST[k] : UPOST[k].hb), n ? wegZu(n) : null]; }
for (const k of WREIHE) { const n = WREIHE[WREIHE.indexOf(k) + 1]; const [v, t, de] = WPOST[k]; DANACH[k] = [v, t, n ? wegZu(n) : null, de]; } for (const k of LREIHE) { const n = LREIHE[LREIHE.indexOf(k) + 1]; const [v, t, de] = LPOST[k]; DANACH[k] = [v, t, n ? wegZu(n) : null, de]; }
for (const k of GREIHE) { const n = GREIHE[GREIHE.indexOf(k) + 1]; const [v, t, de] = GPOST[k]; DANACH[k] = [v, t, n ? wegZu(n) : null, de]; }
for (const k of FREIHE) { const n = FREIHE[FREIHE.indexOf(k) + 1]; const [v, t, de] = FPOST[k]; DANACH[k] = [v, t, n ? wegZu(n) : null, de]; }
DANACH.tafel = [...APOST.tafel, null]; DANACH.probe = [...TPOST.probe, wegZu('letschti')]; DANACH.letschti = [...TPOST.letschti.ja, null];
let postT = 5, postZeit = 0; const warFertig = {};
function postGang(dt) { if ((postT -= dt) > 0 || ctl.menu || !tel || erste?.an) return; postT = 3; postZeit += 3; if (!auf.z.fertig.ton && !auf.z.laufend && !tel.hat('seenacht') && (postZeit > 240 || auf.z.fertig.znueni && postZeit > 40 || Math.hypot(pos.x + 331, pos.z - 3284) < 700)) tel.schreibt(...SPOST.lockruf, wegZu('ton'), 'seenacht'); if (!auf.z.fertig.spaat && !auf.z.laufend && !tel.hat('uhr') && (auf.z.fertig.nacht && postZeit > 40 || postZeit > 420 || Math.hypot(pos.x + 75, pos.z - 130) < 70)) tel.schreibt(...UPOST.lockruf, wegZu('spaat'), 'uhr'); if (!auf.z.fertig.durre && !auf.z.laufend && !tel.hat('zimmer') && (auf.z.fertig.znueni && postZeit > 90 && tel.hat('fertig_znueni') || auf.z.fertig.minute && postZeit > 40 || postZeit > 620 || auf.z.fertig.znueni && Math.hypot(pos.x - 157, pos.z - 282) < 45)) tel.schreibt(...ZPOST.lockruf, wegZu('durre'), 'zimmer'); if (auf.z.fertig.zimmer) { DANACH.zimmer = [...ZPOST.zimmer[auf.z.fertig.zimmer.wer], null]; spaeterT += 3; const o = ZDREI.filter(k => k !== auf.z.fertig.zimmer.wer).find(k => !tel.hat('spaeter_' + k)); if (o && spaeterT > 240 && tel.hat('fertig_zimmer')) { spaeterT = 0; tel.schreibt(o, ZPOST.spaeter[o], null, 'spaeter_' + o); } } if (!auf.z.fertig.tafel && !auf.z.laufend && !tel.hat('tafel') && alleOffen(auf.z) && postZeit > 60) tel.schreibt(...APOST.lockruf, wegZu('tafel'), 'tafel'); if (!auf.z.fertig.flasche && !auf.z.laufend && !tel.hat('schipfe') && (postZeit > 420 || auf.z.fertig.znueni && postZeit > 90 || Math.hypot(pos.x - 5, pos.z + 24) < 60)) tel.schreibt(...FPOST.lockruf.slice(0, 2), wegZu('flasche'), 'schipfe', FPOST.lockruf[2]); if (!auf.z.fertig.hosesack && !auf.z.laufend && !tel.hat('woschchuchi') && (postZeit > 840 || auf.z.fertig.zimmer && postZeit > 150 || Math.hypot(pos.x + 467, pos.z + 208) < 45)) tel.schreibt(...WPOST.lockruf.slice(0, 2), wegZu('hosesack'), 'woschchuchi', WPOST.lockruf[2]); if (!auf.z.fertig.glismet && !auf.z.laufend && !tel.hat('leuschal') && (postZeit > 1000 || auf.z.fertig.znueni && postZeit > 200 && Math.hypot(pos.x + 148, pos.z + 540) < 60 || Math.hypot(pos.x + 148, pos.z + 540) < 30 && postZeit > 30)) tel.schreibt(...LPOST.lockruf.slice(0, 2), wegZu('glismet'), 'leuschal', LPOST.lockruf[2]); if (!auf.z.fertig.gebiss && !auf.z.laufend && !tel.hat('fundbuero') && (postZeit > 540 || auf.z.fertig.giige && postZeit > 120 || Math.hypot(pos.x + 168, pos.z + 626) < 45)) tel.schreibt(...GPOST.lockruf.slice(0, 2), wegZu('gebiss'), 'fundbuero', GPOST.lockruf[2]); if (!auf.z.fertig.probe && !auf.z.laufend && !tel.hat('trampult') && (postZeit > 300 || auf.z.fertig.giige && postZeit > 60 || Math.hypot(pos.x - 433, pos.z + 15) < 60)) tel.schreibt(...TPOST.lockruf, wegZu('probe'), 'trampult'); if (auf.z.fertig.letschti) DANACH.letschti = [...TPOST.letschti[auf.z.fertig.letschti.gwartet ? 'ja' : 'nei'], null]; if (auf.z.fertig.minute) DANACH.minute = [...UPOST.minute[auf.z.fertig.minute.treff], null];
  for (const k in DANACH) { const f = !!auf.z.fertig[k]; if (f && warFertig[k] === false) { const [v, t, k_, de] = DANACH[k]; warFertig[k] = true; setTimeout(() => tel.schreibt(v, t, k_, 'fertig_' + k, de), 15000); return; } warFertig[k] ??= f; if (!f) warFertig[k] = false; }
  if (U.uRegen.value > .4 && !raum?.drin) tel.schreibt('stadt', 'Regen in der ganzen Stadt. Die Trams fahren, die Gassen sind rutschig, die Limmat war schon vorher nass.', null, 'regen'); else if (welt.art === 'gewitter' && welt.regen > .3) tel.schreibt('meteo', 'Gewitter über Zürich. Runter vom See, weg von einzelnen Bäumen. Ein Café ist ein sehr guter Ort dafür.', [['Vorhersage', 'app', 'Meteo']], 'gewitter'); else if (welt.nebel > .5) tel.schreibt('meteo', 'Hochnebel, wie bestellt. Bis zum Nachmittag löst er sich meistens auf.', [['Vorhersage', 'app', 'Meteo']], 'nebel'); else if (WETTER.y > .5) tel.schreibt('lea', 'Es hät gschneit! Gang am Abig emal über d Bahnhofstrass und lueg ufe. Und fahr langsam, es isch rutschig.', [['Weg zeigen', 'ziel', { x: -262, z: 0, name: 'Bahnhofstrasse' }]], 'winter', 'Es hat geschneit! Geh am Abend einmal über die Bahnhofstrasse und schau hinauf. Und fahr langsam, es ist rutschig.'); else if (postZeit > 600 && erste && !erste.an) tel.schreibt('meteo', 'Lust auf Schnee? In der App Meteo stellst du Zürich auf Winter um.', [['Meteo öffnen', 'app', 'Meteo']], 'winterlust'); else if (welt.h % 24 > 22 && fz?.an?.art === 'auto') tel.schreibt('radio', 'Nachtfahrt? Unsere Kollegen von «Züri Nacht» übernehmen ab jetzt. Bitte nicht zu laut, das Seefeld schläft.', [['Radio wählen', 'app', 'Radio']], 'nacht'); }
/** Ist das eigene Auto arg verbeult, meldet sich die Pannenhilfe. Sie flickt nur im Stand */
let spar = null, rundi = null, heut = null, schwi = null, panneT = 0; const PANNE = 2000;
function panne(dt) { if ((panneT -= dt) > 0 || erste?.an || rundi.an) return; panneT = 2; const s = fz?.an?.art === 'auto' && fz.an.q.schaden; if (!s || s.wert < .7) return; panneT = 240; tel.schreibt('panne', s.wert > .95 ? 'Mir händ Rauch gseh. Halt a, mir chömed und mached s Auto wider ganz.' : 'Das hät gchlepft. Halt a, mir büled di Büle us.', [[`Flicken, Fr. ${franken(PANNE)}`, 'ruf', 'panne']], undefined, s.wert > .95 ? 'Wir haben Rauch gesehen. Halt an, wir kommen und machen das Auto wieder ganz.' : 'Das hat gekracht. Halt an, wir bügeln dir die Beule aus.'); }
function flicke() { const q = fz?.an; if (!q || q.art !== 'auto' || !q.q.schaden) return auf.sage('Setz dich zuerst ins verbeulte Auto.', 4); if (rundi.an) return auf.sage('Zuerst die Rundi fertig fahren.', 4); if (Math.abs(q.v) > 1.5) { panneT = 6; return auf.sage('Zuerst anhalten, dann flicken wir.', 4); } if (!geld.zahle(PANNE)) return auf.sage(`Das Flicken kostet Fr. ${franken(PANNE)}.`, 4); q.q.schaden = null; volk.neuZeichnen(); ton?.einmal('tuer_zu', { ton: .8 }); setTimeout(() => ton?.einmal('tuer_zu', { ton: 1.1 }), 260); auf.sage('Alle Beulen sind draussen. Gute Fahrt!', 4); }
async function arbeitLaden() {
  volk.ich.geld = geld; const daten = JSON.parse(new TextDecoder().decode(await gz('data/arbeit.txt'))); arbeitDa(daten); await naechstesBild();
  { const s = new Uint8Array(W * H), male = (x, z, r) => { for (let j = Math.floor(H / 2 - z - r); j <= H / 2 - z + r; j++) for (let i = Math.floor(x + W / 2 - r); i <= x + W / 2 + r; i++) if (i >= 0 && j >= 0 && i < W && j < H) s[j * W + i] = 1; }; for (const r of C.roads) if (r[1] > 0) for (let i = 2; i + 3 < r.length; i += 2) { const n = Math.ceil(Math.hypot(r[i + 2] - r[i], r[i + 3] - r[i + 1]) / 3) || 1; for (let k = 0; k <= n; k++) male(r[i] + (r[i + 2] - r[i]) * k / n, r[i + 1] + (r[i + 3] - r[i + 1]) * k / n, 4); } auf.wg.strasse = strassenRaster = s; await naechstesBild(); }
  auf.dazu(h => arbeitswelt({ ...h, scene, U, volk, teile: fz.teile, fig, ctl, cam, pos, W, H, groundAt, blocked, fz: () => fz, bahn: () => bahn, ton: (n, o) => ton?.einmal(n, o), daten, geld, franken, mobil: mobile, zeit: () => T, welt, amStand: () => !!volk.ich.platz?.amStand?.(), wasserfrei: (x, z, r) => { for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (fz.wasserAt(x + a, z + b) === null || fz.seeZu(x + a, z + b)) return false; return true; } }));
}
/** Von Hand hingestellt, damit beim Start jede Art zu fahren in Sichtweite ist */
const START = [['velo', 85.6, 217, 1.95, [3]], ['auto', 109.6, 242, 1.95, [0]], ['boot', 80.0, 211, 1.74, [0, 0]]];
window.__vor = vonVorn; window.__zh = { wf: () => wf,  tg: () => tg, tuerVor: q => { vorTuer = { q }; }, unterlage: () => unterlage, blocked: (x, z) => blocked(x, z), brunnen: () => brunnen_, heut: () => heut, spar: () => spar, bad: () => schwi, stg: () => stg, buendel, geladen, stiege, hof: () => hof, ohneLoch: () => ohneLoch, enger: Enger, schlank: () => schlankMachen.stand, winter: { sturm: () => sturm, wetterBild, WETTER, deck: n => deck({ renderer, scene, cam }, n), druecke, spuren, spurfeld }, moveTrams, rundi: () => rundi, panne, flicke,  kernKarte: () => { kern.karte = gebiet?.karteBei(pos.x, pos.z) || kern.stadt; }, lebenDort: () => lebenDort, tramT: t => { tramT = t; ABF.splice(0, ABF.length, ...ABFAHRT); }, gebiet: () => gebiet, gebietLaden, TA, uhrT: () => T, ferneAus: Ferne.aus, ferne: () => [Ferne.stand(), Ferne.ab(0), Ferne.ab(1), ferneFormen.ms], handy: () => tel, funk: () => funk, erste: () => erste, strasseBei, raster: () => ({ walk, block, W, H }), akt: () => akt, get baenke() { return C.bench; }, fern: () => fernNetze.map(f => [f[0].name, f[3] | 0, f[0].visible]), wegl: () => C.wegl, leuchten: () => C.street_lamp, ug: () => ug, ugl: () => ugl, flotte: () => flotte, trambild: () => trambild, ort: () => ort_, quartierBei,  hb: () => hb, zug: () => zug, baeume: () => gruen.stand0, belag: () => bauM.belag, auf: () => auf, belohnt, bahn: () => bahn, moveTrams, tun2: tun, einsteigenTram, blockiert: blocked, bodenBei, festBei, tief: () => tief, wege: () => wege, fz: () => fz, steuern: (dt, e) => steuern(dt, e), einsteigen, routes: () => routes, get got() { return got; }, get ganz() { return !!ganz?.da; }, grafik, schatten, sicht: () => sicht, streu,  tuer: () => tuer, fig: () => fig, pos, hand, anproben, tun: () => tun(), key, get quai() { return C.quai; }, ton: () => ton, welt, weltSchritt, nass: () => nass, volk: () => volk, kern: () => kern, gehe: dt => move(dt, 0), tramNah: (t, x, z) => { moveTrams(t); let b = 1e9; for (const m of TA) if (m.elements[15] && (m.elements[0] || m.elements[2])) b = Math.min(b, Math.hypot(m.elements[12] - x, m.elements[14] - z)); return b; }, bild, U, goto, en, cam, ctl, setTime, step, stream, near, ORTE, renderer, groundAt, scene, face, setT: v => T = v };
/** Nach dem ersten Besuch: geladene Dateien auf dem Gerät behalten (sw.js), damit der nächste Start kaum mehr etwas herunterlädt */
async function behalten() { try { const r = await navigator.serviceWorker?.ready; r?.active?.postMessage({ behalte: performance.getEntriesByType('resource').map(e => e.name).concat(location.href) }); } catch { } }
menu = menue({ admin: async () => { const a = await (await admKommt)(); a?.auf(); return !!a; }, ctl, orte: ORTE, mobil: mobile, zuletzt: letzterOrt() });
build().then(async () => { try { await document.fonts.load('700 26px "Archivo Narrow"'); } catch { }
  const reise = o => { menu.begonnen = true; if (o[6]) goto(o[6].x + 3, o[6].z + 3, 0, o[6].x, o[6].z); else goto(...en(o[1], o[2]), o[5] || 0, ...en(o[3], o[4])); };
  for (const o of scene.children) if (o.isMesh && /^(Durchgang|Bahnhofquai|Velostation|Konradstrasse|Velostreifen)/.test(o.name)) { o.geometry.boundingSphere || o.geometry.computeBoundingSphere(); const { center: c, radius: r } = o.geometry.boundingSphere; fernNetze.push([o, c.x + o.position.x, c.z + o.position.z, r, 480]); }
  ctl.menu = true; ruhen(); grafik.stell(); cam.fov = 68; cam.updateProjectionMatrix(); cam.position.set(BLICK.x, BLICK.y, BLICK.z); face(BLICK.zx, BLICK.zz); ctl.pitch = BLICK.neigung; setTime(BLICK.zeit); ladung(.9);
  await luft(); ton = klang({ fahrgast: () => { const a = bahn?.an; return a && !ctl.fly ? Math.abs(a.zug ? a.zug.v : a.q?.v || 0) : null; }, unten: () => { if (raum?.drin) return .93; const t = torDecke?.(pos.x, pos.z); return Math.max(t ? Math.min(.7, .2 + t.tief * .12) : 0, roehre(wege.tunnel, pos.x, pos.y - 1.7, pos.z)); }, cam, U, welt, ctl, groundAt, blocked, wiese: C.wiese, trams: () => { const k = zug?.klang(); if (!k) return TA; zugPunkt.makeTranslation(k.x, Math.min(9, cam.position.y), k.z); zugPunkt.elements.zug = k.v; return [...TA, zugPunkt]; }, volk: () => volk, lokale: QU?.bass, brunnen: C.fountain, baeume: baumListe() }); volk.ich.klang = ton; volk.ich.ton = (...a) => ton.tier(...a); addEventListener('pointerdown', () => ton.start(), { once: true }); addEventListener('keydown', () => ton.start(), { once: true }); if (navigator.userActivation?.hasBeenActive) ton.start();
  fig = figur({ hebt: (x, z, y) => { const k = brunnen_?.sockel(x, z, y); return k > y ? k - y : 0; }, volk, dicht: (x, z) => { const i = Math.floor((x + W / 2) * 2), j = Math.floor((H / 2 - z) * 2); return i >= 0 && j >= 0 && i < W * 2 && j < H * 2 && (block[j * W * 2 + i] > 230 && !torDecke?.(x, z) || !!tuer?.innen(x, z)); }, boden: (x, z, y) => { const t = wf?.boden(x, z, y) ?? tuer?.boden(x, z); if (t != null) return t; const b = bodenBei(x, z, y), h = b === null ? null : (tritt ??= tritte(volk.stufen))(x, z, b), k = brunnen_?.sockel(x, z, b); return k > b && !(h > k) ? k : h > b ? h : b; }, decke: (x, z, y) => raum?.decke() ?? ug?.decke(x, z, y) ?? (aussen(x, z) ? gebiet.deckeBei(x, z, y) : tief?.decke(x, z, y)) ?? torDecke?.(x, z)?.decke ?? null, unten: (x, z, y) => tief?.ist(x, z, y) !== undefined || !!torDecke?.(x, z), eng: () => raum?.eng() ?? wf?.eng() ?? tuer?.eng(), fest: (x, z) => !fz?.istAuto(x, z), U, scene, baeume: baumListe() });
  await luft(); if (kern) tuer = flur({ belegt: (x, z) => !!torweg?.(x, z, .25), scene, U, volk, groundAt, walk, block, W, Hh: H, feld: { da: () => !!fein, lies: n => fein[n >> 3] >> (n & 7) & 1, setze: feinSetze }, setzeHoehe, setzeBlock, ton: (n, q, spaet) => ton?.einmal(n, { x: q[0], y: q[1] + 1, z: q[2], ref: 3, g: .5, spaet, hall: .25 }) }); volk.ich.zeichne = fig.zeichne; akt = aktionen({ volk, fig, pos, cam, ctl, bodenBei, festBei, baenke: C.bench, ruhig: () => !schwi?.an && !auf?.frei_?.B && !ctl.menu && !ctl.fly && !fz?.an && !bahn?.an && !anprobe && !document.body.classList.contains('redet'), ton: () => ton, mobil: mobile }); try { fig.s.ego = !!localStorage.getItem('ego'); } catch { }
  await luft(); ort_ = viertel({ daten: QU, scene, W, H, pos, cam, ctl, U, block, setzeBlock, groundAt, ton: () => ton, hinweis: (s, d) => hint(s, 1, d), fz: () => fz, volk: () => volk, mobil: mobile, rand: amRand });
  await luft(); const warm = uebersetzen(), mehr = { laut: ton.laut, ctl, welt, setTime: h => { welt.h = Math.floor(welt.h / 24) * 24 + h; setTime(h % 24); }, reise, beginn: () => reise(ORTE[7]), einstieg: () => erste ? () => { reise(ORTE[7]); erste.nochmals(); } : null, auftraege: () => auf, geld: () => geld, orte: ORTE, mobil: mobile, tempo, fig, grafik, warteAuf: o => ganz?.da || !o[6] && imStart(o) ? null : bodenRest(), testen, tempoanzeige, anproben, drehen: d => { if (anprobe) anprobe.dreh += d; }, naeher: d => { if (anprobe) anprobe.soll = Math.max(0, Math.min(1, anprobe.soll + d)); }, gerade: () => { if (anprobe) anprobe.dreh = Math.round(anprobe.dreh / 2 / Math.PI) * 2 * Math.PI; }, blick: b => { if (anprobe) { anprobe.soll = b === 'ganz' ? 0 : 1; anprobe.dreh = b === 'seite' ? .9 : Math.abs(anprobe.dreh) > 1.2 && b === 'kopf' ? 0 : anprobe.dreh; } } }; menuNach = performance.now(); if (/127|localhost/.test(location.hostname)) window.__zeit = { menu: menuNach, da: () => bereitNach }; await warm; step(.01); bereitNach = performance.now(); ready = window.__ready = true; menu.bereit(mehr); requestAnimationFrame(frame); volk.V_.rest().catch(e => console.warn('Weitere Personen fehlen', e)).then(() => { geladen.figuren = true; }); const nach = (n = 0) => bodenRest().then(schaerfen).catch(() => { if (n < 5) setTimeout(() => nach(n + 1), 3000 * (n + 1)); }); nach(); setTimeout(behalten, 20000); fahrzeugeLaden().catch(e => console.error('Fahrzeuge nicht verfügbar:', e.message)).then(async () => { await uebersetzen(); const v = U.uRegen.value; if (nass && v < .02) { U.uRegen.value = .02; nass.step(cam, hemi); U.uRegen.value = v; nass.step(cam, hemi); } });
}).catch(e => { console.error(e); $('ltxt').textContent = 'Das Spiel konnte nicht geladen werden (' + e.message + '). Bitte lade die Seite neu.'; });

/** Ampeln im Süden: Masten, Lichter, Männchen. Die Höhe des Bodens kommt erst mit der Kachel, darum je Anlage beim ersten Näherkommen gebaut */
function ampelnSued(A, zu) {
  const RG = volk.ich.regeln_, n0 = lebenDort.ampeln(A, RG.V), offen = A.anlage.map((a, i) => ({ a, i })), bilder = []; for (const q of [...A.signal, ...A.fuss]) zu(q[0], q[1]);
  ampelBild = () => { const p = cam.position; for (let k = offen.length - 1; k >= 0; k--) { const { a, i } = offen[k]; if (Math.hypot(a[0] - p.x, a[1] - p.z) > 260 || !gebiet.da(a[0], a[1])) continue; const um = L => L.filter(q => q[3] === i).map(([x, z, w, n, ph]) => [x, groundAt(x, z), z, w, n + n0, ph]).filter(q => q[1] !== null), s = um(A.signal), f = um(A.fuss); if (s.length + f.length < um(A.signal).length) continue; offen.splice(k, 1); if (s.length) bilder.push(verkehrsbild({ scene, V: RG.V, signale: s, fest: () => {}, formen: () => null, wagen: [], art: () => 0, masse: {}, U, mobil: mobile })); if (f.length) fussampeln({ scene, F: volk.ich.fussgang, licht: f, fest: () => {}, ich: volk.ich }); } if (p.z > 700) for (const b of bilder) b.zeichne(p, 0); };
}
let ampelBild = null;

/** Enge und Wollishofen: Verzeichnis laden und einhängen. Die Kacheln selbst kommen erst, wenn man in die Nähe geht */
function gebietLaden() {
  return gebietDa ??= (async () => {
    const [liste, plan, ufer, bild_, wandbild, leben_] = await Promise.all([load('data/gebiet/liste.json', 'json'), gz('data/gebiet/plan.txt'), tex('data/gebiet/ufer.png', { raw: true, flip: false }), tex('data/gebiet/karte.webp', { flip: false }), tex('data/gebiet/wandbild.webp'), gz('data/gebiet/leben.txt')]), sperren = new Map();
    ufer.generateMipmaps = false; ufer.minFilter = THREE.LinearFilter; ufer.wrapS = ufer.wrapT = THREE.ClampToEdgeWrapping; U.tUferG.value = ufer; aussen_.plan = JSON.parse(new TextDecoder().decode(plan)); aussen_.west = new Image(); aussen_.west.src = aussen_.plan.west; aussen_.strassen = aussen_.plan.strassen.filter(s => s[0]); aussen_.bild = bild_.image; ladeAussen(aussen_.plan.quartier);
    const grau = new THREE.DataTexture(new Uint8Array([150, 146, 140, 255]), 1, 1, THREE.RGBAFormat); grau.needsUpdate = true;
    await naechstesBild(); gebiet = await aussenGebiet({ scene, lade: gz, liste, kern, stadt: { walk, fein: () => fein, fest: blocked, wasserAt: (x, z) => fz?.wasserAt(x, z) ?? null, seeZu: (x, z) => fz?.seeZu(x, z), seeHoehe: () => seeHoehe ??= fz?.wasserAt(-300, 1000) ?? fz?.wasserAt(0, 1000) ?? 6 }, wand: wallMaterial, dach: tileMaterial(aussen_.shared, grau, new V3(0, 0, 512)), belag: bauM.belag, wasser: aussen_.wasser, wald: gruen.wald(mobile ? 9000 : 16000), moebel: L => { gebietMoebel(L); brunnenSued = L.fountain || []; brunnen_?.neueKacheln(brunnenSued); }, schienen, sperren, hand: handarbeit({ satz: signs.satz, schildM: signs.m, wandbild, decken: aussen_.plan.deck }), U, stufe: () => grafik.STUFE, mobil: mobile, geaendert: t => { schatten.dirty = true; if (t) { fz?.kachelDa(t.c, t.r); if (Math.hypot(t.c * 256 + 128 - pos.x, 1152 + t.r * 256 - pos.z) < 260) unterlage?.neu(); } } });
    await naechstesBild(); const dort = JSON.parse(new TextDecoder().decode(leben_)); lebenDort = suedleben({ daten: dort, volk, groundAt, trams: () => TA, mobil: mobile }); C.bench.push(...dort.bank); for (const t of gebiet.K.values()) if (t.fertig) fz?.kachelDa(t.c, t.r);
    gruen.gras.da = gebiet.gras; Promise.all([gz('data/gebiet/ausbau.txt'), teileDa]).then(async ([d]) => { while (!zug) await new Promise(f => setTimeout(f, 60)); const A = JSON.parse(new TextDecoder().decode(d)), zu = (x, z) => { const k = Math.floor(x / 256) + '_' + Math.floor((z - 1024) / 256); sperren.get(k)?.push(x, z) ?? sperren.set(k, [x, z]); };
      volk.dazuSued(A.haus, wohnhaeuser, zu); await naechstesBild(); volk.dazuSued(A.strasse, strassenraum, zu); arbeitSued(A.adressen.arbeit); volk.D.boot.push(...A.orte.boot); volk.D.segel.push(...A.orte.segel); await naechstesBild(); volk.dazuSued(A.orte, orteSued(volk.F), zu); volk.ich.stehDazu(A.orte.leute, A.orte.tisch); await naechstesBild(); const sq = A.quartier ? suedquartier(A.quartier, groundAt) : null; if (sq) { for (const q of sq.fest) zu(...q); volk.D.auto.push(...A.quartier.park); } await naechstesBild(); const st = suedLicht = suedstrasse({ A: A.strasse, O: A.orte, N: A.adressen, Q: A.quartier, quartier: sq, U, satz: signs.satz, schildM: signs.m, belag: bauM.belag, groundAt, gleise: [routes[2].l] }); for (const q of st.fest) zu(...q); await naechstesBild(); const dazu = []; if (A.bahn) zug.amSee({ B: A.bahn, zu: (x, z) => dazu.push([x, z]), lade: (x, z) => z > 480 ? gebiet.bereit(x, z, 330) : 0, voraus: gebiet.voraus }); for (const q of dazu) zu(...q); await naechstesBild(); if (A.ampel) ampelnSued(A.ampel, zu); if (A.fahrt) lebenDort.autobahn(autobahn({ strecken: A.fahrt, groundAt: (x, z, y) => bahnHoehe(x, z, y, groundAt(x, z)), mobil: mobile })); await naechstesBild(); buehne({ scene, U, zu }); hochbau ??= await hochstrasse({ ruhe: luft, scene, U, belag: bauM.belag, nacht: () => U.uNight.value }); await naechstesBild(); unten64 ??= unterdeck({ scene, volk, U, nacht: () => U.uNight.value }); await naechstesBild(); bad ??= seebadBau({ scene, volk, U, nacht: () => U.uNight.value }); await naechstesBild(); hafen ??= hafenenge({ scene, U, belag: bauM.belag, nacht: () => U.uNight.value }); await naechstesBild(); mittag ??= mittagsplatzBau({ scene, volk, U, nacht: () => U.uNight.value }); await naechstesBild(); suedrand ??= await suedrandBau({ ruhe: luft, scene, volk, U, nacht: () => U.uNight.value, zu }); await naechstesBild(); gebiet.ausbau(st); gebiet.ausgebaut = true; }).catch(e => console.error('Ausbau im Süden fehlt:', e.message)); return gebiet;
  })().catch(e => { gebietDa = null; console.error('Aussenquartiere fehlen:', e.message); return null; });
}
