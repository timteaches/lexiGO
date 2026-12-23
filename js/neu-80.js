/* lexiGÓ 8.0 – „Neu in 8.0“ (einmal nach dem Update, nicht bei neuen Spielständen) und Winke für die Aufträge von Unidad 4 und 5 */
(function () {
'use strict';
const V80 = LX.V80, V60 = LX.V60, V = LX.V46, A = LX.Art; if (!V80 || !V || !V60) return;
const mini = (id, f) => { const { c, g } = A.cv(24, 24), r = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }; f(r, (x, y, a, b, k) => A.ell(g, x, y, a, b, k)); return c.toDataURL(); };
const BILD = {
  schule: () => mini('s', (r, e) => { r(2, 8, 20, 14, '#17393f'); r(3, 9, 18, 12, '#fff3dc'); r(2, 6, 20, 3, '#e8603a'); r(8, 2, 8, 6, '#fff3dc'); e(12, 5, 2, 2, '#17393f'); r(10, 14, 4, 7, '#5ab8d0'); [4, 17].forEach((x, i) => { r(x, 11, 3, 4, i ? '#ff9a2e' : '#3f8ae0'); r(x, 17, 3, 3, i ? '#5fc05a' : '#2ec4b6'); }); }),
  stadt: () => mini('t', (r, e) => { r(0, 0, 24, 14, '#bfe8f8'); r(3, 3, 10, 13, '#b83a5a'); r(3, 2, 10, 2, '#f0c040'); r(5, 6, 6, 3, '#fff4d8'); r(7, 11, 3, 5, '#ffe28a'); r(14, 6, 8, 10, '#ffd9b0'); r(13, 4, 10, 3, '#c4603a'); r(16, 9, 3, 3, '#5a90b8'); r(0, 16, 24, 3, '#f0dca0'); r(0, 19, 24, 5, '#3f94d4'); r(3, 21, 5, 1, '#fff'); r(14, 20, 6, 1, '#fff'); e(20, 2, 2, 2, '#ffd23f'); }),
  kampf: () => mini('k', (r, e) => { e(12, 12, 11, 11, '#c8432e'); e(12, 12, 8, 8, '#ff9a2e'); e(12, 12, 5, 5, '#ffe28a'); [[12, 0, 2, 5], [12, 19, 2, 5], [0, 12, 5, 2], [19, 12, 5, 2]].forEach(q => r(q[0] - (q[2] === 2 ? 1 : 0), q[1] - (q[3] === 2 ? 1 : 0), q[2], q[3], '#fff')); r(10, 10, 4, 4, '#fff'); }),
  reden: () => mini('r', r => { r(1, 3, 17, 11, '#17393f'); r(2, 4, 15, 9, '#ffffff'); r(4, 14, 4, 3, '#17393f'); r(5, 13, 2, 3, '#ffffff'); [5, 9, 13].forEach(x => r(x, 7, 2, 2, '#e8443a')); r(9, 12, 14, 9, '#17393f'); r(10, 13, 12, 7, '#ffe28a'); r(18, 21, 3, 2, '#17393f'); [12, 15, 18].forEach(x => r(x, 16, 2, 2, '#17393f')); })
};
if (LX.Hinweise70 && LX.Hinweise70.FUND) Object.assign(LX.Hinweise70.FUND, {
  u4_pista_aula: ['u4_aula', '{zw} saß hier einen ganzen Tag. Wo sitzt man in der Schule?', 'Untersuche die Schulbank in der zweiten Reihe, auf der ein Heft aufgeschlagen liegt.'],
  u4_pista_biblio: ['u4_biblio', 'Im staubigsten Regal sucht niemand. Fast niemand.', 'Es ist das Regal links in der zweiten Reihe. Ein Buch steht dort verkehrt herum.'],
  u4_pista_lab: ['u4_lab', 'Etwas Rotes, sehr klein. Man braucht ein Gerät, um es zu lesen.', 'Untersuche das Mikroskop neben dem Skelett.'],
  u4_pista_gym: ['u4_gym', 'Rund, und viel zu schwer.', 'Untersuche das Ballregal links oben in der Turnhalle.'],
  ch_ch4_gael: ['u4_patio', 'Er rennt den ganzen Tag einem Ball hinterher.', 'Sprich mit Gael auf dem Fußballplatz und wähle danach „¡Vale!“, um auf Spanisch zu reden.', 'Mit Gael auf Spanisch reden'],
  ch_ch4_bruno: ['u4_pasillo', 'Ihm fehlt der Rucksack, und seine Gedanken sind in den Wolken.', 'Sprich mit Bruno im Flur und wähle danach „¡Vale!“.', 'Mit Bruno auf Spanisch reden'],
  ch_ch4_nuria: ['u4_teatro', 'Sie wartet vor der Bühne auf ihren Text.', 'Sprich mit Nuria links vor der Bühne und wähle danach „¡Vale!“.', 'Mit Nuria auf Spanisch reden'],
  ch_ch4_lola: ['u4_teatro', 'Sie hat Noten auf dem T-Shirt und wartet auf ihren Flügel.', 'Sprich mit Lola rechts vor der Bühne und wähle danach „¡Vale!“.', 'Mit Lola auf Spanisch reden'],
  ch_ch5_paloma: ['u5_centro', 'Sie sieht jeden, der ins Kino geht.', 'Sprich mit Señora Paloma vor dem Cine Luna und wähle danach „¡Vale!“.', 'Señora Paloma befragen'],
  ch_ch5_curro: ['u5_centro', 'Der Mann hat bei ihm vier Saiten gekauft.', 'Sprich mit Curro vor dem Gitarrenladen und wähle danach „¡Vale!“.', 'Curro befragen'],
  ch_ch5_marea: ['u5_playa', 'Sie steht bei den Surfbrettern und sieht alles, was am Meer passiert.', 'Sprich mit Marea neben dem Rettungsturm und wähle danach „¡Vale!“.', 'Marea befragen'],
  u5_s_regalo: ['u5_centro', 'Ein Laden mit einer Spieluhr im Fenster. Irene schreibt Lieder …', 'Untersuche den Geschenkeladen mit der roten Markise an der Avenida.', 'Ein Geschenk für Irene'],
  u5_s_golosinas: ['u5_playa', 'Etwas Süßes, gleich neben der Melone.', 'Untersuche den Picknicktisch am Strand.', 'Süßigkeiten für die Piñata'],
  u5BossFertig: ['u5_cine', 'Die dritte Sache liegt im Kino. Aber dort sitzt jemand.', 'Sammle für Irene am Brunnen drei Beschreibungen („Se busca“). Dann besiege Doctora Olvido im Cine Luna.', 'Die Schachtel aus dem Kino']
});
const zeige = () => {
  const L = [[BILD.schule(), 'Unidad 4: Das Colegio', 'Eine ganze Schule am Meer, neue Wörter, neue Aufträge und ein seltsamer Regisseur.'], [BILD.stadt(), 'Unidad 5: Die Stadt', 'Kino, Strand und eine Überraschungsparty mit Piñata.'], [BILD.kampf(), 'Kämpfe mit Wucht', 'Monster springen, fliegen, stürzen herab und schleudern den Gegner weg.'], [BILD.reden(), 'Gespräche auf Spanisch', 'Wer drei Punkte über dem Kopf hat, redet mit dir auf Spanisch. Schaffst du drei Sterne?']];
  if (LX.Vorschau80) L.push([LX.Vorschau80.bild('playaguar'), 'Coming Soon', 'Neun Monsterideen im Monsterbuch unter „Alle Monster“. Gib deinen Favoriten ein Herz.']);
  V.zeige({ name: 'Neu in 8.0', klasse: 'f60-ov wa-ov', html: `<div class="r60 wa-t n80"><h2>Neu in 8.0</h2><ul>${L.map(([b, t, x]) => `<li><img src="${b}" alt=""><div><b>${t}</b><p>${x}</p></div></li>`).join('')}</ul></div>`, knoepfe: [['zu', '¡Vamos!', true]] });
};
V80.neu = zeige;
let fertig = false; setInterval(() => { if (fertig || !LX.Spielstand.daten || !V.frei() || (LX.Tutorial50 && LX.Tutorial50.offen) || !LX.U4 || !LX.U4.an()) return; const d = V80.d(); fertig = true; if (d.neu80) return; const alt = V60.d().alt || (LX.Spielstand.daten.kaempfe || 0) > 1; d.neu80 = Date.now(); LX.Spielstand.speichern(); if (alt) V80.sicher('Neu in 8.0', zeige); }, 1900);
})();
