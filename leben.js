// Strassenleben: ein einziger Werkstoff für alle Teile, je Vorlage ein Zeichenaufruf. Unbewegtes wird nur im Umkreis der Kamera gezeigt.
import { aufStrasse } from './bruecken_daten.js';
import { durchTunnel, umGruben, inGrube } from './tunnels.js';
import * as THREE from 'three';
import * as STIL from './stil.js';
import { quartierBei, artVon, belebt } from './quartier.js';
import { lese } from './bau.js';
import { ARTEN, autoArt } from './fahren.js';
import { menschen } from './menschen.js';
import { GLSL_LICHT } from './licht.js';
const lin = l => l.map(h => Array.isArray(h) ? lin(h) : new THREE.Color(h)), T = STIL.TOENE, F = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, lin(v)]));
const zufall = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const VELOS = ['stadt', 'ebike', 'renn', 'publi'];
// uv.x Glied (0 Rumpf, 1/2 Beine, 3/4 Arme, 5/6 Flügel), uv.y Platz (siehe PLATZ in bau/leben_teile.py)
function werkstoff(U) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: THREE.DoubleSide }), patch = (s, tiefe) => {
    s.uniforms.uTime = U.uTime; s.uniforms.uNight = U.uNight; s.uniforms.tLicht = U.tLicht;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 tA,tB,tC,tD; attribute vec2 gang; uniform float uTime; varying vec3 vTon,vWl; varying float vPl,vErk;
      vec3 drehe(vec3 p,float h,float a){float c=cos(a),s=sin(a);p.y-=h;return vec3(c*p.x-s*p.y,s*p.x+c*p.y+h,p.z);}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      { float g=floor(uv.x+.5),pl=floor(uv.y+.5),t=gang.x*6.2832+gang.y; vErk=smoothstep(0.,1.5,position.y)*(.7+.3*sin(position.z*5.));vPl=gang.y<-3.5&&pl==4.?14.:gang.y<-2.5&&pl==2.?13.:gang.y<-1.5&&(pl==3.||pl==4.)?12.:pl; vTon=pl==1.||pl==5.||pl==7.||pl==15.?tA:pl==8.||pl==11.?tB:pl==9.?tC:pl==10.?tD:vec3(1.);
        vec3 wo=instanceMatrix[3].xyz;
        if(gang.y>=0.&&g>.5&&g<4.5){ float s=(g==1.||g==4.)?1.:-1.,w=sin(t)*s; if(g<2.5){ float kn=max(0.,sin(t*1.+(s>0.?1.9:5.04)))*.85; if(transformed.y<.52)transformed=drehe(transformed,.50,-kn); transformed=drehe(transformed,.92,w*.46); } else { if(transformed.y<1.16)transformed=drehe(transformed,1.16,.30); transformed=drehe(transformed,1.42,w*.42); } }
        if(gang.y>=0.&&g<4.5&&pl>=7.)transformed.y+=abs(cos(t))*.022;
        if(g>4.5){ float s=g>5.5?1.:-1.,b=sin(uTime*7.+gang.y)*(.35+.35*sin(uTime*.45+gang.y)); float z=abs(transformed.z); transformed.y+=z*b*(z>.33?1.25:.8); }
        if(pl==6.){ float k=max(0.,transformed.y); transformed.xz+=vec2(sin(uTime*1.7+wo.x+transformed.y*3.),cos(uTime*1.3+wo.z+transformed.x*4.))*.012*k; }
        if(pl==5.)transformed.y+=sin(uTime*2.1+wo.x*1.7+transformed.z*3.+transformed.x*2.)*.012; }`).replace('#include <project_vertex>', '#include <project_vertex>\nvWl=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
  };
  m.onBeforeCompile = s => { patch(s);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTon;varying float vPl,vErk;uniform float uNight;varying vec3 vWl;' + GLSL_LICHT)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat pl=floor(vPl+.5);diffuseColor.rgb*=vTon;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=pl==1.||pl==17.?.26:pl==15.?.17:pl==16.?.2:pl==2.?.07:pl==3.||pl==4.||pl==12.||pl==14.?.2:roughness;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=pl==16.?.9:pl==15.?.18:0.;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif(pl==6.){normal=normalize(vNormal);}')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=pl==18.?diffuseColor.rgb*(.9+1.3*uNight):pl==19.?diffuseColor.rgb*mix(.07,.34,uNight):pl==3.?diffuseColor.rgb*(.15+7.*uNight):pl==4.?diffuseColor.rgb*(.1+3.*uNight):pl==14.?vec3(4.2,.10,.05)*(1.-.35*uNight):pl==6.||pl==5.?diffuseColor.rgb*.10*(1.-uNight):pl==13.?vec3(1.,.60,.27)*uNight*(.20+.30*vErk):vec3(0.);totalEmissiveRadiance+=diffuseColor.rgb*lichtBei(vWl,vec3(0.),1.)*uNight*.42;'); };
  m.customProgramCacheKey = () => 'leben';
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); d.onBeforeCompile = s => patch(s, true); d.customProgramCacheKey = () => 'lebenT';
  return [m, d];
}

/** Eine Vorlage mit fester Höchstzahl. setze() füllt, fertig() überträgt. */
class Schwarm {
  constructor(scene, geo, mat, max, schatten = true) {
    const g = geo.clone(); this.max = max; this.n = 0; this.t = ['tA', 'tB', 'tC', 'tD'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3); g.setAttribute(k, a); return a; }); this.g = new THREE.InstancedBufferAttribute(new Float32Array(max * 2).fill(-1), 2); g.setAttribute('gang', this.g);
    this.o = new THREE.InstancedMesh(g, mat[0], max); this.o.customDepthMaterial = mat[1]; this.o.count = 0; this.o.frustumCulled = false; this.o.castShadow = schatten; this.o.receiveShadow = true; this.o.userData.regt = true; scene.add(this.o);
  }
  setze(M, a, b, c, d, gx = 0, gy = -1) { if (this.n >= this.max) return; const i = this.n++; M.toArray(this.o.instanceMatrix.array, i * 16); [a, b, c, d].forEach((f, k) => { if (f) f.toArray(this.t[k].array, i * 3); }); this.g.array[i * 2] = gx; this.g.array[i * 2 + 1] = gy; }
  toene(a) { if (this.n) a.toArray(this.t[0].array, (this.n - 1) * 3); }
  fertig() { const n = this.n; this.o.count = n; this.o.visible = n > 0; if (n) for (const a of [this.o.instanceMatrix, this.g, ...this.t]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } this.n = 0; }
}

export async function leben({ frei = null, dazu = {}, wege2 = [], trottoir = [], weg = () => false, gaenge = [], bodenBei, tunnel, velos = [], drin = () => false, loch = () => false, sitzend = [], sicht, scene, U, daten, teile, groundAt, trams, mobil, figuren, bild, ziele = [], gassen, vogel, enten = [] }) {
  const D = JSON.parse(new TextDecoder().decode(daten)), G = {}, mat = werkstoff(U); let k = mobil ? .6 : 1, WEIT = 115; (await lese(teile.buffer)).scene.traverse(o => { if (o.isMesh) G[o.name] = G[o.parent?.name] = o.geometry; }); (await lese(vogel.buffer)).scene.traverse(o => { if (o.isMesh) G[o.name] = G[o.parent?.name] = o.geometry; }); (await lese(gassen.teile.buffer)).scene.traverse(o => { if (o.isMesh) G[o.name] = G[o.parent?.name] = o.geometry; });
  for (const [n, r] of [['boot', 1.6], ['segel', 1.6], ['schwan', .8], ['sitz', .2], ['steht', .2], ['beet', .4], ['kuebel', .3], ['velo', .3]]) if (D[n]) D[n] = D[n].filter(q => !drin(q[0], q[2], r)); // der Uferweg ist frei
  D.segel = D.segel.filter(q => Math.hypot(q[0] + 93, q[1] - 785) > 34 + q[3]); // Platz für das Schiff am Bürkliplatz
  D.sitz.push(...sitzend); D.velo.push(...velos); if (tunnel) { D.fahrt = D.fahrt.map(l => umGruben(durchTunnel(l, tunnel), tunnel)); D.gang = D.gang.map(l => umGruben(l, tunnel, 2, .7)); for (const k of ['auto', 'velo', 'steht', 'sitz', 'kuebel', 'parkfeld']) if (D[k]) { const w = D[k].filter(q => q[1] < 5.71 && k === 'velo' || !inGrube(tunnel, q[0], k === 'parkfeld' ? q[1] : q[2], .6)); if (w.length < D[k].length) D[k] = w; } }
  if (frei) { for (const k of ['velo', 'sitz', 'steht', 'cafe', 'kasten', 'kuebel', 'beet', 'stand', 'auto']) if (D[k]) D[k] = D[k].filter(q => !frei(q[0], q[2], k === 'auto' ? 1.2 : k === 'cafe' || k === 'stand' ? .7 : .35, k === 'kasten' ? q[1] - 1 : q[1])); D.gang.push(...gaenge); }
  // Fusswege, die über einen Treppenabgang führen, enden davor
  D.gang = D.gang.map(l => { const teile = [[l[0], l[1]]]; for (let i = 2; i < l.length; i += 2) { const dx = l[i] - l[i - 2], dz = l[i + 1] - l[i - 1], n = Math.ceil(Math.hypot(dx, dz) * 2) || 1; for (let j = 0; j <= n; j++) if (loch(l[i - 2] + dx * j / n, l[i - 1] + dz * j / n)) { teile.push([]); break; } teile[teile.length - 1].push(l[i], l[i + 1]); } return teile.length < 2 ? l : teile.sort((a, b) => b.length - a.length)[0]; }).filter(l => l.length > 3);
  D.gang = D.gang.filter(l => { for (let i = 0; i < l.length; i += 2) if (weg(l[i], l[i + 1], 0)) return false; return true; }); D.markise = D.markise.filter(q => !weg(q[0], q[2], 1)); D.kasten = D.kasten.filter(q => !weg(q[0], q[2], 1)); D.kette = D.kette.filter(q => !weg(q[0], q[2], 1)); D.parkfeld = D.parkfeld.filter(q => !weg(q[0], q[1], 1)); for (const k in dazu) D[k].push(...dazu[k]);
  const S = {}, schwarm = (n, max, sch) => S[n] ||= new Schwarm(scene, G[n], mat, max, sch), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), V = new THREE.Vector3(), E = new THREE.Euler(), Q = new THREE.Quaternion(), EINS = new THREE.Vector3(1, 1, 1);
  const lage = (x, y, z, a, sx = 1, sy = 1, sz = 1, nick = 0, roll = 0) => M.compose(V.set(x, y, z), Q.setFromEuler(E.set(roll, a, nick, 'YXZ')), sx === 1 && sy === 1 && sz === 1 ? EINS : new THREE.Vector3(sx, sy, sz));
  const nim = (l, i) => l[Math.floor(zufall(i) * l.length) % l.length];
  // --- Figuren: wer trägt was. Farben passen zu Person und Kleid
  const V_ = await menschen({ scene, U, daten: figuren, bild, max: mobil ? 30 : 48 }), FG = V_.figuren, NR = Object.fromEntries(FG.map((f, i) => [f.name, i])), nr = (...l) => l.map(n => NR[n]), KIND = nr('olivia', 'paul'), SITZER = nr('anna', 'beat', 'carla', 'esther', 'fredy', 'gabriel', 'hanna', 'ivo', 'kofi', 'mira', 'ravi', 'sofie', 'beat', 'lea');
  const LEUTE = nr('anna', 'beat', 'carla', 'dario', 'esther', 'fredy', 'gabriel', 'hanna', 'ivo', 'jin', 'kofi', 'lea', 'mira', 'ravi', 'sofie', 'anna', 'beat', 'sofie', 'dario'), EIL = nr('ivo', 'esther', 'beat', 'kofi'), GAST = nr('jin', 'ravi', 'dario', 'sofie', 'anna');
  const kleid = (i, f) => { const p = FG[f], an = p.kl === 'me01', a = nim(an ? F.anzug : p.kl === 'mc05' ? F.jacke : F.ober, i * 3 + 1), b = an ? a : nim(F.hose, i * 3 + 2); return [a, b, nim(F.tasche, i * 13 + 3), nim(p.alter > .8 ? F.haarAlt : p.r[2] < .5 ? F.haarDunkel : F.haar, i * 5 + 4)]; };
  const FAHRER = nr('anna', 'beat', 'esther', 'fredy', 'gabriel', 'hanna', 'ivo', 'kofi', 'mira', 'ravi', 'nils');
  const ich = { stunde: 14, ort: null, zeichne: null, fahrt: null, fz: null }; // die eigene Figur, siehe figur.js
  let kam = { x: 0, y: 0, z: 0 }, blick = { x: 0, z: 0 };
  const mensch = (f, x, y, z, a, clip, t, k, g = 1, c2, t2, mix) => { const dx = x - kam.x, dz = z - kam.z; if (ich.unten && Math.abs(kam.y - y - 1.2) > 9 || dx * blick.x + dz * blick.z < -9 || (dx * dx + dz * dz > 400 && !ich.unten && !sicht.tief(x, z)) || (ich.ort && dx * dx + dz * dz < 1 && Math.abs(kam.y - y - .9) < 1.6)) return; V_.setze(kam, f, x, y, z, a, g, clip, t, k, c2, t2, mix); };

  // --- Unbewegtes: Gruppen mit Sichtweite; jede Liste wird nur neu gefüllt, wenn sich die Kamera merklich bewegt
  const ruhend = [];
  const gruppe = (liste, R, xi, zi, f) => ruhend.push({ liste, R, xi, zi, f });
  for (const n of ARTEN) schwarm('auto_' + n, 110); for (const n of VELOS) { schwarm('velo_' + n, 60); schwarm('velo_' + n + '_f', 90); } for (let i = 0; i < 2; i++) schwarm('stand_' + i, 26); schwarm('wagen', 40); schwarm('gitarre', 4);
  for (let i = 0; i < 3; i++) { schwarm('kuebel_' + i, 130); schwarm('boot_' + i, 90); schwarm('boot_' + i + '_f', 260, false); } schwarm('boot_3', 60); schwarm('boot_3_f', 60, false); schwarm('kasten_rot', 900, false); schwarm('kasten_rosa', 900, false); schwarm('beet', 130, false); schwarm('markise', 700); schwarm('stuhl2', 420); schwarm('tisch2', 170); schwarm('schirm2', 170); schwarm('schwan3', 30, false); for (let i = 0; i < 3; i++) schwarm('ente_' + i, 60, false); schwarm('moewe', 40, false);
  gruppe(D.auto, 230, 0, 2, (p, i, e) => { if (p.weg) return; const a = p.typ ? 'auto_' + p.typ : 'auto_' + autoArt(i), f = p.farbe ?? nim(F.auto, i + 77); lage(p[0], p[1], p[2], p[3], 1, 1, 1, p[4]); if (!ich.fz?.fein(e, i, M, a.slice(5), f)) S[a].setze(M, f, null, null, null, 0, -2); });
  gruppe(D.markise, 170, 0, 2, (p, i) => { const s = Math.sin(p[3]), c = Math.cos(p[3]); for (let j = 0; j < p[4]; j++) { const u = (j - (p[4] - 1) / 2) * p[5]; if (frei?.(p[0] - s * u, p[2] - c * u, .55, p[1] - .4)) continue; S.markise.setze(lage(p[0] - s * u, p[1], p[2] - c * u, p[3], 1, 1, p[5]), F.markise[p[6]]); } });
  gruppe(D.kasten, 95, 0, 2, (p, i) => S[p[5] ? 'kasten_rosa' : 'kasten_rot'].setze(lage(p[0], p[1], p[2], p[3], 1, 1, p[4])));
  gruppe(D.kuebel, 130, 0, 2, (p, i) => S['kuebel_' + p[4]].setze(lage(p[0], p[1], p[2], p[3], p[5], p[5], p[5])));
  gruppe(D.beet, 130, 0, 2, p => S.beet.setze(lage(p[0], p[1], p[2], p[3], p[4], 1, p[4])));
  gruppe(D.velo, 100, 0, 2, (p, i, e) => p.weg || p.eigen || S['velo_' + VELOS[Math.floor(zufall(i * 3 + 5) ** 1.35 * 4)] + (e < (mobil ? 60 : 200) ? '' : '_f')].setze(lage(p[0], p[1], p[2], p[3]), F.velo[p[4]]));
  gruppe(D.stand, 220, 0, 2, p => S['stand_' + p[4]].setze(lage(p[0], p[1], p[2], p[3]), F.markise[p[5]]));
  gruppe(D.boot, 230, 0, 2, (p, i, e) => p.weg || p.eigen && ich.fz || S['boot_' + p[4] + (e < (mobil ? 900 : 2500) ? '' : '_f')].setze(lage(p[0], p[1] + .02, p[2], p[3]), F.boot[p[5]], null, null, null));
  gruppe(D.cafe, 105, 0, 2, (p, i) => { const [x, y, z, a, f, sch, sd] = p, n = 2 + (sd % 3 > 0 ? 1 : 0); S.tisch2.setze(lage(x, y, z, a)); if (sch) S.schirm2.setze(lage(x + .12, y, z + .1, a), F.markise[f]);
    for (let j = 0; j < n; j++) { const w = a + (j - (n - 1) / 2) * (n === 2 ? Math.PI : 2.09) + (zufall(sd + j) - .5) * .4, cx = x + Math.cos(w) * .72, cz = z - Math.sin(w) * .72; S.stuhl2.setze(lage(cx, y, cz, w + Math.PI / 2)); } });
  // Altstadtgassen: Türen, Ladenfronten, Zunftzeichen, Laternen, Erker, Auslagen (scripts/gassen.py, bau/gassen_teile.py)
  const Ga = gassen.daten, GN = [], teil = (n, max, sch) => { schwarm(n, max, sch); GN.push(n); };
  for (let i = 0; i < 5; i++) teil('tuer_' + i, 90); for (let i = 0; i < 2; i++) { teil('ladentuer_' + i, 60); teil('erker_' + i, 60); teil('erker_' + (i + 2), 24); } teil('stufe', 120); for (const n of ['pfeiler', 'pfeilerfuss', 'pfeilerkopf', 'sims', 'sockel']) teil(n, 420, n === 'sims'); teil('laterne', 90); for (const n of ['tafel', 'buchkiste', 'blumenstand', 'postkarten']) teil(n, 40);
  for (const n of new Set(Ga.zeichen.map(q => q[4]))) teil('zeichen_' + n, 40);
  const offen = { p: null }; // die gerade geöffnete Haustüre zeichnet flur.js
  gruppe(Ga.tuer, 75, 0, 2, p => p === offen.p || S['tuer_' + p[4]].setze(lage(p[0], p[1], p[2], p[3]), F.tuere[p[5]]));
  gruppe(Ga.ladentuer, 80, 0, 2, p => S['ladentuer_' + p[4]].setze(lage(p[0], p[1], p[2], p[3]), F.laden[p[5]]));
  gruppe(Ga.pfeiler, 85, 0, 2, p => { const f = F.laden[p[5]]; S.pfeilerfuss.setze(lage(p[0], p[1], p[2], p[3]), f); S.pfeiler.setze(lage(p[0], p[1] + .42, p[2], p[3], 1, p[4] - .5, 1), f); S.pfeilerkopf.setze(lage(p[0], p[1] + p[4], p[2], p[3]), f); });
  gruppe(Ga.sims, 110, 0, 2, p => S.sims.setze(lage(p[0], p[1], p[2], p[3], 1, 1, p[4]), F.laden[p[5]]));
  gruppe(Ga.sockel, 85, 0, 2, p => S.sockel.setze(lage(p[0], p[1], p[2], p[3], 1, 1, p[4]), F.laden[p[5]]));
  // Geschäftshäuser der Bahnhofstrasse: Steinteile im Ton des Hauses (scripts/geschaeftshaus.py, bau/geschaeftshaus_teile.py)
  if (Ga.stein) { const T_ = lin(Ga.stein).map(c => c.multiplyScalar(.93)), se = (n, p, t, sy = 1, sz = 1) => S[n].setze(lage(p[0], p[1], p[2], p[3], 1, sy, sz), null, T_[t]);
    teil('g_pfeiler', 260); teil('g_gurt', 260, false); teil('g_kranz', 1500); for (let i = 0; i < 3; i++) teil('g_verd_' + i, 420); for (let i = 0; i < 2; i++) teil('g_balkon_' + i, 60);
    gruppe(Ga.g_pfeiler, 120, 0, 2, p => se('g_pfeiler', p, p[6], p[4], p[5])); gruppe(Ga.g_gurt, 230, 0, 2, p => se('g_gurt', p, p[5], 1, p[4])); gruppe(Ga.g_kranz, 240, 0, 2, p => se('g_kranz', p, p[5], 1, p[4]));
    gruppe(Ga.g_verd, 170, 0, 2, p => se('g_verd_' + p[4], p, p[5])); gruppe(Ga.g_balkon, 190, 0, 2, p => se('g_balkon_' + p[4], p, p[5])); }
  gruppe(Ga.erker, 210, 0, 2, p => S['erker_' + p[4]].setze(lage(p[0], p[1], p[2], p[3]), F.erker[p[5]], null, null, null, 0, zufall(p[0] * 3.1) < .62 ? -3 : -1));
  gruppe(Ga.stufe, 60, 0, 2, p => S.stufe.setze(lage(p[0], p[1], p[2], p[3])));
  gruppe(Ga.laterne, 170, 0, 2, p => S.laterne.setze(lage(p[0], p[1], p[2], p[3])));
  gruppe(Ga.zeichen, 100, 0, 2, p => S['zeichen_' + p[4]].setze(lage(p[0], p[1], p[2], p[3])));
  for (const n of ['tafel', 'buchkiste', 'blumenstand', 'postkarten']) gruppe(Ga[n], 90, 0, 2, p => S[n].setze(lage(p[0], p[1], p[2], p[3])));
  // Feste Figuren: Cafégäste, Leute auf Bänken, Gruppen, Marktstände, Strassenmusik. Je Eintrag [f, x, y, z, Drehung, Bewegung, Zeitversatz, Kleid, Grösse]
  const fest = [], stell = (f, x, y, z, a, c, i, g = 1, dach = false) => fest.push([f, x, y, z, a, c, zufall(i * 1.7) * 60, kleid(i, f), g, dach]);
  D.cafe.forEach(([x, y, z, a, , sch, sd]) => { const n = 2 + (sd % 3 > 0 ? 1 : 0), da = []; for (let j = 0; j < n; j++) if (zufall(sd * 3 + j) < .46) da.push(j); da.forEach((j, u) => { const w = a + (j - (n - 1) / 2) * (n === 2 ? Math.PI : 2.09) + (zufall(sd + j) - .5) * .4, q = sd * 11 + j; stell(nim(SITZER, q + 77), x + Math.cos(w) * .74, y, z - Math.sin(w) * .74, w + Math.PI, da.length > 1 ? (u === 0 ? 'sitz_red' : nim(['sitz_trinken', 'sitz_ruhig', 'sitz_red'], q)) : nim(['sitz_handy', 'sitz_trinken'], q), q, .97, !!sch); }); });
  D.sitz.forEach((p, i) => stell(nim(SITZER, i + 9100), p[0], p[1], p[2], p[3], nim(['sitz_ruhig', 'sitz_handy', 'sitz_red', 'sitz_trinken', 'sitz_ruhig'], i + 9000), i + 9000, .97));
  { const St = D.steht, zu = St.map(() => -1); let g = 0; St.forEach((p, i) => { if (zu[i] < 0) { zu[i] = g++; } for (let j = i + 1; j < St.length; j++) if (Math.hypot(St[j][0] - p[0], St[j][2] - p[2]) < 1.15) zu[j] = zu[i]; });
    St.forEach((p, i) => { const allein = zu.filter(q => q === zu[i]).length === 1, q = i + 7000, m = zu.indexOf(zu[i]) === i; let a = p[3], c, f = nim(LEUTE, q + 3);
      if (allein) { c = nim(['handy', 'foto', 'warten2', 'handy', 'foto'], q); if (c === 'foto') { f = nim(GAST, q); let b = 420; for (const [zx, zz] of ziele) { const e = Math.hypot(zx - p[0], zz - p[2]); if (e < b) { b = e; a = Math.atan2(-(zz - p[2]), zx - p[0]); } } } } else c = m ? 'red1' : nim(['red2', 'lachen', 'warten2', 'trinken', 'red2'], q); stell(f, p[0], p[1], p[2], a, c, q); }); }
  D.stand.forEach((p, i) => { const c = Math.cos(p[3]), s = Math.sin(p[3]), o = (u, v) => [p[0] + c * u + s * v, p[1], p[2] - s * u + c * v]; stell(nim(nr('nils', 'esther', 'nils', 'beat'), i + 31), ...o(-.72, (zufall(i) - .5) * 1.4), p[3], nim(['red1', 'warten', 'red2'], i), i + 6000); const n = 1 + Math.floor(zufall(i + 9) * 2.6); for (let j = 0; j < n; j++) { const q = o(1.62 + zufall(i * 5 + j) * .35, (j - (n - 1) / 2) * .95), h = groundAt(q[0], q[2]); if (h !== null && Math.abs(h - p[1]) < .5) stell(nim(LEUTE, i * 7 + j + 50), q[0], h, q[2], p[3] + Math.PI + (zufall(i + j * 3) - .5) * .7, nim(['warten2', 'red2', 'warten'], i + j), i * 5 + j + 6100); } });
  // Lindenhof: Schachspieler und Zuschauer an den beiden grossen Brettern (site/lindenhof.js), von Hand gesetzt
  [[-55, -61, 2.5, .3, 'warten2', 'gabriel'], [-55, -61, 2.6, 3.4, 'red1', 'fredy'], [-55, -61, 3.0, 1.7, 'warten', 'anna'], [-55, -61, 3.1, 1.35, 'trinken', 'ivo'], [-91, -73, 2.5, 6.1, 'red2', 'esther'], [-91, -73, 2.6, 3.0, 'warten2', 'kofi'], [-91, -73, 3.2, 4.9, 'handy', 'jin']].forEach(([x, z, r, w, c, f], i) => { const X = x + Math.cos(w) * r, Z = z - Math.sin(w) * r, h = groundAt(X, Z); if (h !== null) stell(NR[f], X, h, Z, w + Math.PI, c, 8900 + i); });
  // Schirm: acht Bahnen über Speichen, Stock mit Griff. Ursprung am Griff
  { const P = [], N = [], C = [], UV = [], tri = (a, b, c, pl, h) => { const u = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize(); for (const q of [a, b, c]) { P.push(...q); N.push(u.x, u.y, u.z); C.push(h, h, h); UV.push(0, pl); } };
    const RI = [[0, 1.02], [.20, .985], [.40, .90], [.54, .77]], at = (r, i) => { const w = i * Math.PI / 4; return [Math.cos(w) * RI[r][0], RI[r][1], Math.sin(w) * RI[r][0]]; }; for (let i = 0; i < 8; i++) for (let r = 0; r < 3; r++) { const a = at(r, i), b = at(r, i + 1), c = at(r + 1, i + 1), d = at(r + 1, i), m = [(c[0] + d[0]) / 2 * .97, c[1] + .035, (c[2] + d[2]) / 2 * .97], h = i % 2 ? .92 : 1; if (r) tri(a, b, c, 1, h); if (r < 2) tri(a, c, d, 1, h); else { tri(a, m, d, 1, h); tri(a, c, m, 1, h * .96); } }
    for (let i = 0; i < 5; i++) { const w = i * 1.2566, v = w + 1.2566, r = .008, q = (a, y) => [Math.cos(a) * r, y, Math.sin(a) * r]; tri(q(w, -.12), q(v, -.12), q(v, 1.08), 0, .06); tri(q(w, -.12), q(v, 1.08), q(w, 1.08), 0, .06); }
    const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['uv', UV, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); G.schirm = g; schwarm('schirm', 260); }
  const alt = new THREE.Vector3(1e9, 0, 0);
  const RN = new Set(['markise', 'kasten_rot', 'kasten_rosa', 'kuebel_0', 'kuebel_1', 'kuebel_2', 'beet', ...VELOS.flatMap(n => ['velo_' + n, 'velo_' + n + '_f']), 'stand_0', 'stand_1', 'boot_0', 'boot_1', 'boot_2', 'boot_0_f', 'boot_1_f', 'boot_2_f', 'stuhl2', 'tisch2', 'schirm2', ...GN]);

  // --- Autos: feste Wege von Kartenrand zu Kartenrand, Abstand zu Vorausfahrenden und Trams
  const wege = D.fahrt.map(l => { l = aufStrasse(l, bodenBei || groundAt); const n = l.length / 3, d = [0]; for (let i = 1; i < n; i++) d.push(d[i - 1] + Math.hypot(l[i * 3] - l[i * 3 - 3], l[i * 3 + 2] - l[i * 3 - 1])); return { l, d, L: d[n - 1] }; }), wagen = [];
  wege.forEach((w, i) => { const n = Math.max(1, Math.round(w.L / 330)); for (let j = 0; j < n; j++) wagen.push({ w, s: (j + zufall(i * 9 + j) * .6) * w.L / n, v: 7, id: wagen.length, x: 0, y: 0, z: 0, dx: 1, dz: 0, nick: 0 }); });
  const punkt = (w, s, o) => { s = Math.max(0, Math.min(w.L, s)); let a = 0, b = w.d.length - 1; while (b - a > 1) { const m = a + b >> 1; w.d[m] <= s ? a = m : b = m; } const f = (s - w.d[a]) / (w.d[b] - w.d[a] || 1); for (let i = 0; i < 3; i++) o[i] = w.l[a * 3 + i] * (1 - f) + w.l[b * 3 + i] * f; return o; }, A = [0, 0, 0], B = [0, 0, 0];
  function fahre(dt) {
    const hind = []; for (const m of trams()) { const e = m.elements; if (e[15] && (e[0] || e[2])) hind.push([e[12], e[14], e[0], e[2], 3.6, undefined, e[13]]); } for (const c of wagen) hind.push([c.x, c.z, c.dx, c.dz, 1.6, c.id, c.y]);
    // Autos halten auch vor der Spielfigur
    const wo = ich.ort; if (wo && Math.abs(wo.y - ((bodenBei || groundAt)(wo.x, wo.z, wo.y) ?? -1e3)) < 1.7) hind.push([wo.x, wo.z, 0, 0, .8, 'ich', wo.y]);
    for (const c of wagen) { let warte = false; let frei = 40; for (const h of hind) { if (h[5] === c.id || h[6] !== undefined && Math.abs(h[6] - c.y) > 2.5) continue; const dx = h[0] - c.x, dz = h[1] - c.z, l = dx * c.dx + dz * c.dz; if (l < .5 || l > 26) continue; if (h[5] === 'ich') { if (Math.abs(dx * c.dz - dz * c.dx) < 1.7) { frei = Math.min(frei, l - 2.4 - h[4]); warte = l < 9; } continue; } const q = Math.abs(dx * c.dz - dz * c.dx), quer = Math.abs(h[2] * c.dz - h[3] * c.dx); if (h[5] !== undefined && h[2] * c.dx + h[3] * c.dz < -.3) continue; if (quer > .6 && h[5] > c.id) continue; if (q < 1.7 + quer * h[4]) frei = Math.min(frei, l - 2.4 - h[4]); }
      const soll = Math.min(8.6, Math.max(0, (frei - 2.2) * .8)); c.steht = c.v < .2 && !warte ? (c.steht || 0) + dt : 0; c.v += (c.steht > 14 ? 2 : soll > c.v ? Math.min(soll - c.v, 2.2 * dt) : Math.max(soll - c.v, -6 * dt)); if (c.v < 0) c.v = 0; if (c.steht > 14) c.steht = 0; c.s += c.v * dt; if (c.s > c.w.L) { c.s = 0; }
      punkt(c.w, c.s - 1.3, A); punkt(c.w, c.s + 1.3, B); const l = Math.hypot(B[0] - A[0], B[2] - A[2]) || 1; c.dx = (B[0] - A[0]) / l; c.dz = (B[2] - A[2]) / l; c.nick = Math.atan2(B[1] - A[1], l); c.x = (A[0] + B[0]) / 2; c.y = (A[1] + B[1]) / 2; c.z = (A[2] + B[2]) / 2; }
  }
  // --- Passanten: Lage folgt allein aus der Zeit, damit später alle Mitspielenden dasselbe sehen. An den Enden bleiben sie stehen, dann kehren sie um
  const C = V_.clips; C.geh_schirm = { ...C.geh_handy, ding: 0 }; C.steh_schirm = { ...C.handy, ding: 0 }; const tempo = (f, c, g) => V_.schritt(f, c) * g / (C[c].n / C[c].fps);
  D.gang.push(...wege2); { const m = []; D.gang.forEach(l => { const n = artVon(quartierBei(l[0], l[1])).mehr; for (let j = 1; j < n; j++) { const u = (j % 2 ? .55 : -.55) * Math.ceil(j / 2), v = l.slice(); for (let i = 0; i < l.length; i += 2) { const a = Math.max(0, i - 2), b = Math.min(l.length - 2, i + 2), dx = l[b] - l[a], dz = l[b + 1] - l[a + 1], e = Math.hypot(dx, dz) || 1, X = l[i] - dz / e * u, Z = l[i + 1] + dx / e * u, h = groundAt(X, Z), g = groundAt(l[i], l[i + 1]); if (h !== null && g !== null && Math.abs(h - g) < .3) { v[i] = X; v[i + 1] = Z; } } m.push(v); } }); D.gang.push(...m); for (const w of [0, .45, -.4]) D.gang.push(...trottoir.map(l => l.map((c, i) => { const a = Math.max(0, (i & ~1) - 2), b = Math.min(l.length - 2, (i & ~1) + 2), dx = l[b] - l[a], dz = l[b + 1] - l[a + 1], e = Math.hypot(dx, dz) || 1; return c + (i & 1 ? dx : -dz) / e * w; }))); } // Quartiere, deren Fusswege in den Daten fehlen, bekommen mehr Leute auf denselben Wegen
  const JUNG = nr('jin', 'kofi', 'lea', 'mira', 'ravi', 'dario', 'sofie');
  const gehn = D.gang.map((l, i) => { const n = l.length / 2, d = [0]; let mx = 0, mz = 0; for (let j = 0; j < n; j++) { mx += l[j * 2] / n; mz += l[j * 2 + 1] / n; if (j) d.push(d[j - 1] + Math.hypot(l[j * 2] - l[j * 2 - 2], l[j * 2 + 1] - l[j * 2 - 1])); } let r = 0; for (let j = 0; j < n; j++) r = Math.max(r, Math.hypot(l[j * 2] - mx, l[j * 2 + 1] - mz));
    const w = zufall(i + 8), A = artVon(quartierBei(mx, mz)), G = A.wer; let f = nim(zufall(i * 7 + 3) < (A.jung || 0) ? JUNG : LEUTE, i + 11), c = nim(['geh1', 'geh2', 'geh3', 'geh4', 'geh1'], i + 5), f2 = -1, c2 = nim(['geh3', 'geh4', 'geh1'], i + 6), wagen = false; const L = d[n - 1], s1 = G.lauf, s2 = s1 + G.eil, s3 = s2 + G.handy, s4 = s3 + G.wagen, s5 = s4 + G.kind;
    if (w < s1 && L > 60) { f = w < s1 * .6 ? NR.lea : NR.dario; c = 'renn'; } else if (w < s2) { f = nim(EIL, i); c = 'flott'; } else if (w < s3) { c = 'geh_handy'; } else if (w < s4) { f = nim(nr('anna', 'sofie', 'beat', 'carla'), i); c = 'schieben'; wagen = true; if (zufall(i + 2) < .5) f2 = nim(nr('beat', 'dario', 'kofi'), i); } else if (w < s5) { f = nim(nr('anna', 'sofie', 'beat', 'mira', 'esther'), i); f2 = nim(KIND, i); c = 'geh3'; c2 = 'geh2'; } else if (w < s5 + G.paar) f2 = nim(A.jung ? JUNG : LEUTE, i + 18);
    if (FG[f].alter > .8 && c !== 'renn') c = 'langsam'; const g = .97 + zufall(i + 2) * .06, v = tempo(f, c, g) * (f2 >= 0 ? .92 : 1);
    return { l, d, L, mx, mz, r, v, o: zufall(i + 5) * 900, f, c, g, k: kleid(i, f), f2, c2, k2: f2 < 0 ? null : kleid(i + 4000, f2), wagen, wf: nim(F.tasche, i + 9), halt: c === 'renn' ? 3 : 5 + zufall(i + 21) * 9, hc: nim(['warten2', 'handy', 'warten', 'foto'], i + 33), w: null, q: quartierBei(mx, mz), rang: zufall(i * 3 + 19), da: true }; });
  const passanten = new Map(), zyklus = (f, c, g, s) => s / (V_.schritt(f, c) * g) * C[c].n / C[c].fps;
  const spiel = musik();
  function musik() { // Strassenmusik auf dem Münsterhof, von Hand gesetzt: Rücken zum Fraumünster, Blick auf den Platz
    const bx = -44, bz = 268, bh = groundAt(bx, bz), frei = bh === null ? null : [bx, bh, bz, Math.PI / 2];
    if (!frei) return null; const [x, y, z, a] = frei; stell(NR.ravi, x, y, z, a, 'spielen', 8800); fest[fest.length - 1][6] = 0; for (let j = 0; j < 6; j++) { const w = a + (j - 2.5) * .42, r = 2.5 + zufall(j + 3) * .5, px = x + Math.cos(w) * r, pz = z - Math.sin(w) * r, h = groundAt(px, pz); if (h !== null && Math.abs(h - y) < .35) stell(j === 2 ? NR.olivia : nim(LEUTE, j + 210), px, h, pz, w + Math.PI, nim(['warten', 'foto', 'warten2', 'trinken', 'handy'], j + 41), 8810 + j); } return frei; }
  /** Wer einem Fahrzeug im Weg steht, springt zur Seite: Abstand zur Strecke, die es in der nächsten guten Sekunde fährt. Hupen wirkt früher */
  function flucht(o, x, z, dt) { const f = ich.fahrt; let sx = 0, sz = 0; if (f) { const dx = x - f.x, dz = z - f.z, u = dx * f.dx + dz * f.dz, q = -dx * f.dz + dz * f.dx, v = Math.abs(f.v), r = f.b + .75, s = Math.sign(f.v) || 1, weit = f.l + .5 + v * (f.hupe ? 2.2 : 1.15); if (u * s > -f.l - .4 && u * s < weit && Math.abs(q) < r) { const k = (r - Math.abs(q)) * (q < 0 ? -1 : 1); sx = -f.dz * k; sz = f.dx * k; } }
    o.ax = (o.ax || 0); o.az = (o.az || 0); const e = Math.hypot(sx - o.ax, sz - o.az), m = Math.min(1, dt * (sx || sz ? 9 : 1.6)); if (!sx && !sz && f && Math.hypot(x - f.x, z - f.z) < 6) return; o.ax += (sx - o.ax) * m; o.az += (sz - o.az) * m; if (!sx && !sz && e < .02) o.ax = o.az = 0; }
  // Wer sitzt oder steht, geht auch einmal heim. Leute aus Aufträgen (p.weg ist gesetzt) bleiben
  const wach = (p, cam) => { if (p.weg !== undefined) return true; if (p.da === undefined || Math.hypot(cam.x - p[1], cam.z - p[3]) > 60) p.da = zufall(p[1] * 3.7 + p[3]) < (p.q ??= quartierBei(p[1], p[3]), belebt(p.q, ich.stunde)); return p.da; };
  function gehen(t, dt, cam) { const R = WEIT; kam = cam;
    gehn.forEach((g, i) => { if (Math.hypot(cam.x - g.mx, cam.z - g.mz) > g.r + R) { g.w = null; g.neu = true; return; }
      const T1 = g.L / g.v, T = T1 + g.halt, u = (t + g.o) % (2 * T), hin = u < T, e_ = hin ? u : u - T, s_ = Math.min(e_, T1) * g.v, s = hin ? s_ : g.L - s_, steh = Math.max(0, e_ - T1), rest = g.halt - steh; let a = 0, b = g.d.length - 1; while (b - a > 1) { const m = a + b >> 1; g.d[m] <= s ? a = m : b = m; } const f = (s - g.d[a]) / (g.d[b] - g.d[a] || 1), l = g.l; let x = l[a * 2] * (1 - f) + l[b * 2] * f, z = l[a * 2 + 1] * (1 - f) + l[b * 2 + 1] * f; const e = Math.hypot(cam.x - x, cam.z - z); if (e > R || e < .55) return;
      if (ich.ort) { const dx = x - ich.ort.x, dz = z - ich.ort.z, dd = Math.hypot(dx, dz), ux = l[b * 2] - l[a * 2], uz = l[b * 2 + 1] - l[a * 2 + 1], ul = Math.hypot(ux, uz) || 1, quer = (dx * -uz + dz * ux) / ul, soll = dd < 2.6 ? (quer < 0 ? -1 : 1) * Math.max(0, .95 - Math.abs(quer)) * Math.min(1, (2.6 - dd) / 1.4) : 0; g.aus = (g.aus || 0) + (soll - (g.aus || 0)) * Math.min(1, dt * 5); if (Math.abs(g.aus) > .01) { const X = x - uz / ul * g.aus, Z = z + ux / ul * g.aus, h = groundAt(X, Z); if (h !== null && Math.abs(h - (groundAt(x, z) ?? 1e3)) < .35) { x = X; z = Z; } } }
      if (ich.fahrt || g.ax) { flucht(g, x, z, dt); if (g.ax || g.az) { const h = groundAt(x + g.ax, z + g.az); if (h !== null && Math.abs(h - (groundAt(x, z) ?? 1e3)) < .5) { x += g.ax; z += g.az; } } }
      if (g.neu !== false || Math.hypot(cam.x - x, cam.z - z) > 60) { g.neu = false; g.da = g.rang < belebt(g.q, ich.stunde); } if (!g.da) { g.w = null; return; } // Wer zu dieser Stunde daheim ist, verschwindet nur ausser Sichtnähe
      const y = groundAt(x, z); if (y === null) return; const w = Math.atan2(-(l[b * 2 + 1] - l[a * 2 + 1]), l[b * 2] - l[a * 2]) + ((hin !== (steh > 0 && rest < 1.6)) ? 0 : Math.PI); if (g.w === null || dt <= 0 || dt > .2) g.w = w; g.w += Math.atan2(Math.sin(w - g.w), Math.cos(w - g.w)) * Math.min(1, dt * 4);
      const weg = (hin ? 0 : g.L) + s_, mix = g.wagen ? 0 : steh > 0 ? Math.min(1, steh / .5, rest / .5) : 0, si = Math.sin(g.w), co = Math.cos(g.w);
      const sr = U.uRegen.value > .12 + .5 * zufall(i + 300) && !g.wagen && g.c !== 'renn' && zufall(i + 70) < .8, gc = sr ? 'geh_schirm' : g.c; if (sr && e < 90) { const hh = FG[g.f].hoehe / 1.7 * g.g; S.schirm.setze(lage(x + co * .24 * hh + si * .10, y + 1.13 * hh, z - si * .24 * hh + co * .10, g.w, 1, 1, 1, .10, 0), nim(F.schirm, i + 900)); }
      mensch(g.f, x, y, z, g.w, gc, zyklus(g.f, gc, g.g, weg), g.k, g.g, sr ? 'steh_schirm' : g.hc, t + g.o, mix); if (g.wagen && e < 90) S.wagen.setze(lage(x + co * .52, groundAt(x + co * 1.1, z - si * 1.1) ?? y, z - si * .52, g.w), null, null, null, null), S.wagen.toene(g.wf);
      if (g.f2 >= 0) { const q = FG[g.f2].hoehe < 1.45 ? .52 : .66, px = x + si * q, pz = z + co * q, py = groundAt(px, pz); if (py !== null && Math.abs(py - y) < .3) mensch(g.f2, px, py, pz, g.w, g.c2, zyklus(g.f2, g.c2, g.g, weg) + .3, g.k2, g.g, 'warten2', t + g.o * 2, steh > 0 ? Math.min(1, steh / .5, rest / .5) : 0); } });
    const trocken = U.uRegen.value < .35; for (const p of fest) if (!p.weg && (trocken || p[9]) && Math.abs(cam.x - p[1]) < R && wach(p, cam) && Math.abs(cam.z - p[3]) < R && Math.hypot(cam.x - p[1], cam.z - p[3]) < R) { let x = p[1], z = p[3]; if (ich.ort && ich.hinten && Math.hypot(cam.x - x, cam.z - z) < 2.3 && Math.hypot(ich.ort.x - x, ich.ort.z - z) > 1.2) continue; // steht der Kamera im Weg
      if (!/^sitz/.test(p[5]) && (ich.fahrt || p.ax)) { flucht(p, x, z, dt); const h = groundAt(x + p.ax, z + p.az); if (h !== null && Math.abs(h - p[2]) < .5) { x += p.ax; z += p.az; } } mensch(p[0], x, p[2], z, p[4], p[5], t + p[6], p[7], p[8]); }
    if (spiel && trocken) S.gitarre.setze(lage(spiel[0], spiel[1], spiel[2], spiel[3]));
    ich.fz?.zeichne(cam, dt); ich.tram?.zeichne(cam, t); ich.zeichne?.(cam, (x, y, z, a) => S.schirm.setze(lage(x, y, z, a, 1, 1, 1, .10, 0), F.schirm[1])); ich.auftrag?.zeichne(cam); V_.fertig(); }
  // --- Fahnenketten, Lichter darunter: ein festes Netz
  { const P = [], N = [], C = [], UV = [], tri = (a, b, c, f, pl) => { P.push(...a, ...b, ...c); const u = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize(); for (let i = 0; i < 3; i++) { N.push(u.x, u.y, u.z); C.push(f.r, f.g, f.b); UV.push(0, pl); } }, grau = new THREE.Color(.05, .05, .05), licht = new THREE.Color(1, .72, .38);
    for (const [x0, y0, z0, x1, y1, z1, art] of D.kette) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(6, Math.round(L / .42)), pt = u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(Math.PI * u) * L * .07, z0 + (z1 - z0) * u], ux = (x1 - x0) / L, uz = (z1 - z0) / L;
      for (let i = 0; i < n; i++) { const a = pt(i / n), b = pt((i + 1) / n), m = pt((i + .5) / n); tri(a, b, [b[0], b[1] + .018, b[2]], grau, 0); tri(a, [b[0], b[1] + .018, b[2]], [a[0], a[1] + .018, a[2]], grau, 0); const q = .15; tri([m[0] - ux * q, m[1], m[2] - uz * q], [m[0] + ux * q, m[1], m[2] + uz * q], [m[0], m[1] - .40, m[2]], F.wimpel[art][i % F.wimpel[art].length], 5);
        const r = .035, c = [a[0], a[1] - .05, a[2]]; for (const [e, g] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (const o of [1, -1]) tri([c[0] + e * r, c[1], c[2] + g * r], [c[0] - g * r, c[1], c[2] + e * r], [c[0], c[1] + o * r * 1.4, c[2]], licht, 3); } }
    const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['uv', UV, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); const s = new Schwarm(scene, g, mat, 1); s.setze(M.identity()); s.fertig(); }
  // --- Parkfelder der blauen Zone
  { const P = [], N = [], strich = (p, u0, v0, u1, v1) => { const [x, z, a, hv, hh] = p, c = Math.cos(a), s = Math.sin(a), q = (u, v) => P.push(x + c * u - s * v, hh + (hv - hh) * (u / 3.2 + .5) + .022, z - s * u - c * v); q(u0, v0); q(u1, v0); q(u1, v1); q(u0, v0); q(u1, v1); q(u0, v1); for (let i = 0; i < 6; i++) N.push(0, 1, 0); };
    for (const p of D.parkfeld) { const v = p[5] * 1.02, w = .06; for (const u of [-2.65, 2.65]) strich(p, u - w, -1.02, u + w, 1.02); strich(p, -2.65, v - w, 2.65, v + w); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x3f78c4, roughness: .8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })); o.receiveShadow = true; scene.add(o); }

  for (const n of RN) S[n].o.userData.regt = false;
  let erst = true;
  return { D, S, V_, ich, tueren: Ga.tuer, tuerG: G, tuerF: F.tuere, werk: mat, offen, F, neuerSchwarm: (g, m = 1) => new Schwarm(scene, g, mat, m), passant(i, x, y, z, a, weg) { const p = passanten.get(i) || (() => { const f = nim(LEUTE, i + 17), q = { f, c: nim(['geh1', 'geh2', 'geh4', 'flott', 'geh3'], i), k: kleid(i + 8000, f) }; passanten.set(i, q); return q; })(); mensch(p.f, x, y, z, a, p.c, zyklus(p.f, p.c, 1, Math.abs(weg)), p.k); }, wartend(i, x, y, z, a, clip, t) { const f = nim(LEUTE, i + 17); mensch(f, x, y, z, a, clip, t, kleid(i + 8000, f)); }, gast(i, cam, B, clip, t) { const f = nim(FAHRER, i + 40), e = B.elements; V_.setze(kam, f, e[12], e[13], e[14], 0, 1, clip, t + i, kleid(i + 6100, f), null, 0, 0, B); }, fahrer(i, x, y, z, B) { const f = nim(FAHRER, i + 12); V_.setze(kam, f, x, y, z, 0, 1, 'auto', .5, kleid(i + 5200, f), null, 0, 0, B); }, stufe(S) { k = S.k; WEIT = S.leute; alt.set(1e9, 0, 0); }, neuZeichnen() { alt.set(1e9, 0, 0); }, farben: { ober: [...F.ober, ...F.jacke], hose: [...F.hose, ...F.anzug], haar: [...F.haar, ...F.haarAlt], tasche: F.tasche }, fest, gehn, spiel, wagen, fahr: fahre, step(dt, t, cam, neu) {
    const p = cam.position; kam = p; ich.fz?.leeren(); { const e = cam.matrixWorld.elements, l = Math.hypot(e[8], e[10]) || 1; blick = { x: -e[8] / l, z: -e[10] / l }; } fahre(Math.min(dt, .1));
    if (erst || neu || p.distanceTo(alt) > 7) { erst = false; alt.copy(p); for (const { liste, R: R1, xi, zi, f } of ruhend) { if (liste === D.auto) continue; const R = R1 * k; for (let i = 0; i < liste.length; i++) { const q = liste[i], dx = q[xi] - p.x, dz = q[zi] - p.z; const e = dx * dx + dz * dz; if (e < R * R && p.y - 8 < R && (e < 900 || sicht.hoch(q[xi], q[zi]))) f(q, i); } } for (const n of RN) S[n].fertig(); }
    const RA = 225 * k; D.auto.forEach((q, i) => { const dx = q[0] - p.x, dz = q[2] - p.z; const e = dx * dx + dz * dz; if (e < RA * RA && (e < 900 || sicht.tief(q[0], q[2]))) ruhend[0].f(q, i, e); });
    for (const c of wagen) { const e = Math.hypot(c.x - p.x, c.z - p.z); if (e < 420 && (sicht.tief(c.x, c.z) || e < 30)) { const a = 'auto_' + autoArt(c.id + 40), f = nim(F.auto, c.id + 500); c.dt = dt; lage(c.x, c.y, c.z, Math.atan2(-c.dz, c.dx), 1, 1, 1, c.nick); if (!ich.fz?.fein(e * e, c.id, M, a.slice(5), f, c)) S[a].setze(M, f); } }
    gehen(t, dt, p);
    D.segel.forEach((q, i) => { const s = Math.sin(t * 1.4 / q[3] + i), r = s * q[3], a = q[2] + (Math.cos(t * 1.4 / q[3] + i) < 0 ? Math.PI : 0); S[Math.hypot(q[0] - p.x, q[1] - p.z) < 130 ? 'boot_3' : 'boot_3_f'].setze(lage(q[0] + Math.cos(q[2]) * r, 5.75 + Math.sin(t * .9 + i) * .04, q[1] - Math.sin(q[2]) * r, a, 1, 1, 1, Math.sin(t * .7 + i) * .012, .10), F.boot[q[4]]); });
const schwimmt = (q, i, n, r, w, g) => { const f = q[3] + t * w * (i % 2 ? 1 : -1) + i, R = r * (.7 + .6 * zufall(i + 60)), v = i % 2 ? f : f + Math.PI; S[n].setze(lage(q[0] + Math.sin(f) * R, q[1] + Math.sin(t * 1.3 + i) * .012, q[2] + Math.cos(f) * R, v, g, g, g, Math.sin(t * 1.1 + i) * .015, Math.sin(t * 1.5 + i * 2) * .03)); };
    D.schwan.forEach((q, i) => { if (Math.hypot(q[0] - p.x, q[2] - p.z) < 170) schwimmt(q, i, 'schwan3', 1.4, .11, 1.12); }); enten.forEach((q, i) => { if (Math.hypot(q[0] - p.x, q[2] - p.z) < 90) schwimmt(q, i, 'ente_' + q[4], .8, .16, 1.1); });
    D.moewe.forEach((q, i) => { const a = q[5] + t * q[4]; S.moewe.setze(lage(q[0] + Math.cos(a) * q[3], q[2] + Math.sin(t * .3 + i) * 2.5, q[1] - Math.sin(a) * q[3], a + Math.PI / 2, 1.5, 1.5, 1.5, 0, -.35), null, null, null, null, 0, i * 1.7); });
    for (const n in S) if (!RN.has(n)) S[n].fertig();
  } };
}
