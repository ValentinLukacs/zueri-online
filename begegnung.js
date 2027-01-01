// Begegnungen: wie Leute auf der Strasse auf die eigene Figur und aufeinander reagieren. Reine Regeln, ohne Grafik.
// Wer unterwegs ist, folgt seinem Weg (leben.js); hier entsteht, was davon abweicht: ausweichen, bremsen, stehen bleiben, torkeln, hinschauen, antworten.
// Einheiten: Meter, Sekunden. Richtung w: +x voraus bei 0, wie überall bei den Figuren; rechts von (ux, uz) liegt (−uz, ux).
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), winkel = a => Math.atan2(Math.sin(a), Math.cos(a)), zu = (a, b, k) => a + (b - a) * k;
export const MASS = {
  sicht: 35,       // so nah an der Figur denken die Leute mit, weiter weg folgen sie nur ihrem Weg
  voraus: 3.4,     // so viele Sekunden schauen sie voraus
  platzIch: 1.0, platzLeute: .74, // Abstand von Mitte zu Mitte beim Vorbeigehen
  seit: .75,       // schnellstes seitliches Ausweichen
  spur: 1.9,       // weiter weicht niemand von seinem Weg ab
  beruehrt: .66, stoss: 2.6, // Abstand bei der Berührung, Tempo, ab dem jemand torkelt
};
// Züritüütsch, darunter Hochdeutsch
export const SPRUECH = {
  stoss: [['He! Pass doch uf!', 'He! Pass doch auf!'], ['Hallo?! Gaht’s no?', 'Hallo?! Geht’s noch?'], ['Aua! Lueg doch, wo d hilaufsch!', 'Aua! Schau doch, wo du hinläufst!'], ['Nöd so schnäll, hä!', 'Nicht so schnell!']],
  stoss2: [['Scho wieder? Jetzt längt’s aber!', 'Schon wieder? Jetzt reicht es aber!'], ['Säg emal, machsch das äxtra?', 'Sag mal, machst du das absichtlich?']],
  verzeih: [['Isch scho guet.', 'Ist schon gut.'], ['Kei Problem. Aber lueg es bitzeli!', 'Kein Problem. Aber pass ein bisschen auf!'], ['Merci. Cha passiere.', 'Danke. Kann passieren.']],
  tupf: [['Oh, sorry!', 'Oh, Entschuldigung!'], ['Exgüsi!', 'Entschuldigung!'], ['Hoppla!', 'Hoppla!']],
  dörf: [['Exgüsi, dörf ich schnäll verbii?', 'Entschuldigung, darf ich kurz vorbei?'], ['Pardon, ich sött da dure.', 'Pardon, ich müsste hier durch.']],
  zrugg: [['Dänn halt andersume.', 'Dann eben andersherum.'], ['Guet, ich chehr um.', 'Gut, ich kehre um.']],
  gruezi: [['Grüezi!', 'Guten Tag!'], ['Grüezi mitenand!', 'Guten Tag zusammen!'], ['Hoi! Alles guet?', 'Hallo! Alles gut?'], ['Salü! Schöne Tag no!', 'Hallo! Noch einen schönen Tag!']],
  abig: [['Guete Abig!', 'Guten Abend!'], ['Hoi! Au no underwägs?', 'Hallo! Auch noch unterwegs?'], ['Schöne Abig no!', 'Noch einen schönen Abend!']],
  morge: [['Guete Morge!', 'Guten Morgen!'], ['Morge! Scho en Kafi gha?', 'Morgen! Schon einen Kaffee gehabt?']],
  räge: [['Grüezi! Das isch es Hudelwätter, gäll.', 'Guten Tag! Das ist ein Hudelwetter, gell.'], ['Hoi! Häsch kei Schirm?', 'Hallo! Hast du keinen Schirm?']],
  eilig: [['Sorry, ha’s pressant!', 'Entschuldigung, ich habe es eilig!'], ['Min Zug fahrt i drü Minute!', 'Mein Zug fährt in drei Minuten!']],
  telefon: [['Wart schnäll … Grüezi! Nei, nöd du.', 'Warte kurz … Guten Tag! Nein, nicht du.'], ['Pscht, ich bi am Telefon.', 'Pst, ich bin am Telefon.']],
  chind: [['Hoi!', 'Hallo!'], ['Lueg, es Tram!', 'Schau, ein Tram!']],
  tanz: [['Bravo!', 'Bravo!'], ['Wow, das isch ja mega!', 'Wow, das ist ja super!'], ['Gang doch a d Street Parade!', 'Geh doch an die Street Parade!']],
  sitzt: [['Grüezi. Schöns Plätzli, gäll?', 'Guten Tag. Schönes Plätzchen, nicht wahr?'], ['Hoi! Da hät’s no Platz.', 'Hallo! Hier hat es noch Platz.']],
};

