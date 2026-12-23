/* =====================================================================
   lexiGÓ 8.0 – Villamar auf der Reisekarte (Ergänzung zu js/karte-bild-70.js und js/karte-70.js, wird dazwischen geladen)
   Schule, Stadt mit Kino, Garten und Strand an der Küste links unten, dazu die Busstrecke. Ohne Unidad 4 bleibt die Karte wie in 7.0.
   Dazu: Ortsnamen, „Kommt man da schon hin?“ und der nächste Schritt für Unidad 4 und 5, Winke für das Auftragsbuch (js/hinweise-70.js).
   ===================================================================== */
(function () {
'use strict';
const V80 = LX.V80, V60 = LX.V60, B = LX.KarteBild70, C = LX.Content; if (!V80 || !V60 || !B || !C.u4) return;
const u5 = !!C.u5, f = k => !!LX.Spielstand.flag(k);
Object.assign(V60.ORTE, { u4_patio: ['Colegio Pablo Picasso', 'die Schule in Villamar'], u4_pasillo: ['El pasillo', 'der Schulflur'], u4_aula: ['El aula 12', 'das Klassenzimmer'], u4_biblio: ['La biblioteca', 'die Bibliothek'], u4_lab: ['El laboratorio', 'das Labor'], u4_gym: ['El gimnasio', 'die Turnhalle'], u4_teatro: ['El teatro', 'das Theater'],
  u5_centro: ['El centro', 'die Stadtmitte von Villamar'], u5_playa: ['La playa', 'der Strand'], u5_cine: ['El Cine Luna', 'das Kino'], u5_jardin: ['El jardín de Irene', 'Irenes Garten'] });
Object.assign(B.P, { u4_patio: [34, 220] }, u5 ? { u5_centro: [84, 246], u5_jardin: [112, 218], u5_playa: [50, 268] } : {});
B.WEGE.push(['u3_estacion', u5 ? 'u5_centro' : 'u4_patio', u5 ? [[134, 258], [108, 252]] : [[120, 256], [70, 244]], 'bus']); if (u5) B.WEGE.push(['u5_centro', 'u4_patio', [[62, 242], [44, 232]], 'bus'], ['u5_centro', 'u5_playa', [[68, 258]]], ['u5_centro', 'u5_jardin', [[102, 234]]]);
B.mehr80 = { kompass: [480, 21],
  M: { u4_patio: [34, 178], u5_centro: [80, 210], u5_jardin: [113, 194], u5_playa: [40, 252] }, T: { u4_patio: [34, 206], u5_centro: [82, 236], u5_jardin: [112, 208], u5_playa: [44, 268] },
  MEHR: { u4_patio: ['u4_pasillo', 'u4_aula', 'u4_biblio', 'u4_lab', 'u4_gym', 'u4_teatro'], u5_centro: ['u5_cine'] },
  bau: [[34, 206, 32, 36]].concat(u5 ? [[82, 232, 42, 34], [112, 208, 18, 20], [44, 268, 46, 16]] : []), licht: [[20, 200], [45, 200], [32, 212]].concat(u5 ? [[78, 236], [86, 236], [60, 240], [104, 238]] : []),
  malen({ g, r, p, ell, dazu, haus, baum, wand, dach, fenster, tuer }) {
    // Schule mit bunten Fenstern und Wandbild
    dazu(217, () => { const x = 34, y = 215; wand(x, y, 50, 19, '#fff3dc', '#dcc8a0'); r(x - 27, y - 22, 54, 4, '#8e3b22'); r(x - 26, y - 22, 52, 2, '#e8603a'); r(x - 9, y - 31, 18, 12, '#3a2a20'); r(x - 8, y - 30, 16, 11, '#fff3dc'); r(x - 10, y - 33, 20, 3, '#e8603a'); ell(x, y - 25, 3.4, 3.4, '#3a2a20'); ell(x, y - 25, 2.5, 2.5, '#ffffff'); r(x, y - 27, 1, 3, '#17393f'); [[-21, '#3f8ae0'], [-14, '#2ec4b6'], [12, '#ff9a2e'], [19, '#3f8ae0']].forEach(([q, k]) => { [-16, -8].forEach(h => { r(x + q - 1, y + h - 1, 5, 6, k); r(x + q, y + h, 3, 4, '#bfe6fa'); }); }); r(x - 7, y - 17, 14, 3, '#1f8a86'); r(x - 6, y - 16, 12, 1, '#ffffff'); r(x - 4, y - 11, 8, 11, '#3a2a20'); r(x - 3, y - 10, 6, 10, '#7fd0e0'); r(x, y - 10, 1, 10, '#3a2a20'); [-22, -16, -10, 8, 14, 20].forEach((q, i) => { r(x + q, y - 19, 3, 2, ['#e8443a', '#ffd23f', '#3f8ae0', '#5fc05a', '#ff8ac0', '#ff9a2e'][i]); });
      r(x - 25, y + 6, 14, 8, '#5cb04a'); r(x - 25, y + 6, 14, 1, '#ffffff'); r(x - 25, y + 13, 14, 1, '#ffffff'); r(x - 18, y + 6, 1, 8, '#ffffff'); r(x - 25, y + 6, 1, 8, '#ffffff'); r(x - 12, y + 6, 1, 8, '#ffffff'); }); [[4, 206], [8, 190], [62, 200], [60, 188]].forEach(q => baum(q[0], q[1], q[0] === 62 ? 'gelb' : ''));
    if (!u5) return;
    // Stadt: Kino, Läden, Plaza
    dazu(236, () => { ell(84, 247, 26, 8, '#b89a5c'); ell(84, 246, 25, 7, '#eadfc4'); for (let i = 0; i < 40; i++) p(62 + (i * 13) % 44, 241 + (i * 7) % 10, i % 2 ? '#d4c4a0' : '#fff6e0'); }); haus(59, 240, 16, 15, 7, 'rot', { w: '#ffd9b0', s: '#dcae7c', l: '#3f8a5a' }); haus(104, 239, 17, 17, 7, 'blau', { w: '#f8c8d0', s: '#d89ca8', l: '#3f7fb8' });
    dazu(241, () => { const x = 81, y = 239; wand(x, y, 26, 22, '#b83a5a', '#8a2440'); r(x - 14, y - 25, 28, 3, '#f0c040'); r(x - 4, y - 36, 9, 13, '#3a2a20'); r(x - 3, y - 35, 7, 11, '#2a1838'); r(x - 2, y - 33, 5, 2, '#ff8ac0'); r(x - 2, y - 29, 5, 2, '#7fd0ff'); r(x - 11, y - 19, 22, 7, '#fff4d8'); r(x - 9, y - 17, 18, 1, '#c8243a'); r(x - 7, y - 15, 13, 1, '#c8243a'); r(x - 4, y - 9, 8, 9, '#3a1826'); r(x - 3, y - 8, 6, 8, '#ffe28a'); r(x, y - 8, 1, 8, '#3a1826'); r(x - 10, y - 9, 4, 6, '#3f8ae0'); r(x + 7, y - 9, 4, 6, '#ff9a2e'); });
    dazu(252, () => { const x = 92, y = 250; ell(x, y, 5, 2.4, '#8a8a94'); ell(x, y - 1, 4, 1.8, '#4aa4e0'); r(x, y - 7, 1, 6, '#d8d8de'); });
    // Garten mit Lampions
    dazu(214, () => { const x = 112, y = 212; r(x - 13, y - 11, 27, 13, '#7ac058'); for (let q = x - 14; q <= x + 14; q += 4) { r(q, y - 14, 2, 4, '#3f7a34'); if (Math.abs(q - x) > 3) r(q, y, 2, 4, '#3f7a34'); } r(x - 6, y - 7, 11, 5, '#ffffff'); r(x - 6, y - 5, 11, 3, '#ff9ac0'); r(x - 1, y - 11, 2, 4, '#ff6a9a'); for (let i = 0; i < 6; i++) { const X = x - 11 + i * 4.5, Y = y - 14 + Math.sin(i / 5 * Math.PI) * 3; r(X, Y, 2, 3, ['#e8443a', '#ffd23f', '#3f8ae0', '#5fc05a', '#ff8ac0', '#ff9a2e'][i]); } });
    // Strand mit Schirmen, Steg und Segel
    dazu(284, () => { for (let x = 4; x < 104; x++) { const y = Math.round(281 - Math.sin(x / 41) * 4 - Math.sin(x / 17) * 2), b = 12 * Math.sin((x - 4) / 100 * Math.PI); for (let k = 0; k < b; k++) p(x, y - 5 - k, (x * 7 + k * 3) % 11 ? '#f6e2ac' : '#e4c888'); } [[24, 266, '#e8443a'], [43, 269, '#3f8ae0'], [70, 270, '#ff9a2e']].forEach(([x, y, f]) => { r(x, y, 1, 7, '#8a7a5a'); for (let i = 0; i < 4; i++) for (let k = -i - 2; k <= i + 2; k++) p(x + k, y - 4 + i, Math.floor((k + 12) / 2) % 2 ? '#ffffff' : f); r(x + 3, y + 5, 5, 2, f); }); r(56, 270, 5, 18, '#8a5a34'); for (let k = 0; k < 18; k += 2) r(56, 270 + k, 5, 1, '#c89058'); }); baum(12, 262, 'zyp'); baum(116, 266, '');
  }
};
/* ---------- Kommt man schon hin? Nächster Schritt ---------- */
const Z = LX.Ziele46 || LX.Ziele || null, ziele = [Z, LX.V46 && LX.V46.Ziele].filter(Boolean).find(o => o && typeof o.naechster === 'function');
if (ziele) {
  const fr = ziele.frei; ziele.frei = function (id) { if (/^u4_/.test(id)) return LX.U4.reiseFrei() && (id !== 'u4_teatro' || f('u2an_u4_pasillo') || f('u4BossFertig') || true); if (/^u5_/.test(id)) return LX.U5.reiseFrei(); return fr.apply(this, arguments); };
  const na = ziele.naechster; ziele.naechster = function () {
    const U4 = LX.U4, U5 = LX.U5, Q = LX.Quests, st = q => Q.status(q); if (U4.an()) {
      if (f('u3Finale') && !f('u4Reise')) return { text: 'Lauf ein bisschen herum. Elena, die Briefträgerin, sucht dich.' };
      if (U4.reiseFrei() && !V60.d().orte.u4_patio) return { text: 'Nimm am Bahnhof von Villapalabra den Bus, Línea 4, zum Colegio Pablo Picasso in Villamar.' };
      if (st('q4_pistas') === 'erledigt' && !f('u4Code')) return { text: 'Öffne das Zahlenschloss im Theater der Schule. Es ist auf der Bühne, neben dem Vorhang.' };
      if (f('u4Code') && !f('u4BossFertig')) return { text: 'Fordere Señor Telón im Theater heraus. Mach dein Team vorher fit.' };
      if (U5.reiseFrei() && !V60.d().orte.u5_centro) return { text: 'Fahr mit der Línea 4 ins Centro. Der Bus hält vor der Schule.' };
      if (st('q5_busca') === 'erledigt' && !f('u5BossFertig')) return { text: 'Geh ins Cine Luna und stell Doctora Olvido zur Rede.' };
      if (st('q5_sorpresa') === 'erledigt' && !f('u5Finale')) return { text: 'Feiere mit Irene im Garten, und schlag die Piñata auf.' };
    }
    return na.apply(this, arguments); };
}
})();
