/* lexiGÓ 8.1 – „Neu in 8.1“: einmal nach dem Update, nicht bei neuen Spielständen */
(function () {
'use strict';
const V81 = LX.V81, V60 = LX.V60, V = LX.V46, CG = LX.CafeGrafik; if (!V81 || !V || !V60) return;
const zeige = () => { const it = id => LX.Art.itemIconUrl(id, 4), L = []; if (LX.Sterne81) L.push([it('t_corona'), 'Meister-Sterne', 'Nach Stufe 3 geht es weiter: Bis zu drei Sterne machen dein Monster stärker. Mit drei Sternen leuchtet es golden.']); if (LX.Tragen81) L.push([it('t_amuleto'), 'Gegenstände zum Tragen', 'Zehn Einzelstücke mit Wirkung im Kampf. Es gibt sie von Bossen, aus Schatzkisten und im Café.']); if (LX.Cafe81) L.push([CG.bild('limonada'), 'Café Limón', 'Im Dorf hat unten rechts ein Café geöffnet. Bestell auf Spanisch und verdiene als Bedienung Trinkgeld.']); L.push([CG ? CG.bild('manzana') : it('t_espejo'), 'Schönere Orte', 'Villamar, Schule, Bahnhof und Strand haben neue Häuser, Wälder und Blumenbeete.']);
  V.zeige({ name: 'Neu in 8.1', klasse: 'f60-ov wa-ov', html: `<div class="r60 wa-t n80"><h2>Neu in 8.1</h2><ul>${L.map(([b, t, x]) => `<li><img src="${b}" alt=""><div><b>${t}</b><p>${x}</p></div></li>`).join('')}</ul></div>`, knoepfe: [['zu', '¡Vamos!', true]] }); };
V81.neu = zeige; let fertig = false;
setInterval(() => { if (fertig || !LX.Spielstand.daten || !V.frei() || (LX.Tutorial50 && LX.Tutorial50.offen) || (LX.V80 && LX.U4 && LX.U4.an() && !LX.V80.d().neu80)) return; const d = V81.d(); fertig = true; if (d.neu81) return; const alt = V60.d().alt || (LX.Spielstand.daten.kaempfe || 0) > 1; d.neu81 = Date.now(); LX.Spielstand.speichern(); if (alt) V81.sicher('Neu in 8.1', zeige); }, 1100);
})();
