// Die eigene Figur: Aussehen, Bewegungsablauf und Kamera. Wo sie steht, entscheidet allein der Spielkern (kern/).
import * as THREE from 'three';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), nah = (a, b, k) => a + (b - a) * k, winkel = a => Math.atan2(Math.sin(a), Math.cos(a));
// Gangarten nach Tempo (m/s, bei dem die Aufnahme echt ist). Dazwischen wird überblendet, alle beginnen mit demselben Fuss.
const GAENGE = [[0, null], [1.45, 'geh1'], [2.1, 'flott'], [3.3, 'renn'], [5.0, 'sprint']];
const TRAEGT = [[0, null], [1.45, 'geh_tragen'], [3.3, 'renn_tragen']]; // mit beiden Armen um etwas Grosses
const PAUSEN = ['warten2', 'handy', 'warten', 'warten2', 'warten', 'foto', 'warten'];
export const HAENDE = { hoch: 1.55, seite: .46, weit: 3.3, fov: 62 }; // Kamera: Höhe des Drehpunkts, Versatz zur Schulter, Abstand, Bildwinkel

/** volk: Strassenleben mit den Figuren, dicht(x, z): steht dort ein Haus, boden(x, z), eng(): Höchstabstand im Innern oder null */
export function figur({ volk, dicht, boden, decke = () => null, unten = () => false, U, scene, baeume = [], eng = () => null, fest = () => true }) {
  // Weicher Kontaktschatten: hält die Figur am Boden, auch im Schatten der Häuser und nachts
  const fleck = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.45, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); m.renderOrder = 3; m.layers.enable(1); scene.add(m); return m; })(), oben = new THREE.Vector3(0, 1, 0), nn = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  const V = volk.V_, FG = V.figuren, C = V.clips, wahl = { f: V.EIGEN, k: 3, g: 3, h: 3, ober: 0, hose: 0, haar: 0, haut: 0, tasche: 0, ding: 0, brille: 0 }; // f bleibt die Nummer der eigenen Figur; k Kleidung, g Gesicht, h Frisur. Farben: 0 = wie auf dem Bild
  const leute = FG.map((f, i) => ({ i, name: f.name[0].toUpperCase() + f.name.slice(1), f })).filter(q => q.i < V.N && q.f.alter >= .4); // Kinder sind keine Spielfiguren
  try { const g = JSON.parse(localStorage.getItem('figur2') || 'null'); if (g) for (const k in wahl) if (k !== 'f' && Number.isInteger(g[k]) && g[k] >= 0) wahl[k] = g[k]; } catch { }
  for (const k of ['k', 'g', 'h']) if (!leute.some(q => q.i === wahl[k])) wahl[k] = leute[0].i;
  const FARBE = volk.farben, kleid = () => ['ober', 'hose', 'tasche', 'haar'].map(k => k === 'tasche' ? FARBE[k][wahl[k] % FARBE[k].length] : wahl[k] ? FARBE[k][(wahl[k] - 1) % FARBE[k].length] : null);
  const NR = Object.fromEntries(FG.map((f, i) => [f.name, i])), DINGE = [['nichts', null], ['Rucksack', 'dario'], ['Stofftasche', 'anna'], ['Handtasche', 'esther'], ['Mappe', 'ivo']], HAUT = [null, [.66, .37, .26], [.60, .30, .18], [.46, .215, .115], [.30, .125, .062], [.175, .07, .036], [.09, .038, .022]];
  const gestalte = () => V.gestalte({ k: wahl.k, g: wahl.g, h: wahl.h, ton: HAUT[wahl.haut % HAUT.length], ding: wahl.ding % DINGE.length === 1 ? null : NR[DINGE[wahl.ding % DINGE.length][1]] ?? null, sack: wahl.ding % DINGE.length === 1, brille: wahl.brille ? NR.hanna : null }); const bereit = gestalte();
  const s = { ort: new THREE.Vector3(), a: 0, v: 0, phase: 0, tritte: 0, luft: 0, lt: 0, inLuft: false, steh: 0, p0: 'warten', p1: null, pm: 0, pt: 0, greif: -1, nr: 0, sichtbar: true, ego: false, dist: HAENDE.weit, h: null, fov: HAENDE.fov, schirm: 0 };
  const schritt = c => V.schritt(wahl.f, c);

  /** Bewegungsablauf nachführen. ort: Füsse, v: Geschwindigkeit, vy: senkrecht, ziel: gewünschte Blickrichtung oder null */
  function ablauf(dt, ort, v, vy, ziel) {
    s.ort.copy(ort); const tempo = Math.hypot(v.x, v.z), g = boden(ort.x, ort.z) ?? ort.y; s.v = nah(s.v, tempo, 1 - Math.exp(-dt * 14));
    if (s.dahin !== undefined) { if (tempo > .6 || s.greif < 0) s.dahin = undefined; else ziel = s.dahin; } if (ziel === null && tempo > .4) ziel = Math.atan2(-v.z, v.x); if (ziel !== null) s.a = winkel(s.a + winkel(ziel - s.a) * (1 - Math.exp(-dt * (s.inLuft ? 3 : 11))));
    // Sprung: das Bild folgt der Steiggeschwindigkeit, nach der Landung läuft die Aufnahme aus
    const oben = vy > .5 || ort.y - g > .4, c = C.sprung; if (oben) { s.inLuft = true; s.lt = klemm(0, 1, (4.6 - vy) / 9.2) * c.luft / c.fps; s.luft = Math.min(1, s.luft + dt * 11); }
    else { if (s.inLuft) { s.inLuft = false; s.lt = c.luft / c.fps; } if (s.luft > 0) { s.lt += dt; s.luft = Math.max(0, s.luft - dt * (s.v > 1 ? 6 : 2.6)); if (s.lt > (c.n - 2) / c.fps) s.lt = (c.n - 2) / c.fps; } }
    if (s.greif >= 0 && (s.greif += dt) > .7) s.greif = -1;
    s.schirm = nah(s.schirm, U.uRegen.value > .3 && s.traegt !== 'kopf' && s.v < 3 && !s.inLuft && !eng() ? 1 : 0, 1 - Math.exp(-dt * 6));
    // Stehen: nach einer Weile etwas anderes tun
    if (s.v < .15 && !oben) { s.steh += dt; if (s.p1) { s.pm += dt * 2; if (s.pm >= 1) { s.p0 = s.p1; s.p1 = null; s.pm = 0; } } else if (s.steh > 9) { s.steh = 0; s.p1 = PAUSEN[++s.nr % PAUSEN.length]; s.pm = 0; if (s.p1 === s.p0) s.p1 = null; } } else { s.steh = 0; s.p0 = 'warten'; s.p1 = null; s.pm = 0; } s.pt += dt;
    const G_ = s.traegt === 'kopf' ? TRAEGT : GAENGE; s.i = 1; while (s.i < G_.length - 1 && s.v > G_[s.i][0]) s.i++; const [a0, ca] = G_[s.i - 1], [a1, cb] = G_[s.i]; s.m = klemm(0, 1, (s.v - a0) / (a1 - a0)); s.ca = ca; s.cb = cb;
    const lang = ca ? nah(schritt(ca), schritt(cb), s.m) : schritt(cb); const vor = s.phase; s.phase = (s.phase + s.v * dt / lang) % 1; if (!s.inLuft && s.v > .4 && Math.floor((vor + .46) * 2) % 2 !== Math.floor((s.phase + .46) * 2) % 2) s.tritte++; if (s.inLuft && s.v > 2.8) { const h = s.phase < .25 || s.phase > .75 ? 0 : .5; s.phase = (s.phase + winkel((h - s.phase) * 6.28319) / 6.28319 * Math.min(1, dt * 14) + 1) % 1; } }

  /** Vor dem Zeichnen der Menschen aufgerufen, siehe leben.js */
  function zeichne(cam, setzeSchirm) {
    fleck.visible = !!(s.sichtbar && s.cb); if (!fleck.visible) return;
    { const { x, y, z } = s.ort, g = boden(x, z, y) ?? y, h = Math.max(0, y - g), d = .3, f = (a, b) => (b ?? g) - (a ?? g); nn.set(-f(boden(x - d, z, y), boden(x + d, z, y)), 2 * d, -f(boden(x, z - d, y), boden(x, z + d, y))).normalize(); fleck.quaternion.copy(q1.setFromUnitVectors(oben, nn)).multiply(q2.setFromAxisAngle(oben, s.a)); fleck.position.set(x, g + .025, z); const w = 1 + s.v * .06 + h * .5; fleck.scale.set(.95 * w, 1, .72 * w); fleck.material.opacity = Math.max(.12, 1 - h * .8); }
    const zeit = c => s.phase * C[c].n / C[c].fps, k = kleid(), { x, y, z } = s.ort, t = s.pt; let c1, t1, c2 = null, t2 = 0, m = 0;
    if (s.schirm > .5) { c1 = 'steh_schirm'; t1 = t; c2 = 'geh_schirm'; t2 = zeit('geh_schirm'); m = klemm(0, 1, s.v / 1.2); const hh = FG[wahl.f].hoehe / 1.7, co = Math.cos(s.a), si = Math.sin(s.a); setzeSchirm(x + co * .24 * hh + si * .10, y + 1.13 * hh, z - si * .24 * hh + co * .10, s.a); }
    else if (!s.ca) { c1 = s.traegt === 'kopf' ? 'tragen' : s.traegt && (s.p0 === 'handy' || s.p0 === 'foto') ? 'warten' : s.p0; t1 = t; c2 = s.cb; t2 = zeit(s.cb); m = s.m; if (m < .02 && s.p1 && !s.traegt) { c2 = s.p1; t2 = t; m = s.pm; } } else { c1 = s.ca; t1 = zeit(s.ca); c2 = s.cb; t2 = zeit(s.cb); m = s.m; }
    if (s.greif >= 0 && s.traegt !== 'kopf') { const g = Math.min(1, s.greif / .22, (.7 - s.greif) / .25); c1 = m > .5 ? c2 : c1; t1 = m > .5 ? t2 : t1; c2 = 'greif'; t2 = t; m = g; }
    if (s.luft > .01) { if (m > .5) { c1 = c2; t1 = t2; } c2 = 'sprung'; t2 = Math.min(s.lt, (C.sprung.n - 1.01) / C.sprung.fps); const l = s.luft * s.luft * (3 - 2 * s.luft); m = l * (s.v > 2.8 ? .42 : 1); }
    s.pose = [c1, t1, c2, t2, m]; V.setze(cam, wahl.f, x, y, z, s.a, 1, c1, t1, k, c2, t2, m); }

  const dreh = new THREE.Vector3(), hin = new THREE.Vector3();
  // Ein Haus ist erst im Innern dicht: dünne Brüstungen und Geländer halten die Kamera nicht auf
  const voll = (x, z) => dicht(x, z) && dicht(x + .5, z) && dicht(x - .5, z) && dicht(x, z + .5) && dicht(x, z - .5);
  const haus = (x, z) => voll(x, z) && voll(x + 1, z) + voll(x - 1, z) + voll(x, z + 1) + voll(x, z - 1) > 1 && fest(x, z);
  // Tief hängende Kronen halten die Kamera auf, sonst sieht man nur Blätter
  const kronen = new Map(); for (let i = 0; i < baeume.length; i += 6) { const h = baeume[i + 3], r = baeume[i + 4]; if (h > 13) continue; const q = [baeume[i], baeume[i + 1] + h * .64, baeume[i + 2], r * 1.02 + .15, h * .40 + .15]; for (let a = Math.floor((q[0] - q[3]) / 8); a <= Math.floor((q[0] + q[3]) / 8); a++) for (let b = Math.floor((q[2] - q[3]) / 8); b <= Math.floor((q[2] + q[3]) / 8); b++) { const k = a * 4096 + b; kronen.has(k) ? kronen.get(k).push(q) : kronen.set(k, [q]); } }
  const krone = (x, y, z) => (kronen.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)) || []).some(q => ((x - q[0]) / q[3]) ** 2 + ((y - q[1]) / q[4]) ** 2 + ((z - q[2]) / q[3]) ** 2 < 1);
  /** Wie weit darf die Kamera von dreh aus in Richtung hin zurück, ohne in Boden, Haus oder Krone zu stecken */
  function arm(dreh, hin, weit) { const laub = !krone(dreh.x, dreh.y, dreh.z); let d = 0; for (; d < weit; d += .18) { const x = dreh.x + hin.x * d, y = dreh.y + hin.y * d, z = dreh.z + hin.z * d, b = boden(x, z); if (b !== null && y < b + .28) break; if (b === null && y < 6.6) break; if (laub && krone(x, y, z)) { d -= .2; break; } if (haus(x, z)) { d -= .62; break; } } return klemm(.6, weit, d); }
  /** Kamera hinter die Figur setzen. auge: Augenhöhe der Figur. Gibt den Bildwinkel zurück */
  function kamera(dt, cam, auge, yaw, pitch) {
    const g = auge.y - 1.7; if (s.h === null || Math.abs(g - s.h) > 2.5) s.h = g; s.h = nah(s.h, g, 1 - Math.exp(-dt * (s.inLuft ? 7 : 13)));
    if (s.ego) { cam.position.set(auge.x, s.h + 1.66, auge.z); cam.rotation.set(pitch, yaw, 0, 'YXZ'); s.sichtbar = false; return 70; }
    const innen = eng(), sn = Math.sin(yaw), cs = Math.cos(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); let q = innen ? .22 : HAENDE.seite;
    const zu = (x, z, y) => innen ? !innen.frei(x, z, y) : voll(x, z); while (q > 0 && zu(auge.x + cs * (q + .25), auge.z - sn * (q + .25), s.h + 1.5)) q -= .1; q = Math.max(0, q); s.q = nah(s.q ?? q, q, 1 - Math.exp(-dt * 9));
    dreh.set(auge.x + cs * s.q, s.h + HAENDE.hoch, auge.z - sn * s.q); hin.set(sn * cp, -sp, cs * cp); const hoch = klemm(0, 1, (.9 - cam.aspect) * 3), weit = innen ? 1.9 : (HAENDE.weit + klemm(0, .7, (s.v - 3) * .3)) * (1 + hoch * .4); // im Hochformat weiter weg, sonst verdeckt die Figur die Strasse
    const tief = !innen && unten(auge.x, auge.z, g), laub = !innen && !krone(dreh.x, dreh.y, dreh.z); let d = 0; for (; d < weit; d += .14) { const x = dreh.x + hin.x * d, y = dreh.y + hin.y * d, z = dreh.z + hin.z * d, b = boden(x, z, s.h); if (b !== null && y < b + .28) break; if (b === null && !innen && y < (tief ? 5.95 : 6.6)) break; if (tief) { const t = decke(x, z, s.h); if (t !== null && y > t - .2) break; } if (laub && krone(x, y, z)) { d -= .2; break; } if (zu(x, z, y)) { d -= innen ? .1 : .62; break; } } d = klemm(.25, weit, d);
    s.dist = nah(s.dist, d, 1 - Math.exp(-dt * (d < s.dist ? 26 : 3.2))); cam.position.copy(dreh).addScaledVector(hin, s.dist); cam.rotation.set(pitch, yaw, 0, 'YXZ'); s.sichtbar = s.dist > .75; return HAENDE.fov + hoch * 5 + klemm(0, 7, (s.v - 3.2) * 3); }

  return { s, arm, wahl, leute, FARBE, kleid, ablauf, zeichne, kamera, greifen() { s.greif = 0; }, bereit, DINGE, HAUT, setze(k, v) { const w = typeof k === 'object' ? k : { [k]: v }; Object.assign(wahl, w); if (Object.keys(w).some(q => ['k', 'g', 'h', 'haut', 'ding', 'brille'].includes(q))) gestalte(); try { localStorage.setItem('figur2', JSON.stringify(wahl)); } catch { } }, gross: () => FG[wahl.f].hoehe, hat: k => k === 'tasche' ? wahl.ding > 0 : (FG[k === 'haar' ? wahl.h : wahl.k].farbe[k] || 0) > (k === 'haar' ? .001 : .011),
    neu(a) { if (a !== undefined) s.a = a; s.h = null; s.v = 0; s.luft = 0; s.inLuft = false; s.dist = HAENDE.weit; s.phase = 0; s.q = undefined; } };
}
