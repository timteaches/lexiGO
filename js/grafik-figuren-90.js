/* lexiGÓ 9.0 / 10.0 – Aussehen der Personen von Unidad 6 und 7 (Valencia, Pyrenäen, Turm). Zeichnung: js/grafik-figuren.js. Eigene Figuren. */
(function () {
'use strict';
const A = window.LX && LX.Art; if (!A || !A.LOOKS || !LX.V90) return;
const sh = A.shade, SK = [{ skin: '#eab78f', skinS: '#cf9270' }, { skin: '#dca47b', skinS: '#bd8460' }, { skin: '#c98d63', skinS: '#a8714c' }, { skin: '#f0c6a2', skinS: '#d6a27e' }, { skin: '#a8714c', skinS: '#8a5a3a' }, { skin: '#8a5a3c', skinS: '#6c442c' }];
const LK = (sk, style, hair, shirt, pants, extra) => Object.assign({ ...SK[sk], style, hair, hairL: sh(hair, 40), shirt, shirtS: sh(shirt, -40), shirtL: sh(shirt, 45), pants, pantsS: sh(pants, -30), shoe: '#3a2a22', shoeS: '#271c17' }, extra || {});
const knoepfe = f => (r, p, y) => { p(7, y + 1, f); p(7, y + 3, f); p(7, y + 5, f); }, streifen = (f, n) => (r, p, y) => { for (let k = 0; k < (n || 3); k++) r(4, y + 1 + k * 2, 8, 1, f); }, schuerze = (f, m) => (r, p, y) => { r(5, y + 1, 6, 5, f); r(6, y, 1, 1, f); r(9, y, 1, 1, f); if (m) { r(7, y + 3, 2, 2, m); } };
const L90 = {
  // Valencia
  u6ximo: LK(2, 'cap', '#2b1b16', '#e8a02e', '#4a4458', { cap: '#d8602a', capS: '#a8441c', shoe: '#f4f1e8', shoeS: '#c4beb2', chest: (r, p, y) => { for (let i = 0; i < 6; i++) p(5 + i, y + i, '#5a3a22'); r(9, y + 4, 2, 2, '#f4e4c0'); } }),
  u6amparo: LK(1, 'scarf', '#5c3420', '#c83a4a', '#4a3a52', { sc: '#fff4e0', scS: '#d8c8a8', chest: schuerze('#fff8ea', '#ffb02e') }),
  u6vicenta: LK(4, 'bun', '#1c1310', '#5fae4c', '#4a5a3a', { chest: schuerze('#e87a2a', '#ffd23f') }),
  u6pau: LK(0, 'bald', '#8a6a4a', '#f4f1e8', '#3a3a48', { bart: '#6a4a30', chest: schuerze('#c83a4a', '#ffe28a') }),
  u6neus: LK(3, 'pigtails', '#e0a050', '#7fc0e0', '#4a5a7a', { rib: '#3f7fb8', chest: schuerze('#ffffff', '#e0b070') }),
  u6rafa: LK(5, 'curlyShort', '#17100d', '#2f9a8a', '#33413c', { chest: schuerze('#e8f4f2', '#ff9a2e') }),
  u6lluc: LK(1, 'cap', '#c08040', '#3c9a68', '#2f3a48', { cap: '#ffd23f', capS: '#d8a020', shoe: '#e8443a', shoeS: '#a82a28', chest: (r, p, y) => { r(6, y + 2, 1, 1, '#ffffff'); r(9, y + 2, 1, 1, '#ffffff'); r(5, y + 3, 3, 1, '#ffffff'); r(8, y + 3, 3, 1, '#ffffff'); } }),
  u6blasco: LK(3, 'bob', '#b8b4c0', '#6a3a7a', '#2f2a3c', { brille: '#e9b941', chest: (r, p, y) => { p(6, y, '#ffffff'); p(9, y, '#ffffff'); p(7, y + 1, '#ffffff'); p(8, y + 1, '#ffffff'); r(9, y + 3, 2, 2, '#e9b941'); } }),
  u6marina: LK(5, 'curlyLong', '#231610', '#1f7fb0', '#17405a', { chest: (r, p, y) => { r(4, y + 4, 8, 1, '#ffffff'); r(6, y + 1, 3, 1, '#ffffff'); p(9, y + 1, '#ffd23f'); } }),
  u6becker: LK(3, 'hat', '#c8a060', '#f0e4c0', '#a8906a', { hat: '#e8d8b0', hatS: '#c0ac80', hatL: '#fff4d8', band: '#c8432e', brille: '#2b1d1f', shoe: '#8a6a44', shoeS: '#6a4e30', chest: (r, p, y) => { r(6, y + 2, 4, 3, '#2b2a30'); r(7, y + 3, 2, 1, '#8fd0f0'); } }),
  u6consuelo: LK(1, 'bun', '#f0eee8', '#3f6a9a', '#2f3a4a', { brille: '#8a2f4a', chest: knoepfe('#fff4e3') }),
  u6toya: LK(4, 'curlyLong', '#b8402e', '#ffd23f', '#3a4668', { shoe: '#f6f2ea', shoeS: '#bdb5a6', chest: streifen('#ffffff', 2) }),
  u6abismo: LK(0, 'bald', '#6a7a88', '#16405a', '#0f2a3c', { brille: '#8fe0f0', bart: '#9ab0bc', chest: (r, p, y) => { r(4, y, 1, 6, '#e9b941'); r(11, y, 1, 6, '#e9b941'); p(7, y + 1, '#8fe0f0'); p(8, y + 2, '#8fe0f0'); p(7, y + 3, '#8fe0f0'); p(8, y + 4, '#8fe0f0'); } }),
  // Pyrenäen
  u7sara: LK(2, 'band', '#5c3420', '#e8443a', '#4a5a3a', { band: '#ffffff', chest: (r, p, y) => { r(6, y + 2, 4, 1, '#ffffff'); r(7, y + 1, 2, 3, '#ffffff'); r(4, y, 1, 6, '#ffd23f'); r(11, y, 1, 6, '#ffd23f'); } }),
  u7oriol: LK(0, 'curlyShort', '#8a5a2a', '#3f7fb8', '#5a4632', { bart: '#a87440', chest: streifen('#e8443a', 3) }),
  u7nil: LK(4, 'short', '#1a120f', '#ff9a2e', '#2f4a5a', { shoe: '#5fc0d0', shoeS: '#3a8a9a', chest: (r, p, y) => { r(5, y, 2, 6, '#ffd23f'); r(9, y, 2, 6, '#ffd23f'); } }),
  u7pilar: LK(1, 'hat', '#d8d4cc', '#5a7a4a', '#5a4a3a', { hat: '#6a5a3a', hatS: '#4a3e26', hatL: '#8a7850', band: '#c8a03a', chest: (r, p, y) => { r(5, y + 1, 2, 2, '#8a9a6a'); r(9, y + 1, 2, 2, '#8a9a6a'); } }),
  u7archivar: LK(0, 'cap', '#8a8478', '#5a3a6a', '#3a3448', { brille: '#2a2430', cap: '#8a2440', capS: '#5e162a', chest: knoepfe('#ffe27a') }),
  u7jofre: LK(3, 'cap', '#e0d8c8', '#c0392b', '#3a3a48', { cap: '#3a5a8a', capS: '#26406a', bart: '#f0ece0', chest: knoepfe('#ffe27a') }),
  // Don Jacinto ohne Maske
  u7jacinto: LK(1, 'short', '#17131f', '#17141f', '#0f0d16', { chest: (r, p, y) => { r(7, y, 2, 5, '#f4f1e8'); p(7, y + 1, '#8e1426'); p(8, y + 1, '#8e1426'); r(10, y + 1, 1, 1, '#e8344a'); p(10, y + 2, '#3f8a45'); } })
};
A.U2_LOOKS = A.U2_LOOKS || {}; Object.keys(L90).forEach(k => { A.U2_LOOKS[k] = L90[k]; A.LOOKS[k] = L90[k]; });
A.L90 = Object.keys(L90);
})();
