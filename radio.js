// Radio im Auto und auf dem Handy. Vier Sender mit eigener Musik (scripts/radio.py). Jeder Sender läuft auf einer gemeinsamen Uhr weiter,
// auch wenn man ihn nicht hört: Wer umschaltet und zurückkommt, ist mitten im Stück. Musikdateien laden erst, wenn der Sender gewählt ist.
const $ = id => document.getElementById(id);
export const SENDER = [
  { id: 'limmat', name: 'Limmat FM', art: 'Ruhig dem See entlang', farbe: '#8fd0c4', stuecke: [['nebel', 'Nebel am See', 77.3], ['siebni', 'Am Siebni a de Limmat', 81.9]],
    funk: ['Wassertemperatur Limmat: chalt.', 'Stau am Bellevue. Wer wartet, sieht den See.', 'Heute Abend: Sonnenuntergang, gratis, überall.'] },
  { id: 'staegeli', name: 'Radio Stägeli', art: 'Ländler und Schottisch', farbe: '#f0b24d', stuecke: [['staegeli', 'Cervelat am Üetli', 65.2], ['foehn', 'Föhn im Aazug', 69.5]],
    funk: ['Gruss an s Rösli in Wiedikon, zum 90.', 'De Znüni isch im Studio. Mir spieled wiiter.', 'Wunschkonzert: Es wünscht sich niemand Techno.'] },
  { id: 'nacht', name: 'Züri Nacht', art: 'Synthesizer für leere Strassen', farbe: '#e06bb0', stuecke: [['hardbrugg', 'Hardbrugg, zwei Uhr', 75.9], ['sbahn', 'Letschti S-Bahn', 73.3]],
    funk: ['Letzter Zug verpasst? Der erste fährt um fünf.', 'Die Stadt schläft. Du offenbar nicht.', 'Fenster runter, Musik aber bitte nicht zu laut.'] },
  { id: 'jazz', name: 'Niederdorf 88.8', art: 'Jazz aus dem Keller', farbe: '#7fa6ff', stuecke: [['nachtbus', 'Nachtbus Richtung Enge', 65.3]],
    funk: ['Eintritt frei, Applaus erwünscht.', 'Der Bassist sucht noch einen Parkplatz.', 'Live aus einem Keller, der offiziell keiner ist.'] }
];
const LUECKE = 1.2;

