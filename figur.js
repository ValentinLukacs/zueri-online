// Die eigene Figur: Aussehen, Bewegungsablauf und Kamera. Wo sie steht, entscheidet allein der Spielkern (kern/).
import * as THREE from 'three';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), nah = (a, b, k) => a + (b - a) * k, winkel = a => Math.atan2(Math.sin(a), Math.cos(a));
// Gangarten vom Stehen bis zum Sprint; das Tempo, bei dem die Aufnahme echt ist, kommt je Person aus den Daten. Alle beginnen mit demselben Fuss.
// Zwischen Gehen und Rennen liegt kein langer Mischmasch: gewechselt wird im letzten Stück davor, wie bei einem Menschen.
const GAENGE = [null, 'geh1', 'eilig', 'renn', 'sprint'];
const TRAEGT = [null, 'geh_tragen', 'renn_tragen'], LAUF = /renn|sprint/, ABGELENKT = /handy|foto|telefon|schauen|trinken/; // mit beiden Armen um etwas Grosses
const IMGEHEN = /winken|klatsch|nicken|verneinen/, VOLL = /tanz|jubeln|dehnen|gaehnen|staub|foto|denken/, BANK = ['bank1', 'bank2', 'bank3'];
const PAUSEN = ['warten2', 'handy', 'warten3', 'schauen', 'warten', 'foto', 'warten2'];
export const HAENDE = { hoch: 1.55, seite: .46, weit: 3.3, fov: 62 }; // Kamera: Höhe des Drehpunkts, Versatz zur Schulter, Abstand, Bildwinkel

