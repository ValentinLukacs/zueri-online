// Türen mit der Hand: zur Falle gehen, drücken, aufstossen und hineingehen, von innen ziehen, zudrücken. Die Figur läuft dabei über den Spielkern
// wie sonst auch, hier entstehen nur Richtung, Griffpunkt und Türwinkel. Wer abdreht oder nochmals E drückt, bricht ab, die Türe macht allein weiter.
// Örtliches System der Türe wie in flur.js: +x zur Strasse, −x ins Haus.
import { FALLE } from './flur.js';
const klemm = (a, b, x) => Math.max(a, Math.min(b, x)), weich = u => { u = klemm(0, 1, u); return u * u * (3 - 2 * u); }, ARM = .62;

/** w: { fig, pos, tuer(), ton(name, q, spaet), zu(q) abgeschlossen } */
export function tuergang(w) {
  const { fig, pos } = w, s = fig.s; let g = null; const v = { x: 0, z: 0 }, o = { x: 0, z: 0 }; const fass = { x: 0, y: 0, z: 0, k: 0, hand: 1, bk: .05, knie: 0 };
  const los = (q, art, mehr) => { g = { q, art, ph: 'hin', t: 0, k: 0, ...mehr }; s.fass = [fass]; s.akt = null; s.durch = (x, z) => { const [a, b] = w.tuer().lokal(q, x, z); return a > .15 && a < 1.3 && Math.abs(b) < 1.6; }; /* die Wand neben der Türe drückt die Kamera nicht an den Rücken */ fass.hand = 1; return true; };
  const ende = () => { const z = w.tuer().offen; if (z) { z.hand = false; if (g && g.art === 'auf' && (g.ph === 'hin' || g.ph === 'druck') && z.q === g.q && z.w < .05) z.soll = 0; } if (g) g.ph = 'aus'; s.halten = false; };
  /** Platz zum Zudrücken: eine Armlänge neben der Falle, auf der Seite, wo man steht */
  const neben = (T, q, fx, fz) => { const [X, Z] = T.lokal(q, fx, fz), [x, zz] = T.lokal(q, o.x, o.z), dx = Math.min(x, X - .1) - X, dz = zz * .3 - Z, d = Math.hypot(dx, dz) || 1; return [X + dx / d * .4, Z + dz / d * .4]; };
  return {
    /** Die Figur steht bis zu 30 cm näher an der Türe als ihre Kollision, sonst käme der Arm nicht an die Falle */ versatz: v,
    /** Blickrichtung, damit man durch die Öffnung sieht, was geschieht; null: passt schon */
    blick(yaw) { if (!g || g.ph === 'aus' || g.art === 'zu' || g.art === 'laden') return null; const c = Math.cos(g.q[3]), e = -Math.sin(g.q[3]), i = g.art === 'innen', z = i ? Math.atan2(-c, -e) : Math.atan2(c, e), w = Math.atan2(Math.sin(z - yaw), Math.cos(z - yaw)), r = i ? .7 : .12; return Math.abs(w) < r ? null : yaw + w - Math.sign(w) * r; },
    get an() { return g && g.ph !== 'aus' ? g : null; },
    /** q Haustüre; art: 'auf' von der Strasse, 'innen' von innen öffnen, 'zu' schliessen, 'laden' nur bis zum Griff; fertig: was dann geschieht */
    beginne(q, art, fertig) { if (s.ego || s.sitz || s.traegt === 'kopf') return false; if (g && g.ph !== 'aus') { ende(); return false; } const r = los(q, art, { fertig }); if (art === 'auf') { const T = w.tuer(); if (T.offen?.q !== q) g.zu = !T.auf(q); const z = T.offen; if (!g.zu && z) { z.soll = 1; z.hand = true; } } return r; }, // die Öffnung ist schon da, das Blatt noch zu: so kommt man bis an die Schwelle
    aus() { if (!g) return; ende(); g = null; s.fass = null; s.durch = null; v.x = v.z = 0; },
    /** Gibt die Laufrichtung [x, z] zurück, solange die Figur geführt wird, sonst null. ein: eigene Eingabe [x, z] */
    schritt(dt, ein) {
      if (!g) return null; const T = w.tuer(), { q } = g, z = T.offen?.q === q ? T.offen : null, [lx, lz] = T.lokal(q, pos.x, pos.z), innen = lx < -.1, an = FALLE[q[4]][3]; if (Math.abs(lx) > 4 || Math.abs(lz) > 4) { this.aus(); return null; } g.t += dt; let weg = null, vx = 0, vz = 0; o.x = pos.x + v.x; o.z = pos.z + v.z;
      const zu = (x, zz, tempo) => { const [X, Z] = T.ort(q, x, zz), dx = X - pos.x, dz = Z - pos.z, d = Math.hypot(dx, dz), v = Math.min(tempo, d * 5); return d > .02 ? [dx / d * v, dz / d * v, d] : [0, 0, d]; }, schau = (x, zz) => { const [X, Z] = T.ort(q, x, zz); s.halten = true; s.dahin = Math.atan2(-(Z - pos.z), X - pos.x); };
      if (g.ph !== 'aus') { // eigene Eingabe quer oder zurück heisst: ich will etwas anderes. Geradeaus gedrückt halten darf man
        const l = Math.hypot(...ein); if (l < .3) g.frei = true; if (l > .4) { const [X, Z] = T.lokal(q, q[0] + ein[0] / l, q[2] + ein[1] / l), vor = (g.art === 'innen' ? 1 : -1) * X; if ((g.frei || vor < -.3) && (vor < .5 || g.ph === 'durch' && z?.w > .6) || Math.abs(Z) > .8 && g.frei) ende(); } }
      let soll = 0; const [fx, fy, fz] = T.falle(q, z ? z.w : 0, innen);
      if (g.ph === 'hin') {
        const ziel = g.art === 'innen' ? [-.5, an > 0 ? -.52 : -.24] : g.art === 'zu' ? neben(T, q, fx, fz) : [.60, an > 0 ? -.13 : .14]; weg = zu(...ziel, .9); { const [X, Z] = T.ort(q, ...ziel); if (weg[2] < .34) { vx = X - pos.x; vz = Z - pos.z; } weg[2] = Math.hypot(X - o.x, Z - o.z); } const nah = Math.hypot(fx - o.x, fz - o.z); schau(g.art === 'zu' ? T.lokal(q, fx, fz)[0] : g.art === 'innen' ? .2 : -1, g.art === 'zu' ? T.lokal(q, fx, fz)[1] : ziel[1]); if (g.art === 'zu') s.dahin += .3; soll = nah < .95 ? 1 : 0;
        if (weg[2] < .07 && g.k > .9 || g.t > (g.art === 'zu' ? .8 : 1.5)) { g.ph = 'druck'; g.t = 0; w.ton('tuer_riegel', q, 0); } if (weg[2] < .05) weg = [0, 0];
      } else if (g.ph === 'druck') { soll = 1; weg = [0, 0]; vx = v.x; vz = v.z; if (g.art !== 'zu') schau(g.art === 'innen' ? .2 : -1, T.lokal(q, o.x, o.z)[1]);
        if (g.t > .16) { const r = g.art === 'auf' ? g.zu ? w.zu(q) || 'zu' : w.ton('tuer_auf', q, .05) : g.fertig?.(g); if (r === 'zu') { g.ph = 'ruettelt'; g.t = 0; } else if (g.art === 'laden') { ende(); } else { const o = T.offen; if (!o || o.q !== q) { ende(); } else { o.hand = true; o.warte = 0; g.ph = 'durch'; g.t = 0; g.w0 = o.w; } } }
      } else if (g.ph === 'ruettelt') { soll = g.t < .55 ? 1 : 0; weg = [0, 0]; if (soll) { vx = v.x; vz = v.z; } schau(-1, lz); if (g.t > .7) ende();
      } else if (g.ph === 'durch') {
        if (g.t < .25) { vx = v.x; vz = v.z; } if (!z) ende(); else if (g.art === 'auf') { z.w = Math.max(z.w, weich(g.t / 1.05)); soll = z.w < .72 ? 1 : 0; weg = g.t > .08 ? zu(-1.15, an > 0 ? -.16 : 0, .95) : [0, 0]; schau(-3, 0); if (lx < -1.05 || g.t > 2 || g.t > 1.1 && lx > .25) { z.w = 1; ende(); } }
        else if (g.art === 'innen') { z.w = Math.max(z.w, weich(g.t / 1.0)); soll = z.w < .6 ? 1 : 0; weg = [0, 0]; vx = v.x; vz = v.z; if (g.t > 1.0) { z.w = 1; ende(); } else schau(.2, T.lokal(q, o.x, o.z)[1]); }
        else { z.w = g.w0 * (1 - weich(g.t / .7)); soll = z.w > .08 ? 1 : 0; weg = [0, 0]; vx = v.x; vz = v.z; { const [X, Z] = T.lokal(q, fx, fz); schau(X, Z); s.dahin += .3; } if (g.t > .72) { z.w = 0; ende(); } } }
      // Hand: nur so weit, wie der Arm reicht
      { const l = Math.hypot(vx - v.x, vz - v.z), m = Math.min(1, dt * .8 / (l || 1)); v.x += (vx - v.x) * m; v.z += (vz - v.z) * m; o.x = pos.x + v.x; o.z = pos.z + v.z; const a = s.a, sx = o.x + Math.sin(a) * .19, sz = o.z + Math.cos(a) * .19, d = Math.hypot(fx - sx, fy - (Math.abs(s.ort.y - pos.y + 1.7) < 1.2 ? s.ort.y : pos.y - 1.7) - fig.gross() * .82, fz - sz); if (d > ARM + (g.ph === 'hin' ? .14 : .09)) soll = 0; g.d = d; }
      g.k = klemm(0, 1, g.k + klemm(-dt / .28, dt / .24, soll - g.k)); fass.k = weich(g.k); { const dx = fx - o.x, dz = fz - o.z, d = Math.hypot(dx, dz) || 1, r = g.ph === 'ruettelt' ? Math.sin(g.t * 38) * .012 : 0; fass.x = fx - dx / d * (.075 + r); fass.y = fy + .035 - (g.ph === 'druck' ? .03 : 0); fass.z = fz - dz / d * (.075 + r); }
      if (g.ph === 'aus') { if (g.k <= 0 && Math.hypot(v.x, v.z) < .01) { g = null; v.x = v.z = 0; s.fass = null; s.durch = null; } return null; } return weg;
    }
  };
}

