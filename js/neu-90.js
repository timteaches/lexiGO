/* lexiGÓ 9.0 – „Neu in 9.0“: einmal nach dem Update, nicht bei neuen Spielständen */
(function () {
'use strict';
const V90 = LX.V90, V60 = LX.V60, V = LX.V46, A = LX.Art; if (!V90 || !V || !V60 || !LX.U6) return;
const mini = f => { const { c, g } = A.cv(24, 24), r = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }; f(r, (x, y, a, b, k) => A.ell(g, x, y, a, b, k)); return c.toDataURL(); };
const BILD = {
  stadt: () => mini((r, e) => { r(0, 0, 24, 24, '#bfe8f8'); r(3, 11, 18, 12, '#f0cf98'); r(3, 11, 18, 1, '#d86a3a'); e(12, 9, 6, 5, '#2f8a9a'); e(10, 8, 1.6, 2, '#ffd23f'); r(11, 1, 1, 3, '#c9a03a'); [5, 9, 13, 17].forEach(x => r(x, 14, 2, 4, '#5a90b8')); r(10, 18, 4, 5, '#3a5a5a'); r(0, 22, 24, 2, '#d8c49a'); }),
  metro: () => mini((r, e) => { e(12, 12, 11, 11, '#17393f'); e(12, 12, 10, 10, '#e8443a'); [[6, 7, 3, 11], [15, 7, 3, 11], [9, 9, 2, 3], [13, 9, 2, 3], [11, 11, 2, 4]].forEach(q => r(...q, '#fff')); }),
  hai: () => mini((r, e) => { r(0, 0, 24, 24, '#1a5a7e'); r(0, 0, 24, 5, '#3fa8c4'); e(12, 13, 9, 4, '#8fa8b8'); e(12, 15, 7, 2, '#e8f4f8'); r(11, 6, 3, 4, '#8fa8b8'); r(1, 9, 2, 8, '#8fa8b8'); r(17, 11, 2, 2, '#0f2830'); [5, 9, 20].forEach((x, i) => r(x, 20 - i * 2, 1, 1, '#dffaff')); }),
  markt: () => mini((r, e) => { r(2, 3, 20, 7, '#fff'); for (let x = 2; x < 22; x += 6) r(x, 3, 3, 7, '#e8443a'); r(3, 10, 1, 12, '#8a5a30'); r(20, 10, 1, 12, '#8a5a30'); r(2, 16, 20, 6, '#a8703a'); [[6, 15], [11, 14], [16, 15]].forEach(([x, y]) => e(x, y, 3, 3, '#ff9a2e')); r(11, 11, 1, 1, '#4a8a3a'); }),
  rad: () => mini((r, e) => { [6, 18].forEach(x => { e(x, 16, 5, 5, '#17393f'); e(x, 16, 3.4, 3.4, '#cfe8e8'); }); for (let i = 0; i < 6; i++) { r(6 + i, 16 - i, 2, 1, '#e8443a'); r(11 + i, 11 + i, 2, 1, '#e8443a'); } r(8, 9, 9, 1, '#e8443a'); r(8, 7, 4, 2, '#17393f'); r(16, 6, 1, 8, '#17393f'); r(16, 6, 4, 1, '#17393f'); })
};
const zeige = () => { const L = [];
  L.push([BILD.stadt(), 'Unidad 6: Valencia', 'Altstadt, Turia-Park, Museum und die weiße Stadt der Künste. Irene wartet schon am Brunnen.']);
  L.push([BILD.metro(), 'Frag nach dem Weg', 'Rechts, links, geradeaus: Finde Türen nach Beschreibung und erklär anderen, wo es langgeht.']);
  L.push([BILD.markt(), 'Einkaufen in der Markthalle', 'Bestelle auf Spanisch an vier Ständen und zahle passend.']); L.push([BILD.rad(), 'Mit dem Rad durch den Park', 'Drei Spuren, viele Schilder und ein paar Tauben.']); L.push([BILD.hai(), 'Das Aquarium um Mitternacht', 'Leise sein. Sehr leise. Und dann ein Boss mit einer ganz neuen Regel.']);
  if (LX.M23 && LX.M23.geladen) L.push([LX.Vorschau80 && LX.Vorschau80.BILD && LX.Vorschau80.BILD.calendamar ? LX.Vorschau80.bild('calendamar') : BILD.stadt(), 'Neue Wörter in Campolindo', 'Auf dem Dorfplatz hängen zwei neue Tafeln mit Monaten und Festen. Im Monsterbuch gibt es neue Ideen.']);
  V.zeige({ name: 'Neu in 9.0', klasse: 'f60-ov wa-ov', html: `<div class="r60 wa-t n80"><h2>Neu in 9.0</h2><ul>${L.map(([b, t, x]) => `<li><img src="${b}" alt=""><div><b>${t}</b><p>${x}</p></div></li>`).join('')}</ul></div>`, knoepfe: [['zu', '¡Vamos!', true]] }); };
V90.neu = zeige; let fertig = false;
setInterval(() => { if (fertig || !LX.Spielstand.daten || !V.frei() || (LX.Tutorial50 && LX.Tutorial50.offen) || !LX.U6.an() || (LX.U4 && LX.U4.an() && LX.V80 && !LX.V80.d().neu80) || (LX.V81 && LX.V81.neu && !LX.V81.d().neu81) || (LX.V82 && LX.V82.neu && !LX.V82.d().neu82)) return; const d = V90.d(); fertig = true; if (d.neu90) return; const alt = V60.d().alt || (LX.Spielstand.daten.kaempfe || 0) > 1; d.neu90 = Date.now(); LX.Spielstand.speichern(); if (alt) V90.sicher('Neu in 9.0', zeige); }, 1500);
})();
