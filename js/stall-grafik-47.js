/* =====================================================================
   lexiGÓ 4.7 – Monsterstall, Teil 2: alles Gezeichnete (eigene Pixelgrafik, keine Bilddateien)
     A.dojo          Gebäude im Dorf: aus dem Dojo wird eine Scheune mit offenem Tor und Schild ESTABLO (gleiche Größe 160 × 112)
     G.raum(W, H)    Boden und Wände des begehbaren Stalls
     G.ding(id)      Einrichtung und Ausbau als Leinwand (im Raum, auf der Futterbühne und als Bild im Ausbau-Fenster)
     G.futter(i)     acht Futter-Bilder 16 × 16, G.napf() Futternapf
     G.buehne(...)   Hintergrund der Futterbühne (Licht nach Tageszeit)
   ===================================================================== */
(function () {
const A = LX.Art, ST = LX.Stall; if (!A || !ST || !ST.an) return;
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return { c, g }; };
const pen = g => (x, y, w, h, f, a) => { if (a != null) g.globalAlpha = a; g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); if (a != null) g.globalAlpha = 1; };
const ell = (r, cx, cy, rx, ry, f, a) => { for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) { const w = rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry || 1))); if (w >= 0.5) r(cx - w, cy + y, w * 2, 1, f, a); } };
const zufall = s => () => { s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0; return ((s ^ (s >>> 13)) >>> 0) / 4294967296; };
const rand = (c, col) => { const { c: o, g } = cv(c.width + 2, c.height + 2), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, an = (x, y) => x >= 0 && y >= 0 && x < c.width && y < c.height && d[(y * c.width + x) * 4 + 3] > 60; g.fillStyle = col || '#3a2620'; for (let y = -1; y <= c.height; y++) for (let x = -1; x <= c.width; x++) if (!an(x, y) && (an(x - 1, y) || an(x + 1, y) || an(x, y - 1) || an(x, y + 1))) g.fillRect(x + 1, y + 1, 1, 1); g.drawImage(c, 1, 1); return o; };
const bild = (w, h, mal, umriss) => { const { c, g } = cv(w, h); mal(pen(g), g); return umriss === false ? c : rand(c, umriss); };
const HOLZ = ['#5a3420', '#7a4b29', '#96603a', '#b98250', '#d8a870'], STROH = ['#a8802c', '#d0a640', '#ecc968', '#fbe8a0'];
const stroh = (r, x, y, w, h, n, seed) => { const R = zufall(seed || 5); for (let i = 0; i < n; i++) { const lx = x + R() * w, ly = y + R() * h, k = Math.floor(R() * 4); r(lx, ly, 2 + R() * 4, 1, STROH[k]); if (R() > 0.6) r(lx + 1, ly + (R() > 0.5 ? 1 : -1), 2, 1, STROH[Math.max(0, k - 1)]); } };
const ballen = (r, x, y, w, h) => { r(x, y, w, h, STROH[1]); r(x, y, w, 2, STROH[3]); r(x, y + h - 2, w, 2, STROH[0]); stroh(r, x + 1, y + 2, w - 6, h - 4, w * h / 9, x + y * 3); r(x + w * 0.28, y, 2, h, '#8a5a30'); r(x + w * 0.68, y, 2, h, '#8a5a30'); };