/** Trittstufen vor den Haustüren: Höhe der Stufe unter (x, z) oder null. listen: [[x, y, z, Winkel], …] je Gebiet, es dürfen welche dazukommen */
export function stufen(listen) {
  const F = new Map(), N = new Map(), key = (i, j) => i * 65536 + j; let n = 0; // F: Stufen je Feld von 2 m, N: samt Nachbarfeldern, leer meist null
  const um = (i, j) => { const l = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) l.push(...F.get(key(i + a, j + b)) || []); return l.length ? l : null; };
  return (x, z, y) => {
    while (n < listen.length) { N.clear(); for (const q of listen[n++] || []) { const k = key(Math.floor(q[0] / 2), Math.floor(q[2] / 2)); F.get(k)?.push(q) ?? F.set(k, [q]); } }
    const i = Math.floor(x / 2), j = Math.floor(z / 2), k = key(i, j); let l = N.get(k); if (l === undefined) { if (N.size > 4000) N.clear(); N.set(k, l = um(i, j)); } if (!l) return null;
    let h = null; for (const q of l) { const c = Math.cos(q[3]), s = Math.sin(q[3]), dx = x - q[0], dz = z - q[2], lx = c * dx - s * dz, lz = s * dx + c * dz; if (lx > -.34 && lx < .41 && Math.abs(lz) < .76 && q[1] < y + 1.1 && q[1] > (h ?? y - .6)) h = q[1]; } return h;
  };
}
