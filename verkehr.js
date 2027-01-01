// Verkehrsregeln der Autos, ohne Grafik (prüfbar mit node): Ampeln, Haltelinien, Fussgängerstreifen, Vortritt, Abstand, Blinker, Hupen, Ausweichen.
// Die Orte der Regeln kommen aus data/regeln.txt (pipeline/verkehrsregeln.py). Wege in Metern, Winkel im Plan (x nach Osten, −z nach Norden).
export const MASS = {
  HALB: 2.35, ABSTAND: 1.9, /** Anfahren, ruhiges Bremsen, Notbremse (m/s²) */ AN: 2.1, BREMS: 2.5, NOT: 7.5,
  /** Ampel in Sekunden: Grün der Hauptrichtung, Grün quer, Gelb, alles Rot, höchste Verlängerung für ein Tram */
  GRUEN: 17, QUER: 13, GELB: 3, RAEUM: 2, TRAM: 14, FUSS: 9,
  /** So lange wartet ein Auto hinter der Spielfigur, bis es hupt, und bis es ausweicht */ HUPT: 2.6, WEICHT: 5, GEDULD: 13,
  /** Zwei warten aufeinander: nach so vielen Sekunden schlüpft einer vorbei, und nach so vielen verschwindet er, wenn niemand hinsieht (ab so vielen Metern) */ KNOTEN: 16, FORT: 38, FORT_AB: 120 };
/** Ein Bild lang ohne Entscheid weiterrollen, mit dem letzten wirklichen Tempo und auf dem Bogen der letzten Kurve.
    c.r: gerechnete Lage (x, y, z), Tempo je Achse, und der kleine Rest e, um den das Bild noch daneben liegt */
export const rolle = (c, dt) => { let r = c.r; if (!r) { const v = c.v; r = c.r = { x: c.x, y: c.y, z: c.z, vx: c.dx * v, vy: 0, vz: c.dz * v, ex: 0, ey: 0, ez: 0, hx: c.dx, hz: c.dz, w: 0, ew: 0 }; }
  const d = r.w * dt, a = r.vx, h = r.hx, k = Math.exp(-dt * 9); if (d) { const l = 1 / Math.sqrt(1 + d * d); r.vx = (a + r.vz * d) * l; r.vz = (r.vz - a * d) * l; r.hx = (h + r.hz * d) * l; r.hz = (r.hz - h * d) * l; }
  r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; r.ex *= k; r.ey *= k; r.ez *= k; r.ew *= k; zeige(c, r); };
const zeige = (c, r) => { c.x = r.x + r.ex; c.y = r.y + r.ey; c.z = r.z + r.ez; const e = r.ew; if (e) { const l = 1 / Math.sqrt(1 + e * e); c.dx = (r.hx + r.hz * e) * l; c.dz = (r.hz - r.hx * e) * l; } else { c.dx = r.hx; c.dz = r.hz; } };
/** Entscheiden mit f, ohne dass man einen Ruck sieht: Der kleine Unterschied zwischen gerollter und gerechneter Lage verschwindet weich.
    d: Zeit seit dem letzten Entscheid, rest: davon noch nicht gerollt */