/** boden(x, z): Höhe, auf der man gehen kann, sonst null. laenge(clip): Dauer in Sekunden. sagt(m, [Mundart, Hochdeutsch]) */
export function begegnungen({ boden, laenge, sagt = () => { } }) {
  let da = [], neu = [], wieOft = 0, zeit = 0, wuerfel = 7; const ich = { x: 0, z: 0, y: 0, vx: 0, vz: 0, v: 0, da: false, schnell: 0, sx: 0, sz: 0, tut: null, seit: 0 };
  const zufall = () => (wuerfel = (wuerfel * 16807) % 2147483647) / 2147483647, eins = l => l[Math.floor(zufall() * l.length)];
  const person = art => ({ art, q: 0, qv: 0, k: 1, verz: 0, df: 0, sx: 0, sz: 0, vx: 0, vz: 0, steh: 0, kopf: 0, kz: 0, w: null, ge: null, gt: 0, gw: 0, gl: 0, halt: 0, schau: 0, dreh: 0, wart: 0, grund: null, seite: 0, ruhe: 0, frei: 0, takt: 0, spaeter: null, wut: 0, tr: 0, neugier: zufall(), soll: 0, X: 0, Z: 0 });
  const passt = (x, z, y) => { const h = boden(x, z, y); return h !== null && Math.abs(h - y) < .32; };
  /** Eine Geste beginnen. Nur Rempler und Nicken gehen auch im Gehen */
  function geste(m, c) { if (m.sitzt || !c || m.nurBlick && c !== 'rempler') return; m.ge = c; m.gt = 0; m.gl = laenge(c); if (c !== 'rempler') m.halt = Math.max(m.halt, m.gl + .2); }
  const sag = (m, l, t = 0) => { const s = eins(SPRUECH[l]); if (t) m.wort = [t, s]; else sagt(m, s); };

  /** Einmal je Bild, vor allen anderen. i: { x, y, z, da, tut } eigene Figur; tut: laufende Aktion oder null */
  function beginne(dt, i) {
    zeit += dt; da = neu; neu = []; if (dt > 0) { const vx = (i.x - ich.x) / dt, vz = (i.z - ich.z) / dt, v = Math.hypot(vx, vz), k = 1 - Math.exp(-dt * 12); if (v > 12 || !ich.da) ich.vx = ich.vz = 0; else { ich.vx = zu(ich.vx, vx, k); ich.vz = zu(ich.vz, vz, k); } }
    ich.v = Math.hypot(ich.vx, ich.vz); if (ich.v >= ich.schnell) { ich.schnell = ich.v; ich.sx = ich.vx; ich.sz = ich.vz; } else ich.schnell = Math.max(ich.v, ich.schnell - dt * 16); // wie schnell war man kurz vor dem Aufprall
    if (i.tut !== ich.tut) ich.seit = 0; ich.seit += dt; Object.assign(ich, { x: i.x, y: i.y, z: i.z, da: i.da, tut: i.tut }); if (ich.da) da.push({ x: ich.x, z: ich.z, vx: ich.vx, vz: ich.vz, y: ich.y, wer: ich, dick: 0 }); }

  /** Gemeinsames für Gehende und Stehende: Zusammenstoss, Torkeln, Kopf, Gesten. w: Drehung des Körpers */
  function leib(m, x, z, y, w, dt) {
    const dx = ich.x - x, dz = ich.z - z, d = Math.hypot(dx, dz), hier = ich.da && Math.abs(ich.y - y) < 1.4, rx = -dx / (d || 1), rz = -dz / (d || 1);
    if (m.wort && (m.wort[0] -= dt) <= 0) { sagt(m, m.wort[1]); m.wort = null; } if (m.wut > 0) m.wut -= dt * .05;
    // Berührung: das Tempo der eigenen Figur auf die Person zu entscheidet
    if (hier && d < MASS.beruehrt && m.frei <= 0) { const c = ich.schnell > .1 ? (ich.sx * rx + ich.sz * rz) : 0; if (c > MASS.stoss && !m.sitzt) { const s = klemm(1.4, 2.9, c * .55); m.vx = rx * s; m.vz = rz * s; m.halt = .9; geste(m, 'rempler'); m.wut += 1; m.schau = 4.5; m.dreh = 4; m.frei = 1.6; m.danach = m.wut > 1.5 ? 'schimpfen' : eins(['schimpfen', 'verneinen', 'schulter', 'schimpfen']); sag(m, m.wut > 1.5 ? 'stoss2' : 'stoss', .55); ich.prall = { x: rx, z: rz, s: c }; ich.schnell = 0; }
      else if (c > .9) { m.vx = rx * .55 * (m.sitzt ? 0 : 1); m.vz = rz * .55 * (m.sitzt ? 0 : 1); m.schau = 2; m.frei = 2.5; if (zufall() < .6) sag(m, 'tupf', .2); } } m.frei -= dt;
    // Der Stoss läuft aus; vor Wänden, Wasser und Stufen bleibt man stehen
    if (m.vx || m.vz) { const nx = x + m.vx * dt, nz = z + m.vz * dt; if (passt(nx + rx * .25, nz + rz * .25, y)) { m.sx += m.vx * dt; m.sz += m.vz * dt; } const k = Math.exp(-dt * 3.6); m.vx *= k; m.vz *= k; if (Math.hypot(m.vx, m.vz) < .05) m.vx = m.vz = 0; }
    // Wer angesprochen oder angerempelt wurde, nimmt wieder Abstand
    else if (hier && !m.sitzt && m.halt > 0 && d < .95 && d > .05 && ich.v < 1) { const q = Math.min(.45, (.95 - d) * 2.4) * dt; if (passt(x + rx * .3, z + rz * .3, y)) { m.sx += rx * q; m.sz += rz * q; m.df -= q; } }
    // Geste: weich hinein und hinaus
    if (m.ge && (m.ge === 'rempler' || m.gt > 0 || m.steh === 0 || m.steh === 1)) { m.gt += dt; const ein = m.ge === 'rempler' ? .10 : .28, aus = m.ge === 'rempler' ? .30 : .38; m.gw = klemm(0, 1, Math.min(m.gt / ein, (m.gl - m.gt) / aus)); if (m.gt >= m.gl) { m.ge = null; m.gw = 0; if (m.danach) { geste(m, m.danach); m.danach = null; } } }
    if (m.spaeter && (m.spaeter[0] -= dt) <= 0) { const s = m.spaeter; m.spaeter = null; m.schau = Math.max(m.schau, 3); if (s[2]) sag(m, s[2], .15); geste(m, s[1]); if (s[3]) ich.zurueck?.(m); }
    // Hinschauen: wer nahe vorbeikommt, bekommt einen Blick; wer etwas aufführt, viele
    if (hier && ich.tut && ich.seit > .5 && d < 9 && !m.gemerkt) { m.gemerkt = 1; if (zufall() < (/tanz|jubeln/.test(ich.tut) ? .85 : /winken/.test(ich.tut) ? .8 : .25)) { m.schau = 4; antwort(m, d); } } if (!ich.tut) m.gemerkt = 0;
    m.schau -= dt; m.dreh -= dt; m.takt -= dt; if (hier && d < 3.2 && m.takt < 0) { m.takt = 5 + zufall() * 6; if (m.neugier > .45) m.schau = Math.max(m.schau, .7 + m.neugier); }
    const hin = Math.atan2(-dz, dx), rel = winkel(hin - w), z_ = hier && m.schau > 0 && Math.abs(rel) < 1.9 ? klemm(-1.05, 1.05, rel) : m.um || 0; m.kz = zu(m.kz, z_, 1 - Math.exp(-dt * 7)); m.kopf = zu(m.kopf, m.kz, 1 - Math.exp(-dt * 9)); return { d, hier, hin, rel }; }

  /** Was jemand tut, wenn die eigene Figur winkt, tanzt, klatscht */
  function antwort(m, d) { const t = .35 + zufall() * .9; if (/winken/.test(ich.tut)) m.spaeter = [t, zufall() < .65 ? 'winken' : 'nicken', zufall() < .4 ? 'gruezi' : null, 1]; else if (/tanz|jubeln|klatsch/.test(ich.tut)) { m.halt = Math.max(m.halt, 6 + zufall() * 6); m.dreh = m.schau = m.halt; m.spaeter = [t + zufall() * 2.5, zufall() < .75 ? 'klatschen' : 'nicken', d < 6 && zufall() < .3 ? 'tanz' : null]; } }

  /** Gehende. x, z: Ort auf dem Weg; ux, uz: Richtung; v: Tempo; g: { breit, starr } breit: rechts daneben geht noch jemand, starr: mit Wagen oder Schirm.
      Danach stehen in m: X, Z (wirklicher Ort), w (Blickrichtung), steh (0 geht, 1 steht), verz (Verspätung), df (zusätzlicher Weg der Füsse), kopf, ge/gt/gw (Geste) */
  function geher(m, x, z, y, ux, uz, v, dt, g) {
    const nx = -uz, nz = ux; if (m.nx !== undefined && dt > 0) { m.sx += (m.nx - nx) * m.q; m.sz += (m.nz - nz) * m.q; } m.nx = nx; m.nz = nz; /* an einer Ecke des Wegs bleibt der Ort derselbe */ let X = x + nx * m.q + m.sx, Z = z + nz * m.q + m.sz; const w0 = Math.atan2(-uz, ux); if (m.w === null) m.w = w0; const L = leib(m, X, Z, y, m.w, dt); if (dt <= 0) { m.X = X; m.Z = Z; return m; }
    const mitte = g.breit ? .33 : 0, dick = g.breit ? .33 : 0; let ks = 1, naechst = 1e9, soll = null, wer = null;
    for (const o of da) { if (o.wer === m || Math.abs(o.y - y) > 1.6) continue; const dx = o.x - X, dz = o.z - Z, f = dx * ux + dz * uz; if (f < -.35 || f > 8) continue; const l = dx * nx + dz * nz - mitte; if (Math.abs(l) > 2.6) continue; const vf = o.vx * ux + o.vz * uz, vl = o.vx * nx + o.vz * nz, cl = v - vf, selbst = o.wer === ich, need = (selbst ? MASS.platzIch : MASS.platzLeute) + dick + (o.dick || 0) - (m.wart > 5 ? .22 : 0);
      if (f > 0 && f < (g.starr ? 2.1 : 1.5) && Math.abs(l) < need * .62 && !(m.wart > (o.wer.wo ? .8 : 4) && !selbst)) { ks = Math.min(ks, klemm(0, 1, (f - (g.starr ? 1.35 : .8)) / .7)); if (!wer) wer = o.wer; }
      if (cl < .08) { if (v > .15 && !(m.wart > (o.wer.wo ? .8 : 4) && !selbst) && f > 0 && f < 1.3 && Math.abs(l) < .5) ks = Math.min(ks, klemm(0, 1, vf / Math.max(.05, v))); continue; }
      const t = Math.max(0, f - .5) / cl; if (t > MASS.voraus || t > naechst) continue; const lt = l + vl * Math.min(t, 1.4); if (Math.abs(lt) >= need) continue; naechst = t; wer = o.wer;
      let s = m.grund === o.wer && m.seite ? m.seite : Math.abs(lt) < .14 ? 1 : lt > 0 ? -1 : 1; const geht = s => { const q = m.q + lt + s * need; return Math.abs(q) <= MASS.spur && passt(X + nx * (q - m.q) + nx * s * (.25 + (s > 0 ? mitte + dick : 0)) + ux * .4, Z + nz * (q - m.q) + nz * s * (.25 + (s > 0 ? mitte + dick : 0)) + uz * .4, y); };
      if (!geht(s)) { s = -s; if (!geht(s)) s = 0; } m.grund = o.wer; m.seite = s; soll = s ? m.q + lt + s * need : m.q; }
    if (soll !== null) { m.soll = soll; m.ruhe = .5; } else if ((m.ruhe -= dt) < 0) { m.soll = 0; m.seite = 0; m.grund = null; }
    // Warten, wenn jemand im Weg steht und es keinen Platz daneben gibt: erst schauen, dann fragen, zuletzt umkehren
    m.halt -= dt; if (m.halt > 0) ks = 0; const blockiert = ks < .3 && m.halt <= 0; m.wart = blockiert ? m.wart + dt : Math.max(0, m.wart - dt * 2); if (blockiert && wer === ich) { m.schau = Math.max(m.schau, .5); if (m.wart > 1.5 && !m.fragte) { m.fragte = 1; sag(m, 'dörf'); geste(m, 'schulter'); } if (m.wart > 7.5) { m.kehrt = true; m.wart = 0; m.fragte = 0; sag(m, 'zrugg'); } } else if (!blockiert && m.wart <= 0) m.fragte = 0;
    /* Strassenrand: davor stehen bleiben, siehe fussgang.js */ if (g.frei < 1.6 && m.halt <= 0) ks = Math.min(ks, g.frei <= .45 ? 0 : klemm(.35, 1, Math.sqrt(g.frei - .45))); else if (g.eilt && ks === 1) ks = 1.22; m.um = g.kopf || 0;
    m.k = zu(m.k, ks, 1 - Math.exp(-dt * (ks < m.k ? 6 : 3))); if (m.k < .02) m.k = 0; m.verz += dt * (1 - m.k);
    const eile = soll !== null ? MASS.seit : .32, zv = m.halt > 0 ? 0 : klemm(-eile, eile, (m.soll - m.q) * 2.4); m.qv = zu(m.qv, zv, 1 - Math.exp(-dt * 6)); if (Math.abs(m.qv) > .01) { const s = Math.sign(m.qv), q = m.qv * dt; if (passt(X + nx * (q + s * .22), Z + nz * (q + s * .22), y)) m.q += q; else m.qv = 0; }
    { const l = Math.hypot(m.sx, m.sz); if (l > 0 && m.halt <= 0 && !m.vx) { const k = Math.max(0, 1 - dt * .35 / l); m.sx *= k; m.sz *= k; } }
    X = x + nx * m.q + m.sx; Z = z + nz * m.q + m.sz; const vk = v * m.k, geht = Math.hypot(vk, m.qv); m.df += (geht - vk) * dt; const zs = geht < .22 ? 1 : 0; m.steh = klemm(0, 1, m.steh + (zs - m.steh > 0 ? dt * 3.2 : zs - m.steh < 0 ? -dt * 3.2 : 0));
    // Blick folgt dem wirklichen Weg; wer steht und gemeint ist, dreht sich um
    const zw = m.steh > .5 && m.dreh > 0 && L.hier && Math.abs(L.rel) > .5 ? L.hin : geht > .25 ? w0 - klemm(-.95, .95, Math.atan2(m.qv, Math.max(.05, vk))) : m.steh > .5 ? m.w : w0, dw = winkel(zw - m.w) * (1 - Math.exp(-dt * (m.steh > .5 ? 3 : 5))), dg = klemm(-dt * 3.4, dt * 3.4, dw); m.w = winkel(m.w + dg); m.tr = zu(m.tr, m.steh > .5 ? klemm(0, .6, Math.abs(dg) / dt * .45) : 0, 1 - Math.exp(-dt * 8));
    m.X = X; m.Z = Z; neu.push({ x: X + nx * mitte, z: Z + nz * mitte, vx: ux * vk + nx * m.qv, vz: uz * vk + nz * m.qv, y, wer: m, dick }); return m; }

  /** Wer steht oder sitzt. p: { x, z, a } der angestammte Platz. frei: darf Gesten machen */
  function steher(m, x, z, y, a, dt) {
    if (m.w === null) m.w = a; const X = x + m.sx, Z = z + m.sz, L = leib(m, X, Z, y, m.w, dt); m.halt -= dt; m.X = X; m.Z = Z; m.geh = m.geh || 0; if (dt <= 0) return m;
    if (m.sitzt) { m.w = a; return m; } const l = Math.hypot(m.sx, m.sz); let zw = a, wk = 0; if (m.halt > 0 && m.dreh > 0 && L.hier) zw = Math.abs(L.rel) > .5 ? L.hin : m.w; else if (l > .05 && m.halt <= 0 && !m.vx) { const s = Math.min(l, dt * .6); if (l > .25) zw = Math.atan2(m.sz, -m.sx); wk = 1; m.sx -= m.sx / l * s; m.sz -= m.sz / l * s; m.df += s; }
    const dg = klemm(-dt * 3, dt * 3, winkel(zw - m.w) * (1 - Math.exp(-dt * 3.5))); m.w = winkel(m.w + dg); m.tr = zu(m.tr, Math.max(wk * .8, klemm(0, .6, Math.abs(dg) / dt * .45)), 1 - Math.exp(-dt * 7)); m.df += Math.abs(dg) * .22; neu.push({ x: X, z: Z, vx: 0, vz: 0, y, wer: m, dick: 0 }); return m; }

  /** Ansprechen. lage: { stunde, regen, eilig, telefon, kind } */
  function gruesse(m, lage) { wieOft++; const l = m.wut > .3 ? 'verzeih' : lage.kind ? 'chind' : lage.telefon ? 'telefon' : lage.eilig ? 'eilig' : m.sitzt ? 'sitzt' : lage.regen ? 'räge' : lage.stunde < 10 && lage.stunde > 4 ? 'morge' : lage.stunde >= 18 || lage.stunde <= 4 ? 'abig' : 'gruezi'; if (l === 'verzeih') { m.wut = 0; m.danach = null; } m.schau = 4; m.dreh = 3.5; m.takt = 9; m.halt = Math.max(m.halt, lage.eilig ? .9 : 3); m.spaeter = [.25, l === 'verzeih' ? 'nicken' : lage.eilig ? 'schulter' : eins(['winken', 'nicken', 'winken']), null]; sag(m, l, .5); }
  /** Stehendes Fahrzeug als Hindernis für dieses Bild: drei Kreise längs */
  const ding = (wer, x, y, z, dx, dz) => { for (const u of [-1.5, 0, 1.5]) da.push({ x: x + dx * u, z: z + dz * u, vx: 0, vz: 0, y, wer, dick: .42 }); };
  return { ding, ich, person, beginne, geher, steher, gruesse, geste, prall() { const p = ich.prall; ich.prall = null; return p; }, get da() { return neu; } };
}
