// Tragen und geben: übergeben, annehmen, aufheben, abstellen. Der Gegenstand liegt immer in einer Hand oder am Boden, dazwischen wandert er nur,
// wenn beide Stellen sich berühren. Hier entstehen Griffpunkte, Laufrichtung und die Lage des Gegenstands, gezeichnet wird er dort, wo er herkommt.
// Getragen wird links, damit die rechte Hand frei bleibt für Türfallen und den Schirm.
import * as THREE from 'three';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), weich = u => { u = klemm(0, 1, u); return u * u * (3 - 2 * u); }, winkel = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Dauer der Abschnitte in Sekunden und Abstände in Metern */
export const MASS = { hin: 1.8, hol: .38, reich: .42, halt: .26, los: .42, buck: .55, griff: .2, ein: .55, nah: .96, nahGross: 1.16, nahKopf: 1.5, haltKopf: .75, boden: .46, weit: 1.75 };
/** So weit schwenkt die Kamera neben die Achse der beiden (Bogenmass) */
const SEITE = 1.05;
const GROSS = /kopf|torte|waehe|fisch/, MAPPE = /^(red\d|lachen|handy)$/;

/** w: { fig, V_, pos, ton, leute: Personen in der Nähe, zu: (x, z) => Wand? } */
export function handreichung(w) {
  const { fig, V_, pos } = w, FG = V_.figuren, s = fig.s, M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), A = new THREE.Matrix4(), B = new THREE.Matrix4(), p1 = new THREE.Vector3(), p2 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), g1 = new THREE.Vector3(), E = new THREE.Euler(), EINS = new THREE.Vector3(1, 1, 1);
  const NR = Object.fromEntries(['LeftHandFinger1', 'RightHandFinger1', 'LeftHand', 'RightHand', 'LeftArm', 'Head'].map(n => [n, V_.J.knochen.indexOf(n)]));
  let G = null, leer = null; const fass = [0, 1].map(hand => ({ x: 0, y: 0, z: 0, k: 0, hand, bk: .05, knie: 0 })), pend = { x: 0, z: 0, vx: 0, vz: 0, hx: 0, hz: 0, ux: 0, uz: 0, t: -1 };

  /** Punkt eines Knochens in Achsen der Figur */
  const knochen = (f, n, clip, t, o) => o.set(...FG[f].kopf[NR[n]]).applyMatrix4(V_.knochen(f, n, clip, t, M1));
  const welt = (x, y, z, a, o) => { const c = Math.cos(a), e = Math.sin(a), X = o.x, Z = o.z; return o.set(x + c * X + e * Z, y + o.y, z - e * X + c * Z); };
  const lage = (M, x, y, z, a, n = 0, r = 0) => M.compose(p2.set(x, y, z), q2.setFromEuler(E.set(r, a, n, 'YXZ')), EINS);
  const misch = (M, a, b, u) => { if (u <= 0) return M.copy(a); if (u >= 1) return M.copy(b); a.decompose(p1, q1, g1); b.decompose(p2, q2, g1); return M.compose(p1.lerp(p2, u), q1.slerp(q2, u), EINS); };
  const y0 = () => s.hy ?? s.ort.y;
  /** Eigene Hand, 0 links. Mit Pendel: die Last schwingt dem Arm nach */
  function eigene(M, h) { const o = welt(s.ort.x, y0(), s.ort.z, s.a, knochen(fig.wahl.f, h ? 'RightHandFinger1' : 'LeftHandFinger1', 'warten', 0, new THREE.Vector3())); return lage(M, o.x, o.y, o.z, s.a, h ? 0 : pend.x, h ? 0 : pend.z); }
  /** Rechte Hand einer anderen Person, gegengleich gedreht, damit sich beim Übergeben nichts umdreht, so wie sie zuletzt gezeichnet wurde (leben.js merkt es sich in e.wo) */
  function fremde(M, e) { const f = e[0], W = e.wo, k = c => FG[f].name === 'ivo' && MAPPE.test(c) ? 'hoer1' : c; if (!W) { const o = welt(e[1], e[2], e[3], e[4], knochen(f, 'RightHandFinger1', k(e[5]), (w.zeit?.() ?? 0) + e[6], new THREE.Vector3())); return lage(M, o.x, o.y, o.z, e[4] + Math.PI); }
    const o = knochen(f, 'RightHandFinger1', k(W[4]), W[5], new THREE.Vector3()); if (W[6] && W[8] > .001) o.lerp(knochen(f, 'RightHandFinger1', k(W[6]), W[7], new THREE.Vector3()), Math.min(1, W[8])); welt(W[0], W[1], W[2], W[3], o); return lage(M, o.x, o.y, o.z, W[3] + Math.PI); }
  /** Was man mit beiden Armen trägt: Mitte vor der Brust */
  const brust = (M, f, x, y, z, a, was) => { const t = was === 'fisch' ? [.37, .36] : /torte|waehe/.test(was) ? [.46, .42] : [.52, .30], o = welt(x, y, z, a, new THREE.Vector3(t[0], FG[f].kopf[NR.LeftArm][1] - t[1] * FG[f].hoehe / 1.72, 0)); return lage(M, o.x, o.y, o.z, a); };
  const brustVon = (M, e, was) => { const W = e.wo || [e[1], e[2], e[3], e[4]]; return brust(M, e[0], W[0], W[1], W[2], W[3], was); };
  /** Handgelenke an einem runden Glas, das enger ist als die Haltung mit offenen Armen, in Achsen der Figur */
  const um = h => new THREE.Vector3(.275, FG[fig.wahl.f].kopf[NR.LeftArm][1] - .385 * FG[fig.wahl.f].hoehe / 1.72, h ? .158 : -.158), rund = [0, 1].map(hand => ({ x: 0, y: 0, z: 0, k: 1, hand, bk: .05, knie: 0 }));
  s.rund = () => { for (const q of rund) { const o = welt(s.ort.x, y0(), s.ort.z, s.a, um(q.hand)); q.x = o.x; q.y = o.y; q.z = o.z; } return rund; };
  function pendeln() { const t = V_.zeit.value, dt = t - pend.t; if (dt <= 0) return; pend.t = t; const o = welt(s.ort.x, y0(), s.ort.z, s.a, knochen(fig.wahl.f, 'LeftHandFinger1', 'warten', 0, new THREE.Vector3())), ux = (o.x - pend.hx) / dt, uz = (o.z - pend.hz) / dt; if (dt > .12 || Math.hypot(ux, uz) > 14) Object.assign(pend, { x: 0, z: 0, vx: 0, vz: 0, ux: 0, uz: 0 }); else { const bx = klemm(-9, 9, (ux - pend.ux) / dt), bz = klemm(-9, 9, (uz - pend.uz) / dt), c = Math.cos(s.a), e = Math.sin(s.a), vor = c * bx - e * bz, re = e * bx + c * bz; pend.vx += (-34 * pend.x - 7 * pend.vx - vor * 1.3) * dt; pend.vz += (-34 * pend.z - 7 * pend.vz + re * 1.3) * dt; pend.x = klemm(-.42, .42, pend.x + pend.vx * dt); pend.z = klemm(-.3, .3, pend.z + pend.vz * dt); pend.ux = ux; pend.uz = uz; } pend.hx = o.x; pend.hz = o.z; }

  const frei = () => !s.ego && !s.sitz && !s.fass && !s.wasser && s.sichtbar && !!s.cb && !G;
  function los(art, was, mehr) { G = { art, was, ph: 'hin', t: 0, u: art === 'gib' || art === 'ab' ? 0 : 1, k: 0, k2: 0, gross: GROSS.test(was), hand: 0, ...mehr }; if (art === 'auf' && s.traegt) G.hand = 1; for (const q of fass) { q.k = 0; q.bk = .05; q.knie = 0; } s.fass = [fass[G.hand], fass[1 - G.hand]]; s.akt = null; s.streich = null; if (G.p) { G.p.gib = 0; G.p.merk = true; } return true; }
  const gleich = dann => { fig.greifen(); dann?.(); return false; };
  function aus() { if (!G) return; const q = G; G = null; s.fass = null; s.halten = false; if (q.p) q.p.gib = 0; }
  /** Schrittziel: im Abstand D vor x, z, auf der Seite, wo man steht */
  function vor(x, z, D, tempo = .95) { /* der Spielkern nimmt höchstens 1 */ const dx = pos.x - x, dz = pos.z - z, d = Math.hypot(dx, dz) || 1, r = D - d; s.halten = true; s.dahin = Math.atan2(dz, -dx); const v = klemm(-tempo, .6, r * 4); return [Math.abs(r) < .015 ? [0, 0] : [dx / d * v, dz / d * v], Math.abs(r), d]; }
  /** Hand h so führen, dass die Finger bei o liegen; der Arm kommt von der Schulter her */
  function fuehre(h, o, k, ab = 0) { const q = fass[h], dx = o.x - s.ort.x, dz = o.z - s.ort.z, d = Math.hypot(dx, dz) || 1; q.x = o.x - dx / d * .08 * (1 - ab); q.z = o.z - dz / d * .08 * (1 - ab); q.y = o.y + .02 + ab * .085; q.k = k; return q; }

  return {
    MASS, get an() { return G; }, /** Hat man es eben aus der Hand gegeben, obwohl der Auftrag noch nicht weiter ist? { was, p } */ get leer() { return leer; }, get pendel() { return pend; },
    /** Übergeben. e: Eintrag der Person in volk.fest; viele: man behält noch weitere in der Hand; dann: sobald die andere Person es hält */
    gib(was, e, dann, { viele = false } = {}) { if (!e || !frei() || Math.hypot(e[1] - pos.x, e[3] - pos.z) > 4.2) { leer = e ? { was, p: e, dann: true } : null; if (e) e.hat = was; return gleich(dann); } return los('gib', was, { p: e, dann, viele: viele && !GROSS.test(was), hand: viele ? 1 : 0 }); },
    nimm(was, e, dann) { if (!e || !frei() || Math.hypot(e[1] - pos.x, e[3] - pos.z) > 4.2) return gleich(dann); return los('nimm', was, { p: e, dann }); },
    /** Aufheben. F: Lage des Griffs am Boden; ein: danach in die Tasche stecken */
    auf(was, F, dann, { ein = false } = {}) { if (!frei()) return gleich(dann); return los('auf', was, { F: F.clone(), dann, ein }); },
    ab(was, F, dann) { if (!frei()) return gleich(dann); return los('ab', was, { F: F.clone(), dann }); },
    /** Mit der rechten Hand eine Folge von Stellen berühren: hingehen bis D vor ziel, dann je Schritt { o: v => v.set(…), t: Weg, h: Halten, bk, knie, dann }. Was vor einem steht, hält einen auf */
    folge(ziel, S, { D = .55, sonst } = {}) { if (!frei() || Math.hypot(ziel[0] - pos.x, ziel[1] - pos.z) > 4.2) { if (typeof S !== 'function') { fig.greifen(); for (const q of S) q.dann?.(); } return false; } return los('folge', '', { F: new THREE.Matrix4().setPosition(ziel[0], s.ort.y + 1, ziel[1]), S: typeof S === 'function' ? S : () => S, D, sonst, i: 0, alt: new THREE.Vector3(), neu: new THREE.Vector3(), hand: 1, zu: 9, fest: 0 }); },
    /** Eine Stelle kurz anfassen: Briefkasten, Schalter, Stecker */
    druck(p, dann, mehr) { return this.folge([p[0], p[2]], [{ o: v => v.set(...p), t: .38, h: .22, dann }], mehr); },
    /** Der eigene Mund, so wie die Figur gerade steht */
    mund(v) { return welt(s.ort.x, y0(), s.ort.z, s.a, knochen(fig.wahl.f, 'Head', 'warten', 0, v).add(g1.set(.125, -.075, .02))); },
    /** Der Auftrag ist weiter: wer es bekommen hat, behält es */
    fertig() { leer = null; }, zurueck() { if (leer?.p) leer.p.hat = null; leer = null; }, aus,
    /** Lage des Griffs in der Welt, gleich wer ihn gerade hält */
    griff(M) { pendeln(); if (G && !G.gross) { const h = G.hand; eigene(A, h); if (G.viele && (G.hol ?? 0) < 1) misch(A, eigene(B, 0), A.clone(), weich(G.hol ?? 0)); if (G.ein && G.ph === 'ein') return M.copy(A); return misch(M, A, G.p ? fremde(B, G.p) : G.F, weich(G.u)); } if (leer && !GROSS.test(leer.was)) return fremde(M, leer.p); return eigene(M, 0); },
    links(M) { pendeln(); return eigene(M, 0); }, von: fremde, brustVon,
    /** Dasselbe für das, was man mit beiden Armen trägt. M: eigene Lage vor der Brust */
    mitte(M, was) { if (G?.gross) { A.copy(M); return misch(M, A, brustVon(B, G.p, was), weich(G.u)); } if (leer && GROSS.test(leer.was)) return brustVon(M, leer.p, was); return M; },
    /** Blickrichtung schräg von der Seite, damit der eigene Rücken die Hände nicht verdeckt. Die Seite mit freier Sicht gewinnt, bei gleicher die nähere. null: passt oder man schaut selbst umher */
    blick(yaw, dt) { if (!G) return null; const W = G.p && (G.p.wo ? [G.p.wo[0], G.p.wo[2]] : [G.p[1], G.p[3]]), x = W ? W[0] : G.F.elements[12], z = W ? W[1] : G.F.elements[14], dx = x - s.ort.x, dz = z - s.ort.z; if (Math.hypot(dx, dz) < .2) return null;
      G.ruh = G.ky !== undefined && Math.abs(yaw - G.ky) > .002 ? .9 : Math.max(0, (G.ruh ?? 0) - dt); if (G.ky === undefined || G.ruh > 0) { G.ky = yaw; G.kt = 0; return null; } G.ky = yaw; G.kt += dt; const nach = Math.atan2(-dx, -dz);
      if (!G.seite) { const last = r => { const y = nach + r * SEITE, bx = Math.sin(y), bz = Math.cos(y); let c = Math.abs(winkel(y - yaw)) * .6; for (let k = .8; k < 3.4; k += .4) if (w.zu?.(s.ort.x + bx * k, s.ort.z + bz * k)) { c += 4 - k; break; } for (const q of w.leute?.() ?? []) { if (q === G.p || q.weg) continue; const ax = q[1] - s.ort.x, az = q[3] - s.ort.z, t = ax * bx + az * bz; if (t > -.9 && t < 3.6 && Math.abs(ax * bz - az * bx) < .75) c += 1.5; } return c; }; G.seite = last(1) <= last(-1) ? 1 : -1; }
      const r = winkel(nach + G.seite * SEITE - yaw); if (Math.abs(r) < .04) return null; const n = yaw + r * (1 - Math.exp(-dt * 4.2 * weich(G.kt / .35))); G.ky = n; return n; },
    /** Gibt die Laufrichtung zurück, solange die Figur geführt wird, sonst null. ein: eigene Eingabe [x, z] */
    schritt(dt, ein) {
      if (!G) return null; const T = MASS, l = Math.hypot(...ein), e = G.p; G.t += dt; if (l < .3) G.frei = true; if (e?.weg || s.inLuft && G.ph === 'hin') { aus(); return null; } const W = e && (e.wo || [e[1], e[2], e[3], e[4]]), x = e ? W[0] : G.F.elements[12], z = e ? W[2] : G.F.elements[14]; let weg = [0, 0];
      const D = e ? G.was === 'kopf' ? T.nahKopf : G.gross ? T.nahGross : T.nah : G.D ?? T.boden, HA = G.was === 'kopf' ? T.haltKopf : T.halt, weiter = ph => { G.ph = ph; G.t = 0; }, [hin, fehl, d] = vor(x, z, D); if (d > 5) { aus(); return null; }
      if (G.ph === 'hin') { if (l > .4 && G.frei) { aus(); return null; } weg = hin; if (G.S) { if (d > G.zu - .004) G.fest += dt; else G.fest = 0; G.zu = Math.min(G.zu, d); } const schief = Math.abs(winkel(s.dahin - s.a)) + (e ? Math.abs(winkel(W[3] - Math.atan2(-(pos.z - z), pos.x - x))) : 0); if ((fehl < .05 || G.fest > .2 || G.S && d < D) && schief < .5 || G.t > T.hin) { if (d > T.weit) { const q = G; aus(); if (q.art === 'gib') { q.p.hat = q.was; leer = { was: q.was, p: q.p }; } if (q.S) { fig.greifen(); if (q.sonst) q.sonst(); else for (const o of q.S()) o.dann?.(); return null; } gleich(q.dann); return null; } weiter(G.viele ? 'hol' : 'reich'); if (G.viele) G.hol = 0; } }
      if (G.S && G.ph !== 'hin') { G.list ??= G.S() || [{ o: v => welt(s.ort.x, y0(), s.ort.z, s.a, v.set(.45, 1.05, .15)), t: .3, h: .1, dann: G.sonst }]; if (l > .4 && G.frei) { aus(); return null; } const q = fass[1], S = G.list[G.i], n = G.list.length; if (G.i >= n) { const v = 1 - weich(G.t / .4); q.k = v; q.bk = G.bk * v; q.knie = G.kn * v; if (G.t > .4) { aus(); return null; } return [0, 0]; }
        const o = S.o(G.neu), v = weich(G.t / S.t), tu = klemm(0, 1, (.95 - (o.y - y0())) / .75), /* was über die Armlänge hinausgeht, kommt aus dem Rücken */ fehlt = Math.hypot(o.x - s.ort.x, o.z - s.ort.z, 1.4 * FG[fig.wahl.f].hoehe / 1.72 - o.y + y0()) - .5, bk = S.bk ?? klemm(.08, 1.15, .06 + fehlt * 2), kn = S.knie ?? .02 + .28 * tu * tu; if (G.i === 0) { G.alt.copy(o); q.k = v; } else q.k = 1; q.x = G.alt.x + (o.x - G.alt.x) * v; q.y = G.alt.y + (o.y - G.alt.y) * v; q.z = G.alt.z + (o.z - G.alt.z) * v; q.bk = (G.bk ?? 0) + (bk - (G.bk ?? 0)) * v; q.knie = (G.kn ?? 0) + (kn - (G.kn ?? 0)) * v; fass[0].k = 0;
        if (G.t > S.t && !S.da) { S.da = true; S.dann?.(); if (!G) return null; } if (G.t > S.t + S.h) { G.alt.copy(o); G.bk = bk; G.kn = kn; G.i++; G.t = 0; } return [0, 0]; }
      const u = G.t, da = G.ph !== 'los' && G.ph !== 'ein' && G.ph !== 'hin';
      if (e) { // ---------- von Hand zu Hand
        if (G.ph === 'hol') { G.hol = klemm(0, 1, (u - .2) / (T.hol - .2)); const o = new THREE.Vector3(.27, .96 * FG[fig.wahl.f].hoehe / 1.72, -.02); welt(s.ort.x, y0(), s.ort.z, s.a, o); fuehre(0, o, weich(u / .2)); o.y += .02; fuehre(1, o, weich(u / .2)); if (u > T.hol) { G.hol = 1; G.von = o.clone(); weiter('reich'); } }
        else if (G.ph !== 'hin') {
          const r = G.ph === 'reich' ? weich(u / T.reich) : G.ph === 'halt' ? 1 : 1 - weich(u / T.los); e.gib = r; e.gibC = G.gross ? 'tragen' : 'greif'; if (G.gross && (G.art === 'gib' ? G.ph === 'los' : G.ph !== 'los')) e.gib = 1;
          if (G.gross) { G.h0 ??= ['LeftHand', 'RightHand'].map((n, h) => G.was === 'fisch' ? um(h) : knochen(fig.wahl.f, n, 'tragen', 0, new THREE.Vector3())); brust(A, fig.wahl.f, s.ort.x, y0(), s.ort.z, s.a, G.was); brustVon(B, e, G.was); const v = weich(G.u); for (const h of [0, 1]) { const o = welt(s.ort.x, y0(), s.ort.z, s.a, G.h0[h].clone()), q = fass[h]; q.x = o.x + (B.elements[12] - A.elements[12]) * v; q.y = o.y + (B.elements[13] - A.elements[13]) * v; q.z = o.z + (B.elements[14] - A.elements[14]) * v; q.k = G.art === 'gib' ? r * weich(G.u * 4) : r; } }
          else { const o = knochen(e[0], 'RightHandFinger1', 'greif', 0, new THREE.Vector3()); welt(W[0], W[1], W[2], W[3], o); const dx = s.ort.x - o.x, dz = s.ort.z - o.z, dd = Math.hypot(dx, dz) || 1; o.x += dx / dd * .05; o.z += dz / dd * .05; o.y = Math.min(o.y, s.ort.y + 1.35); if (G.von && G.ph === 'reich') { o.lerpVectors(G.von, o.clone(), r); fuehre(1, o, 1); } else fuehre(G.hand, o, r); if (G.viele) fass[0].k = G.ph === 'reich' ? 1 - weich(u / .3) : 0; }
          if (G.ph === 'reich' && u > T.reich) { weiter('halt'); w.ton?.('kies0', { g: .1, ton: 2.3 }); } else if (G.ph === 'halt') { const v = klemm(0, 1, (u - .04) / (HA - .04)); G.u = G.art === 'gib' ? v : 1 - v; if (u > HA) { weiter('los'); if (G.art === 'gib') { e.hat = G.was; leer = { was: G.was, p: e }; if (!G.viele) { s.traegt = null; if (G.gross) V_.halt.weich(.3); } } else { e.hat = null; if (G.gross) V_.halt.weich(.3); } const f = G.dann; G.dann = null; f?.(); if (!G) return null; } } else if (G.ph === 'los' && u > T.los) { const gr = G.gross && G.art === 'gib'; aus(); if (gr) e.gib = 1; return null; } }
      } else { // ---------- Boden
        const o = new THREE.Vector3().setFromMatrixPosition(G.F), h = G.hand; if (G.ph === 'reich') { fuehre(h, o, weich(u / T.buck), 1); if (u > T.buck) weiter('halt'); }
        else if (G.ph === 'halt') { fuehre(h, o, 1, 1); const v = klemm(0, 1, u / T.griff); G.u = G.art === 'ab' ? v : 1 - v; if (u > T.griff) { weiter('los'); if (G.art === 'ab' || !G.ein) { const f = G.dann; G.dann = null; f?.(); if (!G) return null; } } }
        else if (G.ph === 'los') { fuehre(h, o, 1 - weich(u / T.buck), 1); if (u > T.buck * .8 && G.ein) weiter('ein'); else if (u > T.buck) { aus(); return null; } }
        else if (G.ph === 'ein') { const gr = FG[fig.wahl.f].hoehe / 1.72; welt(s.ort.x, y0(), s.ort.z, s.a, o.set(-.06, .97 * gr, h ? .19 * gr : -.19 * gr)); fuehre(h, o, Math.min(weich(u / .25), 1 - weich((u - .33) / .22)), .3); fass[h].bk = 0; G.weg = u > .28; if (u > T.ein) { const f = G.dann; aus(); f?.(); return null; } }
        if (G.ph !== 'ein') { delete fass[h].bk; delete fass[h].knie; } }
      if (!da && G.ph !== 'hin') { s.halten = false; if (l > .4 && G.frei && G.ph === 'los') return G.art === 'ab' || G.art === 'auf' ? [0, 0] : null; } return weg;
    } };
}
