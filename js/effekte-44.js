/* =====================================================================
   lexiGÓ 4.4 – Evo-Effekte für Unidad 3 und Prepositum (Daten: monster.effekte["2"|"3"] in den Lernstoff-Dateien)
     betaeuben        Datortuga, Mascotiger   Chance je Treffer: Der Getroffene setzt den nächsten Zug aus (auch für Gegner)
     atkProzent       Familiameise 3          dauerhaft mehr ATK (wie lpProzent, auch im Monsterbuch; auch für Gegner)
     zuordnungStun    Prepositum ab 2         Zuordnung komplett richtig → der Treffer betäubt sicher.
                                              garantie: spätestens jede n-te Aufgabe ist eine Zuordnung (sonst käme sie zu selten)
     werteProRichtig  Prepositum 3            jede richtig gelöste Angriffsaufgabe: ATK, DEF und LP +prozent der Werte zu Kampfbeginn,
                                              bis zum Ende dieses Kampfs (bleibt auch nach einem Wechsel im Teamkampf)
   Nicht für Gegner: zuordnungStun und werteProRichtig (hängen an deinen Antworten, wie „Verzeihen“).
   ===================================================================== */
(function () {
const B = LX.Battle, FX = LX.Effekte; if (!B || !FX) return;
const tx = (s, o) => LX.Text.with(s || '', o || {}), pz = c => String(Math.round(c * 100));
const TXT = {
  betaeuben: '{p} % Chance zu betäuben: Der Gegner setzt einen Zug aus.', atkProzent: 'Mehr Kraft: +{p} % ATK.',
  zuordnungStun: 'Zuordnung komplett richtig: Der Gegner ist sicher betäubt.', werteProRichtig: 'Jede richtige Antwort: ATK, DEF und LP +{p} % für diesen Kampf.',
  kWerte: '{monster} wächst: alle Werte +{p} %!', fWerte: 'WERTE +{p} %'
};
// alle Titel: effekte-31.js legt LX.Content.effekte.titel schon beim Laden an, die Grundtitel aus effekte.js fehlten seitdem im Monsterbuch
const TITEL = { vergeben: 'Verzeihen', atkProRunde: 'Aufdrehen', lpProzent: 'Ausdauer', ausweichen: 'Ausweichen', doppelbiss: 'Doppelbiss', heilen: 'Heilen', teamAura: 'Team-Aura', verbrennen: 'Verbrennen', brand: 'verbrannt', betaeubt: 'betäubt', betaeuben: 'Betäuben', atkProzent: 'Stärke', zuordnungStun: 'Volltreffer', werteProRichtig: 'Wachsen' };
const T = () => { const t = LX.Content.effekte || (LX.Content.effekte = {}); Object.keys(TXT).forEach(k => { if (t[k] == null) t[k] = TXT[k]; }); t.titel = Object.assign({}, TITEL, t.titel || {}); return t; };
const hat = (l, typ) => FX.hat(l || [], typ), an = BB => !!(BB.ally && BB.mode !== 'tutorial' && BB.mode !== 'zaehmen');

/* ---------- Texte und Symbole ---------- */
const besch = FX.beschreibung.bind(FX); FX.beschreibung = e => { const t = T();
  if (e.typ === 'betaeuben') return tx(t.betaeuben, { p: pz(e.chance) });
  if (e.typ === 'atkProzent' || e.typ === 'werteProRichtig') return tx(t[e.typ], { p: e.prozent });
  if (e.typ === 'zuordnungStun') return t.zuordnungStun;
  return besch(e); };
const sym = FX.symbol.bind(FX); FX.symbol = typ => ({ betaeuben: 'betaeubt', zuordnungStun: 'betaeubt', atkProzent: 'atk', werteProRichtig: 'atk' })[typ] || sym(typ);
const buch = FX.faehigkeitenHtml.bind(FX); FX.faehigkeitenHtml = function () { T(); return buch.apply(null, arguments); };

/* ---------- Mehr ATK (dauerhaft) ---------- */
const werte = LX.Monster.werte; LX.Monster.werte = function (uid) {
  const w = werte.apply(this, arguments); if (!w) return w;
  try { const a = hat(FX.von(w.art, w.stufe), 'atkProzent'); if (a) { const plus = Math.max(1, Math.round(w.atk * a.prozent / 100)); w.atk += plus; if (w.bonus && w.bonus.stufe) w.bonus.stufe = Object.assign({}, w.bonus.stufe, { atk: (w.bonus.stufe.atk || 0) + plus }); } } catch (x) {}
  return w;
};

/* ---------- Betäuben ---------- */
const stun = B.betaeubtJetzt; B.betaeubtJetzt = function (art) {
  if (!an(this)) return stun.apply(this, arguments);
  const gegner = this.phase === 'monster';
  if (!gegner && this._zuStun) { this._zuStun = false; return true; }
  const e = hat(gegner ? this.s31 && this.s31.foe && this.s31.foe.eff : this.fx && this.fx.eff, 'betaeuben');
  if (e) return FX.z() < e.chance;   // 4.9: die Chance steht jetzt je Stufe in den Daten (Prepositum ab Stufe 1); der alte Grundwert würde sonst ein zweites Mal würfeln
  return stun.apply(this, arguments);
};

/* ---------- Prepositum: Zuordnung ---------- */
const zs = BB => an(BB) && BB.fx && hat(BB.fx.eff, 'zuordnungStun');
const match = B.askMatch; B.askMatch = function () { this._ohneZu = 0; return match.apply(this, arguments); };
const attack = B.attack; B.attack = function () {   // steht außen vor den Schreib-, Satz- und Unidad-2-Fragen
  this._zuStun = false; const e = zs(this), boss = this.boss && this.boss.regel === 'schild';   // Iváns Wortschild braucht geschriebene Wörter
  if (e && !boss && !this.mcOnly && this.pool.length >= 2 && (this._ohneZu || 0) >= (e.garantie || 3) - 1) { this.fleeBtn(); this.say(''); this.typ = 'zuordnung'; this.askMatch(); return; }
  this._ohneZu = (this._ohneZu || 0) + 1; return attack.apply(this, arguments);
};
const check = B.checkMatch; B.checkMatch = function () {
  if (this.phase === 'match') { const M = this.match, voll = M.left.every((w, i) => M.pairs[i] != null && M.right[M.pairs[i]].id === w.id); this._zuStun = !!(zs(this) && voll); }
  return check.apply(this, arguments);
};

/* ---------- Prepositum Stufe 3: jede richtige Antwort stärkt ---------- */
function anwenden(BB, n) {   // n Schritte auf das kämpfende Monster legen
  const e = hat(BB.fx.eff, 'werteProRichtig'), a = BB.ally, b = BB._basis44, vor = a.plus44 || { n: 0, atk: 0, def: 0, lp: 0 }, f = e.prozent / 100 * n;
  const neu = { n, atk: Math.round(b.atk * f), def: Math.round(b.def * f), lp: Math.round(b.lpMax * f) };
  a.atk += neu.atk - vor.atk; a.def += neu.def - vor.def; a.lpMax += neu.lp - vor.lp; a.lp += neu.lp - vor.lp; a.plus44 = neu; BB.fx.plus44 = e.prozent * n;
}
const start = FX.start.bind(FX); FX.start = function (BB) {
  const r = start(BB), a = BB.ally; BB._zuStun = false; BB._ohneZu = 0;
  if (a && BB.fx && an(BB) && hat(BB.fx.eff, 'werteProRichtig')) { delete a.plus44; BB._basis44 = { atk: a.atk, def: a.def, lpMax: a.lpMax }; const n = (BB._mehr44 || {})[a.uid] || 0; if (n) anwenden(BB, n); }
  return r;
};
const open = B.open; B.open = function () { this._mehr44 = {}; return open.apply(this, arguments); };
const resolve = B.resolveAttack; B.resolveAttack = function (wirkung, wort, fb, richtig, n) {
  const e = an(this) && this.fx && hat(this.fx.eff, 'werteProRichtig');
  if (e && wirkung > 0 && richtig >= n && this._basis44) {
    const z = (this._mehr44[this.ally.uid] || 0) + 1; this._mehr44[this.ally.uid] = z; anwenden(this, z); this.drawAlly();
    const t = T(), p = e.prozent * z; setTimeout(() => { if (this.active) { FX.partikel('atk', 'ally'); this.float(tx(t.fWerte, { p }), 'fx-atk', 'ally'); } }, 80);
  }
  return resolve.apply(this, arguments);
};
// Die zusätzlichen LP gelten nur im Kampf: beim Sichern zählt der Schaden, nicht der Bonus
const setLp = LX.Monster.setLp; LX.Monster.setLp = function (uid, lp) {
  const a = B.ally; if (B.active && a && a.uid === uid && a.plus44 && lp > 0) lp = Math.max(1, lp - a.plus44.lp);
  return setLp.call(this, uid, lp);
};
})();
