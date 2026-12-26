// Behält geladene Teile des Spiels auf dem Gerät. verzeichnis.json (hosting/verzeichnis.py) nennt zu jeder Datei eine Prüfsumme:
// Beim Start wird nur geholt, was neu ist oder sich geändert hat, und nie eine Mischung aus alter und neuer Fassung gespielt.
// Geht hier etwas schief, kommt die Datei wie ohne diese Datei aus dem Netz.
const LAGER = 'zueri-online', WURZEL = new URL('./', self.location).href, LISTE = WURZEL + 'verzeichnis.json';
let liste = null; // { pfad: Prüfsumme }
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const pfad = url => { if (!url.startsWith(WURZEL)) return null; const p = url.slice(WURZEL.length).split(/[?#]/)[0]; return decodeURIComponent(p) || 'index.html'; };
const platz = (p, s) => new URL(p + '?s=' + s, WURZEL).href;
/** Neueste Liste holen; ohne Netz gilt die letzte bekannte. Was nicht mehr darin steht, wird weggeräumt */
async function neueListe() {
  const l = await caches.open(LAGER); let r = null; try { const a = new AbortController(), t = setTimeout(() => a.abort(), 4000); r = await fetch(LISTE, { cache: 'no-store', signal: a.signal }); clearTimeout(t); } catch { }
  if (!r?.ok) return liste ??= await alteListe(); const text = await r.text(); liste = JSON.parse(text); await l.put(LISTE, new Response(text));
  const da = new Set(Object.entries(liste).map(([p, s]) => platz(p, s))); for (const q of await l.keys()) if (q.url !== LISTE && !da.has(q.url)) await l.delete(q); return liste;
}
const alteListe = async () => { const r = await (await caches.open(LAGER)).match(LISTE); return r ? r.json() : {}; };
const summe = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map(v => v.toString(16).padStart(2, '0')).join('');
/** Datei aus dem Lager oder dem Netz; ins Lager kommt sie nur, wenn die Prüfsumme stimmt */
async function gib(p, s, bitte) {
  const l = await caches.open(LAGER), k = platz(p, s), da = await l.match(k); if (da) return da;
  const r = await fetch(k, { cache: 'default' }); if (r.status !== 200) return fetch(bitte); const b = await r.arrayBuffer(), art = r.headers.get('content-type') || 'application/octet-stream', kopf = { 'content-type': art, 'content-length': b.byteLength };
  if (await summe(b) !== s) return fetch(bitte); try { await l.put(k, new Response(b, { headers: kopf })); } catch { /* Speicher voll: weiter ohne */ } return new Response(b, { headers: kopf });
}
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || q.headers.has('range')) return; const p = pfad(q.url); if (p === null || p === 'verzeichnis.json' || p === 'sw.js') return;
  e.respondWith((async () => { try { const v = q.mode === 'navigate' ? await neueListe() : liste ??= await alteListe(), s = v[p]; if (s) return await gib(p, s, q); } catch { } return fetch(q); })());
});
// Beim allerersten Besuch war dieser Helfer noch nicht da. Was die Seite schon geladen hat, holt er aus dem Zwischenspeicher des Browsers nach, ohne neuen Download
self.addEventListener('message', e => e.waitUntil((async () => {
  if (!Array.isArray(e.data?.behalte)) return; const v = Object.keys(liste ??= await alteListe()).length ? liste : await neueListe(), l = await caches.open(LAGER);
  for (const u of new Set(e.data.behalte)) try { const p = pfad(u), s = p && v[p]; if (!s || await l.match(platz(p, s))) continue; const r = await fetch(WURZEL + p, { cache: 'force-cache' }); if (r.status !== 200) continue; const b = await r.arrayBuffer(); if (await summe(b) === s) await l.put(platz(p, s), new Response(b, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream', 'content-length': b.byteLength } })); } catch { }
})()));
