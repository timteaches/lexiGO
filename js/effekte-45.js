/* =====================================================================
   lexiGÓ 4.5 – Evo-Effekte von Chronologia (Daten: monster.effekte["1"|"2"|"3"] in daten/lernstoff-u3.json)
     ignoriereSchaedlich  ab Stufe 1   Chance, einen schädlichen Effekt des Gegners (Brand, Gift, Blendung, Betäubung) einfach nicht zu bekommen
     rueckspulen          ab Stufe 2   zu Beginn deiner Runde mit chance: Der Schaden des letzten Gegnerzugs und alle schädlichen Effekte werden rückgängig gemacht
     heilenNachSerie      Stufe 3      jede jede-te komplett richtige Antwort in Folge (3., 6., 9. …) heilt prozent % der zuletzt verlorenen LP
   Nicht für Gegner (hängen an deinen Antworten bzw. an deinem Monster). Die Stufen gelten nacheinander: Stufe 2 hat auch die Fähigkeit von Stufe 1.
   Haken: FX.ignoriert(BB, teile, ms) wird von effekte-31.js beim Verteilen der Effekte gerufen; Betäuben und Rückspulen hängen hier.
   ===================================================================== */
(function () {
const B = LX.Battle, FX = LX.Effekte; if (!B || !FX) return;
const tx = (s, o) => LX.Text.with(s || '', o || {}), pz = c => String(Math.round(c * 100));
const TXT = {
  ignoriereSchaedlich: '{p} % Chance, einen schädlichen Effekt (Brand, Gift, Blendung, Betäubung) zu ignorieren.',
  rueckspulen: '{p} % Chance zu Beginn der Runde: Die Zeit läuft zurück – der Schaden der letzten Runde und alle schädlichen Effekte verschwinden.',
  heilenNachSerie: 'Jede {n}. komplett richtige Antwort in Folge: {p} % der zuletzt verlorenen LP kommen zurück.',
  kIgnor: '{ally} ignoriert den Effekt!', kRueck: 'Die Zeit läuft rückwärts! {ally} bekommt {n} LP zurück.', kRueckEffekt: 'Die Zeit läuft rückwärts! Alle schädlichen Effekte sind wie weggewischt.',
  kRueckBeides: 'Die Zeit läuft rückwärts! {ally} bekommt {n} LP zurück, alle schädlichen Effekte verschwinden.', kSerie: 'Dreimal richtig in Folge: {ally} holt sich {n} LP zurück.',
  fIgnor: 'IGNORIERT', fRueck: 'RÜCKSPULEN', fSerie: 'SERIE'
};
const TITEL = { ignoriereSchaedlich: 'Zeitschild', rueckspulen: 'Rückspulen', heilenNachSerie: 'Zeitsegen' };
const T = () => { const t = LX.Content.effekte || (LX.Content.effekte = {}); Object.keys(TXT).forEach(k => { if (t[k] == null) t[k] = TXT[k]; }); t.titel = Object.assign({}, TITEL, t.titel || {}); return t; };
const hat = (l, typ) => FX.hat(l || [], typ), an = BB => !!(BB.ally && BB.mode !== 'tutorial' && BB.mode !== 'zaehmen' && BB.fx);
const eigen = BB => (BB.fx && BB.fx.eff) || [];
const fl = (BB, text, cls, wer, ms) => setTimeout(() => { if (BB.active) BB.float(text, cls, wer); }, ms || 0);
const pt = (art, wer, ms) => setTimeout(() => { try { if (B.active) FX.partikel(art, wer); } catch (e) {} }, ms || 0);

/* ---------- Symbole ---------- */
const COL = { k: '#14262a', y: '#ffe28a', e: '#f4f1e8', c: '#9fe8ff', C: '#3fb7d8', w: '#ffffff' };
const svg = rows => { const p = {}; rows.forEach((r, y) => r.split('').forEach((ch, x) => { if (COL[ch]) (p[ch] = p[ch] || []).push(`M${x} ${y}h1v1h-1z`); }));
  return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${Object.keys(p).map(ch => `<path fill="${COL[ch]}" d="${p[ch].join('')}"/>`).join('')}</svg>`; };
Object.assign(FX.ICON, {
  zeit: svg(['.kkkkkkkkkk.', '.kyyyyyyyyk.', '..kyeeeeyk..', '...kyeeyk...', '....kyyk....', '.....kk.....', '....kyyk....', '...kyyyyk...', '..kyyeeyyk..', '.kyyeeeeyyk.', '.kkkkkkkkkk.', '............']),
  schild: svg(['.kkkkkkkkkk.', 'kcccwccCCCCk', 'kcwccccCCCCk', 'kccccccCCCCk', '.kcccccCCCk.', '.kcccccCCCk.', '..kccccCCk..', '...kcccCk...', '....kccCk...', '.....kCk....', '......k.....', '............'])
});
const sym = FX.symbol.bind(FX); FX.symbol = typ => ({ ignoriereSchaedlich: 'schild', rueckspulen: 'zeit', heilenNachSerie: 'heilen' })[typ] || sym(typ);
const besch = FX.beschreibung.bind(FX);
FX.beschreibung = e => { const t = T();
  if (e.typ === 'ignoriereSchaedlich' || e.typ === 'rueckspulen') return tx(t[e.typ], { p: pz(e.chance) });
  if (e.typ === 'heilenNachSerie') return tx(t.heilenNachSerie, { n: e.jede || 3, p: e.prozent });
  return besch(e); };
const buch = FX.faehigkeitenHtml.bind(FX); FX.faehigkeitenHtml = function () { T(); return buch.apply(null, arguments); };
{ const t = T(); t.titel = Object.assign({}, TITEL, t.titel); }

/* ---------- Stufe 1: Zeitschild ---------- */
// Aufruf aus effekte-31.js, wenn ein schädlicher Effekt auf dein Monster fallen würde: true = ignoriert (Text kommt in teile)
FX.ignoriert = function (BB, teile, ms) {
  if (!an(BB)) return false; const e = hat(eigen(BB), 'ignoriereSchaedlich'); if (!e || FX.z() >= e.chance) return false;
  const t = T(); if (teile) teile.push(tx(t.kIgnor, { ally: BB.ally.name })); fl(BB, t.fIgnor, 'fx-schild', 'ally', ms || 500); pt('schild', 'ally', Math.max(0, (ms || 500) - 40)); return true;
};
const stun = B.betaeubtJetzt; B.betaeubtJetzt = function (art) {
  const r = stun.apply(this, arguments);
  if (r && this.phase === 'monster' && an(this) && this.ally && FX.ignoriert(this, null, 700)) {   // der Gegner betäubt dein Monster: Zeitschild
    const S = this.s31; if (S) S.anhang = [S.anhang, tx(T().kIgnor, { ally: this.ally.name })].filter(Boolean).join(' ');
    return false;
  }
  return r;
};

/* ---------- Stufe 2: Rückspulen ---------- */
const negativ = BB => { const S = BB.s31 && BB.s31.ally; return !!(S && (S.brand || S.gift.length || S.blind > 0)) || !!BB.allyBetaeubt || !!BB.konter291; };
function spulen(BB) {   // würfelt; bei Erfolg: LP zurück, Effekte weg – liefert den Meldungstext oder ''
  const e = hat(eigen(BB), 'rueckspulen'); if (!e || !BB.ally) return '';
  const verlust = Math.max(0, Math.min(BB.fx.verlust || 0, BB.ally.lpMax - BB.ally.lp)), neg = negativ(BB);
  if (verlust <= 0 && !neg) return ''; if (FX.z() >= e.chance) return '';
  const t = T(), A = BB.s31 && BB.s31.ally;
  if (A) { A.brand = false; A.gift = []; A.blind = 0; } BB.allyBetaeubt = false; BB.konter291 = false;
  if (verlust > 0) { BB.ally.lp += verlust; BB.fx.verlust = 0; fl(BB, '+' + verlust + ' LP', 'fx-heil', 'ally', 380); }
  fl(BB, t.fRueck, 'fx-zeit', 'ally', 80); pt('zeit', 'ally', 40); if (verlust > 0) pt('heilen', 'ally', 380);
  if (LX.Legende && BB.scene) try { LX.Legende.rueckspulen(BB.scene); } catch (x) {}
  BB.drawAlly(); BB.drawHp();
  return verlust > 0 && neg ? tx(t.kRueckBeides, { ally: BB.ally.name, n: verlust }) : verlust > 0 ? tx(t.kRueck, { ally: BB.ally.name, n: verlust }) : t.kRueckEffekt;
}
const playerTurn = B.playerTurn;
B.playerTurn = function () {
  if (!this.active || !an(this) || this._spul45) return playerTurn.apply(this, arguments);
  const text = this.allyBetaeubt ? '' : spulen(this);
  if (!text) return playerTurn.apply(this, arguments);
  this.phase = 'monster'; this.actions([]); this.clearQ(); this.say(text);
  const args = arguments;
  this.wait(1900, () => { if (!this.active) return; this._spul45 = true; try { playerTurn.apply(this, args); } finally { this._spul45 = false; } });
};
const aussetzen = B.aussetzen;
B.aussetzen = function (wer) {   // betäubt: das Rückspulen kann auch die Betäubung löschen
  if (wer === 'ally' && this.active && an(this)) {
    const text = spulen(this);
    if (text) { this.phase = 'monster'; this.actions([]); this.clearQ(); this.say(text); this.wait(1900, () => { if (!this.active) return; this._spul45 = true; try { this.playerTurn(); } finally { this._spul45 = false; } }); return; }
  }
  return aussetzen.apply(this, arguments);
};

/* ---------- Stufe 3: Zeitsegen ---------- */
const nach = FX.nachTreffer.bind(FX);
FX.nachTreffer = function (BB, r) {
  const txt = nach(BB, r); if (!an(BB) || BB.ally.lp <= 0) return txt;
  const e = hat(eigen(BB), 'heilenNachSerie'); if (!e) return txt;
  const jede = e.jede || 3; if (!(BB.serie > 0 && BB.serie % jede === 0)) return txt;
  const n = Math.min(BB.ally.lpMax - BB.ally.lp, Math.round((BB.fx.verlust || 0) * e.prozent / 100)); if (n <= 0) return txt;
  BB.ally.lp += n; BB.drawAlly(); const t = T();
  fl(BB, '+' + n + ' LP', 'fx-heil', 'ally', 300); fl(BB, t.fSerie, 'fx-zeit', 'ally', 650); pt('heilen', 'ally', 280); pt('zeit', 'ally', 620);
  return [txt, tx(t.kSerie, { ally: BB.ally.name, n })].filter(Boolean).join(' ');
};

/* ---------- neuer Kampf / neues Monster im Team: nichts mitnehmen ---------- */
const start = FX.start.bind(FX); FX.start = function (BB) { const r = start(BB); BB._spul45 = false; return r; };
})();
