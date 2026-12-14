/* =====================================================================
   lexiGÓ 4.1 · Zugfilm, Teil 2: Abteil, Szenen, Ablauf (LX.ZugFilm.malen / LX.ZugFilm.film)
   Szenen:  fenster   Blick aus dem Abteilfenster (sechs Ebenen, Masten mit Drähten, Rauch der Lok, Vögel, Windmühle, Tunnel)
            sitz      die Rose auf dem Polster, Lichtstrahl mit Staub, Reisekoffer im Gepäcknetz, Landkarte, Landschaft im Fenster
            bruecke   Viadukt über den Fluss von außen: Bögen, Spiegelung, Enten, Schilf, der Zug mit Rauchfahne
            ankunft   Einfahrt in den Bahnhof: Bahnsteig, Wartende, Canelo, Gebäude mit Vordach; der Zug wird langsamer
   ===================================================================== */
(function () {
if (!window.LX || !LX.ZugFilm) return;
const F = LX.ZugFilm, A = LX.Art, { W, H, Buf, verlauf, mixh, lig, rn, per, BAY } = F, TAU = Math.PI * 2, hash = A.hash;
const sin = Math.sin, cos = Math.cos, rd = Math.round, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const kachel = (g, img, off, y, sy, h) => { const w = img.width; let ox = -(((off % w) + w) % w); for (; ox < W; ox += w) { if (sy === undefined) g.drawImage(img, rd(ox), y); else g.drawImage(img, 0, sy, w, h, rd(ox), y, w, h); } };

/* ---------- Abteil: Holzverkleidung, Fensterrahmen, Tisch mit Dingen, Koffer, Heizung ---------- */
const HX = 56, HY = 34, HW = 368, HH = 158;   // Öffnung des Fensters
function abteil() {
  const b = Buf(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const pl = Math.floor(x / 15), pn = rn(pl, 1, 3), gr = rn(x >> 1, (y >> 2) + pl, 4); let c = mixh('#5a3924', '#6e4829', pn * 0.8); if (x % 15 === 0) c = '#2e1c12'; else if (x % 15 === 1) c = lig(c, 14); if (gr < 0.12) c = lig(c, -12); else if (gr > 0.9) c = lig(c, 10); if (y > 232) c = lig(c, -18); b.p(x, y, c); }
  b.r(0, 0, W, 16, '#3a2416'); b.r(0, 14, W, 1, '#c9a23a'); b.r(0, 15, W, 1, '#76591c'); b.r(0, 0, W, 2, '#26160e'); for (let x = 6; x < W; x += 12) { b.p(x, 8, '#8a6a3a'); b.p(x + 1, 8, '#5a4028'); }
  // Fensterrahmen
  const fx0 = 40, fy0 = 18, fx1 = 440, fy1 = 208;
  for (let y = fy0; y < fy1; y++) for (let x = fx0; x < fx1; x++) { const dx = Math.min(x - fx0, fx1 - 1 - x), dy = Math.min(y - fy0, fy1 - 1 - y), e = Math.min(dx, dy); let c = '#a06a38'; if (e < 2) c = (x - fx0 < 2 || y - fy0 < 2) ? '#d4a068' : '#5a3a20'; else if (e < 4) c = '#845428'; else if (e > 11) c = '#6e4424'; else if (e > 9) c = '#3a2412'; if (rn(x >> 2, y, 6) < 0.1 && e > 3 && e < 10) c = lig(c, -10); b.p(x, y, c); }
  b.r(fx0, fy1 - 16, fx1 - fx0, 16, '#8a5a30'); b.r(fx0, fy1 - 16, fx1 - fx0, 2, '#d4a068'); b.r(fx0, fy1 - 3, fx1 - fx0, 3, '#3a2412'); b.r(fx0 + 8, fy1 - 10, fx1 - fx0 - 16, 1, '#c9a23a');
  b.x0(HX, HY, HW, HH);
  // Mittelsprosse mit Messingriegel, Schiebefenster-Schiene
  b.r(236, HY, 8, HH, '#7a4c28'); b.r(236, HY, 1, HH, '#d4a068'); b.r(243, HY, 1, HH, '#3a2412'); b.r(238, HY, 1, HH, '#a06a38'); b.r(228, 118, 24, 4, '#c9a23a'); b.r(228, 118, 24, 1, '#f3d878'); b.r(228, 121, 24, 1, '#76591c'); b.e(240, 120, 3, 3, '#e2c25a'); b.p(239, 119, '#fff0a0');
  b.r(HX, 168, 180, 3, '#7a4c28'); b.r(HX, 168, 180, 1, '#c9905a'); b.r(HX + 188, 168, 180, 3, '#7a4c28'); b.r(HX + 188, 168, 180, 1, '#c9905a');
  [[fx0 + 4, fy0 + 4], [fx1 - 8, fy0 + 4], [fx0 + 4, fy1 - 20], [fx1 - 8, fy1 - 20]].forEach(([x, y]) => { b.e(x + 2, y + 2, 3, 3, '#c9a23a'); b.e(x + 2, y + 2, 1.5, 1.5, '#f3d878'); });
  // Lichtreflexe auf der Scheibe (durchscheinend)
  for (let k = 0; k < 3; k++) { const x0 = 100 + k * 120; for (let j = 0; j < HH; j++) for (let i = 0; i < 10 - k * 2; i++) b.pa(x0 + i + Math.round(j * 0.55), HY + j, '#ffffff', 0.05 + (i < 2 ? 0.03 : 0)); }
  // Querbrett (Blende) mit Goldfransen
  b.r(fx0, fy0, fx1 - fx0, 18, '#6a1e1a'); for (let x = fx0; x < fx1; x++) { const s = Math.abs(((x - fx0) % 20) - 10); b.r(x, fy0 + 14 + (s < 5 ? Math.round(5 - s) * 0.8 : 0), 1, 1, '#6a1e1a'); } for (let x = fx0; x < fx1; x += 2) b.r(x, fy0 + 17, 1, 3 + (x % 4 ? 0 : 1), '#c9a23a'); b.r(fx0, fy0 + 15, fx1 - fx0, 2, '#c9a23a'); b.r(fx0, fy0, fx1 - fx0, 2, '#9a3a30');
  for (let x = fx0 + 6; x < fx1; x += 20) { b.e(x + 4, fy0 + 8, 5, 4, '#8a2a24'); b.p(x + 2, fy0 + 6, '#c8503a'); b.p(x + 3, fy0 + 5, '#d4604a'); }
  // Tisch unter dem Fenster
  for (let y = 214; y < 226; y++) { const t = (y - 214) / 12, xl = Math.round(112 - t * 22), xr = Math.round(368 + t * 22); for (let x = xl; x < xr; x++) { let c = mixh('#c8905a', '#b07a48', t); if (rn(x >> 3, y, 12) < 0.2) c = lig(c, -10); if (y === 214) c = '#e0b078'; b.p(x, y, c); } }
  b.r(88, 226, 304, 6, '#8a5a30'); b.r(88, 226, 304, 1, '#e0b078'); b.r(88, 231, 304, 2, '#3a2412'); for (let x = 96; x < 384; x += 24) b.p(x, 228, '#c9a23a');
  b.r(224, 233, 32, 28, '#6e4424'); b.r(224, 233, 2, 28, '#a06a38'); b.r(252, 233, 4, 28, '#3a2412'); b.r(212, 258, 56, 4, '#4a2e1a'); b.r(212, 258, 56, 1, '#8a5a30');
  for (let x = 90; x < 392; x++) b.pa(x, 234 + (x % 2), '#000000', 0.22);
  // Heizkörper mit Messinggitter, Gepäck
  b.r(290, 238, 64, 22, '#2a2018'); for (let x = 293; x < 352; x += 4) { b.r(x, 240, 2, 18, '#c9a23a'); b.r(x, 240, 1, 18, '#f3d878'); } b.r(288, 236, 68, 3, '#8a6a2a'); b.r(288, 236, 68, 1, '#e2c25a'); b.r(288, 259, 68, 2, '#5a4220');
  b.r(60, 240, 54, 24, '#8a5a34'); b.r(60, 240, 54, 4, '#b07a48'); b.r(60, 262, 54, 2, '#3a2412'); b.r(60, 240, 54, 1, '#d4a068'); [[70], [96]].forEach(([x]) => { b.r(x, 240, 4, 24, '#2a1a12'); b.r(x, 240, 4, 1, '#5a4030'); }); [[60, 240], [110, 240], [60, 260], [110, 260]].forEach(([x, y]) => b.r(x, y, 4, 4, '#c9a23a')); b.r(82, 248, 6, 5, '#c9a23a'); b.r(83, 249, 4, 3, '#f3d878');
  b.r(120, 252, 36, 12, '#2d4f80'); b.r(120, 252, 36, 2, '#4a76b8'); b.r(120, 262, 36, 2, '#1a3050'); b.r(128, 248, 20, 5, '#2a1a12'); b.r(131, 249, 14, 2, '#8a8f99');
  b.r(0, 262, W, 8, '#2a1c12'); for (let x = 0; x < W; x += 24) { b.r(x, 262, 12, 8, '#b8402c'); b.r(x + 12, 262, 12, 8, '#e0c898'); } b.r(0, 262, W, 1, '#c9a23a');
  // Dinge auf dem Tisch
  b.r(184, 212, 54, 6, '#eae4d4'); b.r(184, 212, 54, 1, '#ffffff'); b.r(186, 217, 52, 1, '#a8a090'); for (let k = 0; k < 4; k++) b.r(188 + k * 12, 214, 9, 1, '#6a6458'); b.r(186, 213, 14, 3, '#3a3a44'); b.e(196, 215, 2, 2, '#c9a23a'); b.e(201, 215, 2, 2, '#c9a23a');
  b.r(266, 198, 20, 24, '#c9a23a'); b.r(267, 199, 18, 22, '#3a2a1e'); b.r(268, 200, 16, 20, '#e8dcc0'); b.r(268, 200, 16, 2, '#fff7e8');
  b.e(273, 207, 3, 3, '#e8b890'); b.r(270, 210, 6, 6, '#3f6aa8'); b.r(271, 203, 4, 2, '#2a1a12'); b.e(280, 207, 3, 3, '#e8b890'); b.r(277, 210, 6, 6, '#c8432e'); b.r(277, 203, 6, 4, '#2a1a12'); b.r(276, 207, 1, 8, '#2a1a12'); b.r(284, 207, 1, 8, '#2a1a12');
  b.r(270, 222, 12, 1, '#5a4030'); b.r(276, 220, 1, 3, '#5a4030');
  b.e(138, 220, 11, 3, '#e8e2d6'); b.e(138, 219, 10, 2.4, '#ffffff'); b.r(130, 211, 16, 9, '#f4f1e8'); b.r(130, 211, 16, 1, '#ffffff'); b.r(130, 218, 16, 2, '#c8cfd8'); b.r(131, 213, 14, 2, '#2d63b3'); for (let x = 132; x < 144; x += 3) b.p(x, 216, '#2d63b3'); b.r(146, 213, 4, 5, '#f4f1e8'); b.p(149, 214, '#c8cfd8'); b.r(131, 211, 14, 1, '#4a2a18');
  for (let j = 0; j < 18; j++) for (let i = 0; i < 16; i++) b.p(330 + i, 206 + j, j < 4 ? '#cfeaf6' : j < 12 ? '#9fd0e8' : '#6ea8c8'); b.r(330, 224, 16, 2, '#5a8aa8'); b.r(333, 202, 10, 4, '#cfeaf6'); b.r(334, 201, 8, 1, '#8fc0d8'); b.r(331, 207, 2, 12, '#ffffff'); b.r(337, 216, 2, 8, '#3f8a3a'); b.r(339, 214, 3, 2, '#5aa84e');
  return b.done();
}

/* ---------- Szene Rose: Wandpolster, Gepäcknetz, Karte, Sitz ---------- */
function sitzBild() {
  const b = Buf(W, H), hx = 316, hy = 46, hw = 112, hh = 94;
  for (let y = 0; y < 128; y++) for (let x = 0; x < W; x++) { const m = (x % 24 < 2 || (x + 12) % 24 < 1), dia = Math.abs(((x % 24) - 12)) + Math.abs(((y % 24) - 12)) < 4; let c = y < 12 ? '#b8a47a' : '#e6d6b0'; if (y >= 12) { if (dia) c = '#d4c096'; if (m) c = '#dccca4'; if (rn(x, y, 21) < 0.05) c = '#d8c89e'; } b.p(x, y, c); }
  b.r(0, 0, W, 10, '#3a2416'); b.r(0, 10, W, 2, '#c9a23a'); b.r(0, 12, W, 2, '#76591c'); for (let x = 0; x < W; x += 3) b.pa(x, 14 + (x % 2), '#000000', 0.2);
  // Fenster (Öffnung bleibt frei), Rahmen, Sprosse, Vorhänge aus cremefarbenem Stoff
  for (let y = hy - 12; y < hy + hh + 14; y++) for (let x = hx - 12; x < hx + hw + 12; x++) { const dx = Math.min(x - (hx - 12), hx + hw + 11 - x), dy = Math.min(y - (hy - 12), hy + hh + 13 - y), e = Math.min(dx, dy); b.p(x, y, e < 2 ? ((x - (hx - 12) < 2 || y - (hy - 12) < 2) ? '#d4a068' : '#4a2e18') : e < 4 ? '#845428' : '#a06a38'); }
  b.x0(hx, hy, hw, hh); b.r(hx + 52, hy, 6, hh, '#7a4c28'); b.r(hx + 52, hy, 1, hh, '#d4a068'); b.r(hx - 14, hy + hh + 2, hw + 28, 8, '#8a5a30'); b.r(hx - 14, hy + hh + 2, hw + 28, 1, '#e0b078');
  for (let k = 0; k < 3; k++) for (let j = 0; j < hh; j++) for (let i = 0; i < 8 - k * 2; i++) b.pa(hx + 14 + k * 30 + i + Math.round(j * 0.5), hy + j, '#ffffff', 0.06);
  [[hx - 2, 1], [hx + hw - 26, -1]].forEach(([x0, dir]) => { for (let j = 0; j < hh + 10; j++) { const w = 28 - Math.round(Math.abs(j - 46) * 0.12); for (let i = 0; i < w; i++) { const fold = sin(i * 0.9 + (dir > 0 ? 0 : 1.5)); const xx = dir > 0 ? x0 + i : x0 + 26 - i + 2; b.p(xx, hy - 6 + j, fold > 0.35 ? '#f6ecd0' : fold > -0.3 ? '#e6d6b0' : '#c8b684'); } } });
  b.r(hx - 14, hy - 12, hw + 28, 5, '#c9a23a'); b.r(hx - 14, hy - 12, hw + 28, 1, '#f3d878');
  // Gepäcknetz aus Messing und Seil, Reisekoffer, Hutschachtel, zusammengerollte Decke
  const rx0 = 22, rx1 = 214; b.r(rx0, 66, rx1 - rx0, 3, '#c9a23a'); b.r(rx0, 66, rx1 - rx0, 1, '#f3d878'); b.r(rx0, 69, rx1 - rx0, 1, '#76591c'); b.r(rx0, 84, rx1 - rx0, 2, '#a8842a'); b.r(rx0, 84, rx1 - rx0, 1, '#e2c25a');
  for (let x = rx0; x < rx1; x += 6) { b.l(x, 69, x + 6, 84, '#b8a070', 1); b.l(x + 6, 69, x, 84, '#8a7a50', 1); } [[rx0, 0], [118, 0], [rx1 - 3, 0]].forEach(([x]) => { b.r(x, 69, 3, 22, '#a8842a'); b.l(x + 1, 90, x + 14, 78, '#76591c', 2); });
  const kof = () => { b.r(36, 34, 74, 34, '#8a5a34'); b.r(36, 34, 74, 5, '#b07a48'); b.r(36, 66, 74, 2, '#3a2412'); for (let x = 40; x < 108; x += 6) b.r(x, 39, 1, 27, '#7a4c2a'); [[52], [88]].forEach(([x]) => { b.r(x, 34, 6, 34, '#2a1a12'); b.r(x, 34, 6, 1, '#5a4030'); b.r(x + 1, 52, 4, 5, '#c9a23a'); b.r(x + 2, 53, 2, 3, '#3a2a10'); }); [[36, 34], [104, 34], [36, 62], [104, 62]].forEach(([x, y]) => { b.r(x, y, 6, 6, '#c9a23a'); b.r(x, y, 6, 1, '#f3d878'); }); b.r(66, 28, 16, 6, '#2a1a12'); b.r(68, 29, 12, 2, '#8a8f99');
    b.e(46, 48, 5, 5, '#f3ead6'); b.r(44, 47, 4, 2, '#c8432e'); b.r(72, 42, 10, 7, '#ffd23f'); b.r(73, 44, 8, 1, '#c8432e'); b.r(100, 44, 7, 7, '#62c370'); b.r(100, 44, 7, 1, '#9ae0a8'); b.r(60, 56, 14, 3, '#fff1cf'); b.r(62, 57, 10, 1, '#b8402c'); };
  kof();
  b.e(132, 56, 14, 11, '#e8d8b8'); b.r(118, 48, 28, 20, '#e8d8b8'); b.e(132, 48, 14, 5, '#fff3d8'); b.r(118, 56, 28, 5, '#b8402c'); b.r(118, 56, 28, 1, '#e8564a'); b.r(118, 66, 28, 2, '#8a7a5a'); b.r(130, 40, 4, 8, '#8a5a34'); b.r(128, 38, 8, 2, '#c9a23a');
  for (let x = 150; x < 204; x++) { const t = (x - 150) / 54; b.r(x, 50 + Math.round(sin(t * Math.PI) * 2), 1, 16 - Math.round(sin(t * Math.PI) * 2), (Math.floor((x - 150) / 5) % 2) ? '#3f7a52' : '#2f6244'); } for (let j = 50; j < 66; j += 5) b.r(150, j, 54, 1, '#c8a050'); b.r(165, 48, 3, 20, '#6a4a2a'); b.r(186, 48, 3, 20, '#6a4a2a');
  // Landkarte im goldenen Rahmen
  b.r(238, 22, 56, 46, '#c9a23a'); b.r(238, 22, 56, 2, '#f3d878'); b.r(238, 66, 56, 2, '#76591c'); b.r(241, 25, 50, 40, '#e8dcb8'); for (let j = 0; j < 40; j++) for (let i = 0; i < 50; i++) { const land = i > 14 + sin(j * 0.3) * 4 && j > 3 + sin(i * 0.2) * 2; b.p(241 + i, 25 + j, land ? (rn(i, j, 31) < 0.1 ? '#a8b070' : '#c8c890') : (rn(i, j, 32) < 0.1 ? '#6a9ab8' : '#8ab8d0')); }
  for (let k = 0; k < 18; k++) b.p(250 + k * 2, 52 - Math.round(sin(k * 0.45) * 7 + k * 0.4), k % 3 ? '#c8432e' : '#8a2a20'); b.e(250, 52, 2, 2, '#c8432e'); b.e(284, 46 - 5, 2, 2, '#c8432e'); b.r(260, 36, 6, 3, '#5a8a58'); b.r(268, 56, 8, 2, '#9a8a5a');
  b.r(258, 68, 20, 4, '#c9a23a'); b.r(259, 69, 18, 2, '#3a2a10');
  // Lampenschirm an der Wand
  b.r(300, 24, 2, 10, '#76591c'); b.e(301, 30, 5, 5, '#fff0b8'); b.e(301, 30, 3, 3, '#ffffff'); b.r(297, 36, 8, 2, '#c9a23a');
  for (let y = 128; y < 254; y++) for (let x = 0; x < W; x++) { if (x > 17 && x < 463) continue; b.p(x, y, (Math.floor(x / 15) % 2) ? '#5a3924' : '#6a4429'); }
  // Rückenpolster, getuftet, mit Messingknöpfen
  b.r(18, 116, 444, 96, '#4a2a18'); b.r(18, 116, 444, 3, '#8a5a34'); b.r(18, 116, 444, 1, '#d4a068'); b.r(20, 119, 440, 2, '#c9a23a');
  for (let y = 122; y < 208; y++) for (let x = 24; x < 456; x++) { const u = ((x + y) % 28), v = ((x - y + 1000) % 28), seam = u < 1.5 || v < 1.5; const sh = (x - 24) / 432; let c = mixh('#2a8a84', '#1b6460', Math.min(1, sh * 0.8 + (y - 122) / 160)); if (seam) c = lig(c, -26); else if ((u < 4 && v < 14) || (v < 4 && u < 14)) c = lig(c, 6); if (rn(x, y, 41) < 0.06) c = lig(c, -8); b.p(x, y, c); }
  for (let y = 122 + 14; y < 208; y += 14) for (let x = 24 + ((y - 122) / 14 % 2 ? 0 : 14); x < 456; x += 28) { b.e(x, y, 2, 2, '#76591c'); b.e(x - 0.4, y - 0.4, 1.4, 1.4, '#e2c25a'); b.p(x - 1, y - 1, '#fff0a0'); b.pa(x + 2, y + 2, '#000000', 0.3); }
  [[78], [338]].forEach(([x]) => { b.r(x, 123, 54, 26, '#f6ecd0'); for (let j = 0; j < 26; j += 2) for (let i = 0; i < 54; i += 2) if ((i + j) % 4 === 0) b.p(x + i, 123 + j, '#d8c89c'); b.r(x, 148, 54, 2, '#e2d4a8'); for (let i = 0; i < 54; i += 3) b.p(x + i, 150, '#d8c89c'); });
  b.r(20, 142, 26, 70, '#6a3e20'); b.r(20, 142, 26, 8, '#2a8a84'); b.r(20, 142, 26, 1, '#5ac0b8'); b.r(414, 142, 26, 70, '#6a3e20'); b.r(414, 142, 26, 8, '#2a8a84'); 
  b.r(412, 142, 26, 70, '#6a3e20'); b.r(412, 142, 26, 8, '#2a8a84'); b.r(412, 142, 26, 1, '#5ac0b8'); b.r(436, 142, 2, 70, '#3a2412'); b.r(20, 142, 2, 70, '#3a2412');
  // Sitzfläche (von oben schräg gesehen), Vorderkante, Holzsockel, Teppich
  for (let y = 208; y < 226; y++) { const t = (y - 208) / 18; for (let x = 24 - Math.round(t * 4); x < 456 + Math.round(t * 4); x++) { let c = mixh('#3aa09a', '#2a8a84', t); if (((x + y * 2) % 22) < 1) c = lig(c, -14); if (rn(x, y, 42) < 0.05) c = lig(c, 10); b.p(x, y, c); } }
  b.r(20, 226, 440, 18, '#1f6a66'); for (let x = 20; x < 460; x += 11) { b.r(x, 226, 1, 18, '#175450'); b.r(x + 1, 226, 2, 18, '#2a8a84'); } b.r(20, 226, 440, 2, '#c9a23a'); b.r(20, 243, 440, 2, '#c9a23a'); b.r(20, 245, 440, 1, '#76591c');
  b.r(18, 246, 444, 8, '#4a2a18'); b.r(18, 246, 444, 1, '#8a5a34'); for (let x = 36; x < 460; x += 40) { b.r(x, 247, 24, 6, '#2e1a0e'); b.e(x + 12, 253, 12, 3, '#2e1a0e'); }
  for (let y = 254; y < H; y++) for (let x = 0; x < W; x++) b.p(x, y, (y > 258 && x > 110 && x < 372) ? ((Math.floor((x - 110) / 10) % 2) ? '#b8402c' : '#e0c898') : (Math.floor(x / 22) % 2 ? '#7a4c2a' : '#6a3e20'));
  b.r(110, 258, 262, 1, '#c9a23a'); b.r(0, 254, W, 1, '#2a1a0e'); for (let x = 24; x < 460; x++) b.pa(x, 244 + (x % 2), '#000000', 0.25); for (let x = 20; x < 460; x++) b.pa(x, 255, '#000000', 0.3);
  return b.done();
}
/* ---------- Die Rose (liegt schräg auf dem Polster): Spiralblüte aus Pixeln, Stiel mit Dornen, Blätter, Schleife ---------- */
function roseBild() {
  const b = Buf(140, 72), cx = 26, cy = 28, R = 20, RY = 16.5, PAL = ['#2e050e', '#4a0a18', '#6a0e20', '#8e1628', '#b41e34', '#d02e46', '#e84a60', '#f58a9c'];
  // weicher Schatten auf dem Polster
  for (let y = 0; y < 72; y++) for (let x = 0; x < 140; x++) { const dx = (x - (cx + 4)) / (R + 3), dy = (y - (cy + 14)) / 6; if (dx * dx + dy * dy < 1) b.pa(x, y, '#0a2a2a', 0.34 * (1 - dx * dx - dy * dy) + 0.06); }
  for (let x = 40; x < 128; x++) { const yy = cy + 12 + (x - 40) * 0.17; b.pa(x, yy + 7, '#0a2a2a', 0.28); b.pa(x, yy + 8, '#0a2a2a', 0.14); }
  // Stiel: dreifarbig mit Dornen
  const sy = x => cy + 5 + (x - 28) * 0.17 + Math.sin((x - 28) * 0.05) * 1.2;
  for (let x = 30; x < 128; x++) { const y = sy(x); b.r(x, y - 1, 1, 1, '#7ac85e'); b.r(x, y, 1, 2, '#4f9a44'); b.r(x, y + 2, 1, 1, '#2a5a28'); }
  [44, 62, 80, 98, 114].forEach((x, i) => { const y = sy(x); b.l(x, y - 1, x + 2, y - 5 - (i % 2) * 2, '#5a2a1a', 1); b.p(x + 2, y - 5 - (i % 2) * 2, '#d8b0a0'); });
  // Blätter mit Mittelrippe, Lichtkante und gesägtem Rand
  const blatt = (x0, y0, ang, l, w) => { for (let i = 0; i < l; i++) { const t = i / l, hw = Math.sin(Math.pow(t, 0.8) * Math.PI) * w, ox = x0 + Math.cos(ang) * i, oy = y0 + Math.sin(ang) * i, nx = -Math.sin(ang), ny = Math.cos(ang); for (let j = -Math.round(hw); j <= Math.round(hw); j++) { const f = j / Math.max(1, hw), zah = (Math.abs(j) >= Math.round(hw) && i % 3 === 0); b.p(ox + nx * j, oy + ny * j, zah ? '#1f4a22' : f < -0.35 ? '#7ac85e' : f > 0.4 ? '#2f6a2c' : '#4f9a44'); } b.p(ox, oy, '#2a5a28'); if (i % 4 === 2) { b.p(ox + nx * 2 + Math.cos(ang), oy + ny * 2 + Math.sin(ang), '#2f6a2c'); b.p(ox - nx * 2 + Math.cos(ang), oy - ny * 2 + Math.sin(ang), '#2f6a2c'); } } };
  blatt(52, sy(52), -0.75, 26, 5.5); blatt(74, sy(74), 0.95, 24, 5); blatt(96, sy(96), -0.6, 20, 4.2); blatt(40, sy(40), 1.15, 14, 3.4);
  // Schleife aus Satinband
  const bx = 36, by = sy(36); b.l(bx + 1, by + 2, bx + 9, by + 14, '#a8202c', 3); b.l(bx - 1, by + 3, bx + 2, by + 17, '#8a1824', 3); b.l(bx + 1, by + 2, bx + 8, by + 13, '#e04050', 1); b.p(bx + 2, by + 17, '#c8243a'); b.p(bx + 1, by + 18, '#8a1824');
  b.e(bx - 6, by - 4, 7, 4.5, '#a8202c'); b.e(bx + 7, by - 3, 6.5, 4.2, '#a8202c'); b.e(bx - 6, by - 5, 5, 2.4, '#e04050'); b.e(bx + 7, by - 4, 4.5, 2.2, '#e04050'); b.e(bx, by - 1, 2.4, 2.4, '#7a1018'); b.p(bx - 1, by - 2, '#ff8a98');
  // Blütenkopf: Pixel für Pixel, Spirale aus Blütenblättern, Licht von oben links
  for (let y = Math.floor(cy - RY - 3); y <= cy + RY + 3; y++) for (let x = Math.floor(cx - R - 3); x <= cx + R + 3; x++) {
    const nx = (x - cx) / R, ny = (y - cy) / RY, r = Math.hypot(nx, ny), a = Math.atan2(ny, nx), kante = 0.92 + 0.08 * Math.cos(a * 5 + 0.6) - 0.05 * Math.sin(a * 3);
    if (r > kante) continue;
    const u = r * 4.6 - a / TAU * 2 + Math.sin(a * 2) * 0.06, band = u - Math.floor(u), lit = -(nx * 0.55 + ny * 0.85);
    let idx = 3.0 + (1 - r) * -1.6 + r * 2.2 + lit * 1.6; if (band < 0.12) idx -= 1.9; else if (band > 0.72) idx += 1.0;
    if (r > kante - 0.09) idx = Math.min(idx, 2.4 + lit * 1.2) - 0.8 + (lit > 0.5 ? 2.2 : 0);
    if (r < 0.16) idx = 0.8 + lit * 0.5;
    b.p(x, y, PAL[clamp(Math.round(idx), 0, 7)]);
  }
  // äußere Kelchblätter links unten (dunkler, hängen herab)
  for (let k = 0; k < 3; k++) { const x0 = cx - 6 + k * 9, y0 = cy + RY - 2; b.e(x0, y0 + 2, 4.5, 3.6, '#6a0e20'); b.e(x0 - 1, y0 + 1, 3, 2, '#8e1628'); b.p(x0 - 2, y0, '#b41e34'); }
  [[-12, -9], [-11, -10], [-9, -11], [-7, -12], [-13, -7]].forEach(([x, y]) => b.p(cx + x, cy + y, '#fbb4c0')); b.p(cx - 10, cy - 10, '#ffffff');
  b.e(cx - 5, cy - 6, 1.8, 1.4, '#ffe0e6'); b.p(cx - 6, cy - 7, '#ffffff'); b.e(cx - 3, cy + 5, 1.4, 1.1, '#d8f0ff'); b.p(cx - 4, cy + 4, '#ffffff');   // Tautropfen
  // Kelch unter der Blüte (grün, mit Spitzen)
  for (let k = 0; k < 4; k++) b.l(cx + 14 + k * 2, cy + 6 + k * 2, cx + 26 + k * 3, cy + 10 + k * 4, '#3f8a3a', 1);
  // abgefallene Blütenblätter auf dem Polster
  [[-4, 28, 0], [22, 33, 1], [70, 36, 0], [106, 40, 1]].forEach(([x, y, f]) => { b.e(cx + x, cy + y, 4.2, 2.4, '#7a1024'); b.e(cx + x - 0.5, cy + y - 0.6, 3.2, 1.6, '#b41e34'); b.e(cx + x - 1.2, cy + y - 1, 1.6, 0.8, '#f06a80'); if (f) b.p(cx + x + 3, cy + y + 1, '#4a0a18'); });
  return b.done();
}

/* ---------- Brücke: Viadukt-Kachel (96 breit), Schilf ---------- */
function brueckeBild() {
  const Wt = 96, Ht = 126, b = Buf(Wt, Ht), R = 34, cx = 48, sp = 54;   // Bogenradius, Mitte, Kämpferhöhe
  for (let y = 0; y < Ht; y++) for (let x = 0; x < Wt; x++) {
    const inArch = y >= sp ? Math.abs(x - cx) < R : Math.hypot(x - cx, y - sp) < R; if (inArch && y > 14) continue;
    const row = Math.floor(y / 6), off = (row % 2) * 8, bx = Math.floor((x + off) / 16), n = rn(bx, row, 5);
    let c = n < 0.3 ? '#b8aa8a' : n < 0.65 ? '#c9bc9c' : '#a89a7a'; if ((x + off) % 16 === 0 || y % 6 === 0) c = '#7a6c54'; else if (y % 6 === 1) c = lig(c, 14); else if ((x + off) % 16 === 1) c = lig(c, 8);
    const ar = Math.hypot(x - cx, y - sp), ring = y < sp ? ar - R : -1; if (y < sp && ring > 0 && ring < 6) c = ((Math.floor(Math.atan2(y - sp, x - cx) * 18)) % 2) ? '#d8cca8' : '#bcae8c';
    if (x < 3 || x > Wt - 4) c = lig(c, x < 3 ? 6 : -10); if (y > Ht - 14 && rn(x, y, 8) < 0.35) c = mixh(c, '#5a7a3a', 0.45); if (rn(x, y, 9) < 0.04) c = lig(c, -14);
    b.p(x, y, c); }
  // Schattenseite im Bogen (Laibung): rechts dunkler
  for (let y = 15; y < Ht; y++) for (let x = 0; x < Wt; x++) { const inArch = y >= sp ? Math.abs(x - cx) < R : Math.hypot(x - cx, y - sp) < R; if (inArch) continue; const near = y >= sp ? Math.abs(x - cx) - R : Math.hypot(x - cx, y - sp) - R; if (near < 3 && x > cx) b.pa(x, y, '#000000', 0.25 - near * 0.05); }
  b.r(0, 0, Wt, 11, '#d4c8a4'); b.r(0, 0, Wt, 2, '#f0e6c8'); b.r(0, 9, Wt, 2, '#8a7c62'); for (let x = 0; x < Wt; x += 12) b.r(x, 2, 1, 7, '#a89a7a'); b.r(0, 11, Wt, 3, '#a89a7a'); b.r(0, 11, Wt, 1, '#c8bc9a');
  for (let x = 0; x < Wt; x++) b.pa(x, 14 + (x % 2), '#000000', 0.18);
  for (let k = 0; k < 14; k++) { const x = Math.floor(rn(k, 3, 3) * Wt); b.p(x, 0, '#5aa84e'); b.p(x + 1, 0, '#3f8a3a'); b.p(x, -1, '#7ac85e'); }
  b.r(2, 14, 1, 26, '#4f9a44'); for (let k = 0; k < 18; k++) b.p(1 + (k % 3), 14 + k * 1.4, k % 2 ? '#3f8a3a' : '#6ab84a');   // Efeu
  [[0, 28], [Wt - 4, 28]].forEach(([x]) => { for (let j = 0; j < Ht - 28; j++) { b.pa(x + (x ? 0 : 3), 28 + j, '#000000', 0.0); } });
  return b.done();
}
function schilfBild() {
  const b = Buf(W, 70);
  for (let k = 0; k < 120; k++) { const x = k < 60 ? rn(k, 1, 91) * 110 : W - rn(k, 2, 92) * 110, h = 24 + rn(k, 3, 93) * 40, lean = (rn(k, 4, 94) - 0.5) * 10 + (x < 240 ? 3 : -3);
    for (let j = 0; j < h; j++) { const t = j / h, xx = x + lean * t * t; b.p(xx, 70 - j, t < 0.2 ? '#4a7a30' : t < 0.8 ? ['#6ab04a', '#7ac85e', '#5a9a40'][k % 3] : '#9ac85e'); }
    if (k % 3 === 0) { for (let j = 0; j < 7; j++) b.r(x + lean - 1, 70 - h - 5 + j, 2, 1, j % 2 ? '#8a5a2a' : '#6a3a1a'); } }
  return b.done();
}

/* ---------- Menschen und Hund für den Bahnsteig ---------- */
function mensch(h, typ) {
  const T = { frau: ['#c8432e', '#f2d7b0', '#3a2a22', '#3f6aa8'], mann: ['#3f6aa8', '#e8b890', '#c8c0b0', '#4a4238'], kind: ['#e9b941', '#f0c8a0', '#2a1a12', '#2d63b3'], opa: ['#5a7a58', '#e8b890', '#e8e8e8', '#4a3a2a'], opa2: ['#7a4a3a', '#d8a880', '#f0f0f0', '#3a3a44'] }[typ], s = typ === 'kind' ? 0.72 : 1;
  const b = Buf(22, 44), c = T; const y0 = 44;
  b.r(7, y0 - 14, 3, 14, c[3]); b.r(12, y0 - 14, 3, 14, c[3]); b.r(6, y0 - 2, 5, 2, '#2a1a12'); b.r(11, y0 - 2, 5, 2, '#2a1a12');
  b.r(5, y0 - 30, 12, 17, c[0]); b.r(5, y0 - 30, 12, 2, lig(c[0], 24)); b.r(15, y0 - 30, 2, 17, lig(c[0], -24)); b.r(3, y0 - 29, 3, 12, lig(c[0], -10)); b.r(16, y0 - 29, 3, 12, lig(c[0], -26)); b.r(3, y0 - 18, 3, 3, c[1]); b.r(16, y0 - 18, 3, 3, c[1]);
  b.r(9, y0 - 34, 4, 5, c[1]); b.e(11, y0 - 39, 5, 5, c[1]); b.e(11, y0 - 41, 5.4, 4, c[2]); b.r(6, y0 - 41, 2, 6, c[2]); b.p(9, y0 - 39, '#1a1410'); b.p(13, y0 - 39, '#1a1410'); b.p(11, y0 - 36, '#c8603a');
  if (typ === 'opa') { b.r(3, y0 - 44, 16, 2, '#c8a050'); b.r(6, y0 - 46, 10, 3, '#e0c070'); b.r(19, y0 - 24, 1, 24, '#6a4a2a'); }
  if (typ === 'frau') { b.r(4, y0 - 20, 4, 5, '#b8904e'); b.r(3, y0 - 22, 6, 2, '#8a6a3a'); }
  return b.done();
}
function hund() {   // Canelo, sitzend, 2 Bilder (Schwanz wedelt)
  const out = []; for (let f = 0; f < 2; f++) { const b = Buf(26, 24);
    b.e(13, 22, 9, 2, '#000000', 0.2); b.e(12, 16, 7, 6, '#c8843a'); b.e(10, 14, 4, 4, '#e0a050'); b.r(8, 18, 3, 5, '#9a5a26'); b.r(14, 18, 3, 5, '#9a5a26'); b.r(7, 21, 5, 2, '#f3d2a0'); b.r(13, 21, 5, 2, '#f3d2a0');
    b.e(12, 8, 5, 5, '#c8843a'); b.e(10, 7, 3, 3, '#e0a050'); b.r(14, 5, 3, 6, '#7a4a1e'); b.e(8, 11, 3, 2.4, '#f3d2a0'); b.p(7, 10, '#2a1a12'); b.p(11, 7, '#2a1a12'); b.p(10, 7, '#ffffff'); b.p(8, 12, '#2a1a12'); b.p(9, 12, '#2a1a12');
    const wx = f ? 22 : 20, wy = f ? 12 : 17; b.l(18, 19, wx, wy, '#c8843a', 3); b.l(18, 19, wx, wy, '#e0a050', 1); b.e(wx, wy, 1.4, 1.4, '#f3d2a0');
    out.push(b.done()); } return out;
}
function schildBild(text, tag) {
  const b = Buf(110, 40), c = b.c, g = c.getContext('2d');
  b.r(8, 18, 3, 22, '#3a3a44'); b.r(99, 18, 3, 22, '#3a3a44'); b.r(8, 18, 1, 22, '#6a6c7a'); b.r(2, 2, 106, 22, '#16365e'); b.r(3, 3, 104, 20, '#1f4a8a'); b.r(5, 5, 100, 16, '#eef6ff'); b.r(5, 5, 100, 1, '#ffffff'); b.r(5, 19, 100, 2, '#2d63b3');
  const o = b.done(), g2 = o.getContext('2d'); A.drawText(g2, text, 55 - (A.textWidth(text, 2) >> 1), 8, '#1f4a8a', 2); return o;
}
function laterne() { const b = Buf(14, 70); b.r(6, 14, 3, 56, '#2a2b32'); b.r(6, 14, 1, 56, '#5a5c6a'); b.r(3, 66, 9, 4, '#2a2b32'); b.r(2, 4, 11, 12, '#2a2b32'); b.r(3, 5, 9, 10, '#ffe9a0'); b.r(3, 5, 4, 10, '#fff7d0'); b.r(1, 2, 13, 3, '#2a2b32'); b.r(6, 0, 3, 3, '#c9a23a'); return b.done(); }
function gebaeude(P, name, gelb) {   // Bahnhofsgebäude mit Vordach, Uhr, Schild – in der Ferne, Blick von der Seite
  const Wd = 330, Hd = 120, b = Buf(Wd, Hd), wand = gelb ? '#f0cd74' : '#f6efe2', ws = gelb ? '#d8b25a' : '#d8ccb4', dach = P.dach;
  for (let y = 34; y < Hd - 20; y++) for (let x = 20; x < Wd - 20; x++) b.p(x, y, rn(x, y, 71) < 0.1 ? lig(wand, -10) : x > Wd - 40 ? ws : wand);
  for (let i = 0; i < 26; i++) { const ins = Math.round((26 - i) * 1.2); for (let x = 12 + ins; x < Wd - 12 - ins; x++) b.p(x, 8 + i, ((x + Math.floor(i / 3) * 3) % 6 < 1) ? lig(dach, -30) : (x < 60 ? lig(dach, 16) : dach)); } b.r(12, 34, Wd - 24, 3, P.dachS);
  const uhr = Wd >> 1; b.r(uhr - 22, 10, 44, 26, wand); b.r(uhr + 12, 10, 10, 26, ws); b.r(uhr - 22, 10, 44, 1, lig(wand, 10));
  for (let i = 0; i < 12; i++) { const half = Math.round(6 + i * 2.2); b.r(uhr - half, i, half * 2, 1, i === 0 ? lig(dach, 20) : (i % 3 === 0 ? lig(dach, -20) : dach)); } b.r(uhr - 1, -1, 2, 2, '#c9a23a');
  b.e(uhr, 22, 11, 11, '#3a2620'); b.e(uhr, 22, 9.5, 9.5, '#fff7e8'); for (let q = 0; q < 12; q++) { const an = q / 12 * TAU; b.p(uhr + Math.round(cos(an) * 8), 22 + Math.round(sin(an) * 8), '#3a2620'); } b.r(uhr, 15, 1, 7, '#3a2620'); b.r(uhr, 22, 5, 1, '#3a2620'); b.p(uhr, 22, '#c8432e');
  for (let k = 0; k < 6; k++) { const x = 36 + k * 46; b.r(x, 58, 22, 40, '#2d4a6a'); b.e(x + 11, 58, 11, 9, '#2d4a6a'); b.r(x + 2, 62, 8, 32, '#3f6a8a'); b.r(x + 12, 62, 8, 32, '#3f6a8a'); b.r(x + 10, 52, 2, 46, wand); b.r(x - 3, 98, 28, 3, ws); }
  b.r(Wd / 2 - 16, 70, 32, 28, '#3f6a8a'); b.r(Wd / 2 - 16, 70, 32, 2, '#6a9ab8'); b.r(Wd / 2 - 1, 72, 2, 26, '#1e3a52');
  b.r(0, Hd - 22, Wd, 4, '#d8c8a0'); b.r(0, Hd - 18, Wd, 18, '#a89a84');
  // Vordach auf Pfosten
  b.r(0, 44, Wd, 6, '#5a3a24'); b.r(0, 44, Wd, 1, '#a06a38'); b.r(0, 50, Wd, 2, '#2a1a12'); for (let x = 0; x < Wd; x += 5) b.r(x, 42, 4, 2, '#8a6a4a'); for (let x = 6; x < Wd; x += 54) { b.r(x, 52, 4, 62, '#3a3b44'); b.r(x, 52, 1, 62, '#7a7c8a'); b.l(x + 4, 58, x + 14, 52, '#3a3b44', 2); b.l(x, 58, x - 10, 52, '#3a3b44', 2); }
  const o = b.done(); return o;
}


/* ---------- Dorfhäuser für die Einfahrt: Dach breiter nach unten, Ziegel, Schornstein, Fensterläden, Tür, Blumen ---------- */
function dorfhaus(P, k) {
  const Ws = [58, 70, 52, 64, 76, 56][k % 6], Hw = [44, 52, 40, 58, 48, 46][k % 6], RH = 15 + (k % 3) * 2, Ht = Hw + RH + 10, b = Buf(Ws + 14, Ht + 2), ox = 7;
  const wand = [P.putz, '#f0d8a8', '#ecd2a6', '#f2e4c8', '#e8d0b0', '#f6efe2'][k % 6], dach = P.dach, laden = ['#3f7a52', '#2d63b3', '#3f7a52', '#8a3a2e', '#2d63b3', '#3f7a52'][k % 6], yw = RH + 6;
  // Wand mit Putzrauschen, Schattenstreifen rechts, Sockel
  for (let y = 0; y < Hw; y++) for (let x = 0; x < Ws; x++) { let c = wand; const n = rn(x, y, 61 + k); if (n < 0.1) c = lig(c, -9); else if (n > 0.93) c = lig(c, 8); if (x > Ws - 9) c = lig(c, -14 - (x - (Ws - 9)) * 0.4); if (x < 2) c = lig(c, 8); if (y > Hw - 6) c = (y === Hw - 6) ? '#9a8c74' : mixh('#b8aa8e', '#9a8c74', (x % 9) / 9); b.p(ox + x, yw + y, c); }
  for (let x = 0; x < Ws; x++) { b.p(ox + x, yw + Hw - 6, '#7a6c56'); }
  // Dach: unten breit, oben schmal; Mönch-und-Nonne-Ziegel, Gratziegel, Traufschatten
  const ex = 4;
  for (let i = 0; i < RH; i++) { const inset = Math.round((RH - 1 - i) * 1.25) + 3; for (let x = inset; x < Ws + 2 * ex - inset; x++) { const wx = x - ex, t = ((x + (i % 2) * 3) % 6); let c = t < 1 ? lig(dach, -34) : t < 3 ? lig(dach, 14) : dach; if (i === 0) c = lig(dach, 24); if (i === RH - 1) c = lig(dach, -26); if (x > Ws - 6) c = lig(c, -18); b.p(ox - ex + x, 6 + i, c); } }
  b.r(ox - ex + 3 + Math.round((RH - 1) * 1.25), 5, Ws + 2 * ex - 6 - 2 * Math.round((RH - 1) * 1.25), 2, lig(dach, 30));
  for (let x = 0; x < Ws + 2 * ex; x++) b.pa(ox - ex + x, 6 + RH, '#000000', 0.28), b.pa(ox - ex + x, 7 + RH, '#000000', 0.14);
  // Schornstein mit Kappe
  const cx = k % 2 ? Ws - 18 : 12; b.r(ox + cx, 0, 7, RH + 2, lig(wand, -18)); b.r(ox + cx, 0, 2, RH + 2, lig(wand, -4)); b.r(ox + cx - 1, 0, 9, 2, '#6a5a48'); b.r(ox + cx + 5, 0, 2, RH + 2, lig(wand, -34)); b.r(ox + cx + 1, 2, 2, 1, '#2a2a2a');
  // Fenster: Bogen, Rahmen, Läden, Blumenkasten
  const fen = (x, y, gross) => { const w = gross ? 9 : 7, h = gross ? 15 : 12; b.r(ox + x - 1, y - 1, w + 2, h + 2, '#f6f0e0'); b.e(ox + x + w / 2, y, w / 2 + 1, 4, '#f6f0e0'); b.r(ox + x, y, w, h, '#2d4a6a'); b.e(ox + x + w / 2, y, w / 2, 3.2, '#2d4a6a'); b.r(ox + x + 1, y + 1, 2, h - 3, '#5a86aa'); b.r(ox + x + w / 2, y - 2, 1, h + 2, '#e8e0cc'); b.r(ox + x, y + h / 2 | 0, w, 1, '#e8e0cc');
    b.r(ox + x - 4, y - 1, 3, h + 2, laden); b.r(ox + x - 4, y - 1, 1, h + 2, lig(laden, 20)); b.r(ox + x + w + 1, y - 1, 3, h + 2, laden); b.r(ox + x + w + 3, y - 1, 1, h + 2, lig(laden, -24)); for (let j = 1; j < h; j += 3) { b.p(ox + x - 3, y + j, lig(laden, -22)); b.p(ox + x + w + 2, y + j, lig(laden, -22)); }
    if (gross) { b.r(ox + x - 2, y + h + 1, w + 4, 3, '#7a4a2a'); b.r(ox + x - 2, y + h + 1, w + 4, 1, '#a8703c'); for (let q = 0; q < w + 2; q += 2) { b.p(ox + x - 1 + q, y + h, q % 4 ? '#e04a5c' : '#ff8a9c'); b.p(ox + x - 1 + q, y + h - 1, '#3f8a3a'); } } else b.r(ox + x - 1, y + h + 1, w + 2, 2, '#c8bca0'); };
  const cols = k % 3 === 2 ? 2 : 3, gap = (Ws - 16) / cols;
  for (let c = 0; c < cols; c++) { const x = 11 + Math.round(c * gap + (gap - 9) / 2) - (cols === 3 ? 0 : 0); fen(x, yw + 7, true); if (!(k % 2 === 0 && c === 1)) fen(x, yw + 7 + 22 > yw + Hw - 14 ? yw + Hw - 17 : yw + 7 + 22, false); }
  // Haustür (Bogen) mit Stufe, Laterne und Blumentopf
  
  { const tx = k % 2 === 0 ? Math.round(Ws / 2) - 5 : Ws - 22; b.r(ox + tx - 1, yw + Hw - 22, 12, 17, '#f6f0e0'); b.e(ox + tx + 5, yw + Hw - 22, 6, 5, '#f6f0e0'); b.r(ox + tx, yw + Hw - 21, 10, 15, laden === '#2d63b3' ? '#2d63b3' : '#6a3e22'); b.e(ox + tx + 5, yw + Hw - 21, 5, 4, laden === '#2d63b3' ? '#2d63b3' : '#6a3e22'); b.r(ox + tx + 5, yw + Hw - 21, 1, 15, lig(laden === '#2d63b3' ? '#2d63b3' : '#6a3e22', -30)); b.r(ox + tx + 7, yw + Hw - 13, 1, 2, '#e2c25a'); b.r(ox + tx - 2, yw + Hw - 5, 14, 2, '#c8bca0'); b.r(ox + tx - 4, yw + Hw - 8, 4, 3, '#c4603a'); b.r(ox + tx - 3, yw + Hw - 11, 2, 3, '#3f8a3a'); b.p(ox + tx - 3, yw + Hw - 12, '#e04a5c'); b.r(ox + tx + 12, yw + Hw - 18, 2, 3, '#2a2a30'); b.p(ox + tx + 12, yw + Hw - 17, '#ffe9a0'); }
  // Balkon oder Markise, Wäscheleine, Efeu
  if (k % 3 === 0) { for (let x = 6; x < Ws - 6; x += 3) b.r(ox + x, yw + Hw - 30, 1, 4, '#2a2a30'); b.r(ox + 5, yw + Hw - 31, Ws - 10, 1, '#2a2a30'); b.r(ox + 5, yw + Hw - 26, Ws - 10, 1, '#2a2a30'); }
  if (k % 3 === 1) { for (let x = 0; x < 16; x++) { b.r(ox + 6 + x, yw + 3, 1, 4, (Math.floor(x / 4) % 2) ? '#f6f0e0' : '#c8432e'); } }
  if (k % 2 === 1) for (let j = 0; j < 14; j++) { b.p(ox + 1 + (j % 2), yw + 4 + j, '#3f8a3a'); b.p(ox + 2 + (j % 3), yw + 5 + j, '#5aa84e'); }
  if (k % 3 === 2) { b.l(ox + 4, yw + 8, ox + Ws - 10, yw + 10, '#4a4238', 1); [[12, '#f6f0e0'], [22, '#c8432e'], [32, '#ffd23f'], [42, '#f6f0e0']].forEach(([x, c]) => { if (x < Ws - 14) b.r(ox + x, yw + 10, 5, 7, c); }); }
  return b.done();
}

const assets = {};
function geladen(hin) {
  if (!assets.ab) { const t0 = performance.now(); assets.ab = abteil(); assets.sitz = sitzBild(); assets.rose = roseBild(); assets.bruecke = brueckeBild(); assets.schilf = schilfBild(); assets.lat = laterne(); assets.hund = hund();
    assets.leute = ['frau', 'mann', 'kind', 'opa', 'opa2'].map(t => mensch(0, t)); assets.t = Math.round(performance.now() - t0); }
  const k = hin ? 'hin' : 'rueck'; if (!assets[k]) assets[k] = { haus: [0, 1, 2, 3, 4, 5].map(i => dorfhaus(F.PAL[hin ? 'tag' : 'abend'], i)), fern: gebaeude(F.PAL[hin ? 'tag' : 'abend'], hin ? 'CAMPOLINDO' : 'VILLAPALABRA', !hin), schild: schildBild(hin ? 'CAMPOLINDO' : 'VILLAPALABRA') };
  return assets;
}

/* ---------- Bausteine der Szenen ---------- */
function wolken(g, L, off, hin) { const pos = [[20, 22, 0], [190, 40, 1], [330, 16, 2], [520, 34, 3], [690, 20, 0], [840, 44, 1]]; pos.forEach(([x, y, i]) => { const w = L.wolken[i], px = (((x - off * 0.025) % 960) + 960) % 960 - 130; g.drawImage(w, rd(px), y); if (px + w.width > W + 1) { } }); }
function himmelUndBerge(g, L, off, hin, ybase) {
  g.drawImage(L.himmel, 0, 0); g.drawImage(L.sonne, hin ? 330 : 120, hin ? 6 : 52); wolken(g, L, off, hin);
  kachel(g, L.fern, off * 0.035, ybase - 150 + 10); kachel(g, L.nah, off * 0.07, ybase - 150 + 26);
}
function mast(g, x, y0, y1, dunkel) { g.fillStyle = dunkel ? '#2a1a12' : '#4a3424'; g.fillRect(rd(x), y0, 4, y1 - y0); g.fillStyle = dunkel ? '#4a2e1c' : '#7a5a3a'; g.fillRect(rd(x), y0, 1, y1 - y0); g.fillStyle = dunkel ? '#2a1a12' : '#4a3424'; g.fillRect(rd(x) - 10, y0 + 8, 24, 3); g.fillRect(rd(x) - 6, y0 + 20, 16, 2); g.fillStyle = '#9fc8c0'; [-9, 12].forEach(dx => g.fillRect(rd(x) + dx, y0 + 5, 2, 3)); [-5, 8].forEach(dx => g.fillRect(rd(x) + dx, y0 + 17, 2, 3)); }
function drahtBogen(g, xa, xb, ya, yb, sag, col) { g.fillStyle = col; const n = Math.max(2, Math.abs(xb - xa)); for (let i = 0; i <= n; i += 1) { const u = i / n, x = xa + (xb - xa) * u, y = ya + (yb - ya) * u + sin(u * Math.PI) * sag; g.fillRect(rd(x), rd(y), 1, 1); } }
function vogel(g, x, y, t, k, col) { const f = Math.floor(t / 90 + k) % 4; g.fillStyle = col; const w = [[-3, -1, 0], [-2, -2, 1], [-2, 0, 0], [-2, 1, 1]][f]; g.fillRect(rd(x), rd(y), 2, 1); g.fillRect(rd(x) - 3, rd(y) + w[0] + 0, 3, 1); g.fillRect(rd(x) + 2, rd(y) + w[0], 3, 1); g.fillRect(rd(x) - 4, rd(y) + w[1], 1, 1); g.fillRect(rd(x) + 5, rd(y) + w[1], 1, 1); }
const puffCache = {};
function puffSprite(r) {   // runde Wolke aus mehreren Kugeln, Licht oben links, opak (Transparenz beim Zeichnen)
  r = Math.max(3, Math.round(r)); if (puffCache[r]) return puffCache[r];
  const bl = [[0, 0, 1], [-0.62, 0.18, 0.66], [0.64, 0.14, 0.62], [0.05, -0.5, 0.58], [-0.25, 0.42, 0.5], [0.4, 0.4, 0.46]], w = Math.ceil(r * 2.9), h = Math.ceil(r * 2.3), b = Buf(w, h), cx = w / 2, cy = h / 2 + r * 0.1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let best = 9, bi = -1, dxx = 0, dyy = 0; bl.forEach((q, i) => { const dx = (x - (cx + q[0] * r)) / (q[2] * r), dy = (y - (cy + q[1] * r * 0.8)) / (q[2] * r * 0.85), d = Math.hypot(dx, dy); if (d < 1 && d / (1) < best) { best = d; bi = i; dxx = dx; dyy = dy; } });
    if (bi < 0) continue; const lit = -(dxx * 0.6 + dyy * 0.8) * (1 - best * 0.2) - best * 0.35; b.p(x, y, lit > 0.45 ? '#ffffff' : lit > 0.05 ? '#f1f0f3' : lit > -0.4 ? '#dcdae2' : '#bebccb'); }
  return puffCache[r] = b.done();
}
function dunstpuff(g, x, y, r, a) { const sp = puffSprite(r); g.globalAlpha = clamp(a, 0, 1); g.drawImage(sp, rd(x - sp.width / 2), rd(y - sp.height / 2)); g.globalAlpha = 1; }
function vorhang(g, x0, dir, t, tief) {   // Vorhang mit Falten, Raffung und Quaste, wiegt sich leicht
  const w0 = 34, tie = 124; for (let y = 24; y < 206; y += 2) { const nar = Math.exp(-Math.pow((y - tie) / 18, 2)), w = Math.round(w0 - nar * 16 + (y > tie ? (y - tie) * 0.05 : 0) + sin(t / 900 + y * 0.03) * 0.8);
    for (let i = 0; i < w; i++) { const xx = dir > 0 ? x0 + i : x0 - i, f = sin(i * 0.95 + y * 0.012 + t / 1300), c = f > 0.4 ? '#d4503a' : f > -0.2 ? '#b8402c' : f > -0.7 ? '#8a2a20' : '#6a1e1a'; g.fillStyle = c; g.fillRect(xx, y, 1, 2); }
    g.fillStyle = '#c9a23a'; if (y % 6 === 0) g.fillRect(dir > 0 ? x0 + w - 1 : x0 - w, y, 1, 2); }
  const bx = dir > 0 ? x0 + 8 : x0 - 14; g.fillStyle = '#c9a23a'; g.fillRect(bx, tie - 2, 8, 3); g.fillStyle = '#f3d878'; g.fillRect(bx, tie - 2, 8, 1); g.fillStyle = '#8a1e1a'; g.fillRect(bx + 2, tie + 1, 4, 10); g.fillStyle = '#c9a23a'; g.fillRect(bx + 1, tie + 10, 6, 3);
  for (let i = 0; i < (dir > 0 ? 34 : 34); i += 3) { g.fillStyle = '#c9a23a'; g.fillRect(dir > 0 ? x0 + i : x0 - i - 1, 206, 1, 3); }
}
function lampe(g, t, hell) { const sw = sin(t / 1400) * 1.6; g.fillStyle = '#76591c'; g.fillRect(240, 0, 1, 18); g.fillRect(rd(239 + sw * 0.3), 18, 3, 3); const x = rd(240 + sw), y = 28;
  { const gr = g.createRadialGradient(x, y, 2, x, y, 58); gr.addColorStop(0, 'rgba(255,233,160,' + (0.42 * Math.min(1, hell)).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,233,160,0)'); g.fillStyle = gr; g.fillRect(x - 60, y - 60, 120, 120); }
  g.fillStyle = '#c9a23a'; g.fillRect(x - 4, 20, 9, 3); g.fillStyle = '#fff3c0'; g.fillRect(x - 6, 23, 13, 9); g.fillStyle = '#ffffff'; g.fillRect(x - 5, 24, 4, 6); g.fillStyle = '#e8cf80'; g.fillRect(x - 6, 31, 13, 2); g.fillStyle = '#c9a23a'; g.fillRect(x - 2, 33, 5, 2); }

/* ---------- Szenen ---------- */
const S = {};
S.fenster = function (g, L, A_, c) {
  const { t, fr, off, hin, tempo, tunnel } = c, B = A_.ab, ruck = rd(sin(t / 70) * 0.6 * Math.min(1, tempo));
  g.save(); g.beginPath(); g.rect(HX, HY, HW, HH); g.clip(); g.translate(0, ruck);
  himmelUndBerge(g, L, off, hin, 140);
  kachel(g, L.huegel, off * 0.16, 60);
  // Windmühle auf dem Hügel
  { const mx = (((380 - off * 0.16) % 960) + 960) % 960 - 120; if (mx > -30 && mx < W + 30) { g.fillStyle = '#e6dcc4'; g.fillRect(rd(mx) - 3, 128, 7, 16); g.fillStyle = '#c4603a'; g.fillRect(rd(mx) - 4, 126, 9, 3); g.fillStyle = '#5a4a3a'; for (let k = 0; k < 4; k++) { const a = t / 600 + k * TAU / 4; for (let s = 2; s < 14; s++) g.fillRect(rd(mx + cos(a) * s), rd(127 + sin(a) * s), 1, 1); } } }
  kachel(g, L.olivar, off * 0.34, 104);
  // Herde und Vögel
  [[40, 0.7], [200, 1.1], [330, 0.9]].forEach(([x0, k], i) => { const x = ((x0 + t * 0.04 * k) % 560) - 40, y = 70 + Math.sin(t / 900 + i) * 8 + i * 12; vogel(g, x, y, t, i, '#2a2a3a'); vogel(g, x - 14, y + 5, t, i + 1, '#2a2a3a'); });
  kachel(g, L.campo, off * 0.78, 130);
  // Mastenreihe mit Drähten (schnell), Zaunpfosten ganz vorn
  const sp = 170, o2 = off * 1.35, i0 = Math.floor(o2 / sp) - 1; for (let i = i0; i < i0 + 5; i++) { const x = i * sp - o2 + 40; if (x > -30 && x < W + sp) { mast(g, x, 72, 202, false); [[8, 3], [20, 5], [8, 3]].forEach(([dy, sag], k) => { const xn = x + sp; drahtBogen(g, x - 9 + k * 7, xn - 9 + k * 7, 72 + 6 + k * 3, 72 + 6 + k * 3, 9 + k, '#2a2a34'); }); } }
  g.fillStyle = '#4a3a2a'; const zs = 38, o3 = off * 2.1; for (let x = -((o3 % zs + zs) % zs); x < W; x += zs) { g.fillRect(rd(x), 176, 3, 22); g.fillStyle = '#6a5a44'; g.fillRect(rd(x), 176, 1, 22); g.fillStyle = '#4a3a2a'; }
  g.fillStyle = 'rgba(40,50,30,0.5)'; g.fillRect(HX, 188, HW, 8); for (let x = HX; x < HX + HW; x += 3) { const gx = ((x + off * 2.8) % 7) | 0; g.fillStyle = gx < 3 ? '#4a6a30' : '#3a5a28'; g.fillRect(x, 186 + (gx % 3), 2, 10); }
  // Rauch der Lok streicht am Fenster vorbei
  for (let k = 0; k < 3; k++) { const ph = ((t / 2600 + k / 3) % 1), x = W - ph * 620, y = 70 + sin(ph * 6 + k) * 10 + k * 22 - ph * 12, r = 14 + ph * 26; dunstpuff(g, x, y, r, 0.78 * (1 - ph * 0.9)); }
  // Tunnel
  if (tunnel > 0) { g.fillStyle = 'rgba(8,6,10,' + tunnel.toFixed(2) + ')'; g.fillRect(HX, HY, HW, HH); if (tunnel > 0.7) { for (let k = 0; k < 5; k++) { const x = ((k * 120 - off * 3) % 600 + 600) % 600 - 60; g.fillStyle = 'rgba(255,220,140,' + (0.65 * tunnel).toFixed(2) + ')'; g.fillRect(rd(x), HY + 8, 6, 3); } } }
  g.restore();
  if (hin === false) { g.fillStyle = F.PAL.abend.tint; g.fillRect(HX, HY, HW, HH); }
  g.drawImage(B, 0, 0);
  // Licht fällt schräg durch das Fenster auf Tisch und Wand
  g.save(); g.globalAlpha = 0.16 * (tunnel > 0 ? 1 - tunnel : 1); g.fillStyle = hin ? '#fff3c0' : '#ffb870'; for (let k = 0; k < 3; k++) { const x = 90 + k * 110 + sin(t / 1900 + k) * 8; g.beginPath(); g.moveTo(x, 208); g.lineTo(x + 48, 208); g.lineTo(x + 28, 232); g.lineTo(x - 16, 232); g.fill(); } g.restore();
  // Tasse dampft, Nelke wiegt sich
  for (let k = 0; k < 3; k++) { const ph = ((t / 1500 + k / 3) % 1); g.fillStyle = 'rgba(245,245,240,' + (0.7 * (1 - ph)).toFixed(2) + ')'; g.fillRect(rd(136 + sin(ph * 7 + k) * 2.5), rd(209 - ph * 20), 2, 2); }
  const sw = sin(t / 800) * 1.2; g.fillStyle = '#c8243a'; g.fillRect(rd(338 + sw), 192, 4, 4); g.fillStyle = '#e04a5c'; g.fillRect(rd(338 + sw), 192, 2, 2); g.fillStyle = '#3f8a3a'; for (let j = 0; j < 8; j++) g.fillRect(rd(339 + sw * (1 - j / 8)), 196 + j, 1, 1);
  // Vorhänge, Lampe, Spiegelung der Lampe im Glas
  vorhang(g, HX - 4, 1, t); vorhang(g, HX + HW + 4, -1, t); lampe(g, t, tunnel > 0 ? 1.8 : 1);
  g.save(); g.globalAlpha = 0.10 + 0.25 * tunnel; g.fillStyle = '#ffe9a0'; g.fillRect(rd(300 - sin(t / 1400) * 2), 84, 6, 5); g.restore();
  g.canvas.style.transform = 'translateY(' + (sin(t / 90) * 0.35 * tempo).toFixed(2) + '%)';
};
S.sitz = function (g, L, A_, c) {
  const { t, fr, off, hin } = c, sw = sin(t / 110) * 0.7;
  g.save(); g.beginPath(); g.rect(316, 46, 112, 94); g.clip(); himmelUndBerge(g, L, off, hin, 128); kachel(g, L.huegel, off * 0.16, 48); kachel(g, L.olivar, off * 0.34, 92); kachel(g, L.campo, off * 0.78, 112);
  const o2 = off * 1.35, sp = 170, i0 = Math.floor(o2 / sp) - 1; for (let i = i0; i < i0 + 4; i++) { const x = i * sp - o2 + 40; if (x > 300 && x < 440) mast(g, x, 58, 140, false); }
  g.restore(); if (!hin) { g.fillStyle = F.PAL.abend.tint; g.fillRect(316, 46, 112, 94); }
  g.save(); g.translate(0, rd(sw)); g.drawImage(A_.sitz, 0, 0);
  // Lampe an der Wand: warmer Schein, flackert leicht
  { const gr = g.createRadialGradient(301, 31, 2, 301, 31, 50); gr.addColorStop(0, 'rgba(255,233,160,' + (0.40 + sin(t / 230) * 0.04).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,233,160,0)'); g.fillStyle = gr; g.fillRect(250, -20, 100, 100); }
  // Rose: atmet mit dem Zug; Glanz wandert
  const rx = 150, ry = 182 + rd(sin(t / 130) * 0.6); g.drawImage(A_.rose, rx, ry); const gl = (t / 900) % 3; if (gl < 1) { const a = sin(gl * Math.PI), gx = rx + 17, gy = ry + 19; g.fillStyle = 'rgba(255,255,255,' + (0.9 * a).toFixed(2) + ')'; g.fillRect(gx, gy, 2, 2); g.fillRect(gx - 2, gy + 0, 6, 1); g.fillRect(gx + 0, gy - 2, 1, 5); }
  // Lichtstreifen wandert über Polster und Rose, Staub tanzt darin
  const lx = ((t * 0.05) % 560) - 120; g.save(); g.globalAlpha = 0.17; g.fillStyle = hin ? '#fff0b8' : '#ffb868'; g.beginPath(); g.moveTo(lx + 40, 126); g.lineTo(lx + 110, 126); g.lineTo(lx + 30, 252); g.lineTo(lx - 70, 252); g.fill(); g.restore();
  for (let k = 0; k < 26; k++) { const px = lx + 20 - (k / 26) * 70 + (rn(k, 3, 3) - 0.5) * 70 + sin(t / 700 + k) * 6, py = 126 + ((k * 37 + t * 0.012 * (1 + rn(k, 4, 4))) % 126); g.fillStyle = 'rgba(255,248,220,' + (0.35 + rn(k, 5, 5) * 0.4).toFixed(2) + ')'; g.fillRect(rd(px), rd(py), 1, 1); }
  // kurze Spiegelung im Fenster: zwei goldene Hörner (der Mann mit der Maske)
  if (fr > 0.58 && fr < 0.74) { const a = sin((fr - 0.58) / 0.16 * Math.PI) * 0.4; g.fillStyle = 'rgba(233,185,65,' + a.toFixed(2) + ')'; g.fillRect(352, 70, 5, 3); g.fillRect(384, 70, 5, 3); g.fillRect(355, 72, 3, 3); g.fillRect(383, 72, 3, 3); g.fillRect(358, 75, 24, 14); g.fillStyle = 'rgba(40,20,20,' + (a * 0.9).toFixed(2) + ')'; g.fillRect(364, 80, 4, 3); g.fillRect(374, 80, 4, 3); }
  g.restore(); lampe(g, t, 0.55);
  g.canvas.style.transform = '';
};
S.bruecke = function (g, L, A_, c) {
  const { t, fr, off, hin } = c, Y = 124, cam = off * 0.9;
  g.drawImage(L.himmel, 0, 0); g.drawImage(L.sonne, hin ? 60 : 340, hin ? 4 : 56); wolken(g, L, off * 2, hin);
  kachel(g, L.fern, off * 0.05, Y - 150 + 8); kachel(g, L.nah, off * 0.1, Y - 150 + 34); kachel(g, L.huegel, off * 0.2, Y - 8); kachel(g, L.olivar, off * 0.35, Y + 54);
  // Fluss: Verlauf mit Spiegelung des Himmels, Wellenlinien, Glitzern
  const wy = 214, P = L.P; for (let y = wy; y < H; y++) { const t2 = (y - wy) / (H - wy); g.fillStyle = mixh(P.wasser[0], P.wasser[2], Math.min(1, t2 * 1.1)); g.fillRect(0, y, W, 1); }
  for (let j = 0; j < 14; j++) { const y = wy + 3 + j * 4, sp = 0.012 + j * 0.003; for (let k = 0; k < 8; k++) { const x = (((k * 70 + j * 31 - t * sp * 18) % 560) + 560) % 560 - 40; g.fillStyle = 'rgba(255,255,255,' + (0.10 + j * 0.008).toFixed(2) + ')'; g.fillRect(rd(x), y, 8 + j, 1); g.fillStyle = 'rgba(0,30,50,0.12)'; g.fillRect(rd(x) + 3, y + 1, 6 + j, 1); } }
  // Spiegelung des Viadukts, leicht gewellt und abgedunkelt
  const br = A_.bruecke, bw = br.width; g.save(); g.globalAlpha = 0.34; for (let j = 0; j < 44; j++) { const sy = br.height - 14 - rd(j * 1.5), dx = rd(sin(j * 0.8 + t / 340) * (1 + j * 0.05)); if (sy < 0) break; let ox = -((((cam) % bw) + bw) % bw) + dx; for (; ox < W; ox += bw) g.drawImage(br, 0, sy, bw, 1, rd(ox), wy + 1 + j, bw, 1); } g.restore();
  g.fillStyle = 'rgba(10,30,50,0.20)'; g.fillRect(0, wy, W, 3);
  // Enten
  [[110, 238, 1], [150, 246, 0.7], [340, 232, -0.8]].forEach(([x0, y, v], i) => { const x = ((x0 + t * 0.012 * v) % 560) + (v < 0 ? 0 : 0), px = ((x % 560) + 560) % 560 - 40, d = v > 0 ? 1 : -1; g.fillStyle = 'rgba(255,255,255,0.35)'; for (let k = 1; k < 7; k++) { g.fillRect(rd(px - d * k * 3), y + 3 + k % 2, 3, 1); g.fillRect(rd(px - d * k * 3), y + 5 - k % 2 - 1, 3, 1); } g.fillStyle = i === 2 ? '#8a6a3a' : '#f6f2ea'; g.fillRect(px - 4, y - 1, 8, 4); g.fillStyle = i === 2 ? '#5a4220' : '#d8d2c4'; g.fillRect(px - 3, y + 2, 7, 1); g.fillStyle = i === 2 ? '#2a6a4a' : '#f6f2ea'; g.fillRect(px + d * 3, y - 4, 3, 4); g.fillStyle = '#e8902a'; g.fillRect(px + d * 5, y - 3, 3, 1); g.fillStyle = '#1a1410'; g.fillRect(px + d * 4, y - 3, 1, 1); });
  // Zug (fährt von links nach rechts), Bildlauf des Viadukts
  const zw = LX.Bhf.ZW, zx = rd(-zw - 40 + ease(fr * 0.04 + 0) * 0 + fr * (W + zw + 90)), k = Math.floor(t / 36) % 8;
  // Brücke hinter dem Zug
  g.fillStyle = '#8a7c62'; g.fillRect(0, Y + 1, W, 4); g.fillStyle = '#5a5a62'; g.fillRect(0, Y - 2, W, 1); g.fillStyle = '#a89e8e'; g.fillRect(0, Y - 1, W, 2);
  g.save(); g.translate(zx + zw, Y + 4 - LX.Bhf.ZH + 6); g.scale(-1, 1); g.drawImage(LX.Bhf.zugCanvas(k), 0, 0); g.restore();
  // Rauchfahne: Wölkchen bleiben dort, wo sie entstanden sind (Schornstein des gespiegelten Zugs)
  { const gesamt = W + zw + 90, top = Y + 4 - LX.Bhf.ZH + 6; for (let i = 0; i < 18; i++) { const age = i * 120, p = fr - age / c.dauer; if (t - age < 0) continue; const ex = -zw - 40 + p * gesamt + zw - 23 - age * 0.012, py = top + 3 - age * 0.02 - (1 - Math.exp(-age / 800)) * 6; if (ex < -30 || ex > W + 30) continue; dunstpuff(g, ex, py, 5 + age * 0.011, clamp(0.92 - age / 2300, 0, 0.92)); } }
  // Bogenpfeiler vor dem Wasser
  kachel(g, br, cam, Y);
  // Vögel, Libellen-Glitzer
  for (let i = 0; i < 5; i++) { const x = ((i * 130 + t * 0.045 * (0.8 + i * 0.1)) % 620) - 40, y = 40 + i * 14 + sin(t / 700 + i) * 6; vogel(g, x, y, t, i, '#2a2a3a'); }
  for (let k = 0; k < 24; k++) { const x = (k * 53 + 17) % W, y = wy + 4 + (k * 29) % (H - wy - 8); if (((t / 140 + k * 3) | 0) % 9 === 0) { g.fillStyle = '#ffffff'; g.fillRect(x, y, 2, 1); g.fillRect(x, y - 1, 1, 3); } }
  // Schilf im Vordergrund wiegt sich
  { const sc = A_.schilf; for (let x = 0; x < W; x += 6) { const sx = sin(t / 600 + x * 0.05) * 1.4 * (1 - Math.abs(x - W / 2) / (W / 2)) * 0, dy = rd(sin(t / 520 + x * 0.04) * 1.2); g.drawImage(sc, x, 0, 6, 70, x + rd(sin(t / 600 + x * 0.04) * 1.5), H - 70 + dy, 6, 70); } }
  if (!hin) { g.fillStyle = F.PAL.abend.tint; g.fillRect(0, 0, W, H); }
  g.canvas.style.transform = '';
};
S.ankunft = function (g, L, A_, c) {
  const { t, fr, off, hin, tempo, dauer } = c, as = A_[hin ? 'hin' : 'rueck'], B = A_.ab;
  const D = 1500, d = D * ease(fr), po = off + d, rest = 1 - ease(fr);   // Strecke bis zum Halt
  g.save(); g.beginPath(); g.rect(HX, HY, HW, HH); g.clip(); g.translate(0, rd(sin(t / 70) * 0.6 * tempo));
  himmelUndBerge(g, L, off + d, hin, 140); kachel(g, L.huegel, (off + d) * 0.16, 60); kachel(g, L.olivar, (off + d) * 0.34, 104);
  // Dorfhäuser rücken heran (zwei Reihen: hintere kleiner und blasser, vordere gross)
  { const Pd = F.PAL[hin ? 'tag' : 'abend']; for (let reihe = 0; reihe < 2; reihe++) { const sc = reihe ? 1 : 0.72, y0 = reihe ? 154 : 140, v = reihe ? 0.7 : 0.45, hx = -d * v + (reihe ? 700 : 760); g.save(); if (!reihe) g.globalAlpha = 0.9;
    for (let i = 0; i < 10; i++) { const k = (i * 5 + reihe * 2) % 6, im = as.haus[k], x = hx + i * (reihe ? 84 : 66) - 440; if (x < -90 || x > W + 40) continue; const w = im.width * sc, h = im.height * sc; g.drawImage(im, rd(x), rd(y0 - h), rd(w), rd(h)); } g.restore();
    if (!reihe) { g.fillStyle = Pd.dunst; g.globalAlpha = 0.18; g.fillRect(HX, 100, HW, 60); g.globalAlpha = 1; } }
    // Zypressen und Mäuerchen
    for (let i = 0; i < 6; i++) { const x = -d * 0.7 + 740 + i * 150 - 440 + 40; if (x > -20 && x < W + 20) { g.fillStyle = '#2e5a34'; g.fillRect(rd(x), 112, 6, 40); g.fillRect(rd(x) + 1, 106, 4, 8); g.fillStyle = '#437a3f'; g.fillRect(rd(x), 112, 2, 40); } }
    g.fillStyle = '#b8aa8a'; g.fillRect(HX, 154, HW, 5); g.fillStyle = '#d8cca8'; g.fillRect(HX, 154, HW, 1); g.fillStyle = Pd.hang; g.fillRect(HX, 159, HW, 27); }
  // Bahnhofsgebäude kommt von rechts und bleibt in der Mitte stehen
  const gx = 120 - 40 + (1 - ease(fr * 1.04)) * 900, geb = as.fern; g.drawImage(geb, rd(gx), 44);
  // Bahnsteig, Laternen, Schild und Wartende (laufen mit dem Bildlauf nach links)
  const px = x => rd(x + (D - d)), pl = 186;
  g.fillStyle = '#c8bca0'; g.fillRect(HX, pl, HW, 12); g.fillStyle = '#e4d8bc'; g.fillRect(HX, pl, HW, 4); for (let x = -((po * 1) % 40); x < W; x += 40) { g.fillStyle = 'rgba(100,88,64,0.5)'; g.fillRect(rd(x), pl, 1, 12); } g.fillStyle = '#f3cc3a'; g.fillRect(HX, pl + 8, HW, 2); g.fillStyle = '#8a7c66'; g.fillRect(HX, pl + 10, HW, 2);
  [70, 190, 300, 420, 540, 660, 780, 900].forEach(x0 => { const x = px(x0 + 20); if (x > -20 && x < W + 20) g.drawImage(A_.lat, x - 7, pl - 66); });
  { const x = px(172); g.drawImage(as.schild, x - 55, pl - 52); }
  const sit = [[3, 130], [0, 162], [2, 183], [4, 330], [1, 372], [0, 400]]; sit.forEach(([k, x0], i) => { const x = px(x0); if (x > -30 && x < W + 30) g.drawImage(A_.leute[k], x - 11, pl - 32 + (k === 2 ? 8 : 0) + rd(sin(t / 600 + i) * 0.5)); });
  { const x = px(206); if (x > -30 && x < W + 30) { g.drawImage(A_.hund[(t / 260 | 0) % 2], x - 13, pl - 22); } }
  g.restore();
  if (!hin) { g.fillStyle = F.PAL.abend.tint; g.fillRect(HX, HY, HW, HH); }
  g.drawImage(B, 0, 0); vorhang(g, HX - 4, 1, t); vorhang(g, HX + HW + 4, -1, t); lampe(g, t, 1);
  g.canvas.style.transform = 'translateY(' + (sin(t / 90) * 0.35 * tempo).toFixed(2) + '%)';
};

/* ---------- Hauptfunktion ---------- */
F.malen = function (g, L, s, t, fr, tempo, ein, aus, hin, ctx) {
  const A_ = geladen(hin); ctx = ctx || {}; const c = { t, fr, hin, tempo, off: ctx.off || 0, dauer: ctx.dauer || 5000, tunnel: ctx.tunnel || 0 };
  g.clearRect(0, 0, W, H); (S[s] || S.fenster)(g, L, A_, c);
  if (ein < 1) { g.fillStyle = 'rgba(10,8,14,' + (1 - ein).toFixed(2) + ')'; g.fillRect(0, 0, W, H); }
  if (aus < 1) { g.fillStyle = 'rgba(10,8,14,' + (1 - aus).toFixed(2) + ')'; g.fillRect(0, 0, W, H); }
  // sanfte Vignette
  const v = A_.vig || (A_.vig = (() => { const b = Buf(W, H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2), r = dx * dx * 0.55 + dy * dy * 0.7; if (r > 0.55) b.pa(x, y, '#0a080e', Math.min(0.42, (r - 0.55) * 0.5)); } return b.done(); })()); g.drawImage(v, 0, 0);
};
F.vorschau = function (szene, t, fr, hin, tunnel) { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const L = F.ebenen(!hin); F.malen(g, L, szene, t, fr, 1, 1, 1, hin, { off: t * 0.06, dauer: 5600, tunnel: tunnel || 0 }); return c.toDataURL(); };
})();
