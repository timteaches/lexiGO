/* =====================================================================
   lexiGÓ 10.0 – Escarrilla auf der Reisekarte (Ergänzung zu js/karte-80.js und js/karte-90.js): oben rechts, wo die Berge anfangen
   Dazu Ortsnamen, „Kommt man schon hin?“, der nächste Schritt und Winke für die Aufträge von Unidad 7.
   ===================================================================== */
(function () {
'use strict';
const V100 = LX.V100, V60 = LX.V60, C = LX.Content; if (!V100 || !V60 || !C.u7) return;
const f = k => !!LX.Spielstand.flag(k);
Object.assign(V60.ORTE, { u7_camp: ['El campamento', 'das Sommercamp in Escarrilla'], u7_lago: ['El lago', 'der Bergsee'], u7_bosque: ['El bosque', 'der Wald am Hang'], u7_sala: ['La sala de juegos', 'die Spielhütte'], u7_torre: ['La torre', 'der Turm der Stille'], u7_cima: ['La plataforma', 'ganz oben'] });
const F = LX.Hinweise70 && LX.Hinweise70.FUND; if (F) { Object.assign(F, {
  u7_lena: ['u7_bosque', 'Trockenes Holz hat, wer sich mit dem Himmel auskennt.', 'Hilf Oriol am Kletterfelsen im Wald („¿Qué tiempo hace?“): Tu bei vier Wetterlagen das Richtige.', 'Trockenes Holz'], u7_cancion: ['u7_camp', 'Alte Lieder liegen dort, wo Briefe liegen bleiben.', 'Hilf Jofre am gelben Schalter („Recuerdos desde Escarrilla“) und schreib fünf Postkarten.', 'Ein Lied für das Feuer'],
  u7_permiso: ['u7_camp', 'Fragen kostet nichts. Nur Empfang braucht man.', 'Sprich mit Irene bei den Zelten („Sin cobertura“), ruf auf dem Felsen zu Hause an und gib ihr Bescheid.', 'Die Erlaubnis von Mamá'], u7_luz: ['u7_lago', 'Auf der Insel brennt nachts Licht.', 'Hilf Rosario am See („La luz de la isla“) und fahr mit dem Kanu hinüber.', 'Das Licht auf der Insel'],
  u7_w_sol: ['u7_bosque', 'Wenn die Sonne scheint, ruft der Fels.', 'Klettere am Kletterfelsen im Wald, wenn [[Hace sol]] gilt. Im Zelt schlafen ändert das Wetter.', 'Sonne: klettern'], u7_w_calor: ['u7_camp', 'Bei Hitze hilft nur eins. Es ist blau.', 'Spring vom Brett ins Schwimmbad, wenn [[Hace calor]] gilt. Im Zelt schlafen ändert das Wetter.', 'Hitze: Schwimmbad'], u7_w_lluvia: ['u7_sala', 'Bei Regen sitzt Nil am Tisch und mischt.', 'Spiel „Parejas“ am Tisch in der Spielhütte, wenn es regnet. Im Zelt schlafen ändert das Wetter.', 'Regen: spielen'], u7_w_frio: ['u7_camp', 'Kalte Hände? In der Mitte vom Platz dampft es.', 'Trink Kakao an der Feuerstelle, wenn [[Hace frío]] gilt. Im Zelt schlafen ändert das Wetter.', 'Kälte: Kakao'],
  u7_kanu: ['u7_lago', 'Rot, schmal, zwei Paddel.', 'Steig am Steg ins rote Kanu. Es fährt nur bei Sonne oder Hitze.', 'Mit dem Kanu zur Insel'], u7_tel: ['u7_camp', 'Hoch hinaus, Arm nach oben.', 'Der Felsen mit Empfang steht rechts oben im Camp, hinter den Hütten.', 'Zu Hause anrufen'] });
  [1, 2, 3, 4, 5].forEach(i => { F['u7_post' + i] = ['u7_camp', 'Papier und Stempel liegen am gelben Schalter.', 'Untersuche den Schalter der Lagerpost neben Jofre und wähl aus, wem du schreibst.', 'Postkarte an ' + ((LX.Postales100 && LX.Postales100.LEUTE[i - 1].name) || ['Doña Pura', 'Abuela Reme', 'Don Quique', 'Señora Paloma', 'Amparo'][i - 1])]; }); }
const Z = LX.Ziele46 || LX.Ziele || null, ziele = [Z, LX.V46 && LX.V46.Ziele].filter(Boolean).find(o => o && typeof o.naechster === 'function');
if (ziele) {
  const fr = ziele.frei; ziele.frei = function (id) { if (/^u7_/.test(id)) return LX.U7.reiseFrei() && (!/^u7_(torre|cima)$/.test(id) || f('u7Stille')); return fr.apply(this, arguments); };
  const na = ziele.naechster; ziele.naechster = function () {
    const U7 = LX.U7, st = q => LX.Quests.status(q); if (U7.an() && f('u6Finale') && !f('u7Finale')) {
      if (!f('u7Reise')) return { text: 'Lauf ein bisschen herum. Gleich gibt es Neuigkeiten von zu Hause.' }; if (!V60.d().orte.u7_camp) return { text: 'Nimm den Bus ins Sommercamp Escarrilla. Er hält in Villapalabra am Bahnhof, an der Schule und im Zentrum von Villamar.' };
      if (st('q7_ultima') === 'offen') return { text: 'Sprich mit Sara auf dem Platz vom Camp.' }; if (st('q7_ultima') === 'erledigt' && !f('u7Stille')) return { text: 'Geh zur Feuerstelle in der Mitte vom Camp.' };
      if (f('u7Stille')) { if (!f('u7Turm')) return { text: 'Geh zum Turm im Wald: vom Camp nach links, dann den Berg hinauf.' }; if (![1, 2, 3, 4].every(i => f('u7_d' + i))) return { text: 'Kämpf dich die Treppen im Turm hinauf.' }; return { text: 'Ganz oben auf der Plattform wartet der Mann mit der Stiermaske. Mach dein Team vorher fit.' }; } }
    if (f('u7Finale') && U7.an()) return LX.Archivo100 && LX.Archivo100.an ? { text: `Im Turm im Wald wartet El Archivo Infinito.${V100.d().archivo.best ? ' Dein Rekord: Etage ' + V100.d().archivo.best + '.' : ''}` } : na.apply(this, arguments);
    return na.apply(this, arguments); };
}
const B = LX.KarteBild70; if (!B || !B.mehr80) return;
Object.assign(B.P, { u7_camp: [452, 62], u7_lago: [488, 66], u7_bosque: [420, 58] }); B.WEGE.push(['u5_centro', 'u7_camp', [[180, 150], [330, 90], [400, 74]], 'bus'], ['u7_camp', 'u7_lago', [[470, 66]]], ['u7_camp', 'u7_bosque', [[436, 62]]]);
(B.baender90 = B.baender90 || []).push(['u7_camp', 'Escarrilla', 86, 30]); const m = B.mehr80; Object.assign(m.M, { u7_camp: [452, 40], u7_lago: [488, 48], u7_bosque: [420, 30] }); Object.assign(m.T, { u7_camp: [452, 58], u7_lago: [488, 64], u7_bosque: [420, 54] }); Object.assign(m.MEHR, { u7_camp: ['u7_sala'], u7_lago: [], u7_bosque: ['u7_torre', 'u7_cima'] });
m.bau = m.bau.concat([[452, 52, 40, 28], [488, 60, 34, 16], [420, 42, 24, 40]]); m.licht = m.licht.concat([[446, 56], [420, 36]]);
const alt = m.malen; m.malen = function (w) {
  alt.apply(this, arguments); const { r, p, ell, dazu, baum } = w; void p;
  dazu(66, () => { ell(488, 64, 18, 7, '#b89a5c'); ell(488, 64, 17, 6, '#e8d8a8'); ell(488, 64, 15, 5, '#4aa0c0'); ell(486, 63, 9, 2, '#8ad4e4'); r(484, 61, 6, 2, '#c8432e'); }); dazu(64, () => { ell(452, 63, 20, 5, '#b89a5c'); ell(452, 62, 19, 4, '#eadfb8'); const zelt = (x, y, f, d) => { for (let k = 0; k < 9; k++) { r(x - k * 0.8, y - 9 + k, k * 1.6 + 1, 1, f); r(x + k * 0.2, y - 9 + k, k * 0.6, 1, d); } r(x - 1, y - 4, 2, 4, '#2a2230'); }; zelt(440, 62, '#e8703a', '#b84a1c'); zelt(464, 63, '#3f8ac0', '#25628e'); zelt(456, 57, '#5a9a4c', '#356a2c'); ell(451, 63, 2, 2, '#ff9a2e'); r(451, 60, 1, 2, '#ffe27a'); });
  dazu(58, () => { const x = 420, y = 56; r(x - 5, y - 28, 10, 28, '#3a2a20'); r(x - 4, y - 27, 8, 27, '#7a7694'); r(x + 1, y - 27, 3, 27, '#5a566e'); r(x - 6, y - 31, 12, 4, '#8a86a4'); [-6, -2, 2].forEach(q => r(x + q, y - 33, 3, 2, '#8a86a4')); r(x - 1, y - 22, 2, 4, '#c8a0ff'); r(x - 2, y - 14, 2, 4, '#c8a0ff'); r(x - 1, y - 5, 3, 5, '#4a2c1c'); }); [[408, 60], [430, 58], [434, 64], [412, 66], [472, 56], [504, 60], [476, 72], [500, 72]].forEach(([x, y]) => dazu(y, () => { for (let k = 0; k < 13; k++) r(x - k * 0.28, y - 13 + k, k * 0.56 + 1, 1, k % 4 === 3 ? '#285a40' : '#34704c'); })); void baum;
};
})();
