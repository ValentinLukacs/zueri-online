// Strassenraum: Verkehrsschilder, Hydranten, Briefkästen, Sammelstellen, Plakate, Baustellen (Standorte: pipeline/strassenraum.py, Formen: bau/strassen_teile.py)
import * as THREE from 'three';
/** Name: Höchstzahl, Sichtweite, Schatten, halbe Tiefe und Breite des festen Teils */
const ART = { s_fuss: [40, 130, 1, .06, .06], s_vortritt: [12, 130, 1, .06, .06], s_stop: [9, 130, 1, .06, .06], s_zone30: [24, 130, 1, .06, .06], s_begegnung: [6, 130, 1, .06, .06], s_einbahn: [40, 130, 1, .06, .06], s_einfahrt: [36, 130, 1, .06, .06], s_fahrverbot: [16, 130, 1, .06, .06], s_blauzone: [48, 110, 1, .06, .06], s_velo: [24, 110, 1, .06, .06],
  s_hydrant: [50, 85, 1, .15, .15], s_post: [16, 110, 1, .2, .25], s_parkuhr: [20, 100, 1, .15, .18], s_billett: [30, 110, 1, .22, .38], s_hund: [6, 80, 1, .1, .15], s_kasten: [14, 110, 1, .2, .58], s_poller: [80, 90, 1, .08, .08], s_glas: [8, 140, 1, .55, 2.5], s_sack: [14, 80, 1, .35, .8],
  s_saeule: [10, 190, 1, .62, .62], s_wand: [20, 170, 1, .08, 1.5], s_latte: [22, 130, 1, .06, 1], s_kegel: [8, 90, 1, .18, .18], s_sand: [4, 130, 1, .9, .9], s_steine: [6, 110, 1, .4, .6], s_bau: [4, 130, 1, .2, .3] };
/** Was ein Auto umfahren kann: { n: Form, p: Standort, z: feste Stellen, m: Gewicht 0…1 }. umfahren.js nimmt es sich, wenn es knallt */
export const STEHT = [];
const LEICHT = { s_fuss: .10, s_vortritt: .10, s_stop: .10, s_zone30: .12, s_begegnung: .10, s_einbahn: .10, s_einfahrt: .10, s_fahrverbot: .10, s_blauzone: .10, s_velo: .10, s_hydrant: .30, s_post: .25, s_parkuhr: .16, s_billett: .30, s_hund: .10, s_kasten: .28, s_poller: .20, s_sack: .08, s_latte: .08, s_kegel: .03 };
export function strassenraum({ W, S, neu, gruppe, lage, sperre }) {
  for (const n in ART) if (n === 's_saeule') for (const i of [0, 1]) neu(n + '_' + i, 6); else neu(n, ART[n][0]);
  for (let i = 0; i < 6; i++) neu('s_plakat_' + i, 16, false);
  const V = new THREE.Vector3();
  for (const n in ART) { const [, weite, , t, b] = ART[n], L = W[n] ?? [];
    if (n === 's_saeule') gruppe(L, weite, 0, 2, p => S[n + '_' + p[4]].setze(lage(p[0], p[1], p[2], p[3])));
    else gruppe(L, weite, 0, 2, p => p.weg || S[n].setze(lage(p[0], p[1], p[2], p[3])));
    // Feste Zellen von 25 cm: Stangen bekommen eine, grosse Dinge ihre ganze Grundfläche
    for (const p of L) { const c = Math.cos(p[3]), s = Math.sin(p[3]), q = LEICHT[n] ? { n, p, z: [], m: LEICHT[n] } : null; if (q) STEHT.push(q); for (let u = -t; u <= t + .01; u += Math.max(.2, t / Math.ceil(t / .1))) for (let v = -b; v <= b + .01; v += Math.max(.2, b / Math.ceil(b / .1))) { const X = p[0] + c * u - s * v, Z = p[2] - s * u - c * v; sperre(X, Z); q?.z.push([X, Z]); } } }
  gruppe(W.s_wand, 130, 0, 2, p => { for (let k = 0; k < 3; k++) { const v = (k - 1) * .98; V.set(.038, 1.37, -v); S['s_plakat_' + (p[4] + k * (p[4] % 2 ? 2 : 1)) % 6].setze(lage(p[0] + Math.cos(p[3]) * .04 - Math.sin(p[3]) * v, p[1] + 1.37, p[2] - Math.sin(p[3]) * .04 - Math.cos(p[3]) * v, p[3])); } });
}
/** Weisse und gelbe Farbe auf der Fahrbahn: Dreiecke in 1/32 m, folgen dem Boden und liegen 8 mm darüber */
export function markierungen(D, groundAt) {
  const P = [], N = []; for (let i = 0; i + 5 < D.length; i += 6) { const q = []; for (const k of [0, 2, 4]) { const x = D[i + k] / 32, z = D[i + k + 1] / 32, g = groundAt(x, z); if (g === null) break; q.push(x, g + .009, z); } if (q.length < 9 || Math.max(q[1], q[4], q[7]) - Math.min(q[1], q[4], q[7]) > .5) continue;
    const hoch = (q[5] - q[2]) * (q[6] - q[0]) - (q[3] - q[0]) * (q[8] - q[2]) > 0; for (const j of hoch ? [0, 3, 6] : [0, 6, 3]) { P.push(q[j] * 128, (q[j + 1] - 30) * 128, q[j + 2] * 128); N.push(0, 1, 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.computeBoundingSphere(); return g;
}
