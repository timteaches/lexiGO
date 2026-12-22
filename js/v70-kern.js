/* =====================================================================
   lexiGÓ 7.0 „Wortarten“ – Kern (LX.V70)
   Neu in 7.0: vier Attacken je Monster mit Wortarten (wortarten-70.js, attacken-70.js, kampf-70.js), gemalte Reisekarte
   (karte-bild-70.js, karte-70.js), Füttern von Hand (fuettern-70.js, stall-70.js), Auftragsbuch mit Hinweisen (questbuch-70.js,
   hinweise-70.js), oberer Rand tiefer (css/v70.css).
   Spielstand bleibt Schema 5, nur additiv: daten.v70 = { tipp: { questId: Stufe }, essen: { art: true (Lieblingsessen entdeckt) }, neu70 }
   Schalter: #aus-70 (alles Neue aus), einzeln #aus-attacken70 #aus-karte70 #aus-fuettern70 #aus-questbuch70 #aus-oben70
   ===================================================================== */
(function () {
'use strict';
const V60 = LX.V60; if (!V60) return;
const H = (location.hash || '') + ' ' + (location.search || '');
LX.V70 = {
  version: '7.0',
  aus(n) { return /aus-70\b/.test(H) || new RegExp('aus-' + n + '\\b').test(H); },
  d() { const s = LX.Spielstand.daten; if (!s) return { tipp: {}, essen: {} }; const v = s.v70 = s.v70 && typeof s.v70 === 'object' ? s.v70 : {}; ['tipp', 'essen'].forEach(k => { if (!v[k] || typeof v[k] !== 'object') v[k] = {}; }); return v; },
  sicher(was, f, ers) { try { return f(); } catch (e) { console.warn('7.0 ·', was, e); try { if (window.lxFehler) window.lxFehler('7.0 · ' + was + ': ' + (e && e.message), 'v70'); } catch (x) {} return ers; } }
};
if (!LX.V70.aus('oben70')) document.documentElement.classList.add('oben70');
})();
