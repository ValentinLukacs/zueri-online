// Kreise und Quartiere im Bild: Einblendung beim Betreten, Grenzen auf der Karte, Übersicht der ganzen Stadt, Tafeln am Kartenrand, Stempelkästen.
// Regeln und Zahlen dazu stehen in quartier.js, Lage und Grenzen in data/quartiere.txt (kreise/bau.py).
import * as THREE from 'three';
import { quartierBei, kreisVon, nameVon, SATZ, ladePass, stempeln, voll, ZIEL } from './quartier.js';
/** Mehrere Geometrien zu einer, ohne Index; Farben und Bildlage nur, wenn alle sie haben */
function mergeGeometries(l) { l = l.map(g => g.index ? g.toNonIndexed() : g); const o = new THREE.BufferGeometry(); for (const [n, k] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) { if (!l.every(g => g.attributes[n])) continue; const a = new Float32Array(l.reduce((s, g) => s + g.attributes[n].count, 0) * k); let i = 0; for (const g of l) { a.set(g.attributes[n].array, i); i += g.attributes[n].array.length; } o.setAttribute(n, new THREE.BufferAttribute(a, k)); } return o; }
const $ = id => document.getElementById(id), SCHRIFT = '"Archivo Narrow",Arial';
// Je Kreis ein Ton für Karte und Stempel, gedämpft und paarweise unterscheidbar
export const TON = { 1: '#e8b04a', 2: '#5fae8e', 3: '#a58ad0', 4: '#e0705c', 5: '#4fa3d1', 6: '#c7c25a', 7: '#7fb86a', 8: '#e594ae', 9: '#8a9bb0', 10: '#b98a5e', 11: '#6f8fc9', 12: '#9a9a86' };

