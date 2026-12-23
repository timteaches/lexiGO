/* =====================================================================
   lexiGÓ 8.2 „¡Atrapado!“ – Kern (LX.V82)
   Neu in 8.2: Fangen mit dem Sello (js/fang-grafik-82.js, js/fang-82.js), Items im Kampf gehen wieder überall,
   Monsterbilder sind in allen Ansichten ganz zu sehen (hier: Monsterbuch passt das Bild an, css/v82.css: Handy-Kampf).
   Spielstand bleibt Schema 5, nur additiv: daten.v82 = { neu82, faenge, perfekt }
   Schalter: #aus-82 (alles Neue aus), einzeln #aus-fang82
   ===================================================================== */
(function () {
'use strict';
const LX = window.LX = window.LX || {}, H = (location.hash || '') + ' ' + (location.search || '');
const V82 = LX.V82 = {
  version: '8.2',
  aus(n) { return /aus[-=]82\b/.test(H) || new RegExp('aus[-=]([a-z0-9,+-]*[,+-])?' + n + '\\b').test(H); },
  d() { const s = LX.Spielstand && LX.Spielstand.daten; if (!s) return {}; return s.v82 = s.v82 && typeof s.v82 === 'object' ? s.v82 : {}; },
  sicher(was, f, ers) { try { return f(); } catch (e) { console.warn('8.2 ·', was, e); try { if (window.lxFehler) window.lxFehler('8.2 · ' + was + ': ' + (e && e.message), 'v82'); } catch (x) {} return ers; } }
};
/* Monsterbuch: Nach dem Zeichnen kommen Name, Sterne und Gegenstand dazu und die Bühne wird kleiner. Deshalb das große Bild danach neu anpassen. */
const SB = LX.Sammelbuch;
if (SB && SB.renderDetail && SB.grossesBild) {
  const passt = () => V82.sicher('Buchbild', () => { const st = document.getElementById('mbStage'); if (!SB.offen || SB.ansicht !== 'detail' || !st || st.clientHeight === SB._sh82) return; const e = SB.eintrag(SB.sel), w = e && LX.Monster.werte(e.uid); SB.grossesBild(e ? w.stufe : 1, !e); });
  const rd = SB.renderDetail; SB.renderDetail = function () { const r = rd.apply(this, arguments); passt(); requestAnimationFrame(passt); return r; };
}
})();
