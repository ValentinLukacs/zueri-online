// Wohnhäuser: Balkone, Erker, Vordächer, Briefkästen, Fallrohre, Büsche und Gartenzäune (Standorte: pipeline/wohnhaus.py, Formen: bau/wohnhaus_teile.py).
// Kommt erst nach dem Menü dazu, der Start ist in der Altstadt.
import * as THREE from 'three';
/** neu(name, max, Schatten, Vorlage) legt eine Vorlage an; W: Standorte; S, gruppe, lage aus leben.js; sperre(x, z) macht einen Punkt fest */
export function wohnhaeuser({ W, S, neu, gruppe, lage, zufall, sperre }) {
  const F = new Map(), ton = n => F.get(n) || (F.set(n, new THREE.Color(n)), F.get(n)), nacht = [0, -3];
  for (let i = 0; i < 3; i++) { neu('w_balkon_' + i, 700); neu('w_busch_' + i, 420); neu('w_verd_' + i, 900, true, 'g_verd_' + i); }
  for (let i = 0; i < 4; i++) neu('w_ding_' + i, 200, i > 0); for (const [n, m, s] of [['w_tuere', 1300, false], ['w_store', 260], ['w_dach_0', 120], ['w_dach_1', 120], ['w_post', 120], ['w_rohr', 420], ['w_rohrfuss', 160, false], ['w_erker', 200], ['w_erkerfuss', 90], ['w_erkerdach', 90], ['w_zaun', 160]]) neu(n, m, s); neu('w_eisen', 200, true, 'g_balkon_0');
  gruppe(W.balkon, 200, 0, 2, p => S['w_balkon_' + p[4]].setze(lage(p[0], p[1], p[2], p[3], p[8], 1, p[7]), ton(p[6]), ton(p[5])));
  gruppe(W.tuere, 170, 0, 2, p => S.w_tuere.setze(lage(p[0], p[1], p[2], p[3], 1, p[5], p[4]), null, null, null, null, 0, zufall(p[0] * 3.1 + p[1] * 7.7) < .46 ? -3 : -1));
  gruppe(W.store, 170, 0, 2, p => S.w_store.setze(lage(p[0], p[1], p[2], p[3], 1, 1, p[5]), ton(p[4])));
  gruppe(W.ding, 75, 0, 2, p => S['w_ding_' + p[4]].setze(lage(p[0], p[1], p[2], p[3], p[6], 1, p[5])));
  gruppe(W.eisen, 170, 0, 2, p => S.w_eisen.setze(lage(p[0], p[1], p[2], p[3]), null, ton(p[4])));
  gruppe(W.verd, 130, 0, 2, p => S['w_verd_' + p[4]].setze(lage(p[0], p[1], p[2], p[3]), null, ton(p[5])));
  gruppe(W.erker, 230, 0, 2, p => S.w_erker.setze(lage(p[0], p[1], p[2], p[3], 1, p[5], 1), null, ton(p[4]), null, null, 0, zufall(p[0] * 3.1 + p[1]) < .5 ? -3 : -1));
  for (const n of ['erkerfuss', 'erkerdach']) gruppe(W[n], 230, 0, 2, p => S['w_' + n].setze(lage(p[0], p[1], p[2], p[3]), null, ton(p[4])));
  gruppe(W.dach, 110, 0, 2, p => S['w_dach_' + p[4]].setze(lage(p[0], p[1], p[2], p[3]), null, ton(p[5])));
  gruppe(W.post, 70, 0, 2, p => S.w_post.setze(lage(p[0], p[1], p[2], p[3])));
  gruppe(W.rohr, 110, 0, 2, p => S.w_rohr.setze(lage(p[0], p[1], p[2], p[3], 1, p[4], 1))); gruppe(W.rohr, 45, 0, 2, p => S.w_rohrfuss.setze(lage(p[0], p[1], p[2], p[3])));
  gruppe(W.busch, 95, 0, 2, p => S['w_busch_' + p[4]].setze(lage(p[0], p[1], p[2], p[3], p[5], p[5], p[5])));
  gruppe(W.zaun, 130, 0, 2, p => S.w_zaun.setze(lage(p[0], p[1], p[2], p[3])));
  for (const p of W.zaun) for (let u = -1; u <= 1; u += .125) sperre(p[0] - Math.sin(p[3]) * u, p[2] - Math.cos(p[3]) * u);
}
