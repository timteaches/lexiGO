/* lexiGÓ 8.2 – „Neu in 8.2“: einmal nach dem Update, nicht bei neuen Spielständen */
(function () {
'use strict';
const V82 = LX.V82, V60 = LX.V60, V = LX.V46, FG = LX.FangGrafik; if (!V82 || !V || !V60 || !FG) return;
const zeige = () => { const it = id => LX.Art.itemIconUrl(id, 4), L = [];
  if (LX.Fang82) L.push([FG.bild(true), 'Fangen mit dem Sello', 'Jedes richtige Wort fliegt ins Sello. Beim letzten wird das Monster eingesaugt, und dann heißt es: ¡Uno, dos, tres! Ohne Fehler gibt es 10 Fortuna extra.']);
  L.push([it('i_zumo'), 'Items im Kampf', 'Der Knopf „Items“ geht jetzt auch, während du deine Attacke wählst.']); L.push([it('t_gafas'), 'Monster ganz im Bild', 'Im Monsterbuch, auf dem Handy und bei der Wortkraft-Attacke wird kein Monster mehr abgeschnitten.']);
  V.zeige({ name: 'Neu in 8.2', klasse: 'f60-ov wa-ov', html: `<div class="r60 wa-t n80"><h2>Neu in 8.2</h2><ul>${L.map(([b, t, x]) => `<li><img src="${b}" alt=""><div><b>${t}</b><p>${x}</p></div></li>`).join('')}</ul></div>`, knoepfe: [['zu', '¡Vamos!', true]] }); };
V82.neu = zeige; let fertig = false;
setInterval(() => { if (fertig || !LX.Spielstand.daten || !V.frei() || (LX.Tutorial50 && LX.Tutorial50.offen) || (LX.V80 && LX.U4 && LX.U4.an() && !LX.V80.d().neu80) || (LX.V81 && LX.V81.neu && !LX.V81.d().neu81)) return; const d = V82.d(); fertig = true; if (d.neu82) return; const alt = V60.d().alt || (LX.Spielstand.daten.kaempfe || 0) > 1; d.neu82 = Date.now(); LX.Spielstand.speichern(); if (alt) V82.sicher('Neu in 8.2', zeige); }, 1300);
})();
