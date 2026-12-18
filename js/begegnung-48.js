/* =====================================================================
   lexiGÓ 4.8 – Begegnungen: Gast-Monster, Monster des Tages, Wetter und Nacht
   GAST       Sobald eine Unidad besucht ist, tauchen ihre Monster auch in den anderen Unidades auf
              (etwa jede 4. Begegnung, v48.json gast.chance). Legendäre bleiben zu Hause.
   MDT        Ein Monster des Tages (aus dem Datum, für alle gleich) kommt öfter und bringt ×1,5 XP.
   WETTER     Nachts, bei Regen, Nebel oder Sonne sind passende Arten öfter unterwegs (Gewicht ×3).
   Hängt an MapScene.wuerfleMonster (Verstecke und hohes Gras) und LX.Battle.giveXp. Schalter: #aus-gast, #aus-wetter.
   ===================================================================== */
(function () {
const V48 = LX.V48, MS = LX.Szenen && LX.Szenen.MapScene; if (!V48 || !MS) return;
const LS = () => LX.Lernstoff, P = MS.prototype, alt = P.wuerfleMonster;

function gewichtet(liste, gew) { let s = 0; liste.forEach(a => { s += gew(a); }); let r = Math.random() * s; for (const a of liste) { r -= gew(a); if (r < 0) return a; } return liste[liste.length - 1]; }

P.wuerfleMonster = function (m) {
  const ergebnis = alt.apply(this, arguments);
  if (V48.aus() || !LX.Spielstand.daten) return ergebnis;
  return V48.sicher('Begegnung', () => {
    const roh = (Array.isArray(m) ? m : [m]).map(a => LS().artId(a)).filter(a => LS().monster(a) && !LS().entfernt(a));
    if (!roh.length || !ergebnis) return ergebnis;
    if (LS().monster(ergebnis) && LS().monster(ergebnis).legendaer) return ergebnis;   // ein legendäres Monster bleibt, wie es gewürfelt wurde
    const hier = V48.unidadVonOrt(this), b = V48.besucht();
    // 1) Gast aus einer anderen, schon besuchten Unidad
    if (V48.an('gast') && Math.random() < V48.cfg('gast').chance) {
      const gaeste = [1, 2, 3].filter(u => u !== hier && b[u]).flatMap(u => V48.wildeArten(u)).filter(a => !roh.includes(a));
      if (gaeste.length) return gewichtet(gaeste, a => (a === V48.mdt() ? 3 : 1) * (V48.an('wetter') && V48.wetterArten().includes(a) ? 2 : 1));
    }
    // 2) Monster des Tages (wenn es hier wohnt)
    const mdt = V48.mdt(); if (mdt && roh.includes(mdt) && Math.random() < V48.cfg('mdt').chance) return mdt;
    // 3) Tageszeit und Wetter
    if (V48.an('wetter')) { const w = V48.wetterArten().filter(a => roh.includes(a)), boost = V48.cfg('wetter').boost || 3;
      if (w.length && roh.length > 1) { const nl = roh.filter(a => !(LS().monster(a) || {}).legendaer); if (nl.length) return gewichtet(nl, a => w.includes(a) ? boost : 1); } }
    return ergebnis;
  }, ergebnis);
};

/* ---------- Kampf: Hinweis und XP-Bonus ---------- */
const B = LX.Battle;
if (B) {
  const open = B.open; B.open = function (data) { const r = open.apply(this, arguments);
    V48.sicher('MdT', () => { this.mdt48 = !!(data && !data.team && data.mode !== 'tutorial' && this.foe && this.foe.art === V48.mdt());
      const ort = LX.Game && LX.Game.active, art = this.foe && this.foe.art, m = art && LS().monster(art);
      const gast = !!(ort && m && !m.legendaer && !data.team && data.mode === 'wild' && V48.unidadVonArt(art) !== V48.unidadVonOrt(ort));
      if (this.mdt48 || gast) { const n = this.el && this.el.name; if (n) n.insertAdjacentHTML('beforeend', this.mdt48 ? '<span class="wild b48-mdt">MONSTER DES TAGES</span>' : '<span class="wild b48-gast">GAST · UNIDAD ' + V48.unidadVonArt(art) + '</span>');
        const msg = this.el && this.el.msg; if (msg) msg.insertAdjacentHTML('beforeend', ' <b class="b48-hinweis">' + (this.mdt48 ? 'Das Monster des Tages! ×1,5 XP.' : 'Ein Gast aus Unidad ' + V48.unidadVonArt(art) + '!') + '</b>'); } });
    return r; };
  const gx = B.giveXp; B.giveXp = function (base) { if (this.mdt48) base = Math.round(base * (V48.cfg('mdt').xpFaktor || 1.5)); const t = gx.call(this, base); return this.mdt48 && t ? t + ' Monster des Tages: ×' + String(V48.cfg('mdt').xpFaktor || 1.5).replace('.', ',') + ' XP!' : t; };
}
})();
