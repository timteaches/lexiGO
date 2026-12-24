/* =====================================================================
   lexiGÓ 8.0 – Kämpfe in Unidad 4 und 5: bekannte Monster, neue Wörter (LX.Kampf80)
   Wildmonster sind hier etwas stärker (wild: [von, bis] der Karte, höchstens 1 über dem eigenen Team).
   In Kämpfen dort kommen zu etwa drei Vierteln die neuen Wörter der Gegend dran, sobald drei davon entdeckt sind.
   Arenen dazu: js/arenen-80.js
   ===================================================================== */
(function () {
'use strict';
const V80 = LX.V80, SZ = LX.Szenen, B = LX.Battle; if (!V80 || !SZ || !B || !LX.U4) return;
const C = () => LX.Content, SP = () => LX.Spielstand, LS = () => LX.Lernstoff, sicher = V80.sicher;
const def = ort => { const d = ort && (C().rooms[ort] || C().gebiete[ort]); return d && (d.u4 || d.u5 || d.u6 || d.u7) ? d : null; };
const K80 = LX.Kampf80 = { def, anteil: 0.75,
  woerter(ort) { const d = def(ort); if (!d || !d.netze) return []; const alle = d.netze.flatMap(n => LS().woerterImNetz(n)); return alle.filter(w => LX.Sammlung.has(w.id)); } };
const P = SZ.MapScene.prototype, eb = P.enterBattle; P.enterBattle = function (o) {
  sicher('Wildlevel', () => { const d = def(this.ortId && this.ortId()); if (d && d.wild && o && o.mode === 'wild' && !o.level && !o.team && LX.Herausforderung && !LX.Herausforderung.aus) { const H = LX.Herausforderung, w = H.wild(o.monster), ref = H.referenz(); w.level = Math.max(w.level, Math.min(d.wild[0] + (Math.random() < 0.5 ? 0 : 1), ref + 1)); Object.assign(o, w); } });
  return eb.apply(this, arguments); };
// Fragen: neue Wörter der Gegend, passend zur gewählten Wortart, wenn es genug davon gibt
const at = B.attack; B.attack = function () {
  const ws = this.active && this.ally && this.foe && this.mode !== 'tutorial' && this.mode !== 'zaehmen' && this.zug70 ? sicher('Wörter der Gegend', () => K80.woerter(K80.ort), []) : [], W = LX.Wortarten;
  if (ws.length < 3 || !W || Math.random() > K80.anteil) return at.apply(this, arguments);
  const bk = W.bekannt; W.bekannt = function (t) { const alle = bk.apply(this, arguments), ids = new Set(ws.map(w => w.id)), neu = alle.filter(w => ids.has(w.id)); return neu.length >= 3 ? neu : alle.length ? alle : ws; };
  try { return at.apply(this, arguments); } finally { W.bekannt = bk; } };
const op = B.open; B.open = function (d) { K80.ort = (d && d.ort) || null; return op.apply(this, arguments); };

})();
