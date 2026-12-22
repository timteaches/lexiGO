/* =====================================================================
   lexiGÓ 7.0 – Stall aufgeräumt: keine Gürtel mehr, Maestra Lucía steht nicht mehr davor
   Die Zahlen dahinter (Runden, geschriebene Wörter) bleiben im Spielstand, nur Anzeige, Meldungen und Knöpfe sind weg.
   ===================================================================== */
(function () {
'use strict';
const C = LX.Content, D = LX.Dojo, V70 = LX.V70; if (!V70 || !C) return;
if (C.npcs) { const i = C.npcs.findIndex(n => n.id === 'lucia'); if (i >= 0) C.npcs.splice(i, 1); }
if (LX.V30) { const an = LX.V30.an; LX.V30.an = function (k) { return k === 'dojostufen' ? false : an.apply(this, arguments); }; }
LX.DojoStufen = null;
if (D) { const ac = D.actions; D.actions = function (l) { return ac.call(this, (l || []).filter(b => b[0] !== 'guertel')); }; }
const c = document.querySelector('.ds-chip'); if (c) c.remove();
})();
