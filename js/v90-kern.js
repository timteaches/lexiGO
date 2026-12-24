/* =====================================================================
   lexiGÓ 9.0 „En Valencia“ – Kern (LX.V90)
   Neu in 9.0: Unidad 6 (Valencia, js/u6.js, js/gebiete-u6.js, js/grafik-u6.js), Metro (js/metro-90.js), Wege erfragen und beschreiben
   (js/wege-90.js), Einkauf in der Markthalle (js/markt-90.js), Radfahrt durch den Turia-Park (js/rad-90.js), Aquarium um Mitternacht
   (js/acuario-90.js), Boss Don Abismo mit neuer Regel „Flut“ (js/boss-90.js), fehlende Wörter aus Módulo 2 und 3 (daten/lernstoff-m23.json).
   Spielstand bleibt Schema 5, nur additiv: daten.v90 = { wege: {}, markt: {}, rad: {}, neu90 }
   Schalter: #aus-90 (alles Neue aus), einzeln #aus-u6 #aus-m23 #aus-metrofilm #aus-vorschau90 · Testen: #u6-offen
   ===================================================================== */
(function () {
'use strict';
const LX = window.LX = window.LX || {}, H = (location.hash || '') + ' ' + (location.search || '');
LX.V90 = {
  version: '9.0',
  aus(n) { return /aus[-=]90\b/.test(H) || new RegExp('aus[-=]([a-z0-9,+-]*[,+-])?' + n + '\\b').test(H); },
  d() { const s = LX.Spielstand && LX.Spielstand.daten; if (!s) return { wege: {}, markt: {}, rad: {} }; const v = s.v90 = s.v90 && typeof s.v90 === 'object' ? s.v90 : {}; ['wege', 'markt', 'rad'].forEach(k => { if (!v[k] || typeof v[k] !== 'object') v[k] = {}; }); return v; },
  sicher(was, f, ers) { try { return f(); } catch (e) { console.warn('9.0 ·', was, e); try { if (window.lxFehler) window.lxFehler('9.0 · ' + was + ': ' + (e && e.message), 'v90'); } catch (x) {} return ers; } }
};
})();
