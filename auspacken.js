// Gegenstück zu laden/stadt.py: baut die Stadtdaten aus Differenzen und getrennten Bytes wieder zusammen
export function auspacken(d, [laenge, liste]) {
  const buf = new ArrayBuffer(laenge); let a = 0;
  for (const [ab, n, w, st, art] of liste) {
    if (art === 0) { new Uint8Array(buf, ab, n * w).set(d.subarray(a, a += n * w)); continue; }
    if (art === 3) { const o = new Uint8Array(buf, ab, n * w), s = w * st, m = o.length / s; for (let k = 0; k < s; k++) for (let i = 0, j = k; i < m; i++, j += s) o[j] = d[a++]; continue; }
    if (art === 2) { const o = new (w === 4 ? Uint32Array : Uint16Array)(buf, ab, n); for (let i = 0, h = 0; i < n; i++) { const v = h - (d[a + i] | d[a + n + i] << 8 | d[a + 2 * n + i] << 16); o[i] = v; if (v === h) h++; } a += 3 * n; continue; }
    const m = n / st, o = art === 4 ? new Float32Array(buf, ab, n) : w === 4 ? new Int32Array(buf, ab, n) : w === 2 ? new Int16Array(buf, ab, n) : new Int8Array(buf, ab, n);
    for (let k = 0; k < st; k++, a += m * w) for (let i = 0, v = 0, j = k; i < m; i++, j += st) { let z = 0; for (let q = 0; q < w; q++) z |= d[a + q * m + i] << 8 * q; v = v + (z >>> 1 ^ -(z & 1)) | 0; o[j] = v; }
  } return buf;
}