/* ---------- Gebäude im Dorf ---------- */
A.dojo = function () {
  const { c, g } = cv(160, 112), r = pen(g), RO = '#b5462f', RD = '#8f3222', RL = '#cf6247', WE = '#f4e8d0', DA = '#8a5040', DD = '#6a3a30', DL = '#ab6a54', R = zufall(7);
  // Wand aus roten Brettern auf Steinsockel
  r(14, 50, 132, 54, RO); for (let x = 14; x < 146; x += 6) { r(x, 50, 1, 54, RD); r(x + 1, 50, 1, 54, RL); } for (let i = 0; i < 30; i++) r(14 + R() * 128, 52 + R() * 40, 3, 1, RD);
  r(12, 96, 136, 9, '#a89c8c'); for (let x = 12, i = 0; x < 148; x += 9, i++) { r(x, 96 + (i % 2) * 4, 8, 4, i % 3 ? '#bdb2a0' : '#cfc5b4'); r(x + 4, 100 - (i % 2) * 4, 8, 4, i % 2 ? '#b0a592' : '#c4b9a6'); }
  // Giebel: Knickdach
  const breit = y => y < 24 ? 26 + (y - 4) * 1.75 : 61 + (y - 24) * 0.62;
  for (let y = 6; y < 52; y++) { const b = breit(y) - 6; r(80 - b, y, b * 2, 1, RO); } for (let x = 20; x < 142; x += 6) for (let y = 10; y < 52; y++) if (Math.abs(x - 80) < breit(y) - 7) { r(x, y, 1, 1, RD); r(x + 1, y, 1, 1, RL); }
  for (let y = 3; y < 54; y++) { const b = breit(y); [-1, 1].forEach(q => { const x = q < 0 ? 80 - b - 1 : 80 + b - 9; r(x, y, 10, 1, y % 4 === 3 ? DD : DA); r(q < 0 ? x : x + 8, y, 2, 1, DL); }); } r(54, 1, 52, 4, DA); r(54, 1, 52, 1, DL); r(54, 4, 52, 1, DD);
  // Heuluke mit Stroh
  r(66, 12, 28, 17, WE); r(68, 14, 24, 15, '#3a2218'); r(69, 21, 22, 8, STROH[1]); stroh(r, 68, 19, 20, 9, 26, 4); r(79, 5, 2, 9, '#4a3024'); r(77, 9, 6, 1, '#c9c9d0'); r(80, 10, 1, 4, '#c9b48a');
  // Schild
  r(46, 34, 68, 15, HOLZ[0]); r(47, 35, 66, 13, HOLZ[2]); r(47, 35, 66, 1, HOLZ[4]); r(47, 47, 66, 1, HOLZ[1]); const tw = A.textWidth('ESTABLO'); A.drawText(g, 'ESTABLO', Math.round(80 - tw / 2) + 1, 39, HOLZ[0]); A.drawText(g, 'ESTABLO', Math.round(80 - tw / 2), 38, '#fff2c8');
  [50, 108].forEach(x => { r(x, 39, 2, 2, '#e0483a'); r(x + 3, 39, 2, 2, '#e0483a'); r(x, 41, 5, 1, '#e0483a'); r(x + 1, 42, 3, 1, '#e0483a'); r(x + 2, 43, 1, 1, '#e0483a'); });
  // offenes Tor: warmes Licht, Stroh, Torflügel mit Andreaskreuz
  r(57, 55, 46, 49, WE); r(60, 58, 40, 46, '#2c1a14'); r(60, 70, 40, 34, '#4a2c1a'); r(64, 84, 32, 20, '#7a4c24'); r(68, 94, 24, 10, '#a87434'); stroh(r, 62, 90, 32, 13, 44, 9); ballen(r, 63, 78, 13, 10); r(79, 62, 2, 5, '#caa24a'); r(77, 66, 6, 5, '#ffe08a'); r(76, 65, 8, 1, '#8a6a2a');
  [[34, 57], [103, 126]].forEach(([a, b]) => { r(a, 57, 23, 45, WE); r(a + 2, 59, 19, 41, RD); r(a + 3, 60, 17, 39, RO); for (let i = 0; i < 38; i++) { const x = a + 3 + i * 16 / 38; r(x, 60 + i, 2, 1, WE); r(a + 18 - i * 16 / 38, 60 + i, 2, 1, WE); } r(a + 2, 78, 19, 2, WE); });
  // Fenster, Laternen, Deko
  [[19, 66], [131, 66]].forEach(([x, y]) => { r(x, y, 11, 13, WE); r(x + 2, y + 2, 7, 9, '#ffd98a'); r(x + 5, y + 2, 1, 9, WE); r(x + 2, y + 6, 7, 1, WE); r(x - 1, y + 13, 13, 3, HOLZ[1]); [0, 4, 8].forEach((k, i) => { r(x + k, y + 10, 3, 3, ['#ff7aa2', '#ffd23f', '#e8424a'][i]); }); });
  ballen(r, 4, 92, 20, 13); ballen(r, 7, 82, 15, 11); r(138, 90, 13, 14, HOLZ[2]); r(138, 90, 13, 2, HOLZ[4]); r(138, 95, 13, 1, '#6a6a72'); r(138, 100, 13, 1, '#6a6a72'); [[140, 87], [145, 86], [148, 88]].forEach(([x, y]) => { r(x, y, 3, 3, '#ff8a2e'); r(x + 1, y - 2, 1, 2, '#4f9a3c'); });
  r(54, 104, 52, 4, '#cfc6b4'); r(54, 104, 52, 1, '#e6dfd0'); r(50, 108, 60, 3, '#b8ae9b'); stroh(r, 56, 104, 44, 6, 20, 3); if (A.outline) A.outline(g, 0, 0, 160, 112, '#3a2620'); return c;
};