export function sanft(c, d, rest, f) {
  if (c.weg || !(d > 0)) { c.r = null; c.t = null; f(); return; } rolle(c, rest); const r = c.r, x = c.x, y = c.y, z = c.z, a = c.dx, b = c.dz, t = c.t; if (t) { c.dx = t.dx; c.dz = t.dz; } f(); if (c.weg) { c.r = null; c.t = null; return; }
  const n = c.t = t || {}, war = t && t.x !== undefined, gx = c.x - n.x, gy = c.y - n.y, gz = c.z - n.z; r.x = c.x; r.y = c.y; r.z = c.z; r.hx = c.dx; r.hz = c.dz; r.ex = x - c.x; r.ey = y - c.y; r.ez = z - c.z;
  if (!war || gx * gx + gz * gz > (d * 18 + .3) ** 2 || r.ex * r.ex + r.ey * r.ey + r.ez * r.ez > .5) { r.ex = r.ey = r.ez = r.ew = r.w = 0; r.vx = c.dx * c.v; r.vz = c.dz * c.v; r.vy = 0; }
  else { r.vx = gx / d; r.vy = gy / d; r.vz = gz / d; r.w = Math.max(-1.5, Math.min(1.5, (c.dx * n.dz - c.dz * n.dx) / d)); r.ew = c.dx * a + c.dz * b > .8 ? -(c.dx * b - c.dz * a) : 0; }
  n.x = c.x; n.y = c.y; n.z = c.z; n.dx = c.dx; n.dz = c.dz; zeige(c, r);
}
/** Ab hier rechnen Fahrzeuge nur jedes vierte Bild (m, Summe beider Achsen) */ export const FERN = 200;
const ZELLE = 8, NX = 220, NZ = 280, MAX = 6000;
/** Farbe einer Ampelanlage für eine Fahrtrichtung (Winkel im Plan) */
export const phaseVon = (anlage, w) => Math.abs(Math.cos(w - anlage[2])) > .707 ? 0 : 1;
export function verkehr({ R, wege, wagen, punkt, zufall, blocked = () => false }) {
  const M = MASS, kopf = new Int32Array(NX * NZ), nach = new Int32Array(MAX), OX = new Float32Array(MAX), OZ = new Float32Array(MAX), OY = new Float32Array(MAX), OR = new Float32Array(MAX), VX = new Float32Array(MAX), VZ = new Float32Array(MAX), WER = new Int32Array(MAX); let nO = 0;
  const TRAM = -1, MENSCH = -2, ICH = -3, GLEIS = -4, kl = (a, b, x) => x < a ? a : x > b ? b : x, P = [0, 0, 0], Q = [0, 0, 0], T0 = [0, 0, 0];
  const zelle = (x, z) => kl(0, NZ - 1, Math.floor(z / ZELLE) + NZ / 2) * NX + kl(0, NX - 1, Math.floor(x / ZELLE) + NX / 2);
  const dazu = (x, z, y, r, vx, vz, wer) => { if (nO >= MAX) return; const k = zelle(x, z), i = nO++; OX[i] = x; OZ[i] = z; OY[i] = y; OR[i] = r; VX[i] = vx; VZ[i] = vz; WER[i] = wer; nach[i] = kopf[k]; kopf[k] = i; };
  const koerper = c => { for (const u of [-1.5, 0, 1.5]) dazu(c.x + c.dx * u, c.z + c.dz * u, c.y, .95, c.dx * c.v, c.dz * c.v, c.id); };
  const richtung = (w, s) => { punkt(w, s - 2, P); punkt(w, s + 2, Q); return Math.atan2(-(Q[2] - P[2]), Q[0] - P[0]); };
  // Je Weg: Halte mit Phase, Kreuzungen der Reihe nach
  const weg = wege.map((w, i) => { const r = R.weg[i] || { h: [], v: [], b: [] }; return { h: r.h.map(([s, art, n]) => ({ s, art, n, ph: art ? 0 : phaseVon(R.anlage[n], richtung(w, s)) })), v: r.v, b: r.b, z: [] }; });
  const zonen = R.zone.map((z, n) => { const e = z[3], m = e.length, K = new Uint8Array(m * m); for (let i = 0; i < z[4].length; i += 2) K[z[4][i] * m + z[4][i + 1]] = K[z[4][i + 1] * m + z[4][i]] = 1; e.forEach((q, j) => weg[q[0]]?.z.push({ n, e: j, a: q[1], b: q[2], rang: q[3], w: q[4], dreh: q[5] })); return { K, m, da: [] }; });
  for (const w of weg) w.z.sort((a, b) => a.a - b.a);
  // ---------- Ampeln: zwei Phasen, ein nahendes Tram bekommt Grün oder behält es
  const ampel = R.anlage.map((a, i) => ({ ph: zufall(i + 3) < .5 ? 0 : 1, t: zufall(i + 7) * 12, st: 0, quer: a[3], neu: true, will: -1, rand: a[4] + 34 })); // st: 0 grün, 1 gelb, 2 alles rot
  const farbe = (n, ph) => { const a = ampel[n]; return a.ph !== ph ? 2 : a.st; };
  function schalte(dt, tramVor) {
    for (const a of ampel) a.will = -1;
    for (const q of tramVor) for (let i = 0; i < ampel.length; i++) { const A = R.anlage[i], dx = A[0] - q.x, dz = A[1] - q.z, d = Math.hypot(dx, dz); if (d < ampel[i].rand && (dx * q.dx + dz * q.dz > -12)) ampel[i].will = phaseVon(A, Math.atan2(-q.dz, q.dx)); }
    for (let i = 0; i < ampel.length; i++) { const a = ampel[i]; a.t += dt; a.neu = false; const lang = a.ph ? a.quer ? M.QUER : M.FUSS : M.GRUEN + (a.quer ? 0 : 8);
      if (a.st === 0) { if (a.will >= 0 && a.will !== a.ph && a.t > 5 || a.t > lang + (a.will === a.ph ? M.TRAM : 0)) { a.st = 1; a.t = 0; a.neu = true; } }
      else if (a.st === 1) { if (a.t > M.GELB) { a.st = 2; a.t = 0; a.neu = true; } }
      else if (a.t > M.RAEUM) { a.ph = 1 - a.ph; a.st = 0; a.t = 0; a.neu = true; } }
  }
  // ---------- Vortritt: Rang der Strasse, sonst Rechtsvortritt, Linksabbieger warten auf Gegenverkehr
  const winkel = w => Math.atan2(Math.sin(w), Math.cos(w));
  const vorher = (o, c) => { if (o.rang !== c.rang) return o.rang > c.rang; const d = winkel(o.w - c.w); if (Math.abs(d) > 2.3) { const l = c.dreh > .6, m = o.dreh > .6; if (l !== m) return l; return null; } if (Math.abs(d) < .5) return null; return d > 0; }; // Fahrtrichtung um +90° gedreht heisst: kommt von rechts
  let bild = 0; const zaehler = { stau: 0, huper: [], weicht: 0, notbremse: 0, haelt: 0, fort: 0 };
  function hupt(c, x) { if ((c.hupZeit || 0) > 0) return; c.hupZeit = 4 + zufall(c.id + 5) * 4; zaehler.huper.push([c, x]); }
  /** Freie Fahrt neben einem Hindernis: links vorbei, wenn dort nichts ist und nichts entgegenkommt */
  function vorbei(c, q) { const weit = q < 2 ? 62 : 36; for (let u = 1; u < weit; u += 1.5) { punkt(c.w, c.s + u, P); punkt(c.w, c.s + u + 1, Q); const l = Math.hypot(Q[0] - P[0], Q[2] - P[2]) || 1, nx = (Q[2] - P[2]) / l, nz = -(Q[0] - P[0]) / l, x = P[0] + nx * q, z = P[2] + nz * q; if (u < 16 && blocked(x + nx * .9, z + nz * .9)) return false; if (naechstes(c, x, z, P[1], 1.25, u > 15) >= 0) return false; } return true; }
  /** Gegenverkehr streift die eigene Spur: so weit nach rechts, wie nötig und frei */
  function rechts(c, p, o, zeit) { const lat = (OX[o] - p[0]) * c.dz - (OZ[o] - p[2]) * c.dx, mehr = Math.min(1.35, .95 + OR[o] + .12 - lat); if (lat < -.3 || mehr <= .05) return 0; for (const s of [mehr, mehr * .6, mehr * .3]) { const e = s + 1; if (blocked(p[0] - c.dz * e, p[2] + c.dx * e) || blocked(c.x + c.dx * 3 - c.dz * e, c.z + c.dz * 3 + c.dx * e)) continue; if (!(c.ausZeit > 0) || -s < c.aus) c.aus = -s; c.ausZeit = zeit; return s; } return 0; }
  /** Erstes Ding, das den Punkt berührt, sonst −1. gegen: nur, was sich bewegt */
  function naechstes(c, x, z, y, r, nurFahrend) { const i0 = kl(0, NX - 1, Math.floor((x - 2.6) / ZELLE) + NX / 2), i1 = kl(0, NX - 1, Math.floor((x + 2.6) / ZELLE) + NX / 2), j0 = kl(0, NZ - 1, Math.floor((z - 2.6) / ZELLE) + NZ / 2), j1 = kl(0, NZ - 1, Math.floor((z + 2.6) / ZELLE) + NZ / 2);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (let o = kopf[j * NX + i]; o >= 0; o = nach[o]) { if (WER[o] === c.id || Math.abs(OY[o] - y) > 2.6 || WER[o] === GLEIS && c.drauf) continue; const dx = OX[o] - x, dz = OZ[o] - z, e = r + OR[o]; if (dx * dx + dz * dz < e * e && (!nurFahrend || Math.abs(VX[o]) + Math.abs(VZ[o]) > .5)) return o; } return -1; }
  let gleise = [], zuege = [];
  /** Steht oder fährt c schon dort, wo gleich ein Tram durchkommt? Dann weiterfahren und räumen, nicht auf den Schienen anhalten */
  const drauf = (c, lang) => { for (const q of gleise) { if (!(q.v > .4) || Math.abs(q.x - c.x) > 60 || Math.abs(q.z - c.z) > 60) continue; for (const p of q.vor) if (Math.abs(p[1] - c.y) < 2.6) for (let u = -lang; u <= lang; u += lang) { const x = p[0] - c.x - c.dx * u, z = p[2] - c.z - c.dz * u; if (x * x + z * z < 4.4) return true; } } return false; };
  /** Fährt gerade ein Tram seitlich vorbei, in gleicher Richtung? Dann einscheren lassen statt mitfahren */
  const neben = c => { for (const m of zuege) { const x = m[0] - c.x, z = m[1] - c.z, l = x * c.dx + z * c.dz; if (l > 4.2 || l < -42 || Math.abs(m[4] - c.y) > 2.6 || m[2] * c.dx + m[3] * c.dz < .6) continue; const q = Math.abs(x * c.dz - z * c.dx); if (q > 1.3 && q < 4.6) return true; } return false; };
  /** w: { trams: [[x,z,dx,dz,y]…], tramVor: [{x,z,dx,dz,v,y,l}], ich: {x,y,z}|null, fahrt, leute: [x,y,z,…], cam } */
  /* Entschieden wird in jedem zweiten Bild (bei 60 Bildern je Sekunde 30-mal, bei 35 noch 17-mal). Dazwischen rollt jeder Wagen auf
     seinem Bogen weiter, die Lage springt dabei nicht: der nächste Entscheid rechnet mit der ganzen vergangenen Zeit. Velos entscheiden im anderen Bild */
  kopf.fill(-1); let gestaut = 0, ruhig = true; const nah = [];
  function step(dt, w) {
    if (!(dt > 0)) return; zaehler.huper.length = 0; if (!ruhig && gestaut + dt < .034) { ruhig = true; gestaut += dt; for (const c of wagen) if (!c.weg) { c.offen = (c.offen || 0) + dt; rolle(c, dt); } return; } ruhig = false; dt += gestaut; const eben = gestaut; gestaut = 0;
    schalte(dt, w.tramVor); kopf.fill(-1); nO = 0;
    for (const m of w.trams) for (let u = -2; u <= 2; u++) dazu(m[0] + m[2] * u * 1.35, m[1] + m[3] * u * 1.35, m[4], 1.45, m[2] * m[5], m[3] * m[5], TRAM);
    // Wo das Tram in den nächsten Sekunden ist: Querende warten schon vorher
    for (const q of w.tramVor) if (q.v > .4) for (const p of q.vor) dazu(p[0], p[2], p[1], 1.6, q.dx * q.v, q.dz * q.v, GLEIS);
    gleise = w.tramVor; zuege = w.trams; const L = w.leute; for (let i = 0; i < L.length; i += 3) dazu(L[i], L[i + 2], L[i + 1], .28, 0, 0, MENSCH);
    if (w.ich) dazu(w.ich.x, w.ich.z, w.ich.y, .45, 0, 0, ICH); const f = w.fahrt; if (f) for (const u of [-.65, 0, .65]) dazu(f.x + f.dx * u * f.l, f.z + f.dz * u * f.l, f.y ?? w.ich?.y ?? 0, f.b, f.dx * f.v, f.dz * f.v, ICH);
    for (const c of wagen) if (!c.weg) koerper(c);
    for (const c of w.velos || []) if (!c.weg) for (const u of [-.5, .5]) dazu(c.x + c.dx * u, c.z + c.dz * u, c.y, .33, c.dx * c.v, c.dz * c.v, -10 - c.id);
    // Wer ist an welcher Kreuzung
    for (const z of zonen) z.da.length = 0; for (const c of wagen) { if (c.weg) continue; const Z = weg[c.wi].z; let i = c.zi || 0; if (i >= Z.length || i && c.s - M.HALB < Z[i - 1].b) i = 0; while (i < Z.length && c.s - M.HALB > Z[i].b) i++; c.zi = i; const z = Z[i]; c.z0 = null; if (z && z.a - c.s < 75) { c.z0 = z; c.drin = c.s + M.HALB > z.a; zonen[z.n].da.push(c); } }
    // Ausser Sichtnähe genügt jedes vierte Bild; dazwischen rollt der Wagen geradeaus weiter, damit er in der Ferne nicht ruckt
    bild++; const voll = w.anteil ?? 1; for (const c of wagen) { if (voll < 1 && !c.weg && c.id * .6180339 % 1 > voll + .02 && w.cam && Math.abs(c.x - w.cam.x) + Math.abs(c.z - w.cam.z) > 260) { c.weg = true; continue; } /* zu dieser Stunde daheim: verschwindet nur weit weg */ c.offen = (c.offen || 0) + dt - eben; const fern = w.cam ? Math.abs(c.x - w.cam.x) + Math.abs(c.z - w.cam.z) : 0; if (fern > FERN && (c.id + bild) % 4 && c.offen < .15 || fern > 100 && (c.id + bild) % 2 && c.offen < .075) { if (!c.weg) rolle(c, dt - eben); continue; } const d = c.offen; c.offen = 0; sanft(c, d, dt - eben, () => fahre(c, d, w)); }
    nah.length = 0; if (w.cam) for (const c of wagen) if (!c.weg && Math.abs(c.x - w.cam.x) < 160 && Math.abs(c.z - w.cam.z) < 160) nah.push(c);
  }
  function fahre(c, dt, w) {
    const W = weg[c.wi]; if (c.weg) { if (w.anteil < 1 && c.id * .6180339 % 1 > w.anteil) return; punkt(c.w, 3, P); if (naechstes(c, P[0], P[2], P[1], 6) >= 0) return; c.weg = false; c.s = 0; c.v = 6; c.b = 0; lege(c); koerper(c); }
    c.hupZeit = Math.max(0, (c.hupZeit || 0) - dt); c.ausZeit = Math.max(0, (c.ausZeit || 0) - dt); c.schleich = Math.max(0, (c.schleich || 0) - dt); const vorn = c.s + M.HALB, bw = c.v * c.v / (2 * M.BREMS); let D = 99, vVor = 0, grund = 0, soll = (W.v[Math.min(W.v.length - 1, Math.floor(c.s / 4 + .5))] ?? 80) / 10; soll *= .93 + zufall(c.id * 3 + 1) * .12;
    const halt = (d, g) => { if (d < D) { D = d; grund = g; vVor = 0; } };
    // 1. Was auf dem eigenen Weg steht oder fährt
    c.drauf = drauf(c, 1.9);
    const weit = Math.min(38, bw + 9); let vor = null; for (let u = 1.2; u < weit; u += u < 2 ? 1.15 : 1.4) { punkt(c.w, c.s + u, P); let x = P[0], z = P[2]; if (Math.abs(c.q || 0) > .05) { x += c.dz * c.q; z -= c.dx * c.q; }
      let o = naechstes(c, x, z, P[1], .92); if (o < 0) continue; const id = WER[o], vq = VX[o] * c.dx + VZ[o] * c.dz, vg = Math.hypot(VX[o], VZ[o]);
      if (id >= 0) { const b = wagen[id], cs = b.dx * c.dx + b.dz * c.dz; if (cs < -.3) { c.eng = .6; if (c.qSoll && c.qSoll < 2 && u > 3) c.qSoll = 0; /* Gegenverkehr: Überholen abbrechen */ continue; } if (c.schleich > 0 && cs < .8) continue; if ((cs < .75 || c.fest > 5 || u < 3.8 && b.dx * (c.x - b.x) + b.dz * (c.z - b.z) > 0) && b.sperrt === c.id && c.id < id) continue; vor = b; c.sperrtN = id; halt(u - M.HALB - (cs > .6 ? M.ABSTAND : .8), 1); if (cs > .5) vVor = Math.max(0, vq); }
      else if (id === TRAM || id === GLEIS) { punkt(c.w, c.s + u + 1.2, Q); const lx = Q[0] - P[0], lz = Q[2] - P[2], ll = Math.hypot(lx, lz) || 1, cs = vg > .3 ? (lx * VX[o] + lz * VZ[o]) / ll / vg : 0; if (cs < -.75) { c.eng = .6; const s = rechts(c, P, o, 3.6); /* Platz neben dem Tram, wenn ich so weit nach rechts bin, wie es geht. Reicht er nicht, warte ich davor */ if (c.drauf || (OX[o] - x) * c.dz - (OZ[o] - z) * c.dx + Math.max(0, s + Math.min(0, c.q || 0)) > 1.9) continue; halt(u - M.HALB - 1.6, 2); break; } if (cs > .8 && u > 14 && vg > c.v) continue; halt(u - M.HALB - 1.6, 2); if (cs > .75 && !neben(c)) vVor = Math.max(0, vq); }
      else if (id <= -10) { /* Velo: dahinter bleiben, überholen, wenn links Platz ist */ const cs = vg > .3 ? vq / vg : 0; if (cs < -.5) { c.eng = .6; continue; } const lx = OX[o] - c.x, lz = OZ[o] - c.z, l = lx * c.dx + lz * c.dz; if (l < 2.1 || c.schleich > 0 && (l > 3.4 || c.fest > M.KNOTEN)) continue; /* schon neben mir */ halt(Math.max(l - .9 - M.HALB - .8, u - M.HALB - 1.5), 9); if (vq > .4) vVor = vq; if (cs > .7 && u < 17 && !c.qSoll && !c.z0 && (c.veloT = (c.veloT || 0) + dt) > 1.2 && vorbei(c, 1.5)) { c.qSoll = 1.5; c.qBis = c.s + 26; c.veloT = 0; } }
      else { if (c.schleich > 0 && id === MENSCH) continue; halt(u - M.HALB - 1.7, id === ICH ? 3 : 4); if (vq > .5) vVor = vq; }
      break; }
    
    const stockt = vor && vor.v < 1.2 ? c.s + D + M.HALB + M.ABSTAND : 1e9; // hintere Kante des stehenden Vordermanns
    // 2. Haltelinien: Ampel und Fussgängerstreifen
    for (const h of W.h) { const d = h.s - vorn; if (d < -.7) continue; if (d > bw + 12) break;
      if (h.art === 0) { const F = farbe(h.n, h.ph); if (F === 2 || F === 1 && d > c.v * c.v / (2 * 3.2)) { halt(Math.max(0, d), 5); c.rot = true; } }
      else { const p = streifen[h.n]; if (p.leute && !(c.schleich > 0) && d > c.v * c.v / (2 * 4) - 1) halt(Math.max(0, d), 6); else if (stockt < h.s + 4 + M.HALB * 2) halt(Math.max(0, d), 7); } }
    // 3. Kreuzung: Vortritt, und nur einfahren, wenn dahinter Platz ist
    const z = c.z0; if (z && !c.drin) { const d = z.a - vorn - .5; if (d < bw + 14 && d > c.v * c.v / (2 * 4.5) - 1.5) { let warte = stockt < z.b + M.HALB * 2 + .5; const Z = zonen[z.n], meine = (z.b - vorn + 4) / Math.max(c.v, 3.4);
      if (!warte) for (const o of Z.da) { if (o === c || !Z.K[z.e * Z.m + o.z0.e]) continue; if (o.drin) { warte = true; break; } if (o.grund === 5 || o.grund === 6 || o.grund === 7) continue; const e = (o.z0.a - o.s - M.HALB) / Math.max(o.v, 1.6); if (e > meine + 1.2) continue; const V = vorher(o.z0, z); if (V === true || V === null && (o.an ?? 0) < (c.an ?? 0)) { if (o.zwart > 2.5 && c.zwart > 2.5 && (c.an ?? 0) < (o.an ?? 0)) continue; warte = true; break; } }
      if (z.rang === -2 && !c.stopp) { if (c.v < .15 && d < 1.5) c.stopp = true; else warte = true; }
      if (warte && !(c.schleich > 0)) halt(Math.max(0, d), 8); } } else c.stopp = false;
    c.zwart = grund === 8 && c.v < .4 ? (c.zwart || 0) + dt : 0; if (z) c.an ??= c.zeit || 0; else c.an = undefined; c.zeit = (c.zeit || 0) + dt; c.grund = grund; c.sperrt = grund === 1 && vor ? vor.id : -1; c.reihe = grund > 1 ? 1 : grund === 1 && vor.reihe > 0 && vor.reihe < 60 ? vor.reihe + 1 : 0; c.reiht = c.reihe > 0; /* wartet in einer Reihe, die vorne einen Grund hat. Ein Kreis hat keinen: Dort zählt es hoch und fällt auf null */
    // Festgefahren: steht lange am selben Fleck, ohne dass Rot, die Spielfigur oder eine Reihe der Grund ist
    if (Math.abs(c.s - (c.festS ?? -99)) > 5 || grund === 5 || grund === 3 || grund === 1 && c.reiht) { c.fest = 0; c.festS = c.s; } else if (grund) c.fest += dt;
    if (c.fest > M.FORT && w.cam && Math.hypot(c.x - w.cam.x, c.z - w.cam.z) > M.FORT_AB) { c.fest = 0; c.weg = true; c.x = c.z = 1e6; c.zi = 0; c.q = c.qSoll = 0; zaehler.fort++; return; }
    // 4. Hinter der Spielfigur: hupen, dann links vorbei
    if (grund === 3 && c.v < .5) { c.ichZeit = (c.ichZeit || 0) + dt; if (c.ichZeit > M.HUPT) hupt(c, 0); if (c.ichZeit > M.WEICHT && !c.qSoll && vorbei(c, 2.75)) { c.qSoll = 2.75; c.qBis = c.s + 19; zaehler.weicht++; } } else if (c.v > 1) { if (grund === 3 && D < c.v * c.v / 9 && c.v > 3) { hupt(c, 1); zaehler.notbremse++; } c.ichZeit = 0; }
    if (c.qSoll && c.s > c.qBis) c.qSoll = 0; { const q = c.q || 0, ziel = c.qSoll || (c.ausZeit > 0 ? c.aus : 0), k = Math.min(Math.abs(ziel - q), dt * Math.max(.15, Math.min(c.v, 4) * .42)); c.q = q + Math.sign(ziel - q) * k; if (c.qSoll && Math.abs(c.q) < 2 && c.v < 2.4) { D = Math.max(D, grund === 3 ? .9 : 0); } }
    // 5. Tempo
    c.eng = Math.max(0, (c.eng || 0) - dt); if (c.eng > 0) soll = Math.min(soll, 6.5); if (c.qSoll) soll = Math.min(soll, c.qSoll < 2 ? 9.5 : 4.5); if (c.schleich > 0) soll = Math.min(soll, 2.6);
    const frei = D < 98 ? D > .15 ? Math.sqrt(2 * M.BREMS * (D - .15) + vVor * vVor) : vVor * kl(0, .9, 1 + (D - .15) * .55) : 99; let a = kl(-M.NOT, M.AN, (Math.min(soll, frei) - c.v) / Math.max(dt, .12)); if (a < 0 && frei > c.v) a = Math.max(a, -2.2); if (D < .1 && c.v < .8 && vVor < .3) a = -c.v / Math.max(dt, .05);
    c.b = (c.b || 0) + (a - (c.b || 0)) * Math.min(1, dt * (a < -3 ? 14 : 6)); const va = c.v; c.v = Math.max(0, c.v + (a < 0 ? Math.min(a, c.b) : Math.min(a, Math.max(c.b, .1))) * dt); if (c.v < .03 && a <= 0) c.v = 0; c.bremst = c.v < .3 || c.b < -.55;
    if (c.v < .2 && (grund === 1 ? !c.reiht : grund > 3 && grund !== 5)) { c.steht = (c.steht || 0) + dt; if (c.steht > M.GEDULD + zufall(c.id) * 5) { c.steht = 0; c.schleich = 3; zaehler.stau++; } } else if (c.v > 1.5) c.steht = 0;
    c.s += (va + c.v) / 2 * dt; if (c.s > c.w.L) { c.weg = true; c.x = c.z = 1e6; c.zi = 0; c.q = 0; c.qSoll = 0; return; }
    lege(c, dt); let bl = 0; for (const b of W.b) if (c.s > b[0] && c.s < b[1]) bl = b[2]; if (c.qSoll && Math.abs(c.q - c.qSoll) > .4) bl = 1; else if (!c.qSoll && c.q > .4 && c.v > .5) bl = -1; c.blink = bl;
  }
  function lege(c, dt = .0167) { punkt(c.w, c.s - 1.35, P); punkt(c.w, c.s + 1.35, Q); const l = Math.hypot(Q[0] - P[0], Q[2] - P[2]) || 1, wa = Math.atan2(-c.dz, c.dx); c.dx = (Q[0] - P[0]) / l; c.dz = (Q[2] - P[2]) / l; c.nick = Math.atan2(Q[1] - P[1], l) + kl(-.022, .022, (c.b || 0) * .0055); c.x = (P[0] + Q[0]) / 2; c.y = (P[1] + Q[1]) / 2; c.z = (P[2] + Q[2]) / 2;
    if (c.q) { c.x += c.dz * c.q; c.z -= c.dx * c.q; const s = kl(-.3, .3, ((c.qSoll || (c.ausZeit > 0 ? c.aus : 0)) - c.q) * .25) * Math.min(1, c.v / 2), x = c.dx; c.dx = x * Math.cos(s) + c.dz * Math.sin(s); c.dz = c.dz * Math.cos(s) - x * Math.sin(s); }
    punkt(c.w, c.s + 3.2, T0); const w = winkel(Math.atan2(-(T0[2] - c.z), T0[0] - c.x) - Math.atan2(-c.dz, c.dx)); c.lenk = (c.lenk || 0) + (kl(-1, 1, c.q ? 0 : -w * 2.2) - (c.lenk || 0)) * (1 - Math.pow(.8, dt * 60)); }
  // Wer steht am Streifen? Mitten auf der Fahrbahn zählt immer, am Rand nur, wer eben gekommen ist oder läuft
  let schauT = 0; const streifen = R.streifen.map(s => ({ s, leute: 0, alt: 0, rand: 0 }));
  function schauStreifen(dt, w) { const L = w.leute; for (const q of streifen) { const s = q.s; q.leute = 0; if (Math.hypot(s[0] - w.cam.x, s[1] - w.cam.z) > 130) { q.rand = 0; continue; } let mitte = 0, rand = 0; const schau = (x, z) => { const dx = x - s[0], dz = z - s[1], a = Math.abs(dx * s[2] + dz * s[3]), b = Math.abs(dx * s[3] - dz * s[2]); if (b > 2.3 || a > s[4] + 1.1) return; if (a < s[4] - .15) mitte++; else rand++; }; for (let i = 0; i < L.length; i += 3) schau(L[i], L[i + 2]); if (w.ich && !w.fahrt) schau(w.ich.x, w.ich.z); q.rand = rand ? q.rand + dt : Math.max(0, q.rand - dt * 2); if (q.rand > 14) q.rand = 14; q.leute = mitte || rand && q.rand < 7 ? 1 : 0; } }
  wagen.forEach((c, i) => { c.wi = wege.indexOf(c.w); c.q = 0; lege(c); if (wagen.slice(0, i).some(o => Math.hypot(o.x - c.x, o.z - c.z) < 9)) { c.weg = true; c.x = c.z = 1e6; } }); // nie zwei Autos am selben Fleck
  /** Für velos.js: was liegt um (x, z)? Kennung und Tempo, sonst null */ const wer_ = { id: 0 }, aus_ = [0, 0, 0, 0, 0], frag = (id, x, z, y, r, auf) => { wer_.id = id; wer_.drauf = auf; const o = naechstes(wer_, x, z, y, r); if (o < 0) return null; aus_[0] = WER[o] === GLEIS ? TRAM : WER[o]; aus_[1] = VX[o]; aus_[2] = VZ[o]; aus_[3] = OX[o]; aus_[4] = OZ[o]; return aus_; };
  return { naechstes: frag, drauf, neben, vorher, wagen, /** Wagen im Umkreis der Kamera */ nah, /** Hat der Verkehr in diesem Bild entschieden? */ get dran() { return !ruhig; }, step(dt, w) { step(dt, w); if (!ruhig) schauStreifen(schauT + dt, w); schauT = ruhig ? schauT + dt : 0; }, ampel, farbe, zaehler, weg, zonen, streifen, anlage: R.anlage };
}
