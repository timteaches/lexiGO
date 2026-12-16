/* =====================================================================
   lexiGÓ 2.3 – Statuseffekte der Evolutionsstufen (Daten: lernstoff.json → monster.effekte["2"|"3"])
   vergeben     Hablarabe    falsche Antworten zählen trotzdem voll (anzahl pro Kampf)
   atkProRunde  Actividachs  je Runde +prozent der Grund-ATK (Runde 1: +0)
   lpProzent    Actividachs  dauerhaft mehr LP (in LX.Monster.werte, auch im Monsterbuch)
   ausweichen   Quedagato    Chance, dem Gegenangriff ganz auszuweichen
   doppelbiss   Ser-piente   Chance auf einen zweiten Biss mit gleichem Schaden
   heilen       Amigockel    beim Treffer prozent der in der letzten Runde verlorenen LP zurück
   teamAura     Amigockel    solange es im Team ist: das kämpfende Monster bekommt +lpProzent LP und +atkProzent ATK für den Kampf
   verbrennen   Holamander   Chance zu verbrennen; Gegner verliert vor jedem seiner Züge prozentProRunde der max. LP,
                             nicht stapelbar; ist er schon verbrannt, macht der Treffer bonusSchaden % mehr
   Sichtbar: Symbole rechts in der LP-Zeile der Namensschilder (mit Zähler), kleine Pixel-Effekte über den Monstern.
   Zufall über LX.Battle.zufall (Tests). Gilt nur für eigene Monster (wilde Monster sind Stufe 1). Texte: LX.Content.effekte.
   ===================================================================== */
