/* lexiGÓ 10.0 – „Neu in 10.0“: einmal nach dem Update, nicht bei neuen Spielständen */
(function () {
'use strict';
const V100 = LX.V100, V60 = LX.V60, V = LX.V46, A = LX.Art; if (!V100 || !V || !V60 || !LX.U7) return;
const mini = f => { const { c, g } = A.cv(24, 24), r = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }; f(r, (x, y, a, b, k) => A.ell(g, x, y, a, b, k)); return c.toDataURL(); };
const BILD = {
  camp: () => mini((r, e) => { r(0, 0, 24, 24, '#8fd0f0'); for (let k = 0; k < 12; k++) { r(8 - k * 0.7, 4 + k, k * 1.4, 1, k < 4 ? '#fff' : '#8a98bc'); r(18 - k * 0.6, 7 + k, k * 1.2, 1, k < 3 ? '#fff' : '#6e7ca6'); } r(0, 16, 24, 8, '#5c9a5a'); for (let k = 0; k < 9; k++) r(12 - k * 0.8, 12 + k, k * 1.6 + 1, 1, '#e8703a'); r(11, 16, 2, 5, '#2a2230'); e(4, 21, 2, 1, '#ffd23f'); }),
  wetter: () => mini((r, e) => { r(0, 0, 24, 24, '#dff0f8'); e(8, 8, 5, 5, '#ffc93c'); e(16, 11, 6, 4, '#a8b8c8'); e(12, 13, 5, 3, '#a8b8c8'); [10, 14, 18].forEach((x, i) => r(x, 17 + i % 2, 1, 4, '#3f8ae0')); [4, 6].forEach((x, i) => { r(x, 18 + i * 2, 3, 1, '#8ab0d8'); r(x + 1, 17 + i * 2, 1, 3, '#8ab0d8'); }); }),
  turm: () => mini((r, e) => { r(0, 0, 24, 24, '#121848'); [[3, 4], [20, 7], [17, 2], [5, 12]].forEach(([x, y]) => r(x, y, 1, 1, '#fff')); r(7, 6, 10, 18, '#7a7694'); r(14, 6, 3, 18, '#5a566e'); [6, 10, 14].forEach(x => r(x, 3, 3, 4, '#8a86a4')); r(10, 9, 3, 4, '#c8a0ff'); r(12, 15, 3, 4, '#c8a0ff'); e(12, 24, 3, 4, '#4a2c1c'); }),
  brief: () => mini(r => { r(2, 5, 20, 14, '#17393f'); r(3, 6, 18, 12, '#fffaf0'); r(12, 6, 1, 12, '#d8ceb4'); r(5, 9, 5, 1, '#3a3450'); r(5, 12, 5, 1, '#3a3450'); r(16, 8, 4, 4, '#e8443a'); r(14, 14, 5, 1, '#3a3450'); }),
  archiv: () => mini(r => { r(1, 1, 22, 22, '#4a3040'); [8, 15, 22].forEach((y, z) => { r(2, y, 20, 1, '#a07a88'); for (let k = 0; k < 5; k++) r(3 + k * 4, y - 5, 2, 5, ['#8fe0f0', '#ffd86a', '#ff9ac0', '#b8a0ff', '#8fe8a0'][(k + z * 2) % 5]); }); })
};
const zeige = () => { const L = [[BILD.camp(), 'Unidad 7: Sommercamp in den Pyrenäen', 'Zelte, ein Bergsee, ein Wald. Und diesmal seid ihr zu zweit unterwegs.'], [BILD.wetter(), 'Wetter, das entscheidet', 'Klettern bei Sonne, schwimmen bei Hitze, spielen bei Regen, Kakao bei Kälte. Dazu eine Kanutour.'], [BILD.brief(), 'Postkarten und Telefon', 'Schreib fünf alten Freunden und ruf zu Hause an.'], [BILD.turm(), 'Das große Finale', 'Eine letzte Nacht am Feuer, ein Turm und die Antwort auf alle Rätsel.']]; if (LX.Archivo100 && LX.Archivo100.an) L.push([BILD.archiv(), 'Danach: El Archivo Infinito', 'Ein Turm ohne letzte Etage. Wie hoch kommst du?']);
  V.zeige({ name: 'Neu in 10.0', klasse: 'f60-ov wa-ov', html: `<div class="r60 wa-t n80"><h2>Neu in 10.0</h2><ul>${L.map(([b, t, x]) => `<li><img src="${b}" alt=""><div><b>${t}</b><p>${x}</p></div></li>`).join('')}</ul></div>`, knoepfe: [['zu', '¡Vamos!', true]] }); };
V100.neu = zeige; let fertig = false;
setInterval(() => { if (fertig || !LX.Spielstand.daten || !V.frei() || (LX.Tutorial50 && LX.Tutorial50.offen) || !LX.U7.an() || (LX.V90 && LX.V90.neu && LX.U6.an() && !LX.V90.d().neu90)) return; const d = V100.d(); fertig = true; if (d.neu100) return; const alt = V60.d().alt || (LX.Spielstand.daten.kaempfe || 0) > 1; d.neu100 = Date.now(); LX.Spielstand.speichern(); if (alt) V100.sicher('Neu in 10.0', zeige); }, 1700);
})();
