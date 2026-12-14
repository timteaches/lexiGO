/* =====================================================================
   2.9.1 – „Herausforderung“: Kämpfe wachsen mit dem Spieler mit.
   Zahlen: daten/lernlogik.json → herausforderung (Wildmonster, Konter, Fortuna) und kampf.schaden.gegnerFaktor.
   Trainer: js/trainer-29.js (teamkampf.steigerung).
   - Wildmonster: Level nach dem kämpfenden Monster (nie mehr als 3 unter deinem stärksten), manchmal entwickelt,
     dazu ein „Wildbonus“ auf ATK/DEF/LP, der mit dem Level wächst.
   - Konter: Nach einer falschen Antwort trifft der nächste Angriff des Gegners stärker.
   - Mehr Fortuna für Siege gegen höhere Level. Gefangene Monster starten höchstens an der Level-Grenze von Stufe 1.
   Schalter #aus-balance: alles wie 2.9.
   ===================================================================== */
(function () {
if (!window.LX) return;
const AUS = /aus-balance/.test((location.hash || '') + (location.search || ''));
const cfg = () => (LX.Lernlogik && LX.Lernlogik.herausforderung) || {};
const MO = () => LX.Monster, SP = () => LX.Spielstand;
const H = LX.Herausforderung = {
  aus: AUS,
  /* Referenzlevel: das kämpfende Monster, aber nie mehr als „abstandTop“ unter deinem stärksten */
  referenz() {
    const team = SP().team() || [], bg = SP().begleiter(); if (!bg) return 1;
    const top = team.reduce((m, e) => Math.max(m, MO().lvVon(e)), 1), b = MO().lvVon(bg);
    return Math.max(b, top - ((cfg().wild || {}).abstandTop || 3));
  },
  /* Level und Stufe eines Wildmonsters; zufall nur für Tests austauschbar */
  wild(art, zufall) {
    const W = cfg().wild || {}, R = zufall || Math.random, K = LX.Lernlogik.kampf, ref = this.referenz(), bg = SP().begleiter();
    const basis = (K.wildLevel || {})[art] || 1, m = LX.Lernstoff.monster(art) || {};
    const ab = ref <= (W.anfangBis || 4) ? (W.abstandAnfang || [-1, 0, 0]) : (W.abstand || [-1, 0, 0, 1]);
    let lv = ref + ab[Math.floor(R() * ab.length)];
    if (m.legendaer || art === 'mon_prepositum') lv = ref + (W.legendaerPlus != null ? W.legendaerPlus : 1);
    lv = Math.max(basis, Math.min(W.maxLevel || 14, lv));
    const eigen = (bg && bg.stufe) || 1; let st = 1;
    if (lv >= (W.stufe2AbLevel || 6) && eigen >= 2 && R() < (W.stufe2Chance || 0)) st = 2;
    if (lv >= (W.stufe3AbLevel || 10) && eigen >= 3 && R() < (W.stufe3Chance || 0)) st = 3;
    return { level: lv, stufe: st };
  },
  /* Bonus wie bei gelernten Wörtern (Anteil von werte.wortBonusMax) plus Evolutionsbonus */
  staerken(foe, anteil, stufe) {
    const V = LX.Lernlogik.werte || {}, B = V.wortBonusMax || {}, S = (stufe || 1) > 1 ? ((V.stufenBonus || {})[stufe] || {}) : {};
    const da = { atk: Math.round((B.atk || 0) * anteil) + (S.atk || 0), def: Math.round((B.def || 0) * anteil) + (S.def || 0), lp: Math.round((B.lp || 0) * anteil) + (S.lp || 0) };
    foe.atk += da.atk; foe.def += da.def; foe.lpMax += da.lp; foe.lp = foe.lpMax; foe.bonus291 = da;
    return foe;
  },
  wildAnteil(lv) { const W = cfg().wild || {}; return Math.min(W.bonusMax || 0, (W.bonusProLevel || 0) * lv); }
};
if (AUS) {   // wie 2.9: Gegnerfaktor 0.6, Trainer ohne Team-Bezug (js/trainer-29.js prüft H.aus)
  const o = LX.Battle.open; LX.Battle.open = function () { try { LX.Lernlogik.kampf.schaden.gegnerFaktor = 0.6; } catch (e) {} return o.apply(this, arguments); };
  return;
}

/* ---------- Wildmonster: Level und Stufe schon beim Betreten (das Kampfbild zeigt die richtige Stufe) ---------- */
function szenen() {
  const S = LX.Szenen; if (!S || !S.MapScene) return false;
  const P = S.MapScene.prototype; if (P.enterBattle.__291) return true;
  const o = P.enterBattle; P.enterBattle = function (d) {
    try { if (d && d.mode === 'wild' && !d.level && !d.team) Object.assign(d, H.wild(d.monster)); } catch (e) { console.warn('2.9.1 Wild', e); }
    return o.apply(this, arguments); };
  P.enterBattle.__291 = true; return true;
}
if (!szenen()) document.addEventListener('DOMContentLoaded', szenen);

const B = LX.Battle;
/* ---------- Wildbonus nach dem Öffnen ---------- */
const open = B.open; B.open = function (data) {
  const r = open.apply(this, arguments);
  try {
    this.konter291 = false;
    if (data && data.mode === 'wild' && this.foe) { H.staerken(this.foe, H.wildAnteil(this.foe.level), this.foe.stufe); this.drawHp(); }
  } catch (e) { console.warn('2.9.1 Bonus', e); }
  return r;
};
/* ---------- Konter: falsche Antwort → nächster Gegnertreffer stärker ---------- */
const res = B.resolveAttack; B.resolveAttack = function (wirkung) {
  const k = cfg().konter || {};
  if (this.mode !== 'tutorial' && this.ally && wirkung < (k.abWirkung != null ? k.abWirkung : 0.6)) this.konter291 = true;
  return res.apply(this, arguments);
};
const mt = B.monsterTurn; B.monsterTurn = function () {
  const k = cfg().konter || {}, konter = this.konter291 && this.ally, f = konter ? (k.faktor || 1.5) : 1;
  this.konter291 = false;
  if (f === 1 || !this.ally) return mt.apply(this, arguments);
  const s = this.schaden; this.schaden = function (a, d, w, x) { return s.call(this, a, d, w * f, x); };
  let r; try { r = mt.apply(this, arguments); } finally { this.schaden = s; }
  if (konter) try { const m = this.el.msg; m.innerHTML = '<b class="konter291">' + LX.esc(k.text || 'Konter!') + '</b> ' + m.innerHTML; setTimeout(() => { if (this.active) this.float(k.float || 'Konter!', 'big konter291', 'foe'); }, 120); } catch (e) {}
  return r;
};
/* ---------- Fortuna je Level, Fang-Level gedeckelt ---------- */
const gf = B.giveFortuna; B.giveFortuna = function (key) {
  const t = gf.apply(this, arguments), F = cfg().fortuna || {};
  if ((key === 'sieg' || key === 'gefangen') && this.foe && F.proLevel) {
    const n = Math.round(this.foe.level * F.proLevel); if (n > 0) { SP().fortunaPlus(n, key + 'Level', this.kontext()); return t ? t.replace(/(\d+)/, m => String(+m + n)) : ' ' + this.T('fortuna', { n }); }
  }
  return t;
};
const caught = B.caught; B.caught = function () {
  try { const g = MO().grenze({ stufe: 1 }); if (this.foe && isFinite(g) && this.foe.level > g) this.foe.level = g; } catch (e) {}
  return caught.apply(this, arguments);
};
})();
