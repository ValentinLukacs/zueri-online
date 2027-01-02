// «Em Leu sin Schal»: die Löwen am Bahnhof und am Hafen Enge, ihre Schals, Godi auf dem Heimweg, der Nachtwächter und das Klettern am Sockel.
// Regeln und Texte stehen in leuregeln.js, die Form des Löwen in loewenform.js, Mole und Sockel in hafenenge.js, die Bewegungen kommen aus klettern.js.
import * as THREE from 'three';
import { REIHE, ORT, WEG, HALT, SCHAU, GRIFFE, LEUTE, REDEN as T, naechstes, schals, wache, dunkel, auffaellig } from './leuregeln.js';
import { loewennetz, schalnetz, HALS } from './loewenform.js';
import { LEUEN } from './bahnhof.js';
import { DENKMAL } from './hafenenge.js';
import { spur, hinauf, stemmen, wand, wackeln, feld as F } from './klettern.js';
import { nachts } from './seebad.js';
import { topf } from './suedstrasse.js';
const PI = Math.PI, D2 = Math.hypot, klemm = (a, b, x) => Math.max(a, Math.min(b, x)), sanft = u => { u = klemm(0, 1, u); return u * u * (3 - 2 * u); }, winkel = a => Math.atan2(Math.sin(a), Math.cos(a)), lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const BLAU = '#1d4b98', WEISS = '#efece2', HB = 1.1, SEIT = .8;
/** Länge des Wegs bis zu jeder Ecke */
const LANG = WEG.reduce((l, q, i) => (i && l.push(l[i - 1] + D2(q[0] - WEG[i - 1][0], q[1] - WEG[i - 1][1])), l), [0]), GANZ = LANG[LANG.length - 1];
export function aufWeg(s) { s = klemm(0, GANZ, s); let i = 0; while (i < WEG.length - 2 && s > LANG[i + 1]) i++; const a = WEG[i], b = WEG[i + 1], u = (s - LANG[i]) / (LANG[i + 1] - LANG[i]); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(-(b[1] - a[1]), b[0] - a[0])]; }

