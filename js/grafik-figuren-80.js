/* lexiGÓ 8.0 – Aussehen der Personen von Unidad 4 und 5 (Schule, Stadt, Strand). Zeichnung: js/grafik-figuren.js. Eigene Figuren. */
(function () {
'use strict';
const A = window.LX && LX.Art; if (!A || !A.LOOKS || !LX.V80) return;
const sh = A.shade, SK = [{ skin: '#eab78f', skinS: '#cf9270' }, { skin: '#dca47b', skinS: '#bd8460' }, { skin: '#c98d63', skinS: '#a8714c' }, { skin: '#f0c6a2', skinS: '#d6a27e' }, { skin: '#a8714c', skinS: '#8a5a3a' }, { skin: '#8a5a3c', skinS: '#6c442c' }];
const LK = (sk, style, hair, shirt, pants, extra) => Object.assign({ ...SK[sk], style, hair, hairL: sh(hair, 40), shirt, shirtS: sh(shirt, -40), shirtL: sh(shirt, 45), pants, pantsS: sh(pants, -30), shoe: '#3a2a22', shoeS: '#271c17' }, extra || {});
const knoepfe = f => (r, p, y) => { p(7, y + 1, f); p(7, y + 3, f); p(7, y + 5, f); }, kittel = (innen, extra) => (r, p, y) => { r(7, y, 2, 6, innen); p(5, y + 3, '#c4d0d8'); if (extra) extra(r, p, y); };
const streifen = (f, n) => (r, p, y) => { for (let k = 0; k < (n || 3); k++) r(4, y + 1 + k * 2, 8, 1, f); }, zahl = (f, a) => (r, p, y) => a.forEach(([x, d]) => p(x, y + d, f));
const L80 = {
  // Schule
  u4quique: LK(1, 'cap', '#a8a298', '#4a6a5a', '#33413c', { cap: '#33584a', capS: '#22402f', bart: '#c4beb2', chest: (r, p, y) => { p(5, y + 1, '#e9b941'); r(9, y + 4, 2, 1, '#c9cdd6'); p(10, y + 5, '#c9cdd6'); p(9, y + 5, '#e9b941'); } }),
  u4olivares: LK(2, 'bun', '#3a2a26', '#8a2f4a', '#3a2c44', { brille: '#2b1d1f', chest: (r, p, y) => { r(7, y, 2, 3, '#fff4e3'); p(10, y + 2, '#e9b941'); } }),
  u4irene: LK(1, 'curlyLong', '#7a3a22', '#2f8f9a', '#3a4668', { shoe: '#f6f2ea', shoeS: '#bdb5a6', chest: (r, p, y) => { r(5, y + 2, 6, 3, '#ffffff'); r(6, y + 3, 4, 1, '#e8424a'); } }),
  u4gael: LK(4, 'curlyShort', '#1a120f', '#e8424a', '#f4f1e8', { shoe: '#2b2b34', shoeS: '#17171e', chest: (r, p, y) => { r(4, y, 1, 6, '#ffd23f'); r(11, y, 1, 6, '#ffd23f'); r(7, y + 2, 2, 3, '#ffffff'); } }),
  u4tere: LK(3, 'bob', '#a85a2a', '#e59a3a', '#5a6a4a', { chest: (r, p, y) => { p(6, y + 1, '#ffffff'); p(9, y + 1, '#ffffff'); p(7, y + 2, '#ffffff'); p(8, y + 2, '#ffffff'); } }),
  u4alma: LK(2, 'bun', '#2b1b16', '#f4f8f8', '#5ab0a8', { shoe: '#f4f1e8', shoeS: '#c4beb2', chest: (r, p, y) => { r(9, y + 1, 1, 3, '#e8424a'); r(8, y + 2, 3, 1, '#e8424a'); } }),
  u4gris: LK(0, 'hat', '#4a4a52', '#7a7f88', '#4a4d55', { hat: '#5a5e66', hatS: '#40434a', hatL: '#7c8088', band: '#2e3036', brille: '#17171e', dunkel: 1, chest: (r, p, y) => { r(7, y, 2, 1, '#eceff3'); r(7, y + 1, 2, 4, '#2e3036'); } }),
  u4gris2: LK(3, 'bob', '#5a5a64', '#8a8f98', '#5a5e68', { brille: '#17171e', dunkel: 1, chest: knoepfe('#4a4d55') }),
  u4bruno: LK(0, 'curlyShort', '#c07a3a', '#6aa8dc', '#8a6a4a', { chest: (r, p, y) => { r(5, y + 2, 4, 2, '#ffffff'); r(6, y + 1, 2, 1, '#ffffff'); r(8, y + 3, 2, 1, '#ffffff'); } }),
  u4vidal: LK(0, 'bald', '#8a8278', '#5a4a8a', '#3a3a48', { brille: '#3a2a22', bart: '#a89e92', chest: (r, p, y) => { r(7, y, 2, 1, '#ffffff'); r(7, y + 1, 2, 4, '#e9b941'); } }),
  u4mia: LK(5, 'pigtails', '#1c1310', '#ffd23f', '#2f8f4a', { rib: '#2d9e5a', chest: (r, p, y) => { r(6, y + 2, 4, 2, '#2f8f4a'); p(7, y + 2, '#ffffff'); } }),
  u4pons: LK(3, 'bun', '#dcd8d0', '#9a7ab8', '#4a3f5a', { brille: '#8a2f4a', chest: knoepfe('#fff4e3') }),
  u4leo: LK(1, 'short', '#1f1512', '#62b05a', '#44506a', { brille: '#2b1d1f', chest: (r, p, y) => { r(6, y + 1, 4, 4, '#2f6a30'); p(7, y + 2, '#ffe27a'); p(9, y + 3, '#ffe27a'); } }),
  u4lidia: LK(4, 'curlyLong', '#1c1310', '#f4f8fa', '#6a7a94', { brille: '#3a9ad0', chest: kittel('#5fc48a') }),
  u4tino: LK(2, 'band', '#1f1512', '#2d63b3', '#17233f', { band: '#e8424a', shoe: '#ffffff', shoeS: '#c4c8d0', chest: (r, p, y) => { r(4, y, 1, 6, '#ffffff'); r(11, y, 1, 6, '#ffffff'); p(8, y + 2, '#d8dce4'); p(7, y + 1, '#e8424a'); } }),
  u4nuria: LK(3, 'band', '#e8c060', '#d84a8a', '#4a2f6a', { band: '#ffd23f', chest: streifen('#ffffff') }),
  u4lola: LK(1, 'pigtails', '#5c3420', '#7a4fb0', '#2f2a48', { rib: '#ff5f87', chest: (r, p, y) => { r(9, y + 1, 1, 4, '#ffffff'); r(7, y + 4, 2, 1, '#ffffff'); p(10, y + 2, '#ffffff'); } }),
  u4telon: LK(3, 'hat', '#1c1418', '#8a1f34', '#1f1a24', { hat: '#2a2230', hatS: '#171219', hatL: '#4a3f54', band: '#c9a03a', bart: '#2a1c20', chest: (r, p, y) => { r(4, y, 2, 6, '#5a1222'); r(10, y, 2, 6, '#5a1222'); r(7, y, 2, 2, '#ffffff'); p(6, y + 1, '#e9b941'); p(9, y + 1, '#e9b941'); p(7, y + 3, '#e9b941'); } }),
  // Stadt, Strand, Garten
  u5paloma: LK(1, 'bun', '#c4bcb0', '#c83a4a', '#3a2c3c', { brille: '#c9a03a', chest: (r, p, y) => { r(4, y, 1, 6, '#ffe9a8'); r(11, y, 1, 6, '#ffe9a8'); r(6, y + 2, 4, 2, '#ffe9a8'); } }),
  u5curro: LK(2, 'curlyLong', '#2b1b16', '#3a6a5a', '#5a4632', { bart: '#3a241c', lash: false, chest: (r, p, y) => { for (let i = 0; i < 6; i++) p(5 + i, y + i, '#e0b060'); } }),
  u5marea: LK(2, 'curlyLong', '#e8c878', '#1fa8b8', '#ff7a5a', { shoe: '#c98d63', shoeS: '#a8714c', chest: (r, p, y) => { r(4, y + 3, 8, 1, '#ffffff'); p(6, y + 4, '#ffffff'); p(9, y + 4, '#ffffff'); } }),
  u5toni: LK(4, 'short', '#1a120f', '#e8323a', '#e8323a', { shoe: '#a8714c', shoeS: '#8a5a3a', chest: (r, p, y) => { r(7, y + 1, 2, 4, '#ffffff'); r(6, y + 2, 4, 2, '#ffffff'); } }),
  u5telmo: LK(0, 'cap', '#eceae4', '#5a7a9a', '#4a4438', { cap: '#6a5a44', capS: '#4c3f2e', bart: '#f0eee8', chest: knoepfe('#e0d4b8') }),
  u5olvido: LK(3, 'bob', '#e4e6ee', '#dfe6ee', '#3a3450', { brille: '#7a4fb0', chest: kittel('#7a4fb0', (r, p, y) => { p(10, y + 2, '#e9b941'); }) }),
  u5carmen: LK(1, 'scarf', '#e6e2da', '#4a9a6a', '#5a3f4a', { sc: '#e8b03a', scS: '#c08a22', chest: (r, p, y) => { r(5, y + 2, 6, 4, '#fff7e8'); p(6, y + 3, '#e8424a'); p(9, y + 4, '#e8424a'); } })
};
void zahl; A.U2_LOOKS = A.U2_LOOKS || {};
Object.keys(L80).forEach(k => { A.U2_LOOKS[k] = L80[k]; A.LOOKS[k] = L80[k]; });
// Köpfe für das Gesprächsfenster: Zwilling und Mann mit der Stiermaske
const p0 = A.portrait; A.portrait = function (cv, look) {
  if (look === 'zwilling80') return p0.call(this, cv, LX.State && LX.State.figur === 'sofia' ? 'pedro' : 'sofia');
  if (look !== 'stier80') return p0.apply(this, arguments);
  try { const S = A.STIER_45 || { b: 16 }, m = A.u3Maske(), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, cv.width, cv.height); const n = Math.min(S.b, 18); g.drawImage(m, Math.round((S.b - n) / 2), 0, n, n, 0, 0, cv.width, cv.height); } catch (e) { p0.call(this, cv, 'grauer'); }
};
A.L80 = Object.keys(L80);
})();
