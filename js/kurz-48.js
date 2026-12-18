/* =====================================================================
   lexiGÓ 4.8 – Kurze Runde (LX.Kurz48): unter drei Minuten, für Bus und Pausenhof
   1 Begegnung (ein wildes Monster der Gegend, bei Bedarf ein Gast) → 1 Fund (Schatz) → 1 Mahlzeit im Stall (3 Happen).
   Oben steht ein kleiner Fortschritt mit den drei Schritten. Jeder Schritt lässt sich überspringen, Abbrechen geht immer.
   Am Ende: +10 Fortuna und „Gut gemacht“. Zählt für das Tagesziel „kurze Runde“ und den Orden „Pausenheld“.
   Start: Menü › Kurze Runde, im Fenster „Heute“. Schalter: #aus-kurz.
   ===================================================================== */
(function () {
const V48 = LX.V48, V = LX.V46; if (!V48 || !V || V48.aus('kurz')) return;
const SP = () => LX.Spielstand, LS = () => LX.Lernstoff, esc = V.esc;
const SCHRITTE = [['kampf', 'Begegnung'], ['fund', 'Fund'], ['stall', 'Stall']];
let lauf = null, uhr = null;
const leiste = document.createElement('div'); leiste.className = 'k48r'; leiste.hidden = true; document.body.appendChild(leiste);
function male() {
  if (!lauf) { leiste.hidden = true; return; }
  leiste.hidden = false;
  leiste.innerHTML = `<b>Kurze Runde</b>${SCHRITTE.map(([id, t], i) => `<span class="${i < lauf.i ? 'fertig' : i === lauf.i ? 'jetzt' : ''}">${i < lauf.i ? '✓' : i + 1} ${t}</span>`).join('')}<button data-k48="abbruch" aria-label="Kurze Runde abbrechen">✕</button>`;
}
leiste.addEventListener('click', e => { if (e.target.closest('[data-k48="abbruch"]')) K.ende(true); });
const team = () => (SP().daten && SP().daten.team) || [];
function monsterHier(sc) {
  const def = sc && (sc.G || sc.R), l = [];
  if (def) { (def.verstecke || []).forEach(v => l.push(...(Array.isArray(v.monster) ? v.monster : [v.monster]))); (def.gras || []).forEach(g => l.push(...(g.monster || []))); }
  if (!l.length) { const b = V48.besucht(); [1, 2, 3].filter(u => b[u]).forEach(u => l.push(...V48.wildeArten(u))); }
  return [...new Set(l)];
}
const K = LX.Kurz48 = {
  moeglich() { const sc = LX.Game && LX.Game.active; return !!(SP().daten && team().length && sc && sc.player && LX.UI.screen === 'game'); },
  start() {
    if (lauf || !this.moeglich()) { if (!lauf) LX.UI.toast('Eine kurze Runde geht, sobald dich ein Monster begleitet.'); return; }
    lauf = { i: 0, warte: null, t0: Date.now() }; male(); this.schritt();
    clearInterval(uhr); uhr = setInterval(() => V48.sicher('Kurze Runde', () => this.tick()), 400);
  },
  schritt() {
    if (!lauf) return; male(); const id = SCHRITTE[lauf.i] && SCHRITTE[lauf.i][0];
    if (!id) { this.ende(false); return; }
    const sc = LX.Game.active;
    if (id === 'kampf') {
      if (!sc || !sc.kampfbereit || !sc.kampfbereit()) { LX.UI.toast('Dein Begleiter ruht sich gerade aus – wir überspringen die Begegnung.', 3500); this.weiter(); return; }
      const art = sc.wuerfleMonster(monsterHier(sc)); if (!art) { this.weiter(); return; }
      LX.UI.toast('Ein wildes ' + LS().monster(art).name + ' taucht auf!', 1800);
      lauf.warte = 'kampf'; lauf.kampfStart = false;
      setTimeout(() => { if (lauf) sc.enterBattle({ monster: art, mode: 'wild', outdoor: sc.sceneKey !== 'room' }); }, 700);
    } else if (id === 'fund') {
      if (!LX.Schatz46) { this.weiter(); return; }
      lauf.warte = 'fenster'; LX.Schatz46.geben(LX.Schatz46.inhalt());
    } else if (id === 'stall') {
      const ST = LX.Stall, b = ST && ST.an && ST.naechste(); if (!b || !LX.Dojo) { this.weiter(); return; }
      lauf.warte = 'stall'; lauf.stallAuf = false; lauf.stallT = Date.now(); LX.Dojo.open(b.art === ST.TROG ? undefined : b.art);
    }
  },
  weiter() { if (!lauf) return; lauf.i++; lauf.warte = null; setTimeout(() => this.schritt(), 500); },
  tick() {
    if (!lauf || !lauf.warte) return; male();
    if (lauf.warte === 'kampf') { if (LX.Battle && LX.Battle.active) { lauf.kampfStart = true; return; } if (lauf.kampfStart && V.frei()) this.weiter(); return; }
    if (lauf.warte === 'fenster') { if (!V.offen && V.frei()) { lauf.ruhig = (lauf.ruhig || 0) + 1; if (lauf.ruhig > 1) { lauf.ruhig = 0; this.weiter(); } } else lauf.ruhig = 0; return; }
    if (lauf.warte === 'stall') { if (LX.Dojo && LX.Dojo.offen) { lauf.stallAuf = true; return; } if ((lauf.stallAuf || Date.now() - lauf.stallT > 3000) && !V.offen && V.frei()) this.weiter(); }
  },
  ende(abbruch) {
    clearInterval(uhr); const l = lauf; lauf = null; male(); if (!l || abbruch) { if (abbruch) LX.UI.toast('Kurze Runde beendet.'); return; }
    const v = V48.d(); v.kurz = (v.kurz || 0) + 1; V48.heute().stand.kurz = (V48.heute().stand.kurz || 0) + 1; SP().fortunaPlus(10, 'kurzrunde', 'kurz'); V48.speichern();
    const min = Math.max(1, Math.round((Date.now() - l.t0) / 60000));
    V.zeige({ name: 'Kurze Runde', klasse: 'k48r-ov', html: `<div class="panel px k48r-fertig"><h2 lang="es">¡Bien hecho!</h2><p class="sub">Kurze Runde geschafft · etwa ${min} Min.</p><p>+10 Fortuna. Bis zum nächsten Mal!</p></div>`,
      knoepfe: [['zu', 'Weiter', true]], auf: () => { V.klang(V.KL.feier); V.funken(innerWidth / 2, innerHeight / 2, 'konfetti', 28, 160); } });
  }
};
V.nachLaden.push(() => V.menuKnopf('kurz48', 'Kurze Runde (3 Min.)', 'heute48', () => K.start()));
})();
