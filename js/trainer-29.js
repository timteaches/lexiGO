/* =====================================================================
   2.9 – Trainer werden nach jedem Sieg stärker. Rang = Zahl der bisherigen Siege gegen diese Person
   (steht schon im Spielstand: daten.trainer[id].siege). Zahlen: daten/lernlogik.json → teamkampf.steigerung.
   Rang 0 ist der erste Kampf (seit 2.9.1 schon auf dem Level deines Teams). Danach: höhere Level, mehr entwickelte Monster, ein drittes Monster,
   später Stufe 3 – und dafür mehr Fortuna.
   ===================================================================== */
(function () {
if (!window.LX) return;
const cfg = () => ((LX.Lernlogik && LX.Lernlogik.teamkampf) || {}).steigerung || null;

LX.Steigerung = {
  rang(siege) { const S = cfg(); return S ? Math.min(S.maxRang || 8, Math.max(0, siege || 0)) : 0; },
  /* D = Trainer-Eintrag; liefert { team, rang }. zufall nur für Tests austauschbar. */
  /* 2.9.1: Bezugslevel = stärkstes Monster deines aktiven Teams (sonst Begleiter) */
  bezug() {
    try { const SP = LX.Spielstand, MO = LX.Monster, uids = LX.Team && LX.Team.frei() ? LX.Team.aktiv() : [], es = uids.map(u => SP.eintrag(u)).filter(Boolean);
      if (!es.length && SP.begleiter()) es.push(SP.begleiter()); return es.reduce((m, e) => Math.max(m, MO.lvVon(e)), 1); } catch (e) { return 1; }
  },
  aufstellung(D, siege, zufall, bezug) {
    const S = cfg(), r = this.rang(siege), R = zufall || Math.random;
    const team = (D.team || []).map(f => Object.assign({}, f));
    if (!S) return { team, rang: 0 };
    // drittes Monster: ab dritterAbRang sicher, davor manchmal
    if (r && D.reserve && team.length < 3 && (r >= (S.dritterAbRang || 2) || R() < (S.dritterVorherChance || 0)))
      team.splice(team.length - 1, 0, { monster: D.reserve, level: team[0].level, stufe: 1 });
    const alt = LX.Herausforderung && LX.Herausforderung.aus;   // #aus-balance: Steigerung wie in 2.9
    const max = alt ? 12 : S.maxLevel || 14, n = team.length, plus = alt ? r : Math.floor(r * (S.levelProRang || 1));
    // 2.9.1: Level nach deinem Team – das Ass (letztes Monster) auf deinem Level, die anderen etwas darunter
    const ref = S.nachTeam === false || alt ? 0 : (bezug != null ? bezug : this.bezug()), ab = S.teamAbstand || [-2, -1, 0];
    team.forEach((f, i) => { const off = ab[Math.max(0, ab.length - (n - i))];
      f.level = Math.min(max, Math.max((f.level || 1) + plus, ref ? ref + off + plus : 0)); f.stufe = f.stufe || 1; f.bonus = !alt || r > 0;
      f.anteil = Math.min(S.bonusMax != null ? S.bonusMax : 0.5, (S.bonusAnteil || 0) + r * (S.bonusProRang || 0)); });
    // Entwicklungen von hinten (das Ass zuerst)
    if (r >= (S.stufe2AbRang || 1)) for (let k = 0; k < Math.min(n, r); k++) team[n - 1 - k].stufe = Math.max(2, team[n - 1 - k].stufe);
    const drei = r >= (S.stufe3AbRang || 5) ? (r >= (S.stufe3ZweiteAbRang || 7) ? 2 : 1) : 0;
    for (let k = 0; k < drei && k < n; k++) { const f = team[n - 1 - k]; if (f.level >= (S.stufe3MinLevel || 10)) f.stufe = 3; }
    // die Reihenfolge vor dem Ass wechselt, damit man nicht alles auswendig kennt
    if (r && n > 2 && R() < 0.5) { const a = team[0]; team[0] = team[1]; team[1] = a; }
    return { team, rang: r };
  },
  /* Fortuna: Faktor je Gegner und Prämie für Wiederholungskämpfe */
  lohn(rang, basisFaktor) {
    const S = cfg() || {};
    return { faktor: Math.min(S.fortunaFaktorMax || 2, basisFaktor + rang * (S.fortunaFaktorProRang || 0)), praemie: Math.min(S.praemieMax || 0, rang * (S.praemieProRang || 0)) };
  },
  /* entwickelte Gegner sind auch wirklich stärker (nur in gesteigerten Kämpfen) */
  staerken(foe, f) {
    if (!f || !f.bonus) return foe;
    if (LX.Herausforderung && !LX.Herausforderung.aus) return LX.Herausforderung.staerken(foe, f.anteil || 0, f.stufe || 1);   // 2.9.1
    if ((f.stufe || 1) < 2) return foe;
    const B = ((((LX.Lernlogik || {}).werte) || {}).stufenBonus || {})[f.stufe]; if (!B) return foe;
    foe.atk += B.atk || 0; foe.def += B.def || 0; foe.lpMax += B.lp || 0; foe.lp = foe.lpMax;
    return foe;
  },
  ansage(rang, team) {
    if (!rang) return null;
    const lv = Math.max(...team.map(f => f.level)), e = team.filter(f => f.stufe > 1).length;
    return 'Runde ' + (rang + 1) + ': Ich habe trainiert. ' + team.length + ' Monster, bis Level ' + lv + (e ? ', ' + (e === team.length ? 'alle entwickelt' : e === 1 ? 'eins davon entwickelt' : e + ' davon entwickelt') : '') + '. Wenn du gewinnst, lohnt es sich noch mehr!';
  }
};
})();
