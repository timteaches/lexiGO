/* lexiGÓ 4.6 – Service Worker: läuft auch ohne Netz.
   Mit Netz gewinnt immer das Netz (HTML, JS, CSS, Daten): Neue Versionen sind sofort da, es muss keine Versionsnummer gepflegt werden.
   Antwortet das Netz nicht (offline) oder länger als 6 s nicht, kommt die gespeicherte Fassung.
   Bilder, Töne, Schriften und js/lib/ kommen zuerst aus dem Speicher und werden im Hintergrund aufgefrischt.
   Nach dem ersten vollständigen Laden schickt js/offline-46.js die Liste aller benutzten Dateien; sie werden hier abgelegt. */
const NAME = 'lexigo-v1', RUHIG = /\.(png|jpe?g|webp|svg|mp3|woff2?|ico)$|\/js\/lib\//;
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('lexigo-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
// Der Schlüssel ist die Adresse ohne ?v=…, damit jede Datei nur einmal im Speicher liegt
const schluessel = url => { const u = new URL(url); u.search = ''; u.hash = ''; if (u.pathname.endsWith('/index.html')) u.pathname = u.pathname.slice(0, -10); return u.href; };
const ablegen = async (url, r) => { if (r && r.ok && r.status === 200 && r.type === 'basic') { const c = await caches.open(NAME); await c.put(schluessel(url), r); } };
const holen = async url => (await caches.open(NAME)).match(schluessel(url));
// Safari verlangt für Ton Teilantworten (Range)
const teil = async (req, r) => { const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range') || ''); if (!m || !r) return r; const b = await r.arrayBuffer(), a = +m[1], z = m[2] ? Math.min(+m[2], b.byteLength - 1) : b.byteLength - 1; return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || '', 'Content-Range': `bytes ${a}-${z}/${b.byteLength}`, 'Content-Length': String(z - a + 1), 'Accept-Ranges': 'bytes' } }); };
async function netzZuerst(req, e) {
  const netz = fetch(req).then(r => { const k = r.clone(); e.waitUntil(ablegen(req.url, k).catch(() => {})); return r; }); netz.catch(() => {});
  try { return await Promise.race([netz, new Promise((_, nein) => setTimeout(() => nein(new Error('langsam')), 6000))]); }
  catch (x) { const da = await holen(req.url); return da || netz; }
}
async function speicherZuerst(req, e) {
  const range = req.headers.has('range'), da = await holen(req.url); const frisch = () => fetch(new Request(req.url, { cache: 'no-cache' })).then(r => { const k = r.clone(); return ablegen(req.url, k).then(() => r); });
  if (da) { e.waitUntil(frisch().catch(() => {})); return range ? teil(req, da) : da; } return range ? fetch(req) : frisch().catch(() => fetch(req));
}
self.addEventListener('fetch', e => { const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/sw.js')) return; e.respondWith(RUHIG.test(u.pathname) ? speicherZuerst(r, e) : netzZuerst(r, e)); });
self.addEventListener('message', e => {
  const d = e.data || {}; if (d.was !== 'ablegen' || !Array.isArray(d.urls)) return;
  e.waitUntil((async () => { let n = 0, fehlt = 0; const l = [...new Set(d.urls)].filter(u => { try { return new URL(u).origin === location.origin; } catch (x) { return false; } });
    for (let i = 0; i < l.length; i += 6) await Promise.all(l.slice(i, i + 6).map(async u => { try { if (!(await holen(u))) await ablegen(u, await fetch(u)); if (await holen(u)) n++; else fehlt++; } catch (x) { fehlt++; } })); if (e.source) e.source.postMessage({ was: 'abgelegt', n, fehlt }); })());
});
