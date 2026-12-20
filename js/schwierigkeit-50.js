/* =====================================================================
   lexiGÓ 5.0 – Schwierigkeit (LX.Stufe50): Leicht · Normal · Schwer
   Im Menü unter Einstellungen umschaltbar, jederzeit, ohne Nachteil. Gespeichert in daten.v50.stufe.
   Stellt Zahlen aus daten/lernlogik.json und daten/v30.json zur Laufzeit um (die Dateien selbst bleiben gleich):
     Gegnerschaden (kampf.schaden.gegnerFaktor), Konter (herausforderung.konter.faktor), Level der Wildmonster
     (herausforderung.wild.abstand/abstandAnfang), Zahl der Antworten und Paare (kampf.antworten/paare), Anteil der
     Schreibfragen (v30.schreiben.kampf/dojo), Fanggrenze (kampf.fangLpUnter), Tipp-Knopf bei jeder Frage (nur Leicht),
     mehr Fortuna für Siege (nur Schwer).
   Schalter: #aus-stufe
   ===================================================================== */
(function () {
'use strict';
const V50 = LX.V50; if (!V50 || V50.aus('stufe')) return;
const esc = V50.esc;
const STUFEN = {
  leicht: { name: 'Leicht', es: 'fácil', gegner: 0.55, konter: 1.15, abstand: [-2, -1, -1, 0], abstandAnfang: [-2, -1, -1], antworten: 3, paare: 3, schreibKampf: 0.12, schreibDojo: 0.2, fangLp: 0.3, tippImmer: true, fortuna: 1,
    punkte: ['Wort-Monster treffen viel schwächer.', 'Nur 3 Antworten zur Auswahl.', 'Selten musst du Wörter selbst schreiben.', 'Bei jeder Frage hilft dir der Tipp-Knopf.', 'Monster lassen sich leichter fangen.'] },
  normal: { name: 'Normal', es: 'normal', punkte: ['So ist lexiGÓ gedacht.', 'Mal auswählen, mal selbst schreiben.', 'Die Monster wachsen mit deinem Team mit.'] },
  schwer: { name: 'Schwer', es: 'difícil', gegner: 1.05, konter: 1.8, abstand: [0, 0, 1, 1], abstandAnfang: [-1, 0, 1], schreibKampf: 0.55, schreibDojo: 0.6, fangLp: 0.15, tippImmer: false, fortuna: 1.25,
    punkte: ['Wort-Monster sind stärker und treffen härter.', 'Falsche Antworten werden teurer.', 'Viele Wörter musst du selbst schreiben.', 'Dafür gibt es 25 % mehr Fortuna für jeden Sieg!'] }
};
const ICON = {
  leicht: V50.svg(['...####...', '..#yyyy#..', '.#yywwyy#.', '.#yw#yw##.', '.#yyyyyyo#', '.#yyyyyy#.', '..#yyyy#..', '...#..#...', '...o..o...'], { '#': '#1b1c20', y: '#ffd23f', w: '#ffffff', o: '#e8742e' }),
  normal: V50.svg(['...####...', '..#yyyy#..', '.#yyyyyy#.', '.#y#yy#y#.', '.#yyyyyy#.', '.#y#yy#y#.', '.#yy##yy#.', '..#yyyy#..', '...####...'], { '#': '#1b1c20', y: '#ffc93c' }),
  schwer: V50.svg(['....#.....', '...#o#....', '...#oo#...', '..#ooyo#..', '.#oyyyyo#.', '.#oyyyyo#.', '.#oyyyyo#.', '..#oyyo#..', '...####...'], { '#': '#1b1c20', o: '#e8424a', y: '#ffc93c' })
};
let alt = null;   // Ausgangswerte aus den Daten (= Normal)
function merkeAlt() {
  if (alt || !LX.Lernlogik || !LX.Lernlogik.kampf) return;
  const K = LX.Lernlogik.kampf, H = LX.Lernlogik.herausforderung || {}, S = (LX.V30 && LX.V30.d && LX.V30.d.schreiben) || {};
  alt = { gegner: K.schaden && K.schaden.gegnerFaktor, konter: H.konter && H.konter.faktor, abstand: H.wild && H.wild.abstand && H.wild.abstand.slice(), abstandAnfang: H.wild && H.wild.abstandAnfang && H.wild.abstandAnfang.slice(),
    antworten: K.antworten, antwortenMin: K.antwortenMin, paare: K.paare, paareMin: K.paareMin, fangLp: K.fangLpUnter, schreibKampf: S.kampf, schreibDojo: S.dojo };
}
const W = (a, b) => (a == null ? b : a);
const ST = LX.Stufe50 = {
  STUFEN,
  jetzt() { const s = V50.d().stufe; return STUFEN[s] ? s : 'normal'; },
  info() { return STUFEN[this.jetzt()]; },
  anwenden() {
    merkeAlt(); if (!alt) return; const s = STUFEN[this.jetzt()], K = LX.Lernlogik.kampf, H = LX.Lernlogik.herausforderung = LX.Lernlogik.herausforderung || {};
    if (K.schaden) K.schaden.gegnerFaktor = W(s.gegner, alt.gegner);
    if (H.konter || alt.konter != null) { H.konter = H.konter || {}; H.konter.faktor = W(s.konter, alt.konter); }
    if (H.wild) { H.wild.abstand = (s.abstand || alt.abstand || [-1, 0, 0, 1]).slice(); H.wild.abstandAnfang = (s.abstandAnfang || alt.abstandAnfang || [-1, 0, 0]).slice(); }
    K.antworten = W(s.antworten, alt.antworten); K.antwortenMin = Math.min(W(alt.antwortenMin, 3), K.antworten);
    K.paare = W(s.paare, alt.paare); K.paareMin = Math.min(W(alt.paareMin, 3), K.paare);
    K.fangLpUnter = W(s.fangLp, alt.fangLp);
    const S = LX.V30 && LX.V30.d && LX.V30.d.schreiben; if (S) { S.kampf = W(s.schreibKampf, alt.schreibKampf); S.dojo = W(s.schreibDojo, alt.schreibDojo); }
    document.documentElement.dataset.stufe = this.jetzt();
    const b = document.querySelector('#menu [data-act="stufe50"]'); if (b) b.textContent = 'Schwierigkeit: ' + s.name;
  },
  setzen(k) { if (!STUFEN[k]) return; V50.d().stufe = k; V50.speichern(); this.anwenden(); },
  fenster() {
    const male = el => { const j = this.jetzt();
      el.innerHTML = `<header class="z50-fk"><h2>Schwierigkeit <small lang="es">la dificultad</small></h2><button class="bk-x" data-v46="zu" aria-label="Schließen"></button></header>
        <p class="z50-tipp">Wie schwer soll lexiGÓ sein? Du kannst jederzeit wechseln. Du verlierst dabei nichts.</p>
        <div class="st50-karten">${Object.keys(STUFEN).map(k => { const s = STUFEN[k]; return `<button class="st50-karte st50-${k}${k === j ? ' an' : ''}" data-v46="s:${k}"><span class="st50-ic">${ICON[k]}</span><b>${esc(s.name)}</b><small lang="es">${esc(s.es)}</small><ul>${s.punkte.map(p => `<li>${esc(p)}</li>`).join('')}</ul>${k === j ? '<i class="st50-aktiv">gewählt</i>' : ''}</button>`; }).join('')}</div>`; };
    V50.fenster({ name: 'Schwierigkeit', klasse: 'v50-ov z50-fen st50-fen', html: '<div class="z50-fi"></div>', auf: el => male(el.querySelector('.z50-fi')),
      bei: (a, b) => { const [x, k] = a.split(':'); if (x !== 's') return; this.setzen(k); V50.funken(b, k === 'schwer' ? 'feuer' : 'glanz', 14); male(LX.V46.el().querySelector('.z50-fi')); LX.UI.toast('Schwierigkeit: ' + STUFEN[k].name + ' (' + STUFEN[k].es + ')', 2200); } });
  }
};
V50.nachLaden.push(() => ST.anwenden());
// Leicht: Tipp-Knopf bei jeder Frage im Kampf (Auswahl: zwei falsche weg, Zuordnung: ein Paar steht)
if (LX.Tipp && LX.Tipp.erlaubt) { const er = LX.Tipp.erlaubt; LX.Tipp.erlaubt = function (ctx) { const r = er.apply(this, arguments); if (r || !ST.info().tippImmer) return r;
  try { if (this.imKampf(ctx) && (ctx.phase === 'single' || ctx.phase === 'catch' || ctx.phase === 'match')) return true; } catch (e) {} return r; }; }
// Schwer: mehr Fortuna für Siege und Fänge
if (LX.Battle && LX.Battle.giveFortuna) { const gf = LX.Battle.giveFortuna; LX.Battle.giveFortuna = function (key) { const t = gf.apply(this, arguments);
  V50.sicher('Fortuna-Bonus', () => { const f = ST.info().fortuna || 1; if (f > 1 && (key === 'sieg' || key === 'gefangen')) { const n = Math.round(((this.foe && this.foe.level) || 3) * 2 * (f - 1)) + 2; LX.Spielstand.fortunaPlus(n, 'stufeBonus', 'kampf'); } }); return t; }; }
V50.menuKnopf('stufe50', 'Schwierigkeit: Normal', 'einst', ['....##....', '...#yy#...', '..#yyyy#..', '.#yy##yy#.', '#yy#..#yy#', '#y#....#y#', '##......##'], () => ST.fenster(), true);
})();
