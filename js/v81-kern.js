/* =====================================================================
   lexiGÓ 8.1 „Café Limón“ – Kern (LX.V81)
   Neu in 8.1: Meister-Sterne (js/sterne-81.js), getragene Gegenstände (js/tragen-81.js), Café mit Auftrag „La merienda“ und
   Kellnerjob (js/cafe-81*.js), überarbeitete Grafik (js/grafik-81.js, js/wald-81.js, Beete und Tapeten in js/grafik-leben.js).
   Spielstand bleibt Schema 5, nur additiv: daten.v81 = { tragen: {}, cafe: {}, neu81 }, je Monster e.stern81 / e.sp81 / e.trag81
   Schalter: #aus-81 (alles Neue aus), einzeln #aus-sterne81 #aus-tragen81 #aus-cafe81 #aus-grafik81
   ===================================================================== */
(function () {
'use strict';
const LX = window.LX = window.LX || {}, H = (location.hash || '') + ' ' + (location.search || '');
LX.V81 = {
  version: '8.1',
  aus(n) { return /aus[-=]81\b/.test(H) || new RegExp('aus[-=]([a-z0-9,+-]*[,+-])?' + n + '\\b').test(H); },
  d() { const s = LX.Spielstand && LX.Spielstand.daten; if (!s) return { tragen: {}, cafe: {} }; const v = s.v81 = s.v81 && typeof s.v81 === 'object' ? s.v81 : {}; if (!v.tragen || typeof v.tragen !== 'object') v.tragen = {}; if (!v.cafe || typeof v.cafe !== 'object') v.cafe = {}; return v; },
  sicher(was, f, ers) { try { return f(); } catch (e) { console.warn('8.1 ·', was, e); try { if (window.lxFehler) window.lxFehler('8.1 · ' + was + ': ' + (e && e.message), 'v81'); } catch (x) {} return ers; } }
};
})();
