/* =====================================================================
   lexiGÓ 4.6 – Home-Bildschirm und Spielen ohne Netz (LX.Offline46)
   Meldet sw.js an und schickt ihm nach dem Laden alle benutzten Dateien (Skripte, Daten, Bilder, Töne), damit das Spiel auch offline startet.
   Menü „Zum Home-Bildschirm“: kurze Anleitung für iPad/iPhone, Android und Computer. Wichtig auf dem iPad: Die App auf dem Home-Bildschirm
   hat einen eigenen Speicher. Darum steht dort der Knopf „Spielstand-Code kopieren“, und beim ersten Start der App der Hinweis zum Einfügen.
   Schalter #aus-offline: meldet den Service Worker ab und leert den Speicher.
   ===================================================================== */
(function () {
const V = LX.V46; if (!V) return; const SW = 'serviceWorker' in navigator && /^https?:$/.test(location.protocol) && window.isSecureContext;
const app = () => (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches)) || navigator.standalone === true;
const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let frage = null; window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); frage = e; });
const O = LX.Offline46 = { app, bereit: false, abgelegt: 0 };
if (SW && V.aus('offline')) { navigator.serviceWorker.getRegistrations().then(l => l.forEach(r => r.unregister())).catch(() => {}); if (window.caches) caches.keys().then(k => k.filter(n => n.startsWith('lexigo-')).forEach(n => caches.delete(n))).catch(() => {}); }
else if (SW) {
  const MEHR = ['dorf', 'impact', 'kampf', 'legende', 'levelup', 'punch'].map(n => 'audio/' + n + '.mp3').concat('icons/icon-192.png', 'icons/icon-512.png', 'manifest.webmanifest', './');
  const los = () => navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(() => navigator.serviceWorker.ready).then(r => { navigator.serviceWorker.addEventListener('message', e => { if ((e.data || {}).was === 'abgelegt') { O.bereit = !e.data.fehlt; O.abgelegt = e.data.n; } });
    const urls = performance.getEntriesByType('resource').map(x => x.name).concat(MEHR.map(u => new URL(u, location.href).href), [...document.querySelectorAll('script[src],link[rel=stylesheet],link[rel="apple-touch-icon"]')].map(x => x.src || x.href)); try { performance.setResourceTimingBufferSize(600); } catch (e) {} if (r.active) r.active.postMessage({ was: 'ablegen', urls }); }).catch(e => console.warn('Offline', e));
  const warte = setInterval(() => { if (LX.Game && LX.Game.scene) { clearInterval(warte); setTimeout(los, 2500); } }, 500);
}
try { performance.setResourceTimingBufferSize(600); } catch (e) {}
const dauer = () => { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {} };

O.anleitung = function () {
  const s = ios ? ['Tippe in Safari auf <b>Teilen</b> (Quadrat mit Pfeil nach oben).', 'Wähle <b>Zum Home-Bildschirm</b> und tippe auf <b>Hinzufügen</b>.', 'Starte lexiGÓ ab jetzt über das neue Symbol: Vollbild und auch ohne Internet.'] : /Android/.test(navigator.userAgent) ? ['Öffne das Menü des Browsers (drei Punkte).', 'Wähle <b>App installieren</b> oder <b>Zum Startbildschirm hinzufügen</b>.', 'Starte lexiGÓ ab jetzt über das neue Symbol.'] : ['Klicke in der Adressleiste auf das Installieren-Symbol (Chrome, Edge) oder wähle in Safari <b>Ablage › Zum Dock hinzufügen</b>.', 'Danach startet lexiGÓ wie ein eigenes Programm, auch ohne Internet.'];
  V.zeige({ name: 'Zum Home-Bildschirm', html: `<div class="panel px o46"><div class="o46-k"><img src="icons/icon-192.png" alt=""><h2>lexiGÓ als App</h2></div><ol>${s.map(x => `<li>${x}</li>`).join('')}</ol><p class="o46-w"><b>Spielstand mitnehmen:</b> Die App hat einen eigenen Speicher. Kopiere vorher deinen Code und füge ihn in der App auf dem Titelbild unter „Spiel laden“ ein.</p><button class="btn" data-v46="code">Spielstand-Code kopieren</button><p class="small o46-s" aria-live="polite"></p></div>`, knoepfe: (frage ? [['inst', 'Jetzt installieren', true], ['zu', 'Schließen']] : [['zu', 'Schließen', true]]),
    bei: (a, b) => { const m = V.el().querySelector('.o46-s'); if (a === 'inst' && frage) { frage.prompt(); frage = null; V.zu(); } if (a === 'code') { const c = LX.Spielstand.alsCode(); const ok = () => { b.textContent = 'Kopiert ✓'; m.textContent = 'Der Code liegt in der Zwischenablage.'; }, nein = () => { m.innerHTML = 'Markiere den Code und kopiere ihn selbst:<textarea readonly rows="3"></textarea>'; const t = m.querySelector('textarea'); t.value = c; t.focus(); t.select(); }; try { navigator.clipboard.writeText(c).then(ok, nein); } catch (e) { nein(); } } } });
};
if (!app()) V.menuKnopf('home46', 'Zum Home-Bildschirm', 'transfer', () => O.anleitung());
document.addEventListener('pointerdown', dauer, { once: true });
// erster Start der App ohne Spielstand: Hinweis auf „Spiel laden“
if (app()) { const t = setInterval(() => { if (!(LX.UI && LX.UI.el && LX.Spielstand.daten)) return; clearInterval(t); const d = LX.Spielstand.daten; if (Object.keys(d.woerter || {}).length || (d.team || []).length) return; const b = document.querySelector('#titel .ti-menu'); if (b) { const p = document.createElement('p'); p.className = 'ti-hin'; p.textContent = 'Schon im Browser gespielt? Mit „Spiel laden“ holst du deinen Spielstand hierher.'; b.appendChild(p); } }, 300); }
})();