/* ---------- Einrichtung und Ausbau ---------- */
const DING = {
  trog: () => bild(58, 24, r => { r(0, 6, 58, 12, HOLZ[2]); r(0, 6, 58, 2, HOLZ[4]); r(0, 12, 58, 1, HOLZ[1]); r(0, 16, 58, 2, HOLZ[1]); r(3, 3, 52, 4, HOLZ[0]); [6, 13, 19, 27, 33, 41, 47].forEach((x, i) => { const f = ['#e0483a', '#ff9a3a', '#8ac84e', '#ffd23f', '#e0483a', '#c98a4c', '#8a5cc8'][i]; ell(r, x + 2, 3, 3, 3, f); r(x + 1, 1, 1, 1, '#fff6e0'); }); [4, 50].forEach(x => { r(x, 18, 4, 6, HOLZ[1]); r(x, 18, 1, 6, HOLZ[3]); }); }),
  buch: () => bild(24, 26, r => { r(2, 10, 20, 3, HOLZ[3]); r(10, 13, 4, 11, HOLZ[1]); r(6, 24, 12, 2, HOLZ[2]); r(2, 2, 10, 9, '#fff6dc'); r(12, 2, 10, 9, '#f2e2bc'); r(11, 1, 2, 10, '#b8402e'); [4, 6, 8].forEach(y => { r(4, y, 6, 1, '#a89468'); r(14, y, 6, 1, '#a89468'); }); r(15, 3, 2, 2, '#e0483a'); r(18, 3, 2, 2, '#e0483a'); }),
  kiste: () => bild(26, 18, r => { r(0, 5, 26, 13, HOLZ[2]); r(0, 5, 26, 2, HOLZ[4]); [8, 17].forEach(x => r(x, 5, 1, 13, HOLZ[0])); r(0, 11, 26, 1, HOLZ[1]); [[3, '#e0483a'], [9, '#ff9a3a'], [15, '#8ac84e'], [21, '#ffd23f']].forEach(([x, f]) => { ell(r, x, 4, 3.4, 3, f); r(x - 1, 2, 1, 1, '#fff6e0'); }); }),
  zaun: () => bild(6, 46, r => { r(1, 0, 4, 46, HOLZ[2]); r(1, 0, 1, 46, HOLZ[4]); r(4, 0, 1, 46, HOLZ[0]); r(0, 0, 6, 3, HOLZ[3]); [12, 26, 40].forEach(y => r(1, y, 4, 1, HOLZ[0])); }),
  heno: () => bild(34, 30, r => { ballen(r, 0, 16, 18, 14); ballen(r, 16, 17, 18, 13); ballen(r, 7, 4, 19, 13); stroh(r, 8, 1, 16, 4, 12, 3); }),
  cubo: () => bild(17, 19, r => { for (let y = 0; y < 13; y++) r(1 + y * 0.18, 6 + y, 15 - y * 0.36, 1, y % 5 === 4 ? '#7a808c' : '#a9b0bc'); r(1, 6, 15, 2, '#d8dde6'); r(3, 7, 11, 2, '#5ab0e0'); r(4, 7, 4, 1, '#c8ecff'); r(3, 8, 2, 10, '#c9d0da'); for (let i = 0; i < 13; i++) r(2 + i, 5 - Math.sin(i / 12 * Math.PI) * 5, 1, 1, '#5c616a'); }),
  pelota: () => bild(15, 15, r => { ell(r, 7.5, 7, 7, 7, '#e0483a'); ell(r, 7.5, 7, 7, 2.2, '#fff4e0'); ell(r, 6, 4, 2.4, 1.6, '#ff8a7a'); r(6.5, 1, 2, 12, '#f6c23e'); }),
  manta: () => bild(42, 22, r => { ell(r, 21, 11, 21, 11, '#2d63b3'); ell(r, 21, 11, 18.5, 9, '#f4ead0'); ell(r, 21, 11, 16, 7.4, '#3f86d8'); for (let x = 8; x < 36; x += 7) { r(x, 5 + (x % 2), 3, 13, '#e0483a', 0.85); } for (let y = 7; y < 18; y += 5) r(6, y, 30, 2, '#ffd23f', 0.8); }),
  lampara: () => bild(19, 30, r => { r(9, 0, 1, 10, '#4a3a30'); r(5, 9, 9, 2, '#6a6a72'); r(3, 11, 13, 2, '#8a8a94'); r(4, 13, 11, 12, '#ffe9a0'); r(6, 15, 7, 9, '#fffbe0'); r(8, 16, 3, 7, '#ffb83a'); r(4, 13, 1, 12, '#6a6a72'); r(14, 13, 1, 12, '#6a6a72'); r(3, 25, 13, 3, '#6a6a72'); }),
  flores: () => bild(26, 30, r => { r(6, 18, 14, 12, '#2f6fb3'); r(6, 18, 14, 2, '#5b93d1'); r(8, 22, 10, 1, '#fff4e0'); r(8, 25, 10, 1, '#fff4e0'); [[4, 9, '#ff7aa2'], [10, 4, '#ffd23f'], [16, 8, '#e0483a'], [21, 4, '#ff9a3a'], [13, 11, '#c08ae8'], [21, 12, '#ff7aa2']].forEach(([x, y, f]) => { r(13 + (x - 13) * 0.5, y + 3, 1, 14 - y * 0.4, '#4f9a3c'); ell(r, x, y, 3.4, 3.4, f); r(x - 1, y - 1, 2, 2, '#fff3b0'); }); r(7, 14, 4, 2, '#6cb84e'); r(16, 15, 4, 2, '#6cb84e'); }),
  reloj: () => bild(27, 27, r => { ell(r, 13, 13, 13, 13, HOLZ[1]); ell(r, 13, 13, 11.5, 11.5, HOLZ[3]); ell(r, 13, 13, 9.5, 9.5, '#fff8e4'); for (let k = 0; k < 12; k++) r(13 + Math.sin(k * Math.PI / 6) * 8 - 0.5, 13 - Math.cos(k * Math.PI / 6) * 8 - 0.5, k % 3 ? 1 : 2, k % 3 ? 1 : 2, '#8a5a30'); const d = new Date(), h = ST.testStunde != null ? ST.testStunde : d.getHours(), m = d.getMinutes(), z = (w, l, f, b) => { for (let i = 0; i < l; i += 0.5) r(13 + Math.sin(w) * i - b / 2, 13 - Math.cos(w) * i - b / 2, b, b, f); }; z((h % 12 + m / 60) * Math.PI / 6, 5, '#3a2620', 2); z(m * Math.PI / 30, 8, '#b8402e', 1); }),
  alfombra: () => bild(74, 36, r => { r(0, 2, 74, 32, '#b8402e'); r(3, 5, 68, 26, '#f4ead0'); r(5, 7, 64, 22, '#1f8a86'); for (let x = 10; x < 66; x += 12) for (let k = 0; k < 5; k++) { r(x + 4 - k, 18 - 4 + k, k * 2 + 1, 1, '#ffd23f'); r(x + k, 18 + k, 9 - k * 2, 1, '#ffd23f'); } for (let y = 2; y < 34; y += 3) { r(-1, y, 2, 1, '#f4ead0'); r(73, y, 2, 1, '#f4ead0'); } }),
  guitarra: () => bild(17, 40, r => { ell(r, 8, 31, 8, 8, '#c8783a'); ell(r, 8, 22, 6, 5.5, '#c8783a'); ell(r, 7, 30, 6, 6, '#e09a54'); ell(r, 8, 27, 2.6, 2.6, '#3a2218'); r(5, 34, 7, 2, '#5a3420'); r(7, 4, 3, 22, '#5a3420'); r(8, 4, 1, 30, '#f4ead0'); r(6, 0, 5, 5, '#7a4b29'); [1, 3].forEach(y => { r(5, y, 1, 1, '#f4ead0'); r(11, y, 1, 1, '#f4ead0'); }); }),
  carteles: () => bild(30, 22, r => { r(3, 0, 1, 5, '#4a3a30'); r(26, 0, 1, 5, '#4a3a30'); r(0, 5, 30, 16, HOLZ[2]); r(0, 5, 30, 1, HOLZ[4]); r(0, 20, 30, 1, HOLZ[0]); r(3, 8, 24, 10, '#fff4d6'); r(5, 11, 13, 1, '#8a6a40'); r(5, 14, 9, 1, '#8a6a40'); r(20, 11, 2, 2, '#e0483a'); r(23, 11, 2, 2, '#e0483a'); r(20, 13, 5, 1, '#e0483a'); r(21, 14, 3, 1, '#e0483a'); r(22, 15, 1, 1, '#e0483a'); }),
  sitio1: () => bild(34, 24, r => { for (const x of [0, 10, 20, 30]) { r(x, 0, 4, 24, HOLZ[2]); r(x, 0, 1, 24, HOLZ[4]); } r(0, 6, 34, 3, HOLZ[3]); r(0, 15, 34, 3, HOLZ[3]); r(0, 8, 34, 1, HOLZ[0]); r(0, 17, 34, 1, HOLZ[0]); stroh(r, 1, 20, 30, 4, 16, 8); }),
  sitio2: () => { const b = A.dojo(), { c, g } = cv(40, 28); g.drawImage(b, 0, 0, 160, 112, 0, 0, 40, 28); return c; }
};
const dinge = {};
const G = ST.Grafik = {
  ding(id) { const k = id === 'reloj' ? id + new Date().getMinutes() + ':' + ST.stunde() : id; return dinge[k] || (dinge[k] = (DING[id] || DING.kiste)()); },
  url(id) { return this.ding(id).toDataURL(); },
  // Futter: Apfel, Brot, Karotte, Käse, Fisch, Banane, Trauben, Keks
  futter(i) { const F = [
    r => { ell(r, 8, 9, 6, 6, '#e0483a'); ell(r, 6, 7, 2, 2, '#ff8a7a'); r(8, 1, 1, 4, '#5a3420'); r(9, 2, 4, 2, '#6cb84e'); }, r => { ell(r, 8, 9, 7.5, 5, '#b8743a'); ell(r, 8, 8, 7, 4, '#e0a05a'); [4, 8, 12].forEach(x => r(x - 1, 6, 2, 3, '#f8d090')); },
    r => { for (let k = 0; k < 11; k++) r(4 + k * 0.5 - (11 - k) * 0.25, 4 + k, (11 - k) * 0.75 + 1, 1, k % 3 === 2 ? '#d8701e' : '#ff9a3a'); r(3, 1, 2, 4, '#4f9a3c'); r(6, 0, 2, 5, '#6cb84e'); r(9, 1, 1, 4, '#4f9a3c'); }, r => { for (let k = 0; k < 13; k++) r(2 + k, 9 - k * 0.45, 1, 5 + k * 0.45, '#ffd23f'); r(2, 13, 13, 1, '#d8a020'); [[6, 10], [11, 8], [10, 12]].forEach(([x, y]) => ell(r, x, y, 1.2, 1.2, '#d8a020')); },
    r => { ell(r, 7, 8, 6, 4, '#5ab0e0'); ell(r, 7, 9.5, 5, 2, '#c8ecff'); for (let k = 0; k < 4; k++) r(12 + k, 8 - k, 1, k * 2 + 1, '#3f86d8'); r(3, 7, 1, 1, '#14262a'); }, r => { for (let k = 0; k < 13; k++) { const y = 4 + Math.sin(k / 12 * Math.PI) * 7; r(1 + k, y, 2, 4, '#ffd23f'); r(1 + k, y + 3, 2, 1, '#d8a020'); } r(1, 3, 2, 2, '#6a4a20'); r(14, 4, 1, 2, '#6a4a20'); },
    r => { [[5, 6], [9, 6], [12, 7], [7, 9], [10, 10], [8, 13]].forEach(([x, y]) => { ell(r, x, y, 2.4, 2.4, '#7a46b8'); r(x - 1, y - 1, 1, 1, '#d0a8f4'); }); r(8, 1, 1, 4, '#5a3420'); r(9, 1, 4, 3, '#6cb84e'); }, r => { ell(r, 8, 8, 6.5, 6.5, '#d8964a'); ell(r, 7, 7, 5, 5, '#ecb46a'); [[5, 6], [9, 5], [11, 9], [7, 11], [5, 9], [9, 8]].forEach(([x, y]) => r(x, y, 2, 2, '#5a3018')); }];
    i = ((i % 8) + 8) % 8; return dinge['f' + i] || (dinge['f' + i] = bild(16, 16, F[i], '#2a1a14')); },
  napf(col) { return dinge['n' + col] || (dinge['n' + col] = bild(60, 26, r => { ell(r, 30, 8, 30, 8, '#2a1a14'); for (let y = 0; y < 18; y++) { const b = 30 - y * 0.45; r(30 - b, 8 + y, b * 2, 1, y > 13 ? (col === 'r' ? '#8f3222' : '#1c4a8a') : (col === 'r' ? '#d4603a' : '#3f78c8')); } ell(r, 30, 7, 27, 6, '#4a2c1a'); ell(r, 30, 9, 24, 4, '#7a4c24'); r(4, 10, 52, 2, col === 'r' ? '#f0896a' : '#7aa8e8'); }, '#2a1a14')); },

  /* ---------- Raum ---------- */
  raum(W, H, WALL) {
    const { c, g } = cv(W, H), r = pen(g), R = zufall(21);
    for (let y = WALL; y < H; y += 8) { const v = (y / 8) % 2 * 23; for (let x = -v; x < W; x += 46) { const t = R(); r(x, y, 46, 8, t < 0.33 ? '#a8744a' : t < 0.66 ? '#b07c50' : '#a06c44'); r(x, y, 46, 1, '#c08c5e'); r(x, y + 7, 46, 1, '#7a4f30'); r(x, y, 1, 8, '#7a4f30'); r(x + 4 + R() * 30, y + 3, 6, 1, '#8a5c3a'); } }
    [[8, WALL, W - 16, 62], [8, WALL + 70, 150, 44], [W - 158, WALL + 70, 150, 44], [8, WALL + 118, 118, 50], [W - 126, WALL + 118, 118, 50]].forEach(([x, y, w, h], i) => { for (let k = 0; k < 14; k++) ell(r, x + 14 + R() * (w - 28), y + 8 + R() * (h - 16), 16 + R() * 12, 5 + R() * 4, STROH[1], 0.5); stroh(r, x, y, w, h, w * h / 16, 31 + i); });
    r(0, 0, W, WALL, '#8a5030'); for (let x = 0; x < W; x += 12) { r(x, 0, 12, WALL, (x / 12) % 3 === 0 ? '#9a5c38' : (x / 12) % 3 === 1 ? '#925634' : '#8a5030'); r(x, 0, 1, WALL, '#5c3220'); r(x + 1, 0, 1, WALL, '#ac6c46'); r(x + 4 + (x % 5), 20 + (x * 7) % 30, 2, 2, '#6e3e26'); }
    r(0, 0, W, 7, HOLZ[0]); r(0, 5, W, 2, HOLZ[1]); r(0, 30, W, 5, HOLZ[1]); r(0, 30, W, 1, HOLZ[3]); r(0, 34, W, 1, HOLZ[0]); for (let x = 24; x < W; x += 92) { r(x, 0, 7, WALL, HOLZ[1]); r(x, 0, 1, WALL, HOLZ[3]); r(x + 6, 0, 1, WALL, HOLZ[0]); for (let k = 0; k < 14; k++) { r(x - k, 8 + k, 4, 1, HOLZ[1]); r(x + 4 + k, 8 + k, 4, 1, HOLZ[1]); } }
    const L = { nacht: ['#16224e', '#24386e'], morgen: ['#ffb88a', '#ffe0a8'], tag: ['#7cc8f0', '#c8ecfa'], abend: ['#8a5a9a', '#f08a6a'] }[ST.licht()];
    [74, W - 74].forEach(x => { r(x - 19, 10, 38, 34, HOLZ[0]); r(x - 17, 12, 34, 30, '#e8d8b4'); r(x - 14, 15, 28, 24, L[1]); r(x - 14, 15, 28, 12, L[0]); if (ST.licht() === 'nacht') { [[-9, 18], [3, 21], [8, 17]].forEach(([a, b]) => r(x + a, b, 1, 1, '#ffffff')); ell(r, x - 2, 20, 3, 3, '#f4ecd0'); } else { ell(r, x + 4, 22, 5, 2, '#ffffff', 0.85); r(x - 14, 34, 28, 5, '#6cae4e'); } r(x - 1, 15, 2, 24, '#e8d8b4'); r(x - 14, 26, 28, 2, '#e8d8b4'); r(x - 20, 43, 40, 3, HOLZ[3]); });
    // Werkzeug und Hufeisen an der Wand
    [[146, 14], [W - 150, 14]].forEach(([x, y], i) => { if (i) { r(x, y, 2, 34, HOLZ[3]); r(x - 4, y + 34, 10, 2, '#8a8a94'); [-4, 0, 4].forEach(k => r(x + k, y + 36, 2, 9, '#a9b0bc')); } else { r(x, y, 2, 30, HOLZ[3]); r(x - 5, y + 30, 12, 13, '#8a8a94'); r(x - 5, y + 30, 12, 2, '#c9d0da'); } });
    r(0, WALL - 4, W, 4, HOLZ[0]); r(0, WALL, W, 3, '#000000', 0.25); r(0, WALL, 8, H, HOLZ[1]); r(W - 8, WALL, 8, H, HOLZ[1]); r(7, WALL, 1, H, HOLZ[0]); r(W - 8, WALL, 1, H, HOLZ[0]); r(0, H - 8, W / 2 - 20, 8, HOLZ[1]); r(W / 2 + 20, H - 8, W / 2 - 20, 8, HOLZ[1]); r(0, H - 8, W / 2 - 20, 1, HOLZ[3]); r(W / 2 + 20, H - 8, W / 2 - 20, 1, HOLZ[3]); r(W / 2 - 20, H - 8, 40, 8, '#e8c98a'); r(W / 2 - 18, H - 22, 36, 14, '#ffe9b0', 0.25); return c;
  },

  /* ---------- Futterbühne: Hintergrund (logische Pixel) ---------- */
  buehne(w, h) {
    const { c, g } = cv(w, h), r = pen(g), bo = Math.round(h * 0.62), L = { nacht: ['#16224e', '#2c4480'], morgen: ['#ffb88a', '#ffe0a8'], tag: ['#7cc8f0', '#d4f0fa'], abend: ['#8a5a9a', '#f08a6a'] }[ST.licht()], m = Math.round(w / 2), hat = id => ST.hat(id);
    for (let x = 0; x < w; x += 12) { r(x, 0, 12, bo, (x / 12) % 2 ? '#925634' : '#9a5c38'); r(x, 0, 1, bo, '#5c3220'); r(x + 1, 0, 1, bo, '#ac6c46'); } r(0, 0, w, 4, HOLZ[0]); r(0, Math.round(bo * 0.6), w, 4, HOLZ[1]); r(0, Math.round(bo * 0.6), w, 1, HOLZ[3]);
    const fx = Math.round(w * 0.2); r(fx - 15, 8, 30, 30, HOLZ[0]); r(fx - 13, 10, 26, 26, '#e8d8b4'); r(fx - 11, 12, 22, 22, L[1]); r(fx - 11, 12, 22, 11, L[0]); if (ST.licht() === 'nacht') { ell(r, fx + 3, 18, 3, 3, '#f4ecd0'); r(fx - 7, 16, 1, 1, '#fff'); r(fx - 2, 26, 1, 1, '#fff'); } else r(fx - 11, 30, 22, 4, '#6cae4e'); r(fx - 1, 12, 2, 22, '#e8d8b4'); r(fx - 11, 22, 22, 2, '#e8d8b4');
    r(0, bo, w, h - bo, '#b98a50'); for (let y = bo; y < h; y += 7) r(0, y, w, 1, '#9a6e3e'); for (let i = 0; i < w / 14; i++) ell(r, i * 16, bo + 6 + (i * 13) % Math.max(8, h - bo - 10), 18, 5, STROH[1], 0.55); stroh(r, 0, bo + 1, w, h - bo - 3, w * (h - bo) / 11, 12); r(0, bo, w, 2, '#5c3220', 0.5);
    const set = (id, x, y) => { const b = this.ding(id); g.drawImage(b, Math.round(x - b.width / 2), Math.round(y - b.height)); };
    if (hat('reloj')) set('reloj', w * 0.8, 38); if (hat('guitarra')) set('guitarra', w - 12, bo + 6); if (hat('heno')) set('heno', 16, bo + 12); if (hat('flores') && w > 130) set('flores', w - 34, bo + 8); if (hat('alfombra')) set('alfombra', m, bo + 32); else if (hat('manta')) set('manta', m, bo + 26); if (hat('cubo') && w > 110) set('cubo', 30, h - 4); if (hat('pelota')) set('pelota', w - 14, h - 4); if (hat('lampara')) { set('lampara', m + 6, 30); for (let k = 3; k; k--) ell(r, m + 6, 24, 12 * k, 10 * k, '#ffe08a', 0.09); }
    const D = { nacht: ['#0c1440', hat('lampara') ? 0.18 : 0.36], abend: ['#4a1c50', 0.16], morgen: ['#ffb060', 0.08] }[ST.licht()]; if (D) r(0, 0, w, h, D[0], D[1]); return c;
  },
  herz: null
};
// 4.9: Pfote statt Herz (G.herz heißt aus Gründen der Verträglichkeit weiter so)
G.herz = bild(9, 8, r => { r(2, 0, 2, 3, '#ffc04a'); r(5, 0, 2, 3, '#ffc04a'); r(0, 2, 2, 2, '#ffc04a'); r(7, 2, 2, 2, '#ffc04a'); r(3, 4, 3, 1, '#ffc04a'); r(2, 5, 5, 2, '#ffc04a'); r(3, 7, 3, 1, '#e08a28'); r(2, 6, 5, 1, '#e08a28'); r(2, 0, 1, 1, '#fff0b0'); r(3, 5, 1, 1, '#fff0b0'); }, '#4a2a10');
G.pfote = G.herz;
G.funke = bild(9, 8, r => { r(4, 0, 1, 8, '#fff0b0'); r(1, 3, 7, 2, '#fff0b0'); r(3, 2, 3, 4, '#ffd36b'); r(4, 3, 1, 2, '#ffffff'); }, '#8a5a0a');
G.wort = bild(9, 8, r => { r(0, 1, 4, 6, '#fffdf4'); r(5, 1, 4, 6, '#fffdf4'); r(4, 1, 1, 6, '#c8a06a'); r(1, 2, 2, 1, '#6a8ad8'); r(1, 4, 2, 1, '#6a8ad8'); r(6, 2, 2, 1, '#6a8ad8'); r(6, 4, 2, 1, '#6a8ad8'); }, '#3a2620');
G.hohl = bild(9, 8, r => { r(2, 0, 2, 3, '#d8c8a8'); r(5, 0, 2, 3, '#d8c8a8'); r(0, 2, 2, 2, '#d8c8a8'); r(7, 2, 2, 2, '#d8c8a8'); r(3, 4, 3, 1, '#d8c8a8'); r(2, 5, 5, 2, '#d8c8a8'); r(3, 7, 3, 1, '#c8b690'); }, '#8a7a5a');
})();
