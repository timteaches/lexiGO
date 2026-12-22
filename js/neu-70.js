/* lexiGÓ 7.0 – „Neu in 7.0“: einmal nach dem Update (nicht bei neuen Spielständen), dazu auf iPad und iPhone der Hinweis zum App-Symbol */
(function () {
'use strict';
const V70 = LX.V70, V60 = LX.V60, V = LX.V46, W = LX.Wortarten; if (!V70 || !V || !W || V70.aus('neu70')) return;
const zeige = () => {
  const ios = document.documentElement.classList.contains('ios70') && navigator.standalone === true;
  const L = [['verb', 'Vier Attacken', 'Jedes Monster greift jetzt mit Wortarten an. Wähle klug: Verb, Nomen, Adjektiv …'], ['nomen', 'Neue Karte', 'Neu gemalt, mit Zug, Wolken und Nacht. Beim Reisen läufst du über die Wege.'], ['adj', 'Füttern von Hand', 'Zieh das Essen zum Maul und finde das Lieblingsessen.'], ['klein', 'Auftragsbuch', 'Alles nachlesen und Tipps holen. Tippe oben links auf den Auftrag.']];
  V.zeige({ name: 'Neu in 7.0', klasse: 'f60-ov wa-ov', html: `<div class="r60 wa-t n70"><h2>Neu in 7.0</h2><ul>${L.map(([k, t, x]) => `<li><span class="wa wa-${k} kurz">${W.icon(k)}</span><div><b>${t}</b><p>${x}</p></div></li>`).join('')}</ul>${ios ? '<p class="n70-ios"><b>Oben noch verschwommen?</b> Lösche das lexiGÓ-Symbol vom Home-Bildschirm und füge es neu hinzu. Sichere vorher deinen Spielstand: Menü › Sichern › Auf anderes Gerät.</p>' : ''}</div>`, knoepfe: [['zu', '¡Vamos!', true]] });
};
let fertig = false; setInterval(() => {
  if (fertig || !LX.Spielstand.daten || !V.frei() || (LX.Tutorial50 && LX.Tutorial50.offen)) return; const d = V70.d(); fertig = true; if (d.neu70) return;
  const alt = V60.d().alt || (LX.Spielstand.daten.kaempfe || 0) > 1; d.neu70 = Date.now(); LX.Spielstand.speichern(); if (alt) V70.sicher('Neu in 7.0', zeige);
}, 1700);
LX.V70.neu = zeige;
})();