/** ton(): klang.js. farbig: Anzeige unten im Bild. im(): 'auto', 'handy' oder null, je nachdem wo man gerade hört */
export function radio({ ton, mobil, pad }) {
  let st = { s: 0, an: true, ohr: false }; try { const v = JSON.parse(localStorage.getItem('radio')); if (v && SENDER[v.s]) st = { s: v.s, an: v.an !== false, ohr: false }; } catch { }
  const merke = () => { try { localStorage.setItem('radio', JSON.stringify({ s: st.s, an: st.an })); } catch { } };
  const e = $('radio'), t = document.createElement('audio'), dateien = {}; let kette = null, ort = null, spielt = '', laedt = '', leiser = 0, zeig = 0, ansage = -1, fehler = '', letzt = '';
  t.preload = 'auto'; t.onended = () => { spielt = ''; };
  const hol = n => dateien[n] ||= fetch(`data/radio/${n}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => URL.createObjectURL(b)).catch(x => { delete dateien[n]; throw x; });
  /** Was der Sender jetzt spielt: Nummer des Stücks und Stelle darin */
  function jetzt(s = st.s) { const l = SENDER[s].stuecke, L = l.reduce((a, q) => a + q[2] + LUECKE, 0); let u = (Date.now() / 1000 + s * 31) % L; for (let i = 0; i < l.length; i++) { if (u < l[i][2] + LUECKE) return { i, u: Math.min(u, l[i][2]), q: l[i] }; u -= l[i][2] + LUECKE; } return { i: 0, u: 0, q: l[0] }; }
  function anschliessen() { const i = ton()?.info?.(); if (kette || !i?.ctx) return; const c = i.ctx, q = c.createMediaElementSource(t), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.value = 16000; g.gain.value = 0; q.connect(f); f.connect(g); g.connect(i.musik); kette = { c, f, g }; }
  const hoert = () => ort === 'auto' ? st.an : st.ohr;
  async function abspielen() { const j = jetzt(), n = j.q[0]; if (spielt === n || laedt === n || !t.paused && spielt || j.u > j.q[2] - .6) return; laedt = n; try { const u = await hol(n); if (laedt !== n || !hoert()) return; t.src = u; t.currentTime = jetzt().q[0] === n ? jetzt().u : 0; await t.play(); spielt = n; fehler = ''; } catch (x) { if (x.name !== 'AbortError') fehler = 'Kein Empfang'; await new Promise(r => setTimeout(r, 2500)); } finally { if (laedt === n) laedt = ''; } }
  function schreib(kurz) { const S = SENDER[st.s], an = hoert(), k = [st.s, an, ansage, fehler, jetzt().i, kurz, pad(), ort].join(); if (k === letzt) return; letzt = k; e.style.setProperty('--r', S.farbe); e.querySelector('b').textContent = an ? S.name : 'Radio aus'; e.querySelector('span').textContent = !an ? '' : fehler || jetzt().q[1]; const p = e.querySelector('p'); p.textContent = an && !kurz && ansage >= 0 ? S.funk[ansage % S.funk.length] : ''; p.hidden = !p.textContent; e.querySelector('kbd').textContent = pad() ? '◂ ▸' : 'R'; }
  /** Wechselt den Sender. Nach dem letzten kommt «aus», danach wieder der erste */
  function weiter(d = 1) { const n = SENDER.length + 1, i = ((hoert() ? st.s : n - 1) + d + n) % n; waehle(i < n - 1 ? i : -1); }
  function waehle(s) { if (s < 0) { ort === 'auto' ? st.an = false : st.ohr = false; } else { if (st.s !== s) spielt = ''; st.s = s; ort === 'auto' ? st.an = true : st.ohr = true; } ansage = Math.floor(Math.random() * 3); zeig = 7; merke(); rauschen(); schreib(false); }
  /** Kurzes Rauschen beim Umschalten */
  function rauschen() { anschliessen(); if (!kette) return; const { c } = kette, n = Math.floor(c.sampleRate * .22), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(i / n * Math.PI) * .5; const q = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.setValueAtTime(900, c.currentTime); f.frequency.exponentialRampToValueAtTime(3800, c.currentTime + .2); f.Q.value = 1.4; g.gain.value = .06; q.buffer = b; q.connect(f); f.connect(g); g.connect(ton().info().musik); q.start(); }
  e.onclick = () => { weiter(); e.blur(); };
  /** fz: gefahrenes Fahrzeug oder null. aussen: man schaut von hinten auf den Wagen. still: Menü oder Prüfung */
  function step(dt, { fz, aussen, still, rede }) {
    const neu = fz?.art === 'auto' ? 'auto' : null; if (neu !== ort) { const war = ort; ort = neu; if (ort === 'auto') { if (st.ohr) st.an = true; st.ohr = false; ansage = Math.floor(Math.random() * 3); zeig = 7; } else if (war === 'auto') zeig = 0; }
    const an = hoert(); if (zeig > 0) zeig -= dt; e.hidden = still || !(ort === 'auto' || zeig > 0); if (!e.hidden) { schreib(zeig <= 0); e.classList.toggle('kurz', zeig <= 0); }
    if (an && !still) { anschliessen(); if (kette && kette.c.state === 'running') abspielen(); }
    { const k = ton(); if (k) k.hoert = an && !t.paused && !still ? 1 : 0; } if (!kette) return; const w = kette.c.currentTime, soll = an ? (ort === 'auto' ? .72 : .6) * (rede ? .28 : 1) * (still ? .35 : 1) : 0; kette.g.gain.setTargetAtTime(soll, w, an ? .18 : .09); kette.f.frequency.setTargetAtTime(ort === 'auto' && aussen ? 7000 : 16000, w, .1);
    if (an) leiser = 0; else if ((leiser += dt) > .6 && !t.paused) { t.pause(); spielt = ''; }
  }
  return { step, weiter, waehle, SENDER, jetzt, get stand() { return { s: st.s, an: hoert(), ort, spielt, laedt, fehler, zeit: t.currentTime, laeuft: !t.paused }; }, kette: () => kette };
}