/** volk: Strassenleben mit den Figuren, dicht(x, z): steht dort ein Haus, boden(x, z), eng(): Höchstabstand im Innern oder null */
export function figur({ volk, dicht, boden, decke = () => null, unten = () => false, U, scene, baeume = [], eng = () => null, fest = () => true }) {
  // Weicher Kontaktschatten: hält die Figur am Boden, auch im Schatten der Häuser und nachts
  const fleck = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.45, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); m.renderOrder = 3; m.layers.enable(1); scene.add(m); return m; })(), oben = new THREE.Vector3(0, 1, 0), nn = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  const V = volk.V_, FG = V.figuren, C = V.clips, wahl = { f: V.EIGEN, k: 3, g: 3, h: 3, ober: 0, hose: 0, haar: 0, haut: 0, tasche: 0, ding: 0, brille: 0 }; // f bleibt die Nummer der eigenen Figur; k Kleidung, g Gesicht, h Frisur. Farben: 0 = wie auf dem Bild
  const M1 = new THREE.Matrix4(), hp = new THREE.Vector3(); const leute = FG.map((f, i) => ({ i, name: f.name[0].toUpperCase() + f.name.slice(1), f })).filter(q => q.i < V.N && q.f.alter >= .4); // Kinder sind keine Spielfiguren
  // Frau und Mann getrennt: je Geschlecht ein eigenes Aussehen, beim Wechseln bleibt das andere erhalten. s: 0 Frau, 1 Mann
  const von = s => leute.filter(q => q.f.g === s), TEILE = Object.keys(wahl).filter(k => k !== 'f'), aussehen = [0, 1].map(s => { const i = (von(s).find(q => q.f.name === ['nora', 'dario'][s]) || von(s)[0]).i; return Object.assign(Object.fromEntries(TEILE.map(k => [k, 0])), { k: i, g: i, h: i }); });
  let sex = Math.random() < .5 ? 0 : 1; const passt = (s, i) => von(s).some(q => q.i === i);
  const nimm = (s, g) => { const a = aussehen[s]; for (const k of TEILE) if (Number.isInteger(g?.[k]) && g[k] >= 0) a[k] = g[k]; if (!passt(s, a.k)) a.k = von(s)[0].i; for (const k of ['g', 'h']) if (!passt(s, a[k])) a[k] = a.k; };
  try { const g = JSON.parse(localStorage.getItem('figur3') || 'null'), alt = JSON.parse(localStorage.getItem('figur2') || 'null'); if (g) { sex = g.s ? 1 : 0; nimm(0, g.frau); nimm(1, g.mann); } else if (alt && leute.some(q => q.i === alt.k)) { sex = FG[alt.k].g; nimm(sex, alt); } } catch { } // frühere, gemischte Figuren: das Geschlecht folgt der Kleidung
  Object.assign(wahl, aussehen[sex]); const merke = () => { for (const k of TEILE) aussehen[sex][k] = wahl[k]; try { localStorage.setItem('figur3', JSON.stringify({ s: sex, frau: aussehen[0], mann: aussehen[1] })); } catch { } };
  const FARBE = volk.farben, kleid = () => ['ober', 'hose', 'tasche', 'haar'].map(k => k === 'tasche' ? FARBE[k][wahl[k] % FARBE[k].length] : wahl[k] ? FARBE[k][(wahl[k] - 1) % FARBE[k].length] : null);
  const NR = Object.fromEntries(FG.map((f, i) => [f.name, i])), DINGE = [['nichts', null], ['Rucksack', 'dario'], ['Stofftasche', 'anna'], ['Handtasche', 'esther'], ['Mappe', 'ivo'], ['Ledertasche', 'carla']], HAUT = [null, [.66, .37, .26], [.60, .30, .18], [.46, .215, .115], [.30, .125, .062], [.175, .07, .036], [.09, .038, .022]];
  const gestalte = () => V.gestalte({ k: wahl.k, g: wahl.g, h: wahl.h, ton: HAUT[wahl.haut % HAUT.length], ding: wahl.ding % DINGE.length === 1 ? null : NR[DINGE[wahl.ding % DINGE.length][1]] ?? null, sack: wahl.ding % DINGE.length === 1, brille: wahl.brille ? NR.hanna : null }); const bereit = gestalte();
  const s = { ort: new THREE.Vector3(), a: 0, v: 0, phase: 0, tritte: 0, luft: 0, lt: 0, inLuft: false, steh: 0, p0: 'warten', p1: null, pm: 0, pt: 0, greif: -1, nr: 0, akt: null, stoss: -1, sitz: null, geh_: 0, sichtbar: true, ego: false, dist: HAENDE.weit, h: null, fov: HAENDE.fov, schirm: 0 };
  const schritt = c => V.schritt(wahl.f, c), natur = c => c ? V.tempo(wahl.f, C[c].auf || c) : 0;

  /** Bewegungsablauf nachführen. ort: Füsse, v: Geschwindigkeit, vy: senkrecht, ziel: gewünschte Blickrichtung oder null */
  function ablauf(dt, ort, v, vy, ziel) {
    s.ort.copy(ort); s.dt = dt; const tempo = Math.hypot(v.x, v.z), g = boden(ort.x, ort.z, ort.y) ?? ort.y; s.v = nah(s.v, tempo, 1 - Math.exp(-dt * 14));
    if (s.dahin !== undefined) { if (tempo > .6 || s.greif < 0 && !s.halten) s.dahin = undefined; else ziel = s.dahin; } if (ziel === null && tempo > .4) ziel = Math.atan2(-v.z, v.x); if (ziel !== null) s.a = winkel(s.a + winkel(ziel - s.a) * (1 - Math.exp(-dt * (s.inLuft ? 3 : 11))));
    // Sprung: das Bild folgt der Steiggeschwindigkeit, nach der Landung läuft die Aufnahme aus
    const oben = vy > .5 || ort.y - g > (s.inLuft ? .05 : .4), c = C.sprung; if (oben) { s.inLuft = true; s.lt = klemm(0, 1, (4.6 - vy) / 9.2) * c.luft / c.fps; s.luft = Math.min(1, s.luft + dt * 11); }
    else { if (s.inLuft) { s.inLuft = false; s.lt = c.luft / c.fps; } if (s.luft > 0) { s.lt += dt; s.luft = Math.max(0, s.luft - dt * (s.v > 1 ? 6 : 2.6)); if (s.lt > (c.n - 2) / c.fps) s.lt = (c.n - 2) / c.fps; } }
    if (s.greif >= 0 && (s.greif += dt) > .7) s.greif = -1;
    // Einen Hund streicheln: bücken, Hand auf den Kopf, hin und her fahren. Wer losgeht, hört auf
    if (s.streich) { const q = s.streich, h = q.h; if (q.da !== false) q.t += dt; if (s.v > 1.1 || q.t > 3.6) q.aus = true; q.u = klemm(0, 1, q.u + (q.aus ? -dt / .45 : q.da ? dt / .5 : 0)); q.k = q.u * q.u * (3 - 2 * q.u); const w = Math.sin(q.t * 5.2) * .055; q.x = h.kx - Math.cos(h.w) * w; q.y = h.ky + Math.abs(w) * .2; q.z = h.kz + Math.sin(h.w) * w; if (q.aus && q.u <= 0) s.streich = null; }
    // Gesten: im Stehen mit dem ganzen Körper, im Gehen nur mit den Armen; was nur im Stehen geht, endet beim Losgehen
    if (s.zeigt && !s.akt && s.v < .3 && !s.sitz && !s.traegt && !s.inLuft) s.akt = { c: s.zeigt, t: 0, w: 0 }; s.geh_ = nah(s.geh_, s.v > .5 ? 1 : 0, 1 - Math.exp(-dt * 8)); if (s.akt) { const q = s.akt, l = C[q.c].n / C[q.c].fps; q.t += dt; if (s.v > .9 && !IMGEHEN.test(q.c) || s.inLuft || !C[q.c].einmal && q.c === 'jubeln' && q.t > l * 1.4 || q.c === 'foto' && q.t > 7) q.aus = true; if (C[q.c].einmal && q.t > l - .35) q.aus = true; q.w = klemm(0, 1, q.w + (q.aus ? -dt / .3 : dt / .28)); if (q.aus && q.w <= 0) { s.akt = q.dann ? { c: q.dann, t: 0, w: 0 } : null; } s.steh = 0; } if (s.stoss >= 0 && (s.stoss += dt) > .95) s.stoss = -1;
    s.schirm = nah(s.schirm, U.uRegen.value > .3 && s.traegt !== 'kopf' && s.v < 3 && !s.inLuft && !eng() ? 1 : 0, 1 - Math.exp(-dt * 6));
    // Stehen: nach einer Weile etwas anderes tun
    if (s.v < .15 && !oben) { s.steh += dt; if (s.p1) { s.pm += dt * 2; if (s.pm >= 1) { s.p0 = s.p1; s.p1 = null; s.pm = 0; } } else if (s.steh > 9) { s.steh = 0; s.p1 = PAUSEN[++s.nr % PAUSEN.length]; s.pm = 0; if (s.p1 === s.p0) s.p1 = null; } } else { s.steh = 0; s.p0 = 'warten'; s.p1 = null; s.pm = 0; } s.pt += dt;
    const G_ = s.traegt === 'kopf' ? TRAEGT : GAENGE; s.i = 1; while (s.i < G_.length - 1 && s.v > natur(G_[s.i])) s.i++; const ca = G_[s.i - 1], cb = G_[s.i], a0 = natur(ca), a1 = natur(cb); s.m = klemm(0, 1, (s.v - a0) / (a1 - a0)); if (ca && LAUF.test(cb) && !LAUF.test(ca)) { const u = klemm(0, 1, (s.m - .45) / .5); s.m = u * u * (3 - 2 * u); } s.ca = ca; s.cb = cb;
    const lang = ca ? nah(schritt(ca), schritt(cb), s.m) : schritt(cb); if (s.v > .15 && !s.ging && !s.inLuft) s.phase = .22; s.ging = s.v > .15; const vor = s.phase; s.phase = (s.phase + s.v * dt / lang) % 1; if (!s.inLuft && s.v > .4 && Math.floor((vor + .46) * 2) % 2 !== Math.floor((s.phase + .46) * 2) % 2) s.tritte++; if (s.inLuft && s.v > 2.8) { const h = s.phase < .25 || s.phase > .75 ? 0 : .5; s.phase = (s.phase + winkel((h - s.phase) * 6.28319) / 6.28319 * Math.min(1, dt * 14) + 1) % 1; } }

  /** Vor dem Zeichnen der Menschen aufgerufen, siehe leben.js */
  function zeichne(cam, setzeSchirm) {
    fleck.visible = !!(s.sichtbar && s.cb); if (!s.cb || !s.sichtbar && !volk.ich.raum?.spiegelt) return;
    { const { x, y, z } = s.ort, g = boden(x, z, y) ?? y, h = Math.max(0, y - g), d = .3, f = (a, b) => (b ?? g) - (a ?? g); nn.set(-f(boden(x - d, z, y), boden(x + d, z, y)), 2 * d, -f(boden(x, z - d, y), boden(x, z + d, y))).normalize(); fleck.quaternion.copy(q1.setFromUnitVectors(oben, nn)).multiply(q2.setFromAxisAngle(oben, s.a)); fleck.position.set(x, g + .025, z); const w = 1 + s.v * .06 + h * .5; fleck.scale.set(.95 * w, 1, .72 * w); fleck.material.opacity = Math.max(.12, 1 - h * .8); }
    const zeit = c => s.phase * C[c].n / C[c].fps, k = kleid(), { x, y, z } = s.ort, t = s.pt;
    const hand = s.traegt === 'kopf', still = q => hand ? 'tragen' : s.traegt && ABGELENKT.test(q) ? 'warten' : s.schirm > .5 && ABGELENKT.test(q) ? 'warten2' : q, L = [];
    if (!s.ca) { L.push({ c: still(s.p0), t }); if (s.p1) L.push({ c: still(s.p1), t, w: s.pm * s.pm * (3 - 2 * s.pm) }); L.push({ c: s.cb, t: zeit(s.cb), w: s.m }); } else L.push({ c: s.ca, t: zeit(s.ca) }, { c: s.cb, t: zeit(s.cb), w: s.m });
    if (s.luft > .01) { const l = s.luft * s.luft * (3 - 2 * s.luft); L.push({ c: 'sprung', t: Math.min(s.lt, (C.sprung.n - 1.01) / C.sprung.fps), w: l * (s.v > 2.8 ? .42 : 1) }); }
    if (s.akt && !hand) { const q = s.akt, w = q.w * q.w * (3 - 2 * q.w), c = C[q.c], tt = c.einmal ? Math.min(q.t, (c.n - 1.01) / c.fps) : q.t; if (s.geh_ < .98) L.push({ c: q.c, t: tt, w: w * (1 - s.geh_) }); if (s.geh_ > .02 && IMGEHEN.test(q.c)) L.push({ c: q.c, t: tt, w: w * s.geh_, arm: /winken/.test(q.c) ? 'R' : true }); }
    if (s.stoss >= 0) L.push({ c: 'rempler', t: Math.min(s.stoss, 14 / C.rempler.fps - .01), w: s.st_ * klemm(0, 1, Math.min(s.stoss / .07, (.95 - s.stoss) / .4)) });
    if (s.sitz && s.sitz.ph !== 'heran') { const q = s.sitz, auf = q.ph === 'auf', c = auf ? 'aufstehen' : 'hinsetzen', u = q.w * q.w * (3 - 2 * q.w), b = BANK[q.nr % 3]; L.length = 0; L.push({ c, t: q.ph === 'da' ? (C[c].n - 1.01) / C[c].fps : Math.min(q.t, (C[c].n - 1.01) / C[c].fps) }); if (u > .001) L.push({ c: s.schirm > .5 ? 'bank1' : b, t: q.seit, w: u }); }
    if (s.schirm > .02 && !hand) L.push({ c: 'steh_schirm', t, w: s.schirm, arm: 'R' });
    if (s.greif >= 0 && !hand) L.push({ c: 'greif', t: 0, w: Math.max(0, Math.min(1, s.greif / .22, (.7 - s.greif) / .25)), arm: 'R' });
    const haupt = s.m > .5 || s.ca ? s.cb : s.p1 && s.pm > .5 ? s.p1 : s.p0, frei = !hand && !(s.v < .3 && ABGELENKT.test(haupt)) && !(s.akt && VOLL.test(s.akt.c)) && !(s.sitz && BANK[s.sitz.nr % 3] === 'bank3');
    if (s.wasser) { fleck.visible = false; L.length = 0; L.push({ c: 'warten', t: 0 }); }
    V.stelleEigen(L, { wasser: s.wasser, x, y, z, a: s.a, v: s.v, dt: s.dt, luft: s.inLuft ? 1 : 0, boden, blick: frei ? s.schau ?? (s.gier ?? 0) + Math.PI / 2 : null, greif: s.streich?.k > .001 ? s.streich : null, hoch: s.schau === undefined ? (s.kipp ?? 0) + .1 : .02, starr: hand }); s.hy = V.halt.z.y; s.pose = [L[0].c, L[0].t, L[1]?.c, L[1]?.t, L[1]?.w ?? 0];
    if (s.schirm > .5) { V.knochen(wahl.f, 'RightHandFinger1', 'warten', 0, M1); const h = FG[wahl.f].kopf[V.J.knochen.indexOf('RightHandFinger1')], co = Math.cos(s.a), si = Math.sin(s.a); hp.set(...h).applyMatrix4(M1); setzeSchirm(x + co * hp.x + si * hp.z, s.hy + hp.y - .08, z - si * hp.x + co * hp.z, s.a); }
    volk.ich.raum?.hut();
    const halb = L[1] && L[1].w > .5 ? L[1].c : L[0].c; V.setze(cam, wahl.f, x, s.hy, z, s.a, 1, halb, 0, k, null, 0, 0, null, 0, true); }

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
  function kamera(dt, cam, auge, yaw, pitch) { s.gier = yaw; s.kipp = pitch;
    const g = auge.y - 1.7; if (s.h === null || Math.abs(g - s.h) > 2.5) s.h = g; s.h = nah(s.h, g, 1 - Math.exp(-dt * (s.inLuft ? 7 : 13)));
    if (s.ego) { cam.position.set(auge.x, s.h + 1.66, auge.z); cam.rotation.set(pitch, yaw, 0, 'YXZ'); s.sichtbar = false; return 70; }
    const innen = eng(), sn = Math.sin(yaw), cs = Math.cos(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch); let q = innen ? .22 : HAENDE.seite;
    const zu = (x, z, y) => innen ? !innen.frei(x, z, y) : voll(x, z) && !s.durch?.(x, z); while (q > 0 && zu(auge.x + cs * (q + .25), auge.z - sn * (q + .25), s.h + 1.5)) q -= .1; q = Math.max(0, q); s.q = nah(s.q ?? q, q, 1 - Math.exp(-dt * 9));
    dreh.set(auge.x + cs * s.q, s.h + HAENDE.hoch, auge.z - sn * s.q); hin.set(sn * cp, -sp, cs * cp); const hoch = klemm(0, 1, (.9 - cam.aspect) * 3), weit = innen ? innen.weit || 1.9 : (HAENDE.weit + (s.wasser ? .1 : 0) + klemm(0, .7, (s.v - 3) * .3)) * (1 + hoch * .4); // im Hochformat weiter weg, sonst verdeckt die Figur die Strasse
    const tief = !innen && unten(auge.x, auge.z, g), laub = !innen && !krone(dreh.x, dreh.y, dreh.z); let d = 0; for (; d < weit; d += .14) { const x = dreh.x + hin.x * d, y = dreh.y + hin.y * d, z = dreh.z + hin.z * d, b = boden(x, z, s.h); if (b !== null && y < b + .28) break; if (b === null && !innen && y < (s.wasser ? s.wy + .4 : tief ? 5.95 : 6.6)) break; if (tief) { const t = decke(x, z, s.h); if (t !== null && y > t - .2) break; } if (laub && krone(x, y, z)) { d -= .2; break; } if (zu(x, z, y)) { d -= innen ? .1 : .62; break; } } d = klemm(.25, weit, d);
    s.dist = nah(s.dist, d, 1 - Math.exp(-dt * (d < s.dist ? 26 : 3.2))); cam.position.copy(dreh).addScaledVector(hin, s.dist); cam.rotation.set(pitch, yaw, 0, 'YXZ'); s.sichtbar = s.dist > .75; return HAENDE.fov + hoch * 5 + klemm(0, 7, (s.v - 3.2) * 3); }

  return { s, arm, wahl, leute, FARBE, kleid, ablauf, zeichne, kamera, greifen() { s.greif = 0; }, streichle(h) { if (s.sitz || s.traegt || s.streich) return; s.akt = null; s.streich = { h, t: 0, u: 0, k: 0, x: h.kx, y: h.ky, z: h.kz }; }, /** Geste beginnen; läuft schon eine, folgt sie danach */ tue(c) { if (s.sitz || s.traegt) return; if (s.akt) { s.akt.aus = true; s.akt.dann = c; } else s.akt = { c, t: 0, w: 0 }; }, lass(sofort) { if (!s.akt) return; if (sofort) s.akt = null; else { s.akt.aus = true; s.akt.dann = null; } }, /** Man ist in jemanden hineingerannt: p Richtung und Tempo */ prall(p) { s.stoss = 0; s.st_ = klemm(.3, .75, p.s * .13); s.akt = null; const v = Math.cos(s.a) * p.x - Math.sin(s.a) * p.z; V.halt.z.nei += .16 * v * klemm(.4, 1, p.s / 5); V.halt.z.hv += .5; }, bereit, DINGE, HAUT, setze(k, v) { const w = typeof k === 'object' ? k : { [k]: v }; Object.assign(wahl, w); if (Object.keys(w).some(q => ['k', 'g', 'h', 'haut', 'ding', 'brille'].includes(q))) gestalte(); merke(); },
    get sex() { return sex; }, von, geschlecht(s) { if (s === sex) return; merke(); sex = s; Object.assign(wahl, aussehen[s]); merke(); return gestalte(); }, gross: () => FG[wahl.f].hoehe, hat: k => k === 'tasche' ? wahl.ding > 0 : (FG[k === 'haar' ? wahl.h : wahl.k].farbe[k] || 0) > (k === 'haar' ? .001 : .011),
    neu(a) { if (a !== undefined) s.a = a; s.h = null; s.v = 0; s.luft = 0; s.inLuft = false; s.dist = HAENDE.weit; s.phase = 0; s.q = undefined; V.halt.neu(); } };
}
