// Was sieht man von hier? Die Karte ist vorberechnet (sicht/src/main.rs): je 24-m-Feld, auf dem eine Figur stehen kann, ein Bit für jedes 32-m-Feld der Stadt.
// tief = Boden und alles bis 2,8 m, hoch = Häuser, Bäume, Leuchten. Aus der Luft und an Orten ohne Eintrag gilt alles als sichtbar.
const AX = 64, AY = 86, ZX = 48, ZY = 64, AUGE = 24, ZIEL = 32, ZB = ZX * ZY / 8, SATZ = 3 + 2 * ZB, ALLES = new Uint8Array(ZB).fill(255);

export class Sicht {
  constructor(roh) {
    const n = AX * AY, da = roh.subarray(0, n), N = da.reduce((a, b) => a + b, 0), q = roh.subarray(n), d = new Uint8Array(N * SATZ); this.nr = new Int32Array(n).fill(-1); for (let i = 0, k = 0; i < n; i++) if (da[i]) this.nr[i] = k++;
    // Ablage: Differenz zum vorigen Satz, spaltenweise; tief ist als Differenz zu hoch gespeichert
    for (let s = 0; s < SATZ; s++) for (let i = 0, v = 0, a = s * N; i < N; i++) d[i * SATZ + s] = v ^= q[a + i];
    for (let i = 0; i < N; i++) for (let b = 0, a = i * SATZ + 3; b < ZB; b++) d[a + b] ^= d[a + b + ZB];
    this.d = d; this.t = this.h = ALLES; this.fern = 0xffffff; this.k = -1; this.netze = []; this.an = true; this.stand = 0;
  }
  /** Durch einen offenen Hausdurchgang sieht man auf die andere Seite: beide Enden und die Felder dazwischen teilen, was sie sehen */
  verbinde(liste) { for (const d of liste) { const K = new Set(), n = d.x.length; for (let i = -16; i < n + 16; i += 4) { const a = Math.max(0, Math.min(n - 1, i)), e = i < 0 ? 0 : n - 1, t = i < 0 ? [d.x[0] - d.x[4], d.z[0] - d.z[4]] : [d.x[n - 1] - d.x[n - 5], d.z[n - 1] - d.z[n - 5]], u = i < 0 ? -i / 4 : i >= n ? (i - n + 1) / 4 : 0, x = u ? d.x[e] + t[0] * u : d.x[a], z = u ? d.z[e] + t[1] * u : d.z[a], k = this.nr[Math.floor((1024 - z) / AUGE) * AX + Math.floor((x + 768) / AUGE)]; if (k >= 0) K.add(k); }
      if (K.size < 2) continue; for (let b = 0; b < SATZ; b++) { let v = 0; for (const k of K) v |= this.d[k * SATZ + b]; for (const k of K) this.d[k * SATZ + b] = v; } } }
  /** Netz o liegt im Rechteck x0..x1, z0..z1. art: 't' Boden, 'h' Hohes */
  netz(o, x0, z0, x1, z1, art) {
    const a = Math.max(0, Math.floor((x0 + 768) / ZIEL)), b = Math.min(ZX - 1, Math.floor((x1 + 768) / ZIEL)), c = Math.max(0, Math.floor((1024 - z1) / ZIEL)), e = Math.min(ZY - 1, Math.floor((1024 - z0) / ZIEL)), M = new Map();
    for (let j = c; j <= e; j++) for (let i = a; i <= b; i++) { const k = j * ZX + i; M.set(k >> 3, (M.get(k >> 3) || 0) | 1 << (k & 7)); } if (M.size) this.netze.push({ o, ix: Uint16Array.from(M.keys()), bit: Uint8Array.from(M.values()), art });
  }
  sektor(o, i) { this.netze.push({ o, sek: 1 << i }); }
  /** true, wenn sich das Augenfeld geändert hat */
  schritt(x, z, luft) {
    const i = Math.floor((x + 768) / AUGE), j = Math.floor((1024 - z) / AUGE), k = luft || !this.an || i < 0 || j < 0 || i >= AX || j >= AY ? -1 : this.nr[j * AX + i]; if (!luft && this.an && (z > 1024 || x < -768)) return z > 1024 ? this.aussen(x) : this.aussen(z, true); if (k === this.k && this.n0 === this.netze.length) return false; this.k = k; this.n0 = this.netze.length; this.stand++;
    if (k < 0) { this.t = this.h = ALLES; this.fern = 0xffffff; } else { const a = k * SATZ, d = this.d; this.fern = d[a] | d[a + 1] << 8 | d[a + 2] << 16; this.t = d.subarray(a + 3, a + 3 + ZB); this.h = d.subarray(a + 3 + ZB, a + SATZ); }
    return this.zeige();
  }
  zeige() {
    for (const n of this.netze) { let da = false; if (n.sek) da = !!(this.fern & n.sek); else { const f = n.art === 't' ? this.t : this.h; for (let q = 0; q < n.ix.length; q++) if (f[n.ix[q]] & n.bit[q]) { da = true; break; } } n.o.layers.mask = da ? 1 : 2; } return true;
  }
  /** Südlich der Innenstadt: gesehen wird, was man von den nächsten Stellen am Südrand der Karte sieht */
  aussen(x, west) { // im Westen (Bahnhof Enge) dasselbe entlang dem Westrand, x ist dann die z-Lage
    const N = west ? AY : AX, i = Math.max(0, Math.min(N - 1, Math.floor((west ? 1024 - x : x + 768) / AUGE))), k = (west ? -10000 : -10) - i; if (k === this.k && this.n0 === this.netze.length) return false; this.k = k; this.n0 = this.netze.length; this.stand++;
    const t = new Uint8Array(ZB), h = new Uint8Array(ZB); let n = 0; for (let w = 0; w < 12 && n < 5; w++) for (const a of w ? [i - w, i + w] : [i]) for (let j = 0; j < 4; j++) { const q = a < 0 || a >= N ? -1 : this.nr[west ? a * AX + j : j * AX + a]; if (q < 0) continue; n++; const o = q * SATZ + 3; for (let b = 0; b < ZB; b++) { t[b] |= this.d[o + b]; h[b] |= this.d[o + b + ZB]; } }
    this.t = t; this.h = h; this.fern = 0xffffff; return this.zeige();
  }
  feld(f, x, z) { const i = Math.floor((x + 768) / ZIEL), j = Math.floor((1024 - z) / ZIEL); if (i < 0 || j < 0 || i >= ZX || j >= ZY) return true; const k = j * ZX + i; return (f[k >> 3] >> (k & 7) & 1) === 1; }
  tief(x, z) { return this.feld(this.t, x, z); }
  hoch(x, z) { return this.feld(this.h, x, z); }
}
