/* =====================================================================
   lexiGÓ 5.0 – neue Tagesziele für „Heute“: Angeln, Garten, Zimmer (hängt sich an LX.Heute48Ziele)
   Zähler je Tag in daten.v48.tage[Tag].stand: fisch50, garten50, zimmer50. Schalter: mit #aus-50 aus.
   ===================================================================== */
(function () {
'use strict';
const V50 = LX.V50, V48 = LX.V48, ZI = LX.Heute48Ziele; if (!V50 || !V48 || !Array.isArray(ZI)) return;
const stand = k => (V48.heute().stand[k] || 0);
const plus = k => V50.sicher('Tagesziel ' + k, () => { const s = V48.heute().stand; s[k] = (s[k] || 0) + 1; V48.speichern(); });
const team = () => ((LX.Spielstand.daten && LX.Spielstand.daten.team) || []).length;
if (LX.Angeln50) ZI.push({ id: 'fisch50', g: 'entdecken', soll: () => 1, text: () => 'Fang einen Fisch beim Angeln (Teich im Dorf)', ist: () => stand('fisch50'), geht: () => team() > 0 });
if (LX.Garten50) ZI.push({ id: 'garten50', g: 'entdecken', soll: () => 2, text: n => `Pflanze oder ernte ${n}× im Garten der Casa`, ist: () => stand('garten50'), geht: () => !!(LX.Zimmer50 && LX.Zimmer50.erreichbar()) });
if (LX.Zimmer50) ZI.push({ id: 'zimmer50', g: 'entdecken', soll: () => 1, text: () => 'Stell in deinem Zimmer ein Möbel auf oder um', ist: () => stand('zimmer50'), geht: () => !!(LX.Zimmer50 && LX.Zimmer50.offen()) });
// Zähler anhängen
const AN = LX.Angeln50; if (AN) { const f = AN.fang; AN.fang = function () { const r = f.apply(this, arguments); plus('fisch50'); return r; }; }
const GA = LX.Garten50; if (GA) { const p = GA.pflanzen, e = GA.ernten; GA.pflanzen = function () { const r = p.apply(this, arguments); if (r) plus('garten50'); return r; }; GA.ernten = function () { const r = e.apply(this, arguments); if (r) plus('garten50'); return r; }; }
const Z = LX.Zimmer50; if (Z) { const a = Z.aufstellen, b = Z.bewegen; Z.aufstellen = function () { const r = a.apply(this, arguments); if (r) plus('zimmer50'); return r; }; Z.bewegen = function () { const r = b.apply(this, arguments); if (r) plus('zimmer50'); return r; }; }
})();