(function () {
const ICON = {"brand": "<svg viewBox=\"0 0 12 12\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><path fill=\"#14262a\" d=\"M5 0h1v1h-1zM4 1h1v1h-1zM6 1h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM9 2h1v1h-1zM3 3h1v1h-1zM7 3h1v1h-1zM9 3h2v1h-2zM2 4h1v1h-1zM8 4h1v1h-1zM10 4h1v1h-1zM2 5h1v1h-1zM10 5h1v1h-1zM1 6h1v1h-1zM11 6h1v1h-1zM1 7h1v1h-1zM11 7h1v1h-1zM1 8h1v1h-1zM11 8h1v1h-1zM1 9h1v1h-1zM11 9h1v1h-1zM2 10h1v1h-1zM10 10h1v1h-1zM3 11h7v1h-7z\"/><path fill=\"#ff9a3c\" d=\"M5 1h1v1h-1zM5 2h1v1h-1zM4 3h1v1h-1zM6 3h1v1h-1zM3 4h1v1h-1zM7 4h1v1h-1zM9 4h1v1h-1zM3 5h1v1h-1zM6 5h1v1h-1zM9 5h1v1h-1zM2 6h1v1h-1zM5 6h1v1h-1zM7 6h1v1h-1zM10 6h1v1h-1zM2 7h1v1h-1zM4 7h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM2 8h1v1h-1zM10 8h1v1h-1zM2 9h1v1h-1zM10 9h1v1h-1zM3 10h1v1h-1zM9 10h1v1h-1z\"/><path fill=\"#e8443a\" d=\"M5 3h1v1h-1zM4 4h3v1h-3zM4 5h2v1h-2zM7 5h2v1h-2zM3 6h2v1h-2zM8 6h2v1h-2zM3 7h1v1h-1zM9 7h1v1h-1zM3 8h1v1h-1zM9 8h1v1h-1zM3 9h2v1h-2zM8 9h2v1h-2zM4 10h5v1h-5z\"/><path fill=\"#ffe28a\" d=\"M6 6h1v1h-1zM5 7h3v1h-3zM4 8h5v1h-5zM5 9h3v1h-3z\"/></svg>", "betaeubt": "<svg viewBox=\"0 0 12 12\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><path fill=\"#14262a\" d=\"M5 0h1v1h-1zM4 1h1v1h-1zM6 1h1v1h-1zM4 2h1v1h-1zM6 2h1v1h-1zM0 3h5v1h-5zM6 3h5v1h-5zM0 4h1v1h-1zM10 4h1v1h-1zM1 5h1v1h-1zM9 5h1v1h-1zM2 6h1v1h-1zM8 6h1v1h-1zM2 7h1v1h-1zM9 7h1v1h-1zM1 8h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM9 8h1v1h-1zM1 9h1v1h-1zM3 9h1v1h-1zM7 9h1v1h-1zM9 9h1v1h-1zM1 10h2v1h-2zM8 10h2v1h-2z\"/><path fill=\"#ffe28a\" d=\"M5 1h1v1h-1zM5 2h1v1h-1zM5 3h1v1h-1zM1 4h9v1h-9zM2 5h3v1h-3zM7 5h2v1h-2zM3 6h2v1h-2zM7 6h1v1h-1zM3 7h1v1h-1zM5 7h2v1h-2zM8 7h1v1h-1zM2 8h1v1h-1zM8 8h1v1h-1z\"/><path fill=\"#ffc93c\" d=\"M5 5h2v1h-2zM5 6h2v1h-2zM4 7h1v1h-1zM7 7h1v1h-1zM3 8h1v1h-1zM7 8h1v1h-1zM2 9h1v1h-1zM8 9h1v1h-1z\"/></svg>", "feder": "<svg viewBox=\"0 0 12 12\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><path fill=\"#14262a\" d=\"M9 0h2v1h-2zM7 1h2v1h-2zM10 1h1v1h-1zM6 2h1v1h-1zM10 2h1v1h-1zM5 3h1v1h-1zM10 3h1v1h-1zM4 4h1v1h-1zM10 4h1v1h-1zM3 5h1v1h-1zM9 5h1v1h-1zM3 6h1v1h-1zM8 6h1v1h-1zM2 7h1v1h-1zM7 7h1v1h-1zM2 8h1v1h-1zM6 8h1v1h-1zM1 9h5v1h-5zM1 10h1v1h-1zM0 11h1v1h-1z\"/><path fill=\"#c9c3ef\" d=\"M9 1h1v1h-1zM7 2h2v1h-2zM6 3h1v1h-1zM8 3h1v1h-1zM5 4h1v1h-1zM7 4h1v1h-1zM4 5h1v1h-1zM6 5h1v1h-1zM5 6h1v1h-1zM4 7h1v1h-1zM3 8h1v1h-1z\"/><path fill=\"#8a83b8\" d=\"M9 2h1v1h-1zM9 3h1v1h-1zM8 4h2v1h-2zM7 5h2v1h-2zM6 6h2v1h-2zM5 7h2v1h-2zM4 8h2v1h-2z\"/><path fill=\"#ffffff\" d=\"M7 3h1v1h-1zM6 4h1v1h-1zM5 5h1v1h-1zM4 6h1v1h-1zM3 7h1v1h-1z\"/></svg>", "atk": "<svg viewBox=\"0 0 12 12\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><path fill=\"#14262a\" d=\"M5 0h2v1h-2zM4 1h1v1h-1zM7 1h1v1h-1zM3 2h1v1h-1zM8 2h1v1h-1zM2 3h1v1h-1zM9 3h1v1h-1zM1 4h4v1h-4zM7 4h4v1h-4zM4 5h1v1h-1zM7 5h1v1h-1zM4 6h1v1h-1zM7 6h1v1h-1zM4 7h1v1h-1zM7 7h1v1h-1zM4 8h1v1h-1zM7 8h1v1h-1zM4 9h1v1h-1zM7 9h1v1h-1zM4 10h4v1h-4z\"/><path fill=\"#ffd0c4\" d=\"M5 1h1v1h-1zM4 2h1v1h-1zM3 3h1v1h-1z\"/><path fill=\"#e8443a\" d=\"M6 1h1v1h-1zM5 2h3v1h-3zM4 3h5v1h-5zM5 4h2v1h-2zM5 5h2v1h-2zM5 6h2v1h-2zM5 7h1v1h-1zM5 8h1v1h-1z\"/><path fill=\"#9a2f22\" d=\"M6 7h1v1h-1zM6 8h1v1h-1zM5 9h2v1h-2z\"/></svg>", "ausweichen": "<svg viewBox=\"0 0 12 12\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><path fill=\"#14262a\" d=\"M2 1h7v1h-7zM1 2h1v1h-1zM9 2h1v1h-1zM2 3h8v1h-8zM4 4h7v1h-7zM3 5h1v1h-1zM11 5h1v1h-1zM4 6h7v1h-7zM1 7h6v1h-6zM0 8h1v1h-1zM7 8h1v1h-1zM1 9h6v1h-6z\"/><path fill=\"#ffffff\" d=\"M2 2h7v1h-7zM1 8h6v1h-6z\"/><path fill=\"#9fd6ff\" d=\"M4 5h7v1h-7z\"/></svg>", "biss": "<svg viewBox=\"0 0 12 12\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><path fill=\"#14262a\" d=\"M0 1h12v1h-12zM0 2h1v1h-1zM11 2h1v1h-1zM0 3h1v1h-1zM2 3h1v1h-1zM4 3h1v1h-1zM7 3h1v1h-1zM9 3h1v1h-1zM11 3h1v1h-1zM0 4h1v1h-1zM2 4h1v1h-1zM4 4h1v1h-1zM7 4h1v1h-1zM9 4h1v1h-1zM11 4h1v1h-1zM1 5h1v1h-1zM3 5h1v1h-1zM8 5h1v1h-1zM10 5h1v1h-1zM1 6h1v1h-1zM3 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM0 7h1v1h-1zM2 7h1v1h-1zM4 7h1v1h-1zM7 7h1v1h-1zM9 7h1v1h-1zM11 7h1v1h-1zM0 8h1v1h-1zM2 8h1v1h-1zM4 8h1v1h-1zM7 8h1v1h-1zM9 8h1v1h-1zM11 8h1v1h-1zM0 9h1v1h-1zM11 9h1v1h-1zM0 10h12v1h-12z\"/><path fill=\"#e8443a\" d=\"M1 2h10v1h-10zM1 9h10v1h-10z\"/><path fill=\"#fff4dc\" d=\"M1 3h1v1h-1zM3 3h1v1h-1zM8 3h1v1h-1zM10 3h1v1h-1zM1 4h1v1h-1zM3 4h1v1h-1zM8 4h1v1h-1zM10 4h1v1h-1zM1 7h1v1h-1zM3 7h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM1 8h1v1h-1zM3 8h1v1h-1zM8 8h1v1h-1zM10 8h1v1h-1z\"/></svg>", "heilen": "<svg viewBox=\"0 0 12 12\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><path fill=\"#14262a\" d=\"M4 1h4v1h-4zM4 2h1v1h-1zM7 2h1v1h-1zM4 3h1v1h-1zM7 3h1v1h-1zM1 4h4v1h-4zM7 4h4v1h-4zM1 5h1v1h-1zM10 5h1v1h-1zM1 6h1v1h-1zM9 6h1v1h-1zM1 7h4v1h-4zM7 7h4v1h-4zM4 8h1v1h-1zM7 8h1v1h-1zM4 9h1v1h-1zM7 9h1v1h-1zM4 10h4v1h-4z\"/><path fill=\"#b8f0a8\" d=\"M5 2h1v1h-1zM2 5h1v1h-1z\"/><path fill=\"#4fc35a\" d=\"M6 2h1v1h-1zM5 3h2v1h-2zM5 4h2v1h-2zM3 5h7v1h-7zM2 6h7v1h-7zM5 7h2v1h-2zM5 8h2v1h-2zM5 9h2v1h-2z\"/></svg>", "aura": "<svg viewBox=\"0 0 12 12\" shape-rendering=\"crispEdges\" aria-hidden=\"true\"><path fill=\"#14262a\" d=\"M2 0h8v1h-8zM1 1h1v1h-1zM10 1h1v1h-1zM1 2h1v1h-1zM10 2h1v1h-1zM1 3h1v1h-1zM10 3h1v1h-1zM1 4h1v1h-1zM10 4h1v1h-1zM1 5h1v1h-1zM10 5h1v1h-1zM1 6h1v1h-1zM10 6h1v1h-1zM2 7h1v1h-1zM9 7h1v1h-1zM3 8h1v1h-1zM8 8h1v1h-1zM4 9h1v1h-1zM7 9h1v1h-1zM5 10h2v1h-2z\"/><path fill=\"#ffe28a\" d=\"M2 1h8v1h-8zM2 2h1v1h-1zM9 2h1v1h-1zM2 3h1v1h-1zM9 3h1v1h-1zM2 4h1v1h-1zM9 4h1v1h-1zM2 5h1v1h-1zM9 5h1v1h-1zM2 6h1v1h-1zM9 6h1v1h-1zM3 7h1v1h-1zM8 7h1v1h-1zM4 8h1v1h-1zM7 8h1v1h-1zM5 9h2v1h-2z\"/><path fill=\"#ffc93c\" d=\"M3 2h6v1h-6zM3 3h1v1h-1zM6 3h1v1h-1zM8 3h1v1h-1zM3 4h1v1h-1zM8 4h1v1h-1zM3 5h2v1h-2zM7 5h2v1h-2zM3 6h3v1h-3zM7 6h2v1h-2zM4 7h4v1h-4zM5 8h2v1h-2z\"/><path fill=\"#d94f3a\" d=\"M4 3h2v1h-2zM7 3h1v1h-1zM4 4h4v1h-4zM5 5h2v1h-2zM6 6h1v1h-1z\"/></svg>"};
const V = {
  vergeben: 'Verzeiht bis zu {n} Fehler pro Kampf – voller Schaden trotz falscher Antwort.',
  atkProRunde: 'Wird jede Runde stärker: +{p} % der Grund-ATK pro Runde.',
  lpProzent: 'Mehr Ausdauer: +{p} % LP.',
  ausweichen: '{p} % Chance, einem Angriff auszuweichen.',
  doppelbiss: '{p} % Chance auf einen Doppelbiss.',
  heilen: 'Heilt beim Angriff {p} % der LP, die es in der letzten Runde verloren hat.',
  teamAura: 'Im Team: Das kämpfende Monster bekommt +{lp} % LP und +{atk} % ATK für den Kampf.',
  verbrennen: '{p} % Chance zu verbrennen (−{q} % der max. LP pro Runde, nicht stapelbar).',
  verbrennenBonus: ' Ist der Gegner schon verbrannt: +{b} % Schaden.',
  kVergeben: '{ally} verzeiht den Fehler – voller Treffer! (noch {n})', kVergebenMehr: '{ally} verzeiht {k} Fehler – zählt wie richtig. (noch {n})',
  kVerbrannt: '{monster} brennt!', kBrennt: '{monster} brennt und verliert {n} LP.', kBrandBonus: 'Treffer in die Flammen: +{b} %!',
  kDoppel: 'Doppelbiss!', kAusweichen: '{ally} weicht geschickt aus!', kHeilen: '{ally} holt sich {n} LP zurück.',
  kAura: '{quelle} feuert das Team an: +{lp} % LP, +{atk} % ATK.', kAtk: '{ally} ATK +{p} %',
  fBrand: 'BRAND', fDoppel: 'DOPPELBISS', fAus: 'AUSGEWICHEN', fVergeben: 'VERZIEHEN',
  titel: { vergeben: 'Verzeihen', atkProRunde: 'Aufdrehen', lpProzent: 'Ausdauer', ausweichen: 'Ausweichen', doppelbiss: 'Doppelbiss', heilen: 'Heilen', teamAura: 'Team-Aura', verbrennen: 'Verbrennen', brand: 'verbrannt', betaeubt: 'betäubt' }
};
const T = () => { const t = LX.Content.effekte || (LX.Content.effekte = {}); Object.keys(V).forEach(k => { if (t[k] == null) t[k] = V[k]; }); return t; };
const tx = (s, o) => LX.Text.with(s || '', o || {}), esc = s => LX.esc(String(s == null ? '' : s));
const pz = c => String(Math.round(c * 100));

const FX = LX.Effekte = {
  ICON,
  // Effekte einer Art auf einer Stufe (Liste, nie null)
  von(art, stufe) { const m = LX.Lernstoff.monster(art), E = m && m.effekte; if (!E) return []; let s = Math.max(1, stufe || 1); while (s > 1 && !E[s]) s--; return (E[s] || []).slice(); },
  hat(liste, typ) { return liste.find(e => e.typ === typ) || null; },
  beschreibung(e) {
    const t = T();
    switch (e.typ) {
      case 'vergeben': return tx(t.vergeben, { n: e.anzahl });
      case 'atkProRunde': return tx(t.atkProRunde, { p: e.prozent });
      case 'lpProzent': return tx(t.lpProzent, { p: e.prozent });
      case 'ausweichen': return tx(t.ausweichen, { p: pz(e.chance) });
      case 'doppelbiss': return tx(t.doppelbiss, { p: pz(e.chance) });
      case 'heilen': return tx(t.heilen, { p: e.prozent });
      case 'teamAura': return tx(t.teamAura, { lp: e.lpProzent, atk: e.atkProzent });
      case 'verbrennen': return tx(t.verbrennen, { p: pz(e.chance), q: e.prozentProRunde }) + (e.bonusSchaden ? tx(t.verbrennenBonus, { b: e.bonusSchaden }) : '');
    } return '';
  },
  symbol(typ) { return ({ vergeben: 'feder', atkProRunde: 'atk', lpProzent: 'heilen', ausweichen: 'ausweichen', doppelbiss: 'biss', heilen: 'heilen', teamAura: 'aura', verbrennen: 'brand' })[typ] || 'aura'; },
  z() { return (LX.Battle.zufall || Math.random)(); },
  // Monsterbuch: Fähigkeiten je Stufe (Stufe 2 und 3), erreichte hervorgehoben
  faehigkeitenHtml(art, stufe) {
    const m = LX.Lernstoff.monster(art), E = m && m.effekte; if (!E) return '';
    const T0 = LX.Content.sammelbuch || {}, zeilen = Object.keys(E).sort().map(s => {
      const liste = E[s] || [], an = (stufe || 0) >= +s, neu = liste.filter(e => !(E[s - 1] || []).some(x => JSON.stringify(x) === JSON.stringify(e)));
      return `<div class="bk-fh${an ? ' an' : ''}"><span class="bk-fh-s">${esc(tx(T0.stufe || 'Stufe {n}', { n: s }))}</span><span class="bk-fh-ic">${(neu.length ? neu : liste).map(e => `<i class="st-ic">${ICON[this.symbol(e.typ)] || ''}</i>`).join('')}</span><span class="bk-fh-t">${(neu.length ? neu : liste).map(e => `<b>${esc(T().titel[e.typ] || e.typ)}</b> ${esc(this.beschreibung(e))}`).join('<br>')}</span></div>`; });
    return `<div class="bk-faeh"><h4 class="bk-h">${esc(T0.faehigkeiten || 'Fähigkeiten durch Evolution')}</h4>${zeilen.join('')}</div>`;
  },

  /* ---------- Kampfbeginn ---------- */
  start(B) {
    const t = T(), a = B.ally; B.fx = { eff: [], vergebenRest: 0, runde: 0, atkPlus: 0, brand: false, verlust: 0, aura: null, startText: '' };
    if (!a || B.mode === 'tutorial') return;
    const S = B.fx; S.eff = this.von(a.art, a.stufe);
    const vg = this.hat(S.eff, 'vergeben'); if (vg) S.vergebenRest = vg.anzahl;
    // Team-Aura: irgendein Monster im Team mit teamAura (auch das kämpfende selbst)
    const team = LX.Team && LX.Team.frei() && LX.Team.aktiv().length ? LX.Team.eintraege() : LX.Spielstand.team(); let quelle = null, au = null;   // 2.5: nach der Freischaltung zählt nur das aktive Team
    team.forEach(e => { const x = this.hat(this.von(e.art, e.stufe), 'teamAura'); if (x && !au) { au = x; quelle = e; } });
    if (au) {
      const lp = Math.round(a.lpMax * au.lpProzent / 100), atk = Math.max(1, Math.round(a.atk * au.atkProzent / 100));
      a.lpMax += lp; a.lp += lp; a.atk += atk; S.aura = { lp, atk, quelle: quelle.art, def: au };
      setTimeout(() => { if (B.active) this.partikel('aura', 'ally'); }, 900);
      S.startText = tx(t.kAura, { quelle: LX.Lernstoff.monster(quelle.art).name, lp: au.lpProzent, atk: au.atkProzent });
    }
  },
  aktiv(B) { return !!(B.fx && B.ally && B.mode !== 'tutorial'); },

  /* ---------- Hablarabe: Fehler verzeihen ---------- */
  vergeben(B, k) {
    if (!this.aktiv(B) || !k || B.fx.vergebenRest <= 0) return 0;
    const n = Math.min(k, B.fx.vergebenRest); B.fx.vergebenRest -= n;
    B.fx.vergebenText = tx(n > 1 ? T().kVergebenMehr : T().kVergeben, { ally: B.ally.name, k: n, n: B.fx.vergebenRest });
    setTimeout(() => { if (B.active) { this.partikel('feder', 'ally'); B.float(T().fVergeben, 'fx-feder', 'ally'); } }, 120);
    B.drawAlly(); return n;
  },

  /* ---------- Angriff: ATK der Runde (Actividachs) ---------- */
  atk(B) {
    if (!this.aktiv(B)) return B.ally ? B.ally.atk : 0;
    const S = B.fx; S.runde++;
    const ar = this.hat(S.eff, 'atkProRunde');
    if (ar) { const basis = (LX.Lernstoff.monster(B.ally.art).basis || {}).atk || B.ally.atk; S.atkPlus = basis * ar.prozent / 100 * (S.runde - 1); if (S.runde > 1) setTimeout(() => { if (B.active) this.partikel('atk', 'ally'); }, 60); B.drawAlly(); }
    return B.ally.atk + (S.atkPlus || 0);
  },
  // Schaden vor dem Treffer: Brand-Bonus (Holamander 3), Doppelbiss (Ser-piente)
  vorTreffer(B, dmg) {
    const out = { dmg, doppel: 0, bonus: 0 }; if (!this.aktiv(B) || dmg <= 0) return out;
    const S = B.fx, vb = this.hat(S.eff, 'verbrennen'), db = this.hat(S.eff, 'doppelbiss');
    if (vb && vb.bonusSchaden && S.brand) { const neu = Math.max(dmg + 1, Math.round(dmg * (1 + vb.bonusSchaden / 100))); out.bonus = vb.bonusSchaden; out.dmg = neu; }
    if (db && this.z() < db.chance) out.doppel = out.dmg;
    return out;
  },
  // nach dem Treffer: Doppelbiss anzeigen, verbrennen, heilen – liefert Zusatztext
  nachTreffer(B, r) {
    if (!this.aktiv(B)) return ''; const t = T(), S = B.fx, teile = [];
    if (r.bonus) teile.push(tx(t.kBrandBonus, { b: r.bonus }));
    if (r.doppel) { teile.push(t.kDoppel); setTimeout(() => { if (!B.active) return; B.float('−' + r.doppel + ' LP', 'big', 'foe'); this.partikel('biss', 'foe'); }, 380); setTimeout(() => { if (B.active) B.float(t.fDoppel, 'fx-biss', 'foe'); }, 700); }
    const vb = this.hat(S.eff, 'verbrennen');
    if (vb && !S.brand && B.foe.lp > 0 && this.z() < vb.chance) { S.brand = true; S.brandProzent = vb.prozentProRunde; teile.push(tx(t.kVerbrannt, { monster: B.foe.name })); setTimeout(() => { if (B.active) { this.partikel('brand', 'foe'); B.float(t.fBrand, 'fx-brand', 'foe'); } }, 520); B.drawHp(); }
    const hl = this.hat(S.eff, 'heilen');
    if (hl && S.verlust > 0 && B.ally.lp > 0 && B.ally.lp < B.ally.lpMax) {
      const n = Math.min(B.ally.lpMax - B.ally.lp, Math.max(1, Math.round(S.verlust * hl.prozent / 100)));
      B.ally.lp += n; S.verlust = 0; B.drawAlly(); teile.push(tx(t.kHeilen, { ally: B.ally.name, n }));
      setTimeout(() => { if (B.active) { B.float('+' + n + ' LP', 'fx-heil', 'ally'); this.partikel('heilen', 'ally'); } }, 260);
    }
    return teile.join(' ');
  },

  /* ---------- Zug des Gegners: Brand vorher, Ausweichen ---------- */
  brennen(B) {
    if (!this.aktiv(B) || !B.fx.brand || B.foe.lp <= 0) return null;
    const K = B.K(); let n = Math.max(1, Math.round(B.foe.lpMax * (B.fx.brandProzent || 5) / 100)), lp = B.foe.lp - n;
    if (lp <= 0 && K.fangfenster && B.foe.lp / B.foe.lpMax >= K.fangLpUnter) lp = 1;   // wie beim Angriff: das Fangfenster bleibt
    n = B.foe.lp - Math.max(0, lp); B.foe.lp = Math.max(0, lp); B.drawHp();
    this.partikel('brand', 'foe'); B.float('−' + n + ' LP', 'fx-brand', 'foe');
    return { text: tx(T().kBrennt, { monster: B.foe.name, n }), tot: B.foe.lp <= 0 };
  },
  ausweichen(B) {
    if (!this.aktiv(B)) return false; const a = this.hat(B.fx.eff, 'ausweichen');
    return !!a && this.z() < a.chance;
  },
  ausweichText(B) { return tx(T().kAusweichen, { ally: B.ally.name }); },
  zeigeAusweichen(B) { this.partikel('ausweichen', 'ally'); B.float(T().fAus, 'fx-aus', 'ally'); },
  verlust(B, n) { if (B.fx) B.fx.verlust = Math.max(0, n || 0); },

  /* ---------- Symbole in der LP-Zeile ---------- */
  icons(B, wer) {
    if (!B.fx) return ''; const t = T(), S = B.fx, out = [];
    const ic = (k, tip, zahl, cls) => `<i class="st-ic ${cls || ''}" title="${esc(tip)}">${ICON[k] || ''}${zahl != null && zahl !== '' ? `<b>${esc(zahl)}</b>` : ''}</i>`;
    if (wer === 'foe') {
      if (S.brand) out.push(ic('brand', t.titel.brand, '', 'an'));
      if (B.foeBetaeubt) out.push(ic('betaeubt', t.titel.betaeubt, '', 'an'));
    } else if (B.ally) {
      if (B.allyBetaeubt) out.push(ic('betaeubt', t.titel.betaeubt, '', 'an'));
      S.eff.forEach(e => {
        if (e.typ === 'lpProzent' || e.typ === 'atkProzent') return;   // dauerhaft, steckt schon in den Werten
        if (e.typ === 'werteProRichtig') { out.push(ic('atk', t.titel.werteProRichtig + ': ' + this.beschreibung(e), S.plus44 ? '+' + S.plus44 + '%' : '')); return; }   // 4.4 Prepositum
        if (e.typ === 'vergeben') out.push(ic('feder', t.titel.vergeben + ': ' + this.beschreibung(e), S.vergebenRest, S.vergebenRest ? '' : 'leer'));
        else if (e.typ === 'atkProRunde') out.push(ic('atk', t.titel.atkProRunde + ': ' + this.beschreibung(e), S.atkPlus ? '+' + Math.round(e.prozent * Math.max(0, S.runde - 1)) + '%' : ''));
        else out.push(ic(this.symbol(e.typ), t.titel[e.typ] + ': ' + this.beschreibung(e), e.chance != null ? pz(e.chance) + '%' : ''));
      });
      if (S.aura && !this.hat(S.eff, 'teamAura')) out.push(ic('aura', t.titel.teamAura + ': ' + this.beschreibung(S.aura.def)));
    }
    return out.length ? `<span class="st-row">${out.join('')}</span>` : '';
  },

  /* ---------- kleine Pixel-Effekte über einem Monster ---------- */
  partikel(art, wer) {
    try {
      const B = LX.Battle; if (!B.scene || !B.scene.screenPos) return;
      if (art === 'heilen' && B.scene.keAn && LX.Darstellung.sicher('Heilen (2.6)', () => LX.Kampfeffekte.heilen(B.scene, wer || 'foe'), false)) { LX.Kampfeffekte.platte(wer || 'foe', 'heilung'); return; }   // 2.6: Heil-Effekt in der Szene
      const p = B.scene.screenPos(wer || 'foe');
      const box = document.createElement('div'); box.className = 'fxp fxp-' + art; box.style.left = Math.round(p.x) + 'px'; box.style.top = Math.round(p.y + 40) + 'px';
      const n = { brand: 12, heilen: 9, feder: 5, atk: 6, ausweichen: 6, biss: 2, aura: 10 }[art] || 8;
      for (let i = 0; i < n; i++) { const s = document.createElement('i'); s.style.setProperty('--x', Math.round((Math.random() - 0.5) * 90) + 'px'); s.style.setProperty('--y', Math.round(-30 - Math.random() * 60) + 'px'); s.style.setProperty('--d', Math.round(i * 45) + 'ms'); s.style.left = Math.round((Math.random() - 0.5) * 50) + 'px'; s.style.top = Math.round((Math.random() - 0.5) * 30) + 'px'; box.appendChild(s); }
      document.body.appendChild(box); setTimeout(() => box.remove(), 1300);
    } catch (x) {}
  }
};

/* ---------- dauerhafte LP (lpProzent) in den Werten eigener Monster ---------- */
const werteVorher = LX.Monster.werte.bind(LX.Monster);
LX.Monster.werte = function (uid) {
  const w = werteVorher(uid); if (!w) return w;
  try {
    const lpP = FX.hat(FX.von(w.art, w.stufe), 'lpProzent');
    if (lpP) { const plus = Math.round(w.lpMax * lpP.prozent / 100), e = LX.Spielstand.eintrag(uid); w.lpMax += plus; w.lp = Math.max(0, w.lpMax - LX.Monster.schadenJetzt(e, w.lpMax)); w.angeschlagen = w.lp < w.lpMax * 0.5; if (w.bonus && w.bonus.stufe) w.bonus.stufe = Object.assign({}, w.bonus.stufe, { lp: (w.bonus.stufe.lp || 0) + plus }); w.faehigkeitLp = plus; }
  } catch (x) {}
  return w;
};
})();