/** w: Werkzeuge aus auftraege.js */
export function leugeschichte(w) {
  const { scene, U, volk, fig, pos, ctl, person, leute, ist, L, d, melde, sprich, sage, ton, setz, Hd, groundAt, hr, welt, block } = w, z = () => w.z(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), fall = () => REIHE.includes(L()?.id) ? L().id : null, V = volk.V_;
  const neu = (id, name, f, ort, a, clip, KL) => { const p = person(id, name, f, ort[0], ort[1], a, clip); p.e[7] = KL.map(h => new THREE.Color(h)); p.e.merk = true; return p; };
  neu('sandra', 'Sandra', 'selin', ORT.sandra, .6, 'warten2', ['#e8702a', '#e8702a', '#3a332c', '#4b3226']); neu('godi', 'Godi', 'beat', ORT.godi, 2.4, 'warten2', ['#3d5a45', '#4a4238', '#3a2a20', '#d8d5cc']); neu('zbinden', 'Herr Zbinden', 'ivo', [-137, -526], 0, 'geh1', ['#20283a', '#1b2130', '#1c1a18', '#6b6258']); leute.godi.e[8] = 1;
  neu('s_marroni', 'Marronifrau', 'esther', [-170.5, -540], 1.2, 'warten', ['#6a4a34', '#3b3a40', '#3a2a20', '#8a7a68']); neu('s_gleis', 'Tourist', 'jin', [-131.5, -527.5], 1.8, 'foto', ['#d8c34a', '#4a5568', '#2a2a2a', '#1a1614']); neu('s_nacht', 'Pflegerin', 'aisha', [-160, -536.5], 1.0, 'handy', ['#cfe3e6', '#3c5a70', '#e8e6e0', '#1d1713']);
  const folgt = () => ist('glismet', 'folg'), stunde = () => welt.h % 24;

  // ---------- Drei Löwen aus einer Form, drei Schals
  const stein = nachts(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), U), sandstein = stein.clone(); sandstein.color.set(0xb9ab8c); sandstein.onBeforeCompile = stein.onBeforeCompile; stein.color.set(0xa39b8c); const wolle = nachts(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), U);
  const LEU = {}; let form = null, laedt = false;
  /** Ort, Blick (a), Mass, Kletterseite (1 rechts vom Löwen) und die Kante dort: o am Boden, h Höhe, dx/dz zum Löwen hin */
  function richte() {
    const lage = w.hb?.()?.lage; if (lage && !LEU.links) for (const [k, i, s] of [['links', 0, 1], ['rechts', 1, -1]]) { const [u, h, v] = LEUEN[i], p = lage.welt(u, v), q = lage.welt(u, v - 1), fx = q[0] - p[0], fz = q[1] - p[1], rx = -fz, rz = fx, nx = HALS.x * HB + .02, y = groundAt(p[0] + rx * s * 1.6, p[1] + rz * s * 1.6) ?? 8.37; LEU[k] = { k, x: p[0], z: p[1], y: y + h, boden: y, a: Math.atan2(-fz, fx), mass: HB, seite: s, h, o: [p[0] + fx * nx + rx * s * SEIT, y, p[1] + fz * nx + rz * s * SEIT], dx: -rx * s, dz: -rz * s, hals: HALS.y * HB, vor: SEIT - .42 * HB }; }
    LEU.hafe ||= { k: 'hafe', x: DENKMAL.x, z: DENKMAL.z, y: DENKMAL.y + DENKMAL.h + DENKMAL.platte, boden: DENKMAL.y, a: 0, mass: DENKMAL.mass, seite: 1, h: DENKMAL.h, leiter: true, o: [DENKMAL.leiter, DENKMAL.y, DENKMAL.z + DENKMAL.b], dx: 0, dz: -1, hals: DENKMAL.platte + HALS.y * DENKMAL.mass - .08, vor: DENKMAL.b - .44 * DENKMAL.mass };
  }
  async function baue() { laedt = true; try { const g = await loewennetz(w.mobil ? .036 : .027, () => new Promise(f => setTimeout(f, 0))), sch = { 1: schalnetz([BLAU, WEISS], 1), '-1': schalnetz([BLAU, WEISS], -1) }; for (const q of Object.values(LEU)) { q.o3 = new THREE.Mesh(g, q.k === 'hafe' ? stein : sandstein); q.schal = new THREE.Mesh(sch[q.seite].g.clone(), wolle); const n = q.schal.geometry; q.teil = u => { sch[q.seite].teil.call(null, u); n.setDrawRange(sch[q.seite].g.drawRange.start, sch[q.seite].g.drawRange.count); }; for (const o of [q.o3, q.schal]) { o.position.set(q.x, q.y, q.z); o.rotation.y = q.a; o.scale.setScalar(q.mass); o.castShadow = o.receiveShadow = true; o.updateMatrix(); o.matrixAutoUpdate = false; o.visible = false; scene.add(o); } q.u = -1; } form = g; w.neuesBild?.(); } catch (e) { console.error('Löwen', e.message); } }

  // ---------- Leiter, Hocker, Stricknadeln, gefalteter Schal, Taschenlampe, Schildchen
  const matt = nachts(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide }), U), ding = (bau, m = matt) => { const t = topf(); bau(t, (x, y, zz) => [x, y, zz]); const o = t.netz(m); o.visible = false; o.matrixAutoUpdate = false; o.frustumCulled = false; scene.add(o); return o; };
  const HOLZ = lin('#8a6a42'), NEIG = .28, leiter = ding((t, o) => { const l = DENKMAL.h + .55, x = y => .17 + NEIG * (1 - y / DENKMAL.h); for (const s of [-1, 1]) t.stab([s * .24, 0, x(0)], [s * .24, l, x(l)], .024, HOLZ, 8); for (let y = .34; y < l - .1; y += .34) t.stab([-.24, y, x(y)], [.24, y, x(y)], .016, HOLZ, 7); });
  const hocker = ding((t, o) => { const G = lin('#3c4043'), S = lin('#7a2f28'); t.quader(o, 0, .43, 0, .17, .014, .19, S); for (const s of [-1, 1]) for (const q of [-1, 1]) t.stab([q * .15, .42, s * .17], [-q * .16, 0, s * .17], .010, G, 6); });
  const streifen = (t, x0, y0, z0, b, l, n, vor = 0) => { for (let i = 0; i < n; i++) { const f = lin(i % 2 ? WEISS : BLAU), a = y0 - l * i / n, c = y0 - l * (i + 1) / n, h = v => x0 + vor * v * v; t.vier([h(i / n), a, z0 - b], [h(i / n), a, z0 + b], [h((i + 1) / n), c, z0 + b], [h((i + 1) / n), c, z0 - b], f); } };
  const gestrick = ding((t, o) => { streifen(t, .012, 0, 0, .085, .34, 9, .05); const S = lin('#c9ced0'); t.stab([0, .012, -.13], [.03, .03, .16], .0045, S, 5); t.stab([.02, .03, -.16], [-.01, .006, .13], .0045, S, 5); });
  const falt = ding((t, o) => { for (const [x, l, b] of [[-.022, .40, .085], [0, .46, .09], [.022, .34, .085]]) { streifen(t, x, .05, 0, b, l, 9, .02); } for (const s of [-1, 1]) t.vier([-.03, .055, s * .088], [.03, .055, s * .088], [.03, -.3, s * .088], [-.03, -.3, s * .088], lin(BLAU)); });
  const lampe = ding((t, o) => { t.stab([-.05, 0, 0], [.09, 0, 0], .018, lin('#26282b'), 8); t.stab([.09, 0, 0], [.13, 0, 0], .028, lin('#26282b'), 8); });
  const kegel = (() => { const g = new THREE.ConeGeometry(1.5, 13, 20, 1, true); g.translate(0, -6.5, 0); g.rotateZ(PI / 2); const c = new Float32Array(g.attributes.position.count * 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = Math.pow(1 - klemm(0, 1, p.getX(i) / 13), 1.5); c[i * 3] = k; c[i * 3 + 1] = k * .9; c[i * 3 + 2] = k * .68; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .075, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); o.visible = false; o.matrixAutoUpdate = false; o.frustumCulled = false; scene.add(o); return o; })();
  const schild = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const male = () => { x.fillStyle = '#16407f'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(14, 14, 484, 228); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '800 74px "Archivo Narrow","Arial Narrow",sans-serif'; x.fillText('Das ghört so.', 256, 128); x.font = '600 34px "Archivo Narrow","Arial Narrow",sans-serif'; x.fillText('Stadt Zürich, Denkmalpflege (sinngemäss)', 256, 190, 440); tx.needsUpdate = true; }; male(); document.fonts?.ready.then(male); return ['links', 'rechts'].map(() => { const o = new THREE.Mesh(new THREE.PlaneGeometry(.52, .26), nachts(new THREE.MeshStandardMaterial({ map: tx, roughness: .35 }), U)); o.visible = false; scene.add(o); return o; }); })();
  /** Mitte der Stirnseite des Sockels am Bahnhof: dort hängt das Schildchen */
  const stirn = q => { const c = Math.cos(q.a), s = -Math.sin(q.a); return [q.x + c * .915, q.boden + .84, q.z + s * .915]; };

  // ---------- Wer wo ist
  function da() { const f = fall(), l = ['sandra'], F_ = z().fertig, s = L()?.s; if (f === 'glismet') { if (s === 'folg' || s === 'red') return ['godi']; return l; } if (f === 'gchnuepft') return s === 'hb' ? ['godi', 'zbinden'] : ['godi']; if (f === 'warmi') return s === 'gib' ? [...l, ...LEUTE.map(k => 's_' + k)] : l; if (F_.glismet) l.push('godi'); return l; }
  /** Godi steht oder sitzt, je nach Stand der Geschichte */
  let lauf = null; const stell = (id, x, zz, a, clip) => { const p = leute[id], e = p.e; e[1] = x; e[3] = zz; e[2] = groundAt(x, zz) ?? e[2]; p.a = e[4] = a; if (w.rede()?.wo !== p || /^sitz/.test(clip)) e[5] = clip; p.clip = clip; };
  const amHafen = () => ist('gchnuepft', 'hafe') || ist('gchnuepft', 'red'), sitzA = -.94;
  function beginneWeg() { let s = 0, b = 42; for (let q = 0; q < GANZ; q += 3) { const [x, zz] = aufWeg(q), e = D2(x - pos.x, zz - pos.z); if (q > 30 && e < b) { b = e; s = q + 14; } } lauf = { s: Math.min(s, GANZ - 1), ph: s ? 'geht' : 'bindet', t: 0, n: HALT.filter(h => h < s).length, blick: 0, wort: 0 }; }
  /** Der Heimweg: gehen, stehen bleiben, sich umdrehen, warten, wenn man weit zurückliegt */
  function wegStep(dt) {
    if (!lauf) beginneWeg(); const q = lauf, e = leute.godi.e, p = aufWeg(q.s), dist = D2(pos.x - e[1], pos.z - e[3]), vorn = Math.cos(e[4]) * (pos.x - e[1]) - Math.sin(e[4]) * (pos.z - e[3]) > dist * .35, still = d().gseh; q.t += dt; let clip = 'geh1', a = p[2];
    if (w.rede()) { clip = 'red1'; a = Math.atan2(-(pos.z - e[3]), pos.x - e[1]); }
    else if (q.ph === 'bindet') { clip = 'heben'; const l = LEU.links; if (l) a = Math.atan2(-(l.z - e[3]), l.x - e[1]); if (q.t > 5.5) { q.ph = 'geht'; q.t = 0; } else if (!q.kommt && q.t > .8) { q.kommt = true; hoer(T.glismet.kommt[0][1], T.glismet.kommt[0][2]); } }
    else if (q.ph === 'schaut') { clip = 'schauen'; a = p[2] + PI * sanft(q.t / .7); if (q.t > SCHAU.dauer + .7) { q.ph = 'dreht'; q.t = 0; } }
    else if (q.ph === 'dreht') { clip = 'warten2'; a = p[2] + PI * (1 - sanft(q.t / .6)); if (q.t > .6) { q.ph = 'geht'; const i = q.n++; if (!still) setTimeout(() => lauf && hoer(T.glismet.murmel[i], T.glismet.murmelD[i]), 1600); } }
    else if (dist > SCHAU.halt + (q.wartet ? -8 : 0)) { q.wartet = true; clip = 'handy'; }
    else { q.wartet = false; if (!still && q.s > HALT[q.n]) { q.ph = 'schaut'; q.t = 0; ton('kies0', { x: e[1], y: e[2], z: e[3], ref: 9, g: .5 }); } else { const v = still ? klemm(1.2, 2.1, 2.3 - dist * .12) : 1.72; q.s = Math.min(GANZ, q.s + v * dt * Math.min(1, q.t * 2 + .2)); } }
    const n = aufWeg(q.s); e[1] = n[0]; e[3] = n[1]; const g = groundAt(n[0], n[1]); if (g !== null) e[2] += klemm(-3 * dt, 3 * dt, g - e[2]); if (Math.abs(g - e[2]) > 1) e[2] = g ?? e[2]; e[4] += winkel(a - e[4]) * Math.min(1, dt * 8); leute.godi.a = e[4]; e[5] = clip;
    if (!still && !w.rede() && q.ph !== 'bindet' && auffaellig({ dist, vorn, tempo: fig.s.v ?? 0, schaut: q.ph === 'schaut' && q.t > .5 })) { melde({ art: 'gseh' }); q.ph = 'geht'; sprich(T.glismet.gseh, null, leute.godi); }
    if (q.s >= GANZ - .05) { lauf = null; melde({ art: 'da' }); }
  }
  const hoer = (zh, hd) => sage(`«${zh}»<br><small>${hd}</small>`, 5);

  // ---------- Der Nachtwächter: geht weg, pfeift, schaut
  let T0 = 0, WT = 0, ertappt = 0; const RUNDE = [[-149.5, -532.6], [-132, -525.5]];
  function wachStep(dt) { const q = LEU.rechts, e = leute.zbinden.e; if (!q) return; if (!w.rede()) WT += dt; const [ph, u] = wache(WT), A = RUNDE[0], B = RUNDE[1], weg = ph === 'weg' ? u < .46 ? u / .46 : u < .54 ? 1 : 1 - (u - .54) / .46 : 0, x = A[0] + (B[0] - A[0]) * weg, zz = A[1] + (B[1] - A[1]) * weg, hin = Math.atan2(-(B[1] - A[1]), B[0] - A[0]), leu = Math.atan2(-(q.z - zz), q.x - x);
    e[1] = x; e[3] = zz; e[2] = groundAt(x, zz) ?? e[2]; if (w.rede()?.wo !== leute.zbinden) e[5] = ph === 'weg' && (u < .46 || u > .54) ? 'geh1' : ph === 'schau' ? 'schauen' : 'warten2'; const a = ph === 'weg' ? u < .5 ? hin : hin + PI : leu; e[4] += winkel(a - e[4]) * Math.min(1, dt * 7); leute.zbinden.a = e[4]; leute.zbinden.clip = e[5];
    if (ph === 'pfiff' && !wachStep.pf && D2(pos.x - x, pos.z - zz) < 45) { wachStep.pf = true; pfiff(x, e[2], zz); if (K?.k === 'rechts') sage('Er pfeift. Gleich schaut er: <b>still stehen wie ein Denkmal.</b>', 3.2); } if (ph === 'weg') wachStep.pf = false; }
  function pfiff(x, y, zz) { [0, .16, .34].forEach((t, i) => setTimeout(() => ton('klick', { x, y: y + 1.6, z: zz, ref: 12, g: .9, ton: [3.1, 3.8, 3.4][i] }), t * 1000)); }

  // ---------- Klettern und binden. K: wo man gerade hängt
  let K = null; const mitH = (v, h) => { for (const n of ['by', 'hy0', 'hy1', 'fy0', 'fy1']) v[F[n]] += h; return v; };
  function steige(k) {
    const q = LEU[k], schwi = w.bad(); if (!q || !schwi?.denkmal) return; const st = { o: q.o, dx: q.dx, dz: q.dz, weg: q.leiter ? .62 + NEIG : .44, was: () => K?.ph === 'oben' ? n_() < GRIFFE && dran(k) ? K.warn ? 'Binden (er schaut!)' : ['Schal um den Hals legen', 'Festziehen', 'Knoten machen'][n_()] : 'Hinuntersteigen' : null, tun: () => { if (K?.ph !== 'oben') return; if (n_() < GRIFFE && dran(k)) binde(); else { K.ph = 'ab'; K.t = 0; } },
      schritt(dt, e, r) { if (!K) K = los(q, r); K.t += dt; if (K.ph === 'oben' && e.vor < -.5 && K.t > .6) { K.ph = 'ab'; K.t = 0; } const v = bild(K, dt); if (!v) { K = null; return null; } return v; } };
    if (schwi.denkmal(st)) { K = null; yaw0 = null; }
  }
  const n_ = () => d()?.n ?? 0, dran = k => ist('gchnuepft', k === 'hafe' ? 'hafe' : 'hb') && k !== 'links'; let yaw0 = null;
  /** Bewegungen für diesen Körper: q Löwe, r Zustand aus schwimmen.js */
  function los(q, r) {
    const { B, k } = r, h = q.h, auf = q.leiter ? leiterweg(h, B, k) : (() => { const f = hinauf(h, B, k), g = (t, aus) => f(t, aus); g.ende = f.ende; return g; })(), oben = auf(auf.ende).slice(), bx = oben[F.bx], t = h + k, hals = h + q.hals, x = q.vor + .03, ruhe = { bx, by: oben[F.by], bz: 0, neig: .05, kopf: .25, rolle: 0, hw: 0, arm: .25, ab: .35, ell: .5, fx: [oben[F.fx0], oben[F.fx1]], fy: t, fz: [-.12, .13], fn: 0, fw: 1 }, tief = klemm(0, .24, h + B + .30 - hals), nah = klemm(0, .16, x - bx - .42), steh = { bx: bx + nah, by: oben[F.by] - tief * .55, neig: .16 + tief * 1.2, kopf: -.02 };
    const g = [
      [[0, ruhe], [.38, { ...steh, hx: x - .12, hy: hals - .12, hz: [-.30, .30], hw: 1, arm: .9 }], [.78, { hx: x + .04, hy: hals + .17, hz: [-.24, .34], neig: steh.neig + .10 }], [1.2, { hx: x + .10, hy: hals + .06, hz: [-.34, .36] }], [1.55, { hx: x, hy: hals - .02, hz: [-.16, .17], neig: steh.neig }], [1.95, ruhe]],
      [[0, ruhe], [.36, { ...steh, hx: x - .02, hy: hals, hz: [-.14, .15], hw: 1 }], [.72, { hx: x - .20, hz: [-.34, .35], bx: steh.bx - .05, neig: steh.neig - .10 }], [.96, { hx: x - .06, hz: [-.16, .17], bx: steh.bx, neig: steh.neig }], [1.26, { hx: x - .24, hz: [-.36, .37], bx: steh.bx - .06, neig: steh.neig - .13 }], [1.7, ruhe]],
      [[0, ruhe], [.36, { ...steh, hx: x - .02, hy: hals - .05, hz: [-.07, .08], hw: 1 }], [.66, { hz: [.05, -.04], hy: [hals - .02, hals - .09] }], [.96, { hz: [-.08, .09], hy: hals - .05 }], [1.22, { hx: x - .08, hz: [-.17, .18], hy: hals - .10 }], [1.50, { hx: [x - .01, x - .01], hz: [-.06, .07], hy: hals - .16 }], [1.72, { hy: hals - .13 }], [2.1, ruhe]]].map(spur);
    return { k: q.k, q, ph: 'hoch', t: 0, auf, g, steht: spur([[0, ruhe], [1, ruhe]]), ruhe };
  }
  /** Leiter: Sprosse um Sprosse, oben über das Gesims. Die Leiter lehnt, darum wandert die Figur unterwegs zur Wand */
  function leiterweg(h, B, k) { const st = stemmen(h, B, k, true), t0 = .48, ob = h - .78, un = B + .02, v = 1.05, ta = .45, tb = (ob - un) / v, tc = (st.ende - t0) / 1.15, S0 = { bx: -.62 - NEIG, by: B - .01, fx: -.64 - NEIG, fy: k, fz: [-.13, .13], fw: 1, arm: .1, ab: .15 }, anf = spur([[0, S0], [1, S0]])(0), lehn = (a, y) => { for (const [n, h_] of [['b', 0], ['h', 0], ['h', 1], ['f', 0], ['f', 1]]) { const i = n === 'b' ? '' : h_, Y = a[F[n + 'y' + i]]; a[F[n + 'x' + i]] -= NEIG * klemm(0, 1, 1 - Y / h); } a[F.neig] += Math.atan(NEIG / h); return a; };
    const f = (t, aus) => { t = klemm(0, f.ende, t); let a; if (t < ta) { const b = lehn(wand(un, h, k)), m = sanft(t / ta); a = anf.slice(); for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * m; } else if (t < ta + tb) a = lehn(wand(un + (t - ta) * v, h, k)); else { a = st(t0 + (t - ta - tb) * 1.15); const m = 1 - sanft((t - ta - tb) / .3); if (m > 0) { const b = lehn(wand(ob, h, k)); for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * m; } } if (aus) { aus.set(a); return aus; } return a; }; f.ende = ta + tb + tc; return f; }
  function bild(K, dt) {
    if (K.ph === 'hoch') { const t = K.t * (K.q.leiter ? 1 : 1.1); if (Math.floor(K.t * 1.55) !== K.laut) { K.laut = Math.floor(K.t * 1.55); ton(K.q.leiter && t < K.auf.ende - 1.5 ? 'klick' : 'tuch', { g: .16, ton: K.q.leiter ? .55 : 1 }); } if (t >= K.auf.ende) { K.ph = 'oben'; K.t = 0; if (K.k === 'hafe') sage(T.gchnuepft.oben, 5); } return K.auf(t); }
    if (K.ph === 'oben') return wackeln(K.steht(0), K.t, .22 * sanft(K.t));
    if (K.ph === 'griff') { const f = K.g[K.i]; if (K.t >= f.ende * .72 && !K.fest) { K.fest = true; ton('tuch', { g: .4, ton: .9 + K.i * .15 }); } if (K.t >= f.ende) { K.ph = 'oben'; K.t = 0; const s = L()?.s; melde({ art: 'griff' }); w.stelle(); if (s === 'hb' && !ist('gchnuepft', 'hb')) sage(T.gchnuepft.hbfertig, 7); } return f(K.t); }
    const t = K.auf.ende - K.t * (K.q.leiter ? 1.2 : 1.35); if (t <= 0) return null; return K.auf(t);
  }
  function binde() { if (K.k === 'rechts' && wache(WT)[0] === 'schau' && wache(WT)[1] > .15) { if (ertappt) { sage('<b>Still.</b> Er schaut noch.', 2); return; } ertappt = 1; melde({ art: 'gseh' }); sprich(T.gchnuepft.ertappt, () => { WT = 0; }, leute.zbinden); return; } K.ph = 'griff'; K.i = n_(); K.t = 0; K.fest = false; }
  /** Kamera seitlich neben die Kletterseite, ausser man schaut selbst */
  function kamera(dt) { if (!K || K.ph === 'hoch' && K.t < .2) { yaw0 = null; return; } const q = K.q; if (yaw0 !== null && Math.abs(ctl.yaw - yaw0) > .003) { K.selbst = true; } if (K.selbst) return; const nach = Math.atan2(-q.dx, -q.dz) + .95 * (K.k === 'rechts' ? -1 : 1); ctl.yaw += winkel(nach - ctl.yaw) * (1 - Math.exp(-dt * 1.6)); ctl.pitch += ((q.leiter ? -.10 : -.06) - ctl.pitch) * (1 - Math.exp(-dt * 1.6)); yaw0 = ctl.yaw; }

  // ---------- Was kann man tun?
  const traegt = () => hatSchal() ? 'kasten' : null, hatSchal = () => ist('gchnuepft', 'hb') || ist('gchnuepft', 'hafe') || ist('warmi', 'gib');
  function wart() { const n = Math.floor(welt.h / 24) * 24 + 21.6, t = dunkel(welt.h) ? 0 : n > welt.h ? n : n + 24; if (!t) { nacht(); return; } wartet = true; w.raffe(t); } let wartet = false; const nacht = () => { wartet = false; lauf = null; if (melde({ art: 'nacht', h: welt.h })) { w.stelle(); beginneWeg(); wegStep(0); } };
  function punkte() {
    const l = [], f = fall(), s = L()?.s, F_ = z().fertig, frei = !L() && !w.gast()?.an, bei = (id, was, tun, r = 2.6) => { const q = leute[id]; if (q?.da) l.push({ x: q.x, y: q.y, z: q.z, r, was, tun, wo: q }); }, r = (id, zeilen, dann, aw) => () => sprich(zeilen, dann, leute[id], aw), fuss = (q, was, tun, rr = 1.5) => l.push({ x: q.o[0] - q.dx * .7, y: q.boden, z: q.o[2] - q.dz * .7, r: rr, was, tun });
    if (w.bad()?.an) return l;
    if (f === 'glismet') { if (s === 'lueg' && LEU.links) fuss(LEU.links, 'Schal anschauen', () => hr.druck([LEU.links.o[0] + LEU.links.dx * .1, LEU.links.y + .45, LEU.links.o[2] + LEU.links.dz * .1], () => sprich(T.glismet.lueg, () => melde({ art: 'lueg' }), leute.sandra), { D: .5 }), 2); if (s === 'wart') l.push({ x: ORT.versteck[0], y: groundAt(...ORT.versteck) ?? 8.3, z: ORT.versteck[1], r: 2.4, was: dunkel(welt.h) ? 'Still stehen und schauen' : 'Warten, bis es dunkel ist', tun: wart }); if (s === 'lueg' || s === 'wart') bei('sandra', 'Reden', r('sandra', s === 'wart' ? T.glismet.nochmal : T.glismet.anfang.slice(2))); if (s === 'red') bei('godi', 'Reden', r('godi', T.glismet.red(!d().gseh), null, k => sprich(T.glismet[k], () => melde({ art: 'gib' }), leute.godi)), 3.4); return l; }
    if (f === 'gchnuepft') { if (s === 'hb') { bei('godi', 'Reden', r('godi', T.gchnuepft.unterwegs)); if (LEU.rechts) fuss(LEU.rechts, dunkel(welt.h) ? 'Auf den Sockel klettern' : 'Warten, bis es dunkel ist', () => dunkel(welt.h) ? steige('rechts') : w.raffe(Math.floor(welt.h / 24) * 24 + 21.6)); bei('zbinden', 'Grüssen', r('zbinden', [['Herr Zbinden', 'Guete Aabig. Lueged Sie ruhig. Ich lueg au.', 'Guten Abend. Schauen Sie ruhig. Ich schaue auch.']]), 1.8); } if (s === 'hafe') { fuss(LEU.hafe, 'Leiter hinauf', () => steige('hafe'), 1.3); bei('godi', 'Reden', r('godi', gsait ? T.gchnuepft.hafenoch : T.gchnuepft.hafe, () => { gsait = true; }), 1.9); } if (s === 'red') bei('godi', 'Reden', r('godi', T.gchnuepft.schluss(d().leu), () => melde({ art: 'gib' })), 3); return l; }
    if (f === 'warmi') { if (s === 'wahl') bei('sandra', 'Reden', r('sandra', T.warmi.wahl, null, k => sprich(T.warmi[k], () => { melde({ art: 'wahl', wie: k }); w.stelle(); }, leute.sandra))); else if (s === 'schluss') bei('sandra', 'Reden', r('sandra', T.warmi.schluss(d().wie), () => melde({ art: 'gib' }))); else bei('sandra', 'Reden', r('sandra', T.warmi.nochmal[s]));
      if (s === 'schild') { const q = LEU[['links', 'rechts'][d().n]]; if (q) { const p = stirn(q), c = Math.cos(q.a), e = -Math.sin(q.a); l.push({ x: p[0] + c * .6, y: q.boden, z: p[2] + e * .6, r: 1.6, was: 'Schildchen anbringen', tun: () => hr.druck(p, () => { ton('klick', { g: .6 }); melde({ art: 'schild' }); w.stelle(); }, { D: .55 }) }); } }
      if (s === 'gib') for (const k of LEUTE) if (!d().da.includes(k)) bei('s_' + k, 'Schal geben', () => sprich(T.warmi[k].slice(0, 1), () => hr.gib('schal', leute['s_' + k].e, () => sprich(T.warmi[k].slice(1), () => { melde({ art: 'schal', k }); w.stelle(); }, leute['s_' + k])), leute['s_' + k])); return l; }
    const n = frei ? naechstes(z()) : null; bei('sandra', n && n !== 'gchnuepft' ? 'Ansprechen' : 'Reden', n && n !== 'gchnuepft' ? r('sandra', T[n].anfang, () => w.beginne(n)) : r('sandra', T.plausch.sandra(F_))); bei('godi', n === 'gchnuepft' ? 'Ansprechen' : 'Reden', n === 'gchnuepft' ? r('godi', T.gchnuepft.anfang, () => w.beginne(n)) : r('godi', T.plausch.godi(F_)), 3);
    /* Hinauf darf man auch ohne Auftrag */ if (!L() && F_.gchnuepft) for (const q of Object.values(LEU)) if (!q.leiter) fuss(q, 'Auf den Sockel klettern', () => steige(q.k), 1.2); return l; }
  let gsait = false;
  function ziele() { const f = fall(), s = L()?.s, p = (id, q = {}) => { const o = leute[id]; return { x: o.x, z: o.z, y: o.y + 2.15, ...q }; }, leu = q => ({ x: q.o[0], z: q.o[2], y: q.y + 2.0 });
    if (!L()) { const n = naechstes(z()); if (!n) return []; const id = n === 'gchnuepft' ? 'godi' : 'sandra'; return leute[id].da ? [p(id, { id: n, neu: true })] : []; } if (!f) return [];
    if (f === 'glismet') return s === 'lueg' ? LEU.links ? [leu(LEU.links)] : [] : s === 'wart' ? [{ x: ORT.versteck[0], z: ORT.versteck[1], y: 11.4 }] : [p('godi')]; if (f === 'gchnuepft') return s === 'hb' ? LEU.rechts ? [leu(LEU.rechts)] : [] : s === 'hafe' ? [{ ...leu(LEU.hafe), y: DENKMAL.y + 6.6 }] : [p('godi')];
    if (s === 'schild') { const q = LEU[['links', 'rechts'][d().n]]; return q ? [leu(q)] : []; } if (s === 'gib') return LEUTE.filter(k => !d().da.includes(k)).map(k => p('s_' + k, { name: leute['s_' + k].name })); return [p('sandra')]; }

  // ---------- Je Bild
  let stand = '';
  function step(dt) {
    richte(); const c = w.cam.position, nahHB = D2(c.x + 148, c.z + 544), nahHaf = D2(c.x - DENKMAL.x, c.z - DENKMAL.z); if (!laedt && Object.keys(LEU).length === 3 && Math.min(nahHB, nahHaf) < 330) baue();
    if (form) { const s = schals(z()); for (const q of Object.values(LEU)) { const e = q.k === 'hafe' ? nahHaf : nahHB; q.o3.visible = e < (q.k === 'hafe' ? w.mobil ? 380 : 700 : w.mobil ? 130 : 200); let u = s[q.k]; if (K?.k === q.k && K.ph === 'griff') { const a = K.i / GRIFFE, b = (K.i + 1) / GRIFFE; u = a + (b - a) * sanft((K.t - .35) / (K.g[K.i].ende * .6)); } q.schal.visible = u > .01 && e < 200; if (Math.abs(u - q.u) > .002) { q.u = u; q.teil(u); w.neuesBild?.(); } } }
    const k = L() ? L().id + L().s : ''; if (k !== stand) { stand = k; ertappt = 0; if (!folgt()) lauf = null; if (ist('gchnuepft', 'hb')) WT = 0; }
    if (wartet && !w.rafft() && dunkel(welt.h)) nacht(); else if (wartet && !ist('glismet', 'wart')) wartet = false;
    if (folgt()) wegStep(dt); else if (leute.godi.da) { if (amHafen()) stell('godi', ...ORT.hafe, Math.atan2(-(DENKMAL.z + 1 - ORT.hafe[1]), DENKMAL.x - ORT.hafe[0]), 'schauen'); else { const [x, zz] = ORT.godi; stell('godi', x, zz, sitzA, 'sitz_ruhig'); } }
    if (leute.zbinden.da) wachStep(dt); kamera(dt); T0 += dt;
    for (const [i, n] of ['links', 'rechts'].entries()) { const q = LEU[n], o = schild[i], an = z().fertig.warmi?.wie === 'bliibe' || ist('warmi') && d().wie === 'bliibe' && d().n > i; o.visible = !!q && an && nahHB < 90; if (o.visible) { o.position.set(...stirn(q)); o.rotation.y = q.a + PI / 2; o.updateMatrix(); } }
  }
  /** Rechte und linke Hand einer Person in der Welt */
  const handVon = (e, n) => { const f = e[0], h = new THREE.Vector3(...Hd(f, n)).applyMatrix4(V.knochen(f, n, e[5], U.uTime.value + e[6], M2)); return new THREE.Vector3(h.x, h.y, h.z).applyMatrix4(setz(new THREE.Matrix4(), e[1], e[2], e[3], e[4])); };
  function zeichne(c) {
    const g = leute.godi, s = fig.s, hafen = amHafen(); leiter.visible = hafen; if (hafen) leiter.matrix.copy(setz(M, DENKMAL.leiter, DENKMAL.y, DENKMAL.z + DENKMAL.b, 0)); const sitzt = g.da && g.e[5] === 'sitz_ruhig' && D2(c.x - g.x, c.z - g.z) < 70; hocker.visible = gestrick.visible = sitzt;
    if (sitzt) { hocker.matrix.copy(setz(M, g.x - Math.cos(g.e[4]) * .05, g.y, g.z + Math.sin(g.e[4]) * .05, g.e[4])); const a = handVon(g.e, 'RightHandFinger1'), b = handVon(g.e, 'LeftHandFinger1'), t = U.uTime.value * 5; gestrick.matrix.copy(setz(M, (a.x + b.x) / 2 + Math.cos(g.e[4]) * .05, (a.y + b.y) / 2 + .05 + Math.sin(t) * .006, (a.z + b.z) / 2 - Math.sin(g.e[4]) * .05, g.e[4] + Math.sin(t * .5) * .05)); }
    const zb = leute.zbinden, nah = zb.da && D2(c.x - zb.x, c.z - zb.z) < 90; lampe.visible = nah; kegel.visible = nah && U.uNight.value > .2; if (nah) { const h = handVon(zb.e, 'RightHandFinger1'), q = LEU.rechts, schaut = wache(WT)[0] === 'schau', n = schaut && q ? Math.atan2(q.y + .9 - h.y, D2(q.x - h.x, q.z - h.z)) + Math.sin(T0 * 1.7) * .04 : -.34, a = zb.e[4] + Math.sin(T0 * 1.3) * (schaut ? .10 : .05); M.makeRotationY(a).multiply(M2.makeRotationZ(n)).setPosition(h.x, h.y, h.z); lampe.matrix.copy(M); kegel.matrix.copy(M); }
    falt.visible = false; if (hatSchal() && !w.fz()?.an && !w.bahn()?.an && s.sichtbar && s.cb && s.pose && !s.wasser) { hr.griff(M); falt.matrix.copy(M); falt.visible = true; } }
  return { reihe: REIHE, da, traegt, punkte, ziele, balken: () => null, step, zeichne, beginnt() { lauf = null; gsait = false; w.stelle(); }, steige, LEU, get K() { return K; }, get lauf() { return lauf; }, set lauf(v) { lauf = v; }, set WT(v) { WT = v; }, get WT() { return WT; }, aufWeg, GANZ };
}
