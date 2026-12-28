// Stimmen und Geräusche der Tiere und Szenen (Paket 71), aus Schwingungen gebaut, leise und örtlich. Keine Aufnahmen.
export function tierton(ctx, sum, panner) {
  let rausch = null; const R = () => { if (rausch) return rausch; const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return rausch = b; };
  const kurve = (p, t0, l) => { p.setValueAtTime(l[0][1], t0); for (const [t, v] of l.slice(1)) p.linearRampToValueAtTime(v, t0 + t); };
  /** Rauschen durch ein Band, Lautstärke nach Kurve */
  const hauch = (z, t0, dauer, f, q, l, ab = Math.random()) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = R(); s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; kurve(g.gain, t0, l); s.connect(b); b.connect(g); g.connect(z); s.start(t0, ab); s.stop(t0 + dauer); return b; };
  const ton = (z, t0, dauer, art, f, l) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = art; kurve(o.frequency, t0, f); kurve(g.gain, t0, l); o.connect(g); g.connect(z); o.start(t0); o.stop(t0 + dauer); return g; };
  /** Stimme mit zwei wandernden Formanten */
  const stimme = (z, t0, dauer, f, formen, laut) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; kurve(o.frequency, t0, f); kurve(g.gain, t0, laut); for (const [q, st, l] of formen) { const b = ctx.createBiquadFilter(), h = ctx.createGain(); b.type = 'bandpass'; b.Q.value = q; h.gain.value = st; kurve(b.frequency, t0, l); o.connect(b); b.connect(h); h.connect(g); } g.connect(z); o.start(t0); o.stop(t0 + dauer); };
  const ART = {
    flattern(z, t, h = 1) { for (let i = 0; i < 7; i++) { const a = t + i * .062 / h * (1 + i * .05), s = .20 * (1 - i / 8); hauch(z, a, .06, 900 * h, .7, [[0, 0], [.008, s], [.045, 0]], i * .2); } },
    taube(z, t) { for (const [a, d, f] of [[0, .22, 265], [.27, .55, 300], [.86, .30, 262]]) ton(z, t + a, d + .05, 'sine', [[0, f * .92], [d * .4, f * 1.06], [d, f * .9]], [[0, 0], [.05, .085], [d * .7, .07], [d, 0]]); },
    spatz(z, t) { const n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) { const a = t + i * (.13 + Math.random() * .07), f = 3500 + Math.random() * 900; ton(z, a, .09, 'triangle', [[0, f], [.02, f * 1.28], [.06, f * .82]], [[0, 0], [.008, .035], [.05, .022], [.075, 0]]); } },
    kraehe(z, t) { const n = 2 + Math.floor(Math.random() * 2); for (let i = 0; i < n; i++) { const a = t + i * .46; stimme(z, a, .36, [[0, 330], [.06, 400], [.30, 310]], [[4, 1, [[0, 1150], [.1, 1450], [.3, 1100]]], [6, .5, [[0, 2300], [.3, 2100]]]], [[0, 0], [.03, .16], [.22, .13], [.33, 0]]); hauch(z, a, .34, 1500, 1.4, [[0, 0], [.03, .09], [.24, .06], [.33, 0]]); } },
    miau(z, t) { const k = .94 + Math.random() * .14; stimme(z, t, .85, [[0, 480 * k], [.18, 660 * k], [.45, 620 * k], [.8, 430 * k]], [[7, 1, [[0, 700], [.25, 1350], [.55, 1200], [.8, 650]]], [9, .6, [[0, 2500], [.25, 2300], [.55, 1700], [.8, 1200]]]], [[0, 0], [.09, .10], [.45, .12], [.8, 0]]); },
    schnurr(z, t) { for (const [a, d, f] of [[0, .95, 95], [1.0, .85, 80]]) for (let i = 0; i < d * 25; i++) hauch(z, t + a + i * .04, .03, f * 2.4, 1.1, [[0, 0], [.006, .20 * Math.sin((i + 1) / (d * 25 + 1) * 3.14)], [.028, 0]], i * .037 % 1); },
    fauch(z, t) { hauch(z, t, .5, 4200, .7, [[0, 0], [.05, .07], [.25, .05], [.48, 0]]); },
    kugel(z, t) { hauch(z, t, .12, 180, 1, [[0, 0], [.004, .5], [.11, 0]]); hauch(z, t + .05, .8, 520, .8, [[0, 0], [.05, .05], [.7, 0]]); if (Math.random() < .35) for (const [f, l] of [[2140, .06], [4980, .03]]) ton(z, t + .62, .12, 'sine', [[0, f], [.1, f]], [[0, 0], [.002, l], [.1, 0]]); },
    klack(z, t) { hauch(z, t, .05, 1700, 2, [[0, 0], [.002, .16], [.04, 0]]); hauch(z, t, .07, 420, 2, [[0, 0], [.002, .14], [.06, 0]]); } };
  const REF = { taube: 3, spatz: 4, kraehe: 9, miau: 3, schnurr: 1.2, flattern: 3.5, fauch: 2, kugel: 4, klack: 1.6 }; let offen = 0;
  return (art, x, y, z, h) => { if (!ART[art] || offen > 7) return; const p = panner(x, y, z, REF[art], 400, false); p.connect(sum); offen++; ART[art](p, ctx.currentTime + .01, h); setTimeout(() => { offen--; p.disconnect(); }, 2600); };
}
