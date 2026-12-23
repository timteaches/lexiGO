/* =====================================================================
   lexiGÓ 8.0 „En nuestro colegio“ – Kern (LX.V80)
   Neu in 8.0: Unidad 4 (Colegio Pablo Picasso, js/u4*.js, js/gebiete-u4.js), Unidad 5 (Villamar, js/gebiete-u5.js), Módulo 1 und 4,
   Gespräche auf Spanisch (js/charla-80.js), neue Körperbewegungen im Kampf (js/attacken-80*.js, js/klang-80.js),
   Monstervorschläge mit „Coming Soon“ (js/vorschau-80.js).
   Spielstand bleibt Schema 5, nur additiv: daten.v80 = { charla: { id: { sterne, mal } }, neu80, pinata }
   Schalter: #aus-80 (alles Neue aus), einzeln #aus-kampf80 #aus-u4 #aus-u5 #aus-charla80 #aus-vorschau80 · Testen: #u4-offen #u5-offen
   ===================================================================== */
(function () {
'use strict';
const LX = window.LX = window.LX || {}, H = (location.hash || '') + ' ' + (location.search || '');
LX.V80 = {
  version: '8.0',
  aus(n) { return /aus[-=]80\b/.test(H) || new RegExp('aus[-=]([a-z0-9,+-]*[,+-])?' + n + '\\b').test(H); },
  an4() { return !!(LX.U4 && LX.U4.an()); },
  d() { const s = LX.Spielstand && LX.Spielstand.daten; if (!s) return { charla: {} }; const v = s.v80 = s.v80 && typeof s.v80 === 'object' ? s.v80 : {}; if (!v.charla || typeof v.charla !== 'object') v.charla = {}; return v; },
  sicher(was, f, ers) { try { return f(); } catch (e) { console.warn('8.0 ·', was, e); try { if (window.lxFehler) window.lxFehler('8.0 · ' + was + ': ' + (e && e.message), 'v80'); } catch (x) {} return ers; } }
};
})();