export function viertel({ daten: D, scene, W, H, pos, cam, ctl, U, block, setzeBlock, groundAt, ton, hinweis, fz, volk, mobil, rand = () => false }) {
  const SPIEL = new Set(Object.keys(D.name).map(q => kreisVon(+q)));
  let pass = ladePass(null); try { pass = ladePass(JSON.parse(localStorage.getItem('quartierpass') || 'null')); } catch { }
  const merke = () => { try { localStorage.setItem('quartierpass', JSON.stringify(pass)); } catch { } };

  // ---------- Tafeln am Kartenrand. Blaues Email wie die Strassenschilder, ein Bild für alle
  const T = D.tafeln, SP = 4, ZE = Math.ceil(T.length / SP), TW = 512, TH = 256, cv = document.createElement('canvas'); cv.width = SP * TW; cv.height = ZE * TH; const x = cv.getContext('2d');
  T.forEach((t, i) => { const X = i % SP * TW, Y = Math.floor(i / SP) * TH, [q1, q2] = [t[5], t[6]]; x.fillStyle = '#12329b'; x.fillRect(X, Y, TW, TH); x.strokeStyle = '#fff'; x.lineWidth = 7; x.strokeRect(X + 11, Y + 11, TW - 22, TH - 22); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'center';
    x.beginPath(); x.arc(X + 92, Y + 96, 56, 0, 7); x.fill(); x.fillStyle = '#12329b'; x.font = `700 84px ${SCHRIFT}`; x.fillText(kreisVon(q1[0]), X + 92, Y + 101); x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = `700 36px ${SCHRIFT}`; x.fillText("Da gaht's wiiter", X + 170, Y + 56); let g = 64; do x.font = `700 ${g}px ${SCHRIFT}`; while (x.measureText(q1[1]).width > 310 && --g > 30); x.fillText(q1[1], X + 170, Y + 108);
    x.fillRect(X + 34, Y + 166, TW - 68, 3); x.font = `700 32px ${SCHRIFT}`; const u = q2 ? `Danach Kreis ${kreisVon(q2[0])}, ${q2[1]}` : t[4]; x.fillText(u, X + 36, Y + 204, TW - 72); });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true;
  const kasten = (b, h, t, X, Y, Z) => new THREE.BoxGeometry(b, h, t).translate(X, Y, Z), rohr = (r, h, X, Y, Z) => new THREE.CylinderGeometry(r, r, h, 12).translate(X, Y + h / 2, Z), farbe = (g, c) => { const f = new THREE.Color(c), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = f.r; a[i + 1] = f.g; a[i + 2] = f.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const setze = (g, x, y, z, a) => g.rotateY(a).translate(x, y, z), eisen = [], schilder = [];
  const BR = 1.5, HO = .75;
  T.forEach((t, i) => { const [X, Y, Z, a] = t; eisen.push(setze(mergeGeometries([farbe(rohr(.038, 2.95, -.62, -.1, -.035), '#7d8489'), farbe(rohr(.038, 2.95, .62, -.1, -.035), '#7d8489'), farbe(kasten(BR + .03, HO + .03, .03, 0, 2.42, .005), '#c9cdd0')]), X, Y, Z, a));
    const p = new THREE.PlaneGeometry(BR, HO).translate(0, 2.42, .022), uv = p.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, (i % SP + uv.getX(k)) / SP, 1 - (Math.floor(i / SP) + 1 - uv.getY(k)) / ZE); schilder.push(setze(p, X, Y, Z, a)); });
  const matS = new THREE.MeshStandardMaterial({ map: tex, roughness: .32, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0 }), sm = new THREE.Mesh(mergeGeometries(schilder), matS); scene.add(sm);

  // ---------- Stempelkästen: gusseiserner Pfosten, Kasten in der Farbe des Kreises, Stempelkissen unter dem Klappdeckel
  D.stempel.forEach(([q, X, Y, Z, a]) => { const c = TON[kreisVon(q)], g = [farbe(rohr(.15, .06, 0, 0, 0), '#2b2f33'), farbe(rohr(.045, .92, 0, 0, 0), '#2b2f33'), farbe(rohr(.075, .05, 0, .86, 0), '#2b2f33'), farbe(kasten(.40, .22, .30, 0, 1.03, 0), c), farbe(kasten(.44, .035, .34, 0, 1.16, 0).rotateX(0), '#f3efe4'), farbe(rohr(.022, .09, 0, 1.17, 0), '#2b2f33'), farbe(new THREE.SphereGeometry(.05, 14, 10).translate(0, 1.29, 0), '#8c2f2a'), farbe(kasten(.26, .10, .006, 0, 1.03, .152), '#f3efe4')]; eisen.push(setze(mergeGeometries(g.map(k => k.index ? k.toNonIndexed() : k)), X, Y, Z, a)); });
  const em = new THREE.Mesh(mergeGeometries(eisen.map(g => g.index ? g.toNonIndexed() : g)), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .15 })); em.castShadow = em.receiveShadow = true; scene.add(em);

  // ---------- Einblendung
  const ban = $('viertel'), klein = $('kreis'); let jetzt = 0, kandidat = 0, seit = 0, weg = 0, randT = 0;
  const zeige = q => { if (document.querySelector('.fertig:not([hidden]):not(.weg)')) return; ban.innerHTML = `<small>Kreis ${kreisVon(q)}</small><b></b>`; ban.lastChild.textContent = nameVon(q); if (q === 21) { const i = document.createElement('i'); i.textContent = 'Wollihood'; ban.append(i); } ban.style.setProperty('--k', TON[kreisVon(q)]); ban.classList.add('an'); weg = 4.2; };
  function step(dt) {
    matS.emissiveIntensity = .16 * U.uNight.value; const p = ctl.fly ? cam.position : pos, q = quartierBei(p.x, p.z); if (weg > 0 && (weg -= dt) <= 0) ban.classList.remove('an');
    if (q !== kandidat) { kandidat = q; seit = 0; } else seit += dt; if (q !== jetzt && seit > (jetzt ? 1.2 : 0)) { jetzt = q; klein.textContent = q ? `Kreis ${kreisVon(q)}, ${q === 21 ? 'Wollihood' : nameVon(q)}` : 'Zürichsee'; klein.style.setProperty('--k', q ? TON[kreisVon(q)] : '#4f9cc9'); if (q && !ctl.fly && !ctl.menu) zeige(q); }
    if ((randT -= dt) < 0 && !ctl.fly && !ctl.menu && (rand(p) || p.z < H / 2 - 20 && (p.x > W / 2 - 9 || p.x < 9 - W / 2 && p.x > -W / 2 && p.z < 512) || p.z < 9 - H / 2)) { randT = 45; let b = null, bd = 160; for (const t of T) { const d = Math.hypot(t[0] - p.x, t[2] - p.z); if (d < bd) { bd = d; b = t; } } const z = b && (b[6] || b[5]); if (rand(p)) hinweis('Hier hört das Quartier auf. Weiter südlich und westlich geht es später weiter.', 6); else if (z) hinweis(`Hier hört die Stadt noch auf. Später geht es weiter in den Kreis ${kreisVon(z[0])}, ${z[1]}`, 6); }
  }

  // ---------- Quartierpass
  let vor = null;
  function nah() { vor = null; if (ctl.fly || ctl.menu || fz()?.an) return null; for (const s of D.stempel) if (Math.hypot(s[1] - pos.x, s[3] - pos.z) < 1.7 && Math.abs(s[2] + 1.7 - pos.y) < 2) { vor = s; return { was: pass.da.includes(s[0]) ? 'Schon gestempelt' : 'Stempeln', vor: s }; } return null; }
  function tun() { if (!nah()) return false; const q = vor[0], neu = stempeln(pass, q), schon = neu === pass; pass = neu; merke(); if (!schon) { ton()?.einmal('ladentuer', { x: vor[1], y: vor[2] + 1, z: vor[3], ref: 3, g: .4 }); ton()?.stempel?.(); } karte(q, !schon); if (!schon && voll(pass)) belohnt(true); return true; }
  const blatt = $('stempel'); let bt = 0;
  function karte(q, neu) { blatt.innerHTML = `<div class="ab" style="--k:${TON[kreisVon(q)]}"><i>${kreisVon(q)}</i><b></b><small>Zürich</small></div><p></p><span>${pass.da.length} von ${ZIEL} Quartieren</span>`; blatt.querySelector('b').textContent = nameVon(q); blatt.querySelector('p').textContent = SATZ[q]; blatt.classList.toggle('neu', neu); blatt.hidden = false; clearTimeout(bt); bt = setTimeout(() => blatt.hidden = true, voll(pass) && neu ? 11000 : 8000); if (voll(pass) && neu) blatt.querySelector('span').textContent = 'Pass voll! Am Limmatquai steht jetzt dein blaues Züri-Velo'; }
  /** Pfosten und Kästen fest machen, sobald die feine Kollision da ist */
  function hindernisse() { const zu = (x, z) => { const k = Math.floor((H / 2 - z) * 2) * W * 2 + Math.floor((x + W / 2) * 2); if (k >= 0 && k < block.length) { block[k] = 255; setzeBlock(k, 255); } }; for (const s of D.stempel) zu(s[1], s[3]); for (const t of T) for (const v of [-.62, .62]) zu(t[0] + Math.cos(t[3]) * v, t[2] - Math.sin(t[3]) * v); }
  let velo = null; function belohnt() { if (velo || !voll(pass)) return; const f = fz(); if (f) for (const [x, z, a] of [[87.2, 220, 1.95], [84.2, 211.5, 1.95], [88.4, 223, 1.95]]) if (velo = f.stelle('velo', x, z, a, [1])) { volk().neuZeichnen(); break; } }

  // ---------- Karte
  const zug = (c, l, ab) => { c.beginPath(); for (let i = ab; i < l.length; i += 2) i > ab ? c.lineTo(l[i], l[i + 1]) : c.moveTo(l[i], l[i + 1]); c.stroke(); };
  function grenzen(c, s, gross) { c.lineCap = 'round'; c.lineJoin = 'round'; for (const l of D.linien) { const k = l[0]; c.setLineDash(k ? [] : [9 / s, 9 / s]); c.strokeStyle = '#0b1a2bb0'; c.lineWidth = (k ? 7 : 4) / s; zug(c, l, 1); c.strokeStyle = k ? '#ffe2b8' : '#ffe2b8b0'; c.lineWidth = (k ? 3.4 : 2) / s; zug(c, l, 1); } c.setLineDash([]);
    for (const [q, X, Y, Z] of D.stempel) { const da = pass.da.includes(q), r = (gross ? 13 : 9) / s; c.fillStyle = da ? TON[kreisVon(q)] : '#f3efe4'; c.strokeStyle = '#0b1a2b'; c.lineWidth = 3 / s; c.beginPath(); c.rect(X - r, Z - r, 2 * r, 2 * r); c.fill(); c.stroke(); if (da && gross) { c.strokeStyle = '#0b1a2b'; c.lineWidth = 4; c.beginPath(); c.moveTo(X - 6, Z); c.lineTo(X - 1, Z + 6); c.lineTo(X + 7, Z - 6); c.stroke(); } } }
  function namen(c) { c.textAlign = 'center'; c.textBaseline = 'middle'; for (const q in D.mitte) { const [X, Z, ha] = D.mitte[q], k = kreisVon(q), g = ha > 25 ? 44 : 30; if (ha < 1) continue; c.font = `700 ${g}px ${SCHRIFT}`; c.lineWidth = 9; c.strokeStyle = '#0b1a2b'; c.fillStyle = TON[k]; const t = nameVon(q).toUpperCase(); c.strokeText(t, X, Z); c.fillText(t, X, Z); if (+q === 21) { c.font = `700 ${g * 1.3}px ${SCHRIFT}`; c.fillStyle = '#ffd23c'; c.strokeText('«Wollihood»', X, Z - g * 1.15); c.fillText('«Wollihood»', X, Z - g * 1.15); } c.font = `700 ${Math.round(g * .62)}px ${SCHRIFT}`; c.strokeText('Kreis ' + k, X, Z + g * .84); c.fillStyle = '#fff'; c.fillText('Kreis ' + k, X, Z + g * .84); } }
  /** Übersicht: alle zwölf Kreise, hell, was man schon betreten kann */
  function stadt(cv) { const w = cv.width = 900, h = cv.height = 900, c = cv.getContext('2d'); let a = 1e9, b = 1e9, e = -1e9, f = -1e9; for (const s of D.stadt) for (let i = 0; i < s[4].length; i += 2) { a = Math.min(a, s[4][i]); e = Math.max(e, s[4][i]); b = Math.min(b, s[4][i + 1]); f = Math.max(f, s[4][i + 1]); } const m = Math.min(w / (e - a), h / (f - b)) * .97, X = v => (v - (a + e) / 2) * m + w / 2, Z = v => (v - (b + f) / 2) * m + h / 2; c.lineJoin = 'round';
    const pfad = l => { c.beginPath(); for (let i = 0; i < l.length; i += 2) i ? c.lineTo(X(l[i]), Z(l[i + 1])) : c.moveTo(X(l[i]), Z(l[i + 1])); c.closePath(); };
    for (const s of D.stadt) { pfad(s[4]); c.fillStyle = TON[s[0]]; c.globalAlpha = SPIEL.has(s[0]) ? .42 : .16; c.fill(); c.globalAlpha = 1; c.strokeStyle = '#0b1a2b'; c.lineWidth = 4; c.stroke(); }
    const F = [[-W / 2, -H / 2, W, H], ...rand.box ? [rand.box] : []]; c.save(); c.beginPath(); for (const f of F) c.rect(X(f[0]), Z(f[1]), f[2] * m, f[3] * m); c.clip(); for (const s of D.stadt) { pfad(s[4]); c.fillStyle = TON[s[0]]; c.fill(); c.lineWidth = 2; c.stroke(); } c.restore(); c.strokeStyle = '#fff'; c.lineWidth = 3; for (const f of F) c.strokeRect(X(f[0]), Z(f[1]), f[2] * m, f[3] * m);
    c.textAlign = 'center'; c.textBaseline = 'middle'; for (const s of D.stadt) { const x_ = X(s[2]), y_ = Z(s[3]) + (s[0] === 1 ? 0 : 0), an = SPIEL.has(s[0]); c.font = `700 ${an ? 40 : 34}px ${SCHRIFT}`; c.lineWidth = 7; c.strokeStyle = '#0b1a2b'; c.fillStyle = an ? '#fff' : '#b9c4d2'; c.strokeText(s[0], x_, y_); c.fillText(s[0], x_, y_); if (s[0] === 1) continue; c.font = `500 22px ${SCHRIFT}`; const n = s[1].split(', ')[0]; c.lineWidth = 5; c.strokeText(n, x_, y_ + 29); c.fillText(n, x_, y_ + 29); }
    const p = ctl.fly ? cam.position : pos; c.fillStyle = '#ff4a3c'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(X(p.x), Z(p.z), 8, 0, 7); c.fill(); c.stroke(); }
  return { hindernisse, step, nah, tun, grenzen, namen, stadt, belohnt, get pass() { return pass; }, set pass(v) { pass = ladePass(v); }, get jetzt() { return jetzt; }, zeige, T };
}
