/* =====================================================================
   lexiGÓ 9.0 – Valencia auf der Reisekarte (Ergänzung zu js/karte-80.js, wird direkt danach geladen)
   Auf einer Landzunge rechts unten an der Küste: Altstadt mit Kuppel, Turia-Park, weiße Stadt; dazu die Metrostrecke. Ortsnamen, „Kommt man
   schon hin?“, der nächste Schritt und Winke für die Aufträge von Unidad 6.
   ===================================================================== */
(function () {
'use strict';
const V90 = LX.V90, V60 = LX.V60, C = LX.Content; if (!V90 || !V60 || !C.u6) return;
const f = k => !!LX.Spielstand.flag(k);
Object.assign(V60.ORTE, { u6_plaza: ['Valencia', 'die Plaza in der Altstadt'], u6_barrio: ['El barrio', 'die Altstadtgassen'], u6_turia: ['El Jardín del Turia', 'der Park im alten Flussbett'], u6_artes: ['La Ciudad de las Artes', 'die weiße Museumsstadt'], u6_mercado: ['El Mercado Central', 'die Markthalle'], u6_museo: ['El museo', 'das Museum'], u6_acuario: ['El acuario', 'das Aquarium'], u6_tiburones: ['La sala de los tiburones', 'das Haibecken'] });
const F = LX.Hinweise70 && LX.Hinweise70.FUND; if (F) Object.assign(F, {
  u6_plano: ['u6_museo', 'Alte Gebäude haben alte Baupläne. Wer sammelt so etwas?', 'Hilf Señora Blasco im Museum („Obras sin nombre“): Sammle zehn Wörter und bestehe ihre kleine Prüfung.', 'Der Plan vom Aquarium'],
  u6_llave: ['u6_mercado', 'Der Nachtwächter ist zu Hause. Seine Mutter arbeitet dort, wo es am besten riecht.', 'Hilf Amparo in der Markthalle („La cesta de Amparo“) und kauf an vier Ständen ein.', 'Der Schlüssel zum Aquarium'],
  u6_lampara: ['u6_turia', 'Man braucht Licht. Was an einem Fahrrad leuchtet?', 'Fahr im Turia-Park eine Runde mit dem Rad und sprich danach mit Lluc.', 'Eine Lampe'],
  u6_pista: ['u6_barrio', 'Einer im Viertel weiß genau, was wohin geliefert wird.', 'Hilf Ximo im Barrio („Los paquetes de Ximo“) und stell vier Pakete zu.', 'Eine Spur zum Empfänger'],
  u6_paq1: ['u6_barrio', 'Lies den Zettel: die Straße, die Seite, die Tür.', 'Erste Querstraße, rechts, zweite Tür.', 'Paket für Tía Fina'], u6_paq2: ['u6_barrio', 'Lies den Zettel und such den Brunnen.', 'Zweite Querstraße, links, die Tür gegenüber vom Brunnen.', 'Paket für Señor Blai'], u6_paq3: ['u6_barrio', 'Es ist die letzte Straße, aber gleich am Anfang.', 'Dritte Querstraße, links, erste Tür.', 'Paket für Lía'], u6_paq4: ['u6_barrio', 'Weiter weg geht es nicht.', 'Dritte Querstraße, rechts, ganz am Ende, gegenüber von der Pappfigur.', 'Paket für Doña Amelia'],
  u6_m_fruta: ['u6_mercado', 'Orange Berge, eine laute Stimme.', 'Kauf bei Vicenta ein, links hinten in der Markthalle.', 'Obst für den Korb'], u6_m_queso: ['u6_mercado', 'Es hängt von der Decke und riecht kräftig.', 'Kauf bei Pau ein, rechts hinten in der Markthalle.', 'Käse und Schinken'], u6_m_pan: ['u6_mercado', 'Mit Zwiebel. Immer mit Zwiebel.', 'Kauf bei Rosa ein, links vorne in der Markthalle.', 'Brot und Tortilla'], u6_m_agua: ['u6_mercado', 'Wer hat Durst?', 'Kauf bei Rafa ein, rechts vorne in der Markthalle.', 'Wasser und Saft'],
  u6_bici: ['u6_turia', 'Die Räder stehen unter dem grünen Schild.', 'Untersuche den Fahrradverleih neben Lluc im Turia-Park.', 'Eine Runde mit dem Rad'], u6_turista: ['u6_plaza', 'Er läuft genau so, wie du es sagst.', 'Sprich Herrn Becker auf der Plaza noch einmal an und beschreib ihm drei Wege.', 'Drei Wege beschreiben']
});
const B = LX.KarteBild70, Z = LX.Ziele46 || LX.Ziele || null, ziele = [Z, LX.V46 && LX.V46.Ziele].filter(Boolean).find(o => o && typeof o.naechster === 'function');
if (ziele) {
  const fr = ziele.frei; ziele.frei = function (id) { if (/^u6_/.test(id)) return LX.U6.reiseFrei() && (!/^u6_(acuario|tiburones)$/.test(id) || f('u6BossFertig')); return fr.apply(this, arguments); };
  const na = ziele.naechster; ziele.naechster = function () {
    const U6 = LX.U6, Q = LX.Quests, st = q => Q.status(q); if (U6.an() && f('u5Finale') && !f('u6Finale')) {
      if (!f('u6Reise')) return { text: 'Lauf ein bisschen herum. Gleich klingelt dein Handy.' };
      if (!V60.d().orte.u6_plaza) return { text: 'Nimm im Zentrum von Villamar die Metro nach Valencia. Der Eingang ist neben dem Polideportivo.' };
      if (st('q6_medianoche') === 'offen') return { text: 'Sprich mit Irene am Brunnen auf der Plaza von Valencia.' };
      if (st('q6_medianoche') === 'erledigt' && !f('u6BossFertig')) return { text: 'Geh zum Aquarium in der weißen Stadt und warte dort bis Mitternacht.' };
    }
    return na.apply(this, arguments); };
}
if (!B || !B.mehr80) return;
Object.assign(B.P, { u6_plaza: [222, 268], u6_barrio: [198, 258], u6_turia: [249, 262], u6_artes: [276, 270] }); B.WEGE.push(['u5_centro', 'u6_plaza', [[122, 270], [172, 276]], 'bus'], ['u6_plaza', 'u6_barrio', [[208, 262]]], ['u6_plaza', 'u6_turia', [[236, 264]]], ['u6_turia', 'u6_artes', [[262, 266]]]);
B.baender90 = [['u6_plaza', 'Valencia', 48, 97]]; const m = B.mehr80; Object.assign(m.M, { u6_plaza: [222, 238], u6_barrio: [196, 240], u6_turia: [248, 246], u6_artes: [276, 248] }); Object.assign(m.T, { u6_plaza: [222, 258], u6_barrio: [194, 256], u6_turia: [248, 260], u6_artes: [276, 264] }); Object.assign(m.MEHR, { u6_plaza: ['u6_mercado', 'u6_museo'], u6_artes: ['u6_acuario', 'u6_tiburones'] });
m.bau = m.bau.concat([[222, 256, 30, 32], [195, 254, 20, 24], [249, 258, 22, 18], [277, 262, 32, 22]]); m.licht = m.licht.concat([[216, 262], [226, 262], [192, 256], [200, 258], [270, 266], [284, 266]]);
const alt = m.malen; m.malen = function (w) {
  alt.apply(this, arguments); const { r, p, ell, dazu, haus, baum, wand } = w;
  dazu(262, () => { ell(224, 270, 32, 7, '#b89a5c'); ell(224, 269, 31, 6, '#eadfc4'); }); [[187, 254, 10, 'gelb'], [199, 251, 11, 'rot'], [195, 262, 10, 'blau'], [206, 261, 9, 'gelb']].forEach(([x, y, b, d], i) => haus(x, y, b, 9, 5, d === 'gelb' ? 'rot' : d, { w: ['#f4c86a', '#f0a890', '#cfe0c4', '#e8b4c4'][i], s: ['#d0a048', '#cc8468', '#a8bc9c', '#c48ea0'][i], l: '#2f7f8a' }));
  dazu(266, () => { const x = 222, y = 266; wand(x, y, 26, 14, '#f0cf98', '#d0a868'); ell(x, y - 15, 8, 7, '#3a2a20'); ell(x, y - 15, 7, 6, '#2f8a9a'); ell(x - 2, y - 16, 2.4, 3, '#e8a840'); r(x, y - 24, 1, 4, '#c9a03a'); r(x - 13, y - 14, 26, 2, '#d86a3a'); [-9, -4, 4, 9].forEach(q => r(x + q - 1, y - 9, 3, 5, '#a8dce0')); r(x - 2, y - 7, 5, 7, '#3a5a5a'); }); dazu(258, () => { const x = 238, y = 258; r(x - 4, y - 30, 9, 30, '#3a2a20'); r(x - 3, y - 29, 7, 29, '#dcc498'); r(x + 2, y - 29, 2, 29, '#b89c6c'); ell(x, y - 21, 2, 2, '#fff8e4'); r(x - 2, y - 13, 4, 4, '#4a3a34'); r(x - 5, y - 31, 11, 2, '#e8d4ac'); });
  dazu(260, () => { ell(250, 262, 12, 5, '#5aa850'); ell(249, 261, 10, 4, '#7ac460'); r(241, 261, 18, 1, '#be6248'); }); baum(245, 259, ''); baum(254, 257, 'gelb'); baum(258, 264, '');
  dazu(270, () => { const x = 278, y = 270; ell(x - 6, y - 1, 13, 10, '#5a7080'); ell(x - 6, y - 1, 12, 9, '#f8fbfc'); ell(x - 6, y - 1, 6, 5, '#7fc4dc'); r(x - 20, y - 1, 44, 10, '#62cad4'); r(x - 20, y - 1, 44, 1, '#dffaff'); r(x - 14, y + 4, 9, 1, '#b8f0f4'); r(x + 6, y + 6, 11, 1, '#b8f0f4'); for (let k = 0; k < 5; k++) { r(x + 8 + k * 3, y - 11, 1, 11, '#ffffff'); } r(x + 7, y - 12, 15, 2, '#ffffff'); r(x + 7, y - 10, 15, 1, '#b8c8d2'); p(x - 6, y - 12, '#e8443a'); });
};
})();
