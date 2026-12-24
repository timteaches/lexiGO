/* =====================================================================
   lexiGÓ 10.0 „Las últimas palabras“ – Kern (LX.V100)
   Neu in 10.0: Unidad 7 (Sommercamp in den Pyrenäen), Wetter, das entscheidet, Kanutour, Postkarten, Telefon, Lagerfeuer,
   der Turm der Stille mit dem Finale der ganzen Geschichte, Abspann, Urkunde und El Archivo Infinito.
   Dateien: js/gebiete-u7.js, js/grafik-u7.js, js/u7.js, js/*-100.js, css/v100.css
   Spielstand bleibt Schema 5, nur additiv: daten.v100 = { wetter, kanu: {}, spiele: {}, postales: {}, archivo: { best, siege }, neu100 }
   Schalter: #aus-100 (alles Neue aus), einzeln #aus-u7 #aus-wetter100 #aus-reisefilm #aus-archivo · Testen: #u7-offen
   ===================================================================== */
(function () {
'use strict';
const LX = window.LX = window.LX || {}, H = (location.hash || '') + ' ' + (location.search || '');
LX.V100 = {
  version: '10.0',
  aus(n) { return /aus[-=]100\b/.test(H) || new RegExp('aus[-=]([a-z0-9,+-]*[,+-])?' + n + '\\b').test(H); },
  d() { const s = LX.Spielstand && LX.Spielstand.daten, leer = { kanu: {}, spiele: {}, postales: {}, archivo: {} }; if (!s) return leer; const v = s.v100 = s.v100 && typeof s.v100 === 'object' ? s.v100 : {}; Object.keys(leer).forEach(k => { if (!v[k] || typeof v[k] !== 'object') v[k] = {}; }); return v; },
  sicher(was, f, ers) { try { return f(); } catch (e) { console.warn('10.0 ·', was, e); try { if (window.lxFehler) window.lxFehler('10.0 · ' + was + ': ' + (e && e.message), 'v100'); } catch (x) {} return ers; } }
};
})();
