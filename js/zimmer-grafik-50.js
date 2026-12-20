/* =====================================================================
   lexiGÓ 5.0 – Mein Zimmer: Zeichnungen (LX.Zimmer50Grafik)
   Neue Möbel im Stil des Spiels (Umriss 1 px #3a2620, Licht oben links), der Dachboden mit Tapeten und Böden,
   die Leiter im Flur oben. Alles wird erst beim ersten Bedarf gezeichnet und als Textur abgelegt.
   ===================================================================== */
(function () {
'use strict';
if (!window.LX || !LX.Art || !LX.Art.cv) return;
const A = LX.Art, { cv, pen, outline, ell, hash } = A;
const OUT = '#3a2620';
const sh = (h, a) => { const n = parseInt(h.slice(1), 16), k = v => Math.max(0, Math.min(255, v + a)); return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => k(v).toString(16).padStart(2, '0')).join(''); };
function bild(w, h, fn, ol) { const { c, g } = cv(w, h), P = pen(g); fn(P.r, P.p, (x, y, rx, ry, col) => ell(g, x, y, rx, ry, col), g); if (ol !== false) outline(g, 0, 0, w, h, ol || OUT); return c; }
const holz = (r, x, y, w, h, b) => { r(x, y, w, h, b); r(x, y, w, 1, sh(b, 26)); r(x, y + h - 1, w, 1, sh(b, -30)); };

/* ---------- Möbel ---------- */
const D = {
  cama_mon: () => bild(18, 14, (r, p, E) => { E(9, 9, 8, 4.5, '#b8783f'); E(9, 8, 8, 4, '#d29a5f'); E(9, 8, 6, 2.6, '#f6a8b8'); E(9, 7.5, 4, 1.6, '#ffd0dc'); r(3, 7, 2, 1, '#e88aa8'); r(13, 7, 2, 1, '#e88aa8'); p(9, 5, '#fff4dc'); }),
  cojin_rojo: () => bild(16, 11, (r, p, E) => { E(8, 6.5, 7, 4, '#c8432e'); E(8, 5.5, 6, 3, '#e8645a'); E(7, 4.5, 3, 1.2, '#ff9a8a'); p(8, 6, '#9e2a1e'); r(1, 6, 1, 1, '#9e2a1e'); r(14, 6, 1, 1, '#9e2a1e'); }),
  cojin_azul: () => bild(16, 11, (r, p, E) => { E(8, 6.5, 7, 4, '#2d63b3'); E(8, 5.5, 6, 3, '#5b93d1'); E(7, 4.5, 3, 1.2, '#9fc8f0'); p(8, 6, '#1d4380'); r(1, 6, 1, 1, '#1d4380'); r(14, 6, 1, 1, '#1d4380'); }),
  puf: () => bild(18, 18, (r, p, E) => { E(9, 12, 8, 5, '#3f9a6a'); E(9, 9, 7, 6, '#5fb886'); E(7, 6, 3, 2, '#8fd8aa'); r(4, 13, 10, 1, '#2f7a52'); p(9, 9, '#2f7a52'); p(12, 11, '#2f7a52'); }),
  lava0: () => lava(0), lava1: () => lava(1), lava2: () => lava(2),
  farol: () => bild(12, 26, (r, p, E) => { r(5, 9, 2, 14, '#3b3d4a'); r(3, 23, 6, 2, '#3b3d4a'); r(2, 2, 8, 8, '#2a2a35'); r(3, 3, 6, 6, '#ffd36b'); r(4, 4, 2, 2, '#fff7e8'); r(1, 1, 10, 1, '#2a2a35'); p(5, 0, '#2a2a35'); p(6, 0, '#2a2a35'); }),
  guirnalda0: () => guirnalda(0), guirnalda1: () => guirnalda(1),
  guitarra: () => bild(14, 28, (r, p, E) => { r(6, 1, 2, 12, '#6e4425'); r(5, 0, 4, 3, '#3a2620'); E(7, 19, 5, 5, '#d4803a'); E(7, 14, 4, 3.5, '#d4803a'); E(7, 19, 3.5, 3.6, '#e8a050'); E(7, 17, 1.6, 1.6, '#3a2620'); r(6, 21, 2, 1, '#3a2620'); r(6.5, 3, 1, 18, '#f3ead2'); r(3, 25, 8, 2, '#5e3a20'); }),
  bateria: () => bild(34, 26, (r, p, E) => { E(17, 18, 8, 6, '#e8424a'); E(17, 17, 7, 5, '#f3ead2'); E(17, 17, 5, 3, '#ffffff'); r(9, 18, 16, 4, '#c8322a'); E(6, 13, 5, 3, '#2d63b3'); E(6, 12, 4, 2, '#f3ead2'); r(5, 14, 2, 10, '#9aa0aa'); E(28, 12, 5, 3, '#2d63b3'); E(28, 11, 4, 2, '#f3ead2'); r(27, 13, 2, 11, '#9aa0aa'); E(5, 6, 5, 1.5, '#e9b941'); r(4, 7, 2, 7, '#9aa0aa'); E(29, 5, 5, 1.5, '#e9b941'); r(28, 6, 2, 6, '#9aa0aa'); p(15, 17, '#e8424a'); p(19, 17, '#e8424a'); }),
  tienda: () => bild(34, 36, (r, p, E, g) => { for (let y = 0; y < 30; y++) { const w = Math.round(2 + y * 0.97); r(17 - w, 4 + y, w * 2, 1, y % 6 < 3 ? '#e9c46a' : '#d4603a'); } for (let y = 12; y < 34; y++) { const w = Math.round((y - 12) * 0.38); r(17 - w, y, w * 2, 1, '#3a2620'); } r(16, 0, 2, 6, '#8a5a34'); r(14, 0, 1, 2, '#8a5a34'); r(19, 0, 1, 2, '#8a5a34'); r(18, 1, 6, 3, '#62c370'); r(4, 33, 26, 2, '#5e3a20'); p(17, 22, '#ffd36b'); }),
  cohete: () => bild(14, 28, (r, p, E) => { E(7, 13, 4, 10, '#e9edf0'); E(7, 6, 3, 4, '#e8424a'); r(6, 1, 2, 2, '#e8424a'); E(7, 12, 2, 2, '#5fb8e8'); p(6, 11, '#ffffff'); r(2, 18, 3, 6, '#e8424a'); r(9, 18, 3, 6, '#e8424a'); r(5, 23, 4, 2, '#9aa0aa'); r(5, 25, 4, 2, '#ffb347'); p(6, 27, '#ffd23f'); p(7, 27, '#ff8a2e'); }),
  robot: () => bild(14, 22, (r, p, E) => { r(6, 0, 2, 2, '#9aa0aa'); p(7, 0, '#e8424a'); r(3, 2, 8, 7, '#b4bac4'); r(4, 4, 2, 2, '#5fb8e8'); r(8, 4, 2, 2, '#5fb8e8'); r(5, 7, 4, 1, '#3a3a44'); r(2, 10, 10, 7, '#9aa0aa'); r(4, 12, 6, 3, '#62c370'); p(5, 13, '#ffd23f'); p(8, 13, '#e8424a'); r(0, 11, 2, 5, '#b4bac4'); r(12, 11, 2, 5, '#b4bac4'); r(3, 17, 3, 4, '#6b707a'); r(8, 17, 3, 4, '#6b707a'); r(2, 20, 4, 2, '#3a3a44'); r(8, 20, 4, 2, '#3a3a44'); }),
  oso: () => bild(16, 17, (r, p, E) => { E(4, 3, 2, 2, '#a8673a'); E(12, 3, 2, 2, '#a8673a'); E(8, 6, 5, 4.5, '#c8874a'); E(8, 8, 2.5, 1.6, '#f0c890'); p(6, 5, '#1b1c20'); p(10, 5, '#1b1c20'); p(8, 7, '#3a2620'); E(8, 13, 5, 4, '#c8874a'); E(8, 13, 3, 2.5, '#f0c890'); E(3, 15, 2, 1.6, '#a8673a'); E(13, 15, 2, 1.6, '#a8673a'); r(6, 10, 4, 1, '#e8424a'); }),
  telescopio: () => bild(18, 26, (r, p, E) => { for (let i = 0; i < 12; i++) r(3 + i, 9 - Math.round(i * 0.6), 3, 4, i < 4 ? '#2d63b3' : '#3f78c8'); r(14, 1, 3, 5, '#e9b941'); r(8, 10, 2, 2, '#3a3a44'); r(8, 12, 1, 13, '#6e4425'); r(4, 18, 1, 7, '#6e4425'); r(13, 18, 1, 7, '#6e4425'); r(5, 17, 8, 1, '#6e4425'); }),
  comedero: () => bild(16, 9, (r, p, E) => { E(8, 5, 7, 3.5, '#d4603a'); E(8, 4, 6, 2.2, '#f3e2b4'); p(5, 3, '#e8424a'); p(7, 4, '#62c370'); p(10, 3, '#e8424a'); p(11, 4, '#ffd23f'); r(2, 6, 12, 1, '#9e412a'); }),
  // Teppiche (flach, kein Umriss nötig, eigener Rand)
  alf_roja: () => bild(48, 32, (r, p, E) => { E(24, 16, 23, 15, '#9e2a1e'); E(24, 16, 22, 14, '#c8432e'); E(24, 16, 17, 10.5, '#e9b941'); E(24, 16, 15, 9, '#e8645a'); E(24, 16, 10, 6, '#f6dc8a'); E(24, 16, 7, 4, '#c8432e'); E(24, 16, 3, 2, '#e9b941'); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; p(Math.round(24 + Math.cos(a) * 19.5), Math.round(16 + Math.sin(a) * 12.5), '#fff4dc'); } }, false),
  alf_azul: () => bild(64, 48, (r, p) => { r(0, 0, 64, 48, '#1d4380'); r(1, 1, 62, 46, '#2d63b3'); r(4, 4, 56, 40, '#f3ead2'); r(6, 6, 52, 36, '#5b93d1'); for (let x = 8; x < 56; x += 6) for (let y = 8; y < 40; y += 6) { p(x + 2, y + 2, '#9fc8f0'); p(x + 3, y + 2, '#f3ead2'); } r(28, 20, 8, 8, '#e9b941'); r(30, 22, 4, 4, '#c8432e'); for (let x = 2; x < 62; x += 3) { p(x, 2, '#9fc8f0'); p(x, 45, '#9fc8f0'); } }, false),
  alf_arcoiris: () => bild(64, 32, (r) => { const F = ['#e8424a', '#ff8a2e', '#ffd23f', '#62c370', '#3f8fd8', '#7a5ac8']; r(0, 0, 64, 32, '#f3ead2'); F.forEach((f, i) => r(2, 2 + i * 5, 60, 5, f)); for (let x = 0; x < 64; x += 2) { r(x, 0, 1, 2, '#f3ead2'); r(x, 30, 1, 2, '#f3ead2'); } }, false),
  alf_estrella: () => bild(48, 48, (r, p, E, g) => { r(0, 0, 48, 48, '#1a2350'); r(1, 1, 46, 46, '#26305a'); stern(g, 24, 25, 17, 7, '#e9b941'); stern(g, 24, 25, 12, 5, '#ffd23f'); [[6, 6], [40, 8], [8, 40], [41, 41], [12, 20], [38, 30]].forEach(([x, y]) => { p(x, y, '#fff4dc'); p(x + 1, y, '#e9b941'); }); }, false),
  alf_verde: () => bild(32, 48, (r, p) => { r(0, 0, 32, 48, '#2f7a52'); r(2, 2, 28, 44, '#4fa06a'); for (let y = 5; y < 44; y += 6) { r(6, y, 20, 2, '#8fd8aa'); p(15, y + 3, '#f3ead2'); p(16, y + 3, '#f3ead2'); } for (let y = 0; y < 48; y += 2) { r(0, y, 1, 1, '#f3ead2'); r(31, y, 1, 1, '#f3ead2'); } }, false),
  alf_mon: () => bild(48, 32, (r, p, E) => { E(24, 17, 23, 14, '#e8742e'); E(24, 17, 21, 12, '#ff9a4a'); E(14, 6, 5, 4, '#e8742e'); E(34, 6, 5, 4, '#e8742e'); E(17, 14, 4, 4, '#ffffff'); E(31, 14, 4, 4, '#ffffff'); E(18, 15, 2, 2, '#1b1c20'); E(32, 15, 2, 2, '#1b1c20'); r(18, 22, 12, 2, '#9e412a'); r(20, 24, 2, 2, '#ffffff'); r(26, 24, 2, 2, '#ffffff'); E(10, 20, 2.5, 1.5, '#ff7aa0'); E(38, 20, 2.5, 1.5, '#ff7aa0'); }, false),
  // Wand
  poster_banda: () => bild(24, 30, (r, p, E) => { r(0, 0, 24, 30, '#26232b'); r(1, 1, 22, 28, '#3f2a5a'); E(12, 12, 8, 8, '#e9b941'); E(12, 12, 6, 6, '#c8432e'); E(12, 12, 2, 2, '#26232b'); for (let i = 0; i < 4; i++) r(3 + i * 5, 23, 3, 4, ['#e8645a', '#62c370', '#5fb8e8', '#ffd23f'][i]); r(4, 3, 16, 2, '#fff4dc'); p(1, 1, '#ffffff'); p(22, 1, '#ffffff'); }),
  poster_mon: () => bild(24, 30, (r, p, E) => { r(0, 0, 24, 30, '#1f8a8a'); r(1, 1, 22, 28, '#2fb0a8'); E(12, 15, 7, 7, '#ff9a4a'); E(7, 8, 2.5, 3, '#ff9a4a'); E(17, 8, 2.5, 3, '#ff9a4a'); E(9.5, 14, 2, 2, '#ffffff'); E(14.5, 14, 2, 2, '#ffffff'); p(10, 14, '#1b1c20'); p(14, 14, '#1b1c20'); r(10, 18, 4, 1, '#9e412a'); r(3, 25, 18, 3, '#fff4dc'); for (let x = 4; x < 20; x += 3) r(x, 26, 2, 1, '#1f8a8a'); }),
  poster_espacio: () => bild(24, 30, (r, p, E) => { r(0, 0, 24, 30, '#14183a'); r(1, 1, 22, 28, '#1a2350'); E(8, 10, 5, 5, '#e8742e'); r(2, 10, 12, 1, '#f6c890'); E(17, 20, 3, 3, '#5fb8e8'); E(16, 19, 1, 1, '#9fd8f4'); [[4, 22], [19, 5], [12, 4], [6, 26], [20, 26], [14, 14]].forEach(([x, y]) => p(x, y, '#fff4dc')); r(11, 24, 2, 4, '#e9edf0'); p(11, 23, '#e8424a'); }),
  mapa: () => bild(30, 22, (r, p) => { r(0, 0, 30, 22, '#8a5a34'); r(1, 1, 28, 20, '#cfe8f4'); const M = ['......wwwwwwwwww....', '...wwwwwwwwwwwwwwww.', '..wwwwwwwwwwwwwwwwww', '..wwwwwwwwwwwwwwwww.', '.wwwwwwwwwwwwwwwwww.', '.wwwwwwwwwwwwwwwww..', '..wwwwwwwwwwwwwwww..', '..wwwwwwwwwwwwwww...', '...wwwwwwwwwwwww....', '....wwwwwwwwww......', '......wwwww.........']; M.forEach((z, y) => z.split('').forEach((c, x) => { if (c === 'w') p(5 + x, 5 + y, '#f3e2b4'); })); p(14, 8, '#e8424a'); p(11, 11, '#e8424a'); p(13, 15, '#e8424a'); r(23, 17, 3, 2, '#f3e2b4'); p(24, 3, '#ffffff'); }),
  cuadro: () => bild(30, 20, (r, p) => { r(0, 0, 30, 20, '#c98a12'); r(1, 1, 28, 18, '#e9b941'); r(3, 3, 24, 14, '#8fd0f0'); r(3, 11, 24, 6, '#2d63b3'); r(3, 11, 24, 1, '#5b93d1'); r(6, 9, 6, 2, '#ffffff'); r(16, 5, 4, 4, '#ffd23f'); r(20, 12, 4, 1, '#ffffff'); r(9, 13, 6, 1, '#9fc8f0'); }),
  foto: () => bild(14, 12, (r, p) => { r(0, 0, 14, 12, '#6e4425'); r(1, 1, 12, 10, '#fff7e8'); r(2, 2, 10, 7, '#9fd8f4'); r(2, 7, 10, 2, '#62c370'); [3, 5, 7, 9, 11].forEach((x, i) => { r(x - 1, 5, 1, 3, ['#d4603a', '#2d63b3', '#e9b941', '#62c370', '#e88aa8'][i]); p(x - 1, 4, '#f0c890'); }); }),
  reloj_pared: () => bild(14, 14, (r, p, E) => { E(7, 7, 6.5, 6.5, '#8a5a34'); E(7, 7, 5.5, 5.5, '#fff7e8'); r(7, 3, 1, 4, '#1b1c20'); r(7, 7, 3, 1, '#1b1c20'); p(7, 2, '#c8432e'); p(12, 7, '#9aa0aa'); p(2, 7, '#9aa0aa'); p(7, 12, '#9aa0aa'); }),
  pizarra: () => bild(30, 20, (r, p) => { r(0, 0, 30, 20, '#8a5a34'); r(1, 1, 28, 16, '#2f5a44'); r(1, 17, 28, 2, '#a8784a'); p(5, 18, '#ffffff'); p(8, 18, '#ffd23f'); const T = ['1.1.111.1...111.11', '1.1.1.1.1...1.1.11', '111.1.1.1...111.11', '1.1.1.1.1...1.1...', '1.1.111.111.1.1.11']; T.forEach((z, y) => z.split('').forEach((c, x) => { if (c === '1') p(6 + x, 6 + y, '#f3ead2'); })); }),
  estante: () => bild(30, 16, (r, p) => { holz(r, 0, 11, 30, 3, '#9a6438'); r(3, 14, 2, 2, '#6e4425'); r(25, 14, 2, 2, '#6e4425'); [[2, '#c8432e', 9], [5, '#2d63b3', 10], [8, '#e9b941', 8], [11, '#62c370', 9]].forEach(([x, c, h]) => { r(x, 11 - h, 3, h, c); r(x, 11 - h, 3, 1, sh(c, 30)); }); r(16, 5, 6, 6, '#d4603a'); r(17, 1, 4, 4, '#4fa04a'); r(18, 0, 2, 2, '#62c370'); r(24, 7, 4, 4, '#9fd8f4'); p(25, 8, '#ffffff'); }),
  banderin: () => bild(14, 18, (r, p) => { r(1, 0, 1, 18, '#6e4425'); for (let y = 0; y < 12; y++) r(2, 1 + y, Math.max(1, 11 - Math.abs(y - 5.5) * 1.6), 1, y < 4 ? '#1f8a8a' : y < 8 ? '#ffc93c' : '#d4603a'); p(4, 5, '#fff7e8'); p(5, 6, '#fff7e8'); }),
  trofeo: () => bild(16, 22, (r, p, E) => { E(8, 5, 6, 5, '#e9b941'); r(2, 0, 12, 5, '#e9b941'); r(3, 1, 3, 6, '#fff3b0'); E(1.5, 5, 2, 3, '#c98a12'); E(14.5, 5, 2, 3, '#c98a12'); r(7, 10, 2, 5, '#c98a12'); r(4, 15, 8, 2, '#e9b941'); r(3, 17, 10, 4, '#6e4425'); r(5, 18, 6, 2, '#e9b941'); p(8, 4, '#ffffff'); }),
  cama_castillo: () => bild(50, 50, (r, p, E) => { r(4, 22, 42, 24, '#8a5a34'); r(6, 24, 38, 20, '#f3ead2'); r(6, 30, 38, 14, '#5b93d1'); r(6, 30, 38, 2, '#9fc8f0'); for (let x = 8; x < 44; x += 6) r(x, 34, 3, 3, '#e9b941'); r(9, 25, 12, 5, '#ffffff'); r(28, 25, 12, 5, '#ffffff'); [2, 40].forEach(x => { r(x, 6, 8, 40, '#b4bac4'); r(x, 6, 8, 2, '#d8dde4'); for (let i = 0; i < 3; i++) r(x + i * 3, 2, 2, 4, '#b4bac4'); r(x + 3, 14, 2, 4, '#3a3a44'); }); r(8, 14, 34, 9, '#b4bac4'); for (let x = 8; x < 42; x += 4) r(x, 11, 2, 3, '#b4bac4'); r(22, 15, 6, 8, '#6e4425'); E(25, 15, 3, 2, '#6e4425'); r(5, 0, 1, 6, '#6e4425'); r(6, 0, 5, 3, '#e8424a'); r(43, 0, 1, 6, '#6e4425'); r(44, 0, 5, 3, '#ffd23f'); r(4, 46, 42, 3, '#5e3a20'); }),
  poster_lexigo: () => bild(28, 30, (r, p) => { r(0, 0, 28, 30, '#26305a'); r(1, 1, 26, 28, '#1a2350'); const T = ['1..111.1.1.1.111.111', '1..1...1.1.1.1...1.1', '1..11...1..1.1.1.1.1', '1..1...1.1.1.1.1.1.1', '11.111.1.1.1.111.111']; T.forEach((z, y) => z.split('').forEach((c, x) => { if (c === '1') p(4 + x, 7 + y, x > 15 ? '#ffc93c' : '#fff4dc'); })); r(19, 4, 2, 2, '#ffc93c'); r(4, 16, 20, 1, '#ffc93c'); for (let i = 0; i < 5; i++) { p(6 + i * 4, 21, '#ffc93c'); p(6 + i * 4, 22, '#c98a12'); } r(8, 25, 12, 2, '#fff4dc'); }),
  trofeo_pez: () => bild(30, 16, (r, p, E) => { r(0, 0, 30, 16, '#6e4425'); r(1, 1, 28, 14, '#9a6438'); E(15, 8, 9, 4, '#5fa8c8'); E(14, 7, 7, 2.5, '#8fd0e8'); r(22, 4, 4, 8, '#5fa8c8'); r(22, 6, 3, 4, '#3f88a8'); p(9, 7, '#1b1c20'); r(11, 9, 6, 1, '#3f88a8'); r(12, 13, 6, 1, '#e9b941'); }),
  maceta_girasol: () => bild(14, 30, (r, p, E) => { r(6, 8, 2, 14, '#3f8f3c'); r(3, 13, 3, 2, '#4fa04a'); r(8, 16, 3, 2, '#4fa04a'); E(7, 6, 6, 6, '#ffc93c'); E(7, 6, 3, 3, '#8a5a34'); p(6, 5, '#a8784a'); r(3, 22, 8, 7, '#c8603e'); r(2, 21, 10, 2, '#d4803a'); r(4, 23, 1, 5, '#e8946a'); }),
  cesta_verdura: () => bild(18, 13, (r, p, E) => { E(5, 4, 3, 2, '#e8742e'); r(4, 0, 2, 3, '#4fa04a'); E(9, 4, 2.6, 2.6, '#e8424a'); p(9, 2, '#3f8f3c'); E(13, 4, 3, 2.6, '#62c370'); r(2, 6, 14, 6, '#c8874a'); r(2, 6, 14, 1, '#e0a868'); for (let x = 3; x < 16; x += 3) r(x, 7, 1, 5, '#a8673a'); r(1, 5, 16, 1, '#a8673a'); })
};
function lava(f) { return bild(12, 26, (r, p, E) => { r(3, 20, 6, 5, '#3b3d4a'); r(2, 24, 8, 2, '#2a2a35'); E(6, 12, 4, 9, '#7a3aa8'); E(6, 12, 3, 8, '#a85ad8'); const B = [[5, 16 - f * 3], [7, 10 + f * 2], [6, 6 + f]]; B.forEach(([x, y], i) => E(x, y, 1.6 + (i % 2), 1.6 + (i % 2), i === 1 ? '#ff7aa0' : '#ffb347')); r(4, 2, 4, 2, '#3b3d4a'); p(5, 8, '#e8c8ff'); }); }
function guirnalda(f) { return bild(48, 14, (r, p) => { for (let x = 0; x < 48; x++) { const y = Math.round(3 + Math.sin(x / 48 * Math.PI) * 6 + Math.sin(x / 8) * 0.6); p(x, y, '#2a2a35'); if (x % 6 === 3) { const c = ['#ffd23f', '#e8424a', '#62c370', '#5fb8e8', '#e88aa8'][(x / 6 | 0) % 5]; const an = ((x / 6 | 0) + f) % 2 === 0; r(x - 1, y + 1, 3, 3, an ? c : sh(c, -70)); if (an) p(x, y + 1, '#ffffff'); } } }, false); }
function stern(g, cx, cy, ra, ri, col) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? ri : ra; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); }

// Fischglas mit den eigenen Fischen (Farben aus LX.Angeln50)
function pecera(farben) { return bild(18, 20, (r, p, E) => { E(9, 11, 8, 8, '#cfeefa'); E(9, 12, 7, 6.5, '#7fc7f0'); r(2, 17, 14, 2, '#e9d8a8'); r(4, 15, 2, 3, '#4fa04a'); r(13, 14, 2, 4, '#62c370'); (farben.length ? farben : ['#ff8a2e']).slice(0, 3).forEach((c, i) => { const x = 5 + i * 4, y = 9 + (i % 2) * 3; r(x, y, 3, 2, c); p(x + 3, y, c); p(x + 3, y + 1, c); p(x, y, '#ffffff'); }); r(4, 2, 10, 2, '#cfeefa'); p(5, 6, '#ffffff'); p(5, 7, '#ffffff'); }); }

// Plüschtier eines Monsters: Weltbild verkleinert auf ein Kissen
function pluesch(scene, art) {
  const key = scene.buddyKey ? scene.buddyKey(art, 1) : null; const src = key && scene.textures.exists(key) ? scene.textures.get(key).get(0) : null;
  return bild(18, 20, (r, p, E, g) => { E(9, 17, 8, 3, '#c8432e'); E(9, 16, 7, 2.2, '#e8645a'); if (src) { const s = Math.min(14 / src.cutWidth, 14 / src.cutHeight); const w = Math.round(src.cutWidth * s), h = Math.round(src.cutHeight * s); g.imageSmoothingEnabled = false; g.drawImage(src.source.image, src.cutX, src.cutY, src.cutWidth, src.cutHeight, 9 - (w >> 1), 16 - h, w, h); } else { E(9, 10, 5, 5, '#ff9a4a'); } r(12, 14, 4, 3, '#fff4dc'); p(13, 15, '#e8424a'); }, false);
}

/* ---------- Leiter im Flur oben: fest an der Wand, führt durch eine Luke unter die Decke ---------- */
// 42 × 70 px, Fuß unten mittig. Lichtschein aus der Luke, Zugseil mit Sternschild, kleiner Fußabtreter.
function leiter() {
  const w = 42, h = 70, cx = 21, { c, g } = cv(w, h), P = pen(g), r = P.r, p = P.p;
  const lg = g.createLinearGradient(0, 10, 0, 66); lg.addColorStop(0, 'rgba(255,226,140,0.34)'); lg.addColorStop(1, 'rgba(255,226,140,0)');
  g.fillStyle = lg; g.beginPath(); g.moveTo(8, 10); g.lineTo(34, 10); g.lineTo(41, 66); g.lineTo(1, 66); g.closePath(); g.fill();
  r(6, 0, 30, 14, '#2a1a12'); r(7, 0, 28, 12, '#6e4425'); r(9, 0, 24, 10, '#120d10');
  const hg = g.createRadialGradient(cx, 0, 0, cx, 0, 15); hg.addColorStop(0, 'rgba(255,214,110,0.95)'); hg.addColorStop(0.6, 'rgba(255,190,90,0.35)'); hg.addColorStop(1, 'rgba(255,190,90,0)');
  g.fillStyle = hg; g.fillRect(9, 0, 24, 10);
  r(7, 12, 28, 1, '#b88654'); r(6, 13, 30, 1, '#2a1a12');
  [[15, 3], [27, 5], [21, 7], [24, 2], [18, 1]].forEach(([x, y]) => p(x, y, '#fff4c8'));
  g.fillStyle = 'rgba(30,15,8,0.30)'; g.fillRect(17, 9, 3, 58); g.fillRect(30, 9, 3, 58);
  const rail = x => { r(x - 1, 3, 5, 64, '#3a2620'); r(x, 3, 3, 63, '#8a5a34'); r(x, 3, 1, 63, '#c8986a'); r(x + 2, 3, 1, 63, '#5e3a20'); };
  rail(14); rail(27);
  for (let y = 16; y < 64; y += 7) { g.fillStyle = 'rgba(30,15,8,0.28)'; g.fillRect(18, y + 3, 11, 2); r(17, y - 1, 10, 4, '#3a2620'); r(17, y, 10, 2, '#9a6438'); r(17, y, 10, 1, '#d0a070'); }
  [26, 50].forEach(y => { [[12, 5], [25, 5]].forEach(([x, bw]) => { r(x, y, bw + 1, 4, '#2a2a35'); r(x + 1, y, bw - 1, 3, '#3b3d4a'); r(x + 1, y, bw - 1, 1, '#6b707a'); p(x + 2, y + 1, '#9aa0aa'); }); });
  r(21, 13, 1, 19, '#d9c28a'); r(20, 32, 3, 2, '#b89a5a'); p(21, 31, '#8a6a3a');
  r(14, 37, 15, 11, '#3a2620'); r(15, 38, 13, 9, '#c8945a'); r(15, 38, 13, 1, '#e8b87a'); r(15, 46, 13, 1, '#9a6a3e');
  p(16, 36, '#d9c28a'); p(27, 36, '#d9c28a'); p(17, 35, '#d9c28a'); p(26, 35, '#d9c28a'); p(18, 34, '#d9c28a'); p(25, 34, '#d9c28a');
  ['..x..', '.xxx.', 'xxxxx', '.xxx.', '.x.x.'].forEach((row, yy) => { for (let xx = 0; xx < 5; xx++) if (row[xx] === 'x') p(19 + xx, 39 + yy, yy < 2 ? '#ffe45e' : '#f0b020'); });
  r(12, 64, 6, 3, '#4a2c1a'); r(25, 64, 6, 3, '#4a2c1a');
  g.fillStyle = 'rgba(30,15,8,0.30)'; g.fillRect(9, 66, 26, 4);
  r(10, 66, 23, 4, '#3a2620'); r(11, 67, 21, 2, '#c8432e'); r(11, 67, 21, 1, '#e8645a'); for (let x = 13; x < 31; x += 4) r(x, 67, 2, 2, '#ffd36b');
  return c;
}

/* ---------- Dachboden: Boden, Tapete, Dachschrägen, Rundfenster ---------- */
function muster(g, x0, y0, w, h, art, wand) {
  const P = pen(g), r = P.r, p = P.p;
  if (wand) {
    if (art === 'cielo') { r(x0, y0, w, h, '#a8d8f0'); for (let i = 0; i < 9; i++) { const cx = x0 + 14 + i * 37 % w, cy = y0 + 10 + (i * 23) % (h - 18); r(cx, cy, 12, 3, '#f4fbff'); r(cx + 3, cy - 2, 6, 2, '#f4fbff'); r(cx, cy + 3, 12, 1, '#d4ecf8'); } }
    else if (art === 'rayas') { for (let x = 0; x < w; x += 8) { r(x0 + x, y0, 4, h, '#bfe6d4'); r(x0 + x + 4, y0, 4, h, '#f4fbf6'); } }
    else if (art === 'estrellas') { r(x0, y0, w, h, '#26305a'); for (let i = 0; i < w * h / 70; i++) { const x = x0 + Math.floor(hash(i, 3, 7) * w), y = y0 + Math.floor(hash(i, 9, 2) * h); p(x, y, hash(i, 1, 1) > 0.7 ? '#ffd23f' : '#cfd8ff'); } }
    else if (art === 'hojas') { r(x0, y0, w, h, '#cfe8bc'); for (let y = 4; y < h; y += 10) for (let x = (y / 10 % 2) * 7; x < w; x += 14) { r(x0 + x, y0 + y, 4, 2, '#7ab85a'); r(x0 + x + 1, y0 + y - 1, 2, 1, '#9ad07a'); p(x0 + x + 4, y0 + y + 1, '#5a9a3a'); } }
    else if (art === 'lunares') { r(x0, y0, w, h, '#f6c8d8'); for (let y = 3; y < h; y += 8) for (let x = (y / 8 % 2) * 4 + 2; x < w; x += 8) { r(x0 + x, y0 + y, 2, 2, '#fff4f8'); } }
    else if (art === 'ladrillo') { r(x0, y0, w, h, '#d8c0a8'); for (let y = 0; y < h; y += 6) for (let x = (y / 6 % 2) * 6 - 6; x < w; x += 12) { r(x0 + Math.max(0, x) + 1, y0 + y + 1, Math.min(10, w - Math.max(0, x) - 1), 4, hash(x, y, 4) > 0.5 ? '#c06a4a' : '#b05a3e'); } }
    else if (art === 'azulejos') { r(x0, y0, w, h, '#f4f0e6'); for (let y = 0; y < h; y += 12) for (let x = 0; x < w; x += 12) { r(x0 + x, y0 + y, 12, 1, '#c8c0b0'); r(x0 + x, y0 + y, 1, 12, '#c8c0b0'); r(x0 + x + 5, y0 + y + 2, 2, 8, '#2d63b3'); r(x0 + x + 2, y0 + y + 5, 8, 2, '#2d63b3'); r(x0 + x + 5, y0 + y + 5, 2, 2, '#e9b941'); } }
    else { r(x0, y0, w, h, '#b88654'); for (let x = 0; x < w; x += 10) { r(x0 + x, y0, 1, h, '#8a5a34'); r(x0 + x + 1, y0, 1, h, '#c89a68'); for (let y = 0; y < h; y += 7) if (hash(x, y, 5) > 0.8) p(x0 + x + 5, y0 + y, '#9a6a3a'); } }
    return;
  }
  if (art === 'clara') { for (let y = 0; y < h; y += 8) { const o = (y / 8 % 2) * 20; r(x0, y0 + y, w, 8, '#e0bc8a'); r(x0, y0 + y + 7, w, 1, '#b89060'); for (let x = -o; x < w; x += 40) r(x0 + Math.max(0, x), y0 + y, 1, 7, '#c8a070'); for (let x = 0; x < w; x += 5) if (hash(x, y, 8) > 0.86) r(x0 + x, y0 + y + 3, 3, 1, '#d0aa78'); } }
  else if (art === 'baldosas') { for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { r(x0 + x, y0 + y, 16, 16, hash(x, y, 2) > 0.5 ? '#e8dcc4' : '#e2d4b8'); r(x0 + x, y0 + y, 16, 1, '#c8b89a'); r(x0 + x, y0 + y, 1, 16, '#c8b89a'); p(x0 + x + 2, y0 + y + 2, '#f4ead8'); } }
  else if (art === 'moqueta') { r(x0, y0, w, h, '#5a7fb8'); for (let i = 0; i < w * h / 12; i++) p(x0 + Math.floor(hash(i, 5, 1) * w), y0 + Math.floor(hash(i, 2, 9) * h), hash(i, 7, 7) > 0.5 ? '#6a8fc8' : '#4a6fa8'); }
  else if (art === 'cesped') { r(x0, y0, w, h, '#6ab84a'); for (let i = 0; i < w * h / 9; i++) { const x = x0 + Math.floor(hash(i, 4, 4) * w), y = y0 + Math.floor(hash(i, 8, 1) * h); p(x, y, hash(i, 2, 2) > 0.5 ? '#8ad06a' : '#4f9a3a'); } for (let i = 0; i < 18; i++) { const x = x0 + Math.floor(hash(i, 11, 3) * w), y = y0 + Math.floor(hash(i, 6, 3) * h); p(x, y, ['#ffffff', '#ffd23f', '#ff9ec4'][i % 3]); } }
  else if (art === 'tablero') { for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) r(x0 + x, y0 + y, 16, 16, ((x + y) / 16) % 2 ? '#3a3a48' : '#f0ead8'); }
  else if (art === 'azulejo') { for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { r(x0 + x, y0 + y, 16, 16, '#f4f0e6'); r(x0 + x, y0 + y, 16, 1, '#c8c0b0'); r(x0 + x, y0 + y, 1, 16, '#c8c0b0'); const c = ((x + y) / 16) % 2 ? '#2d63b3' : '#d4603a'; r(x0 + x + 6, y0 + y + 3, 4, 10, c); r(x0 + x + 3, y0 + y + 6, 10, 4, c); r(x0 + x + 7, y0 + y + 7, 2, 2, '#e9b941'); } }
  else { for (let y = 0; y < h; y += 8) { const o = (y / 8 % 3) * 16; r(x0, y0 + y, w, 8, (y / 8) % 2 ? '#b07a46' : '#a8723e'); r(x0, y0 + y + 7, w, 1, '#7a4e2a'); for (let x = -o; x < w; x += 48) r(x0 + Math.max(0, x), y0 + y, 1, 7, '#8a5a34'); for (let x = 0; x < w; x += 6) if (hash(x, y, 3) > 0.85) r(x0 + x, y0 + y + 3, 3, 1, '#9a6438'); } }
}
/* ---------- Dachboden-Schmuck: Vorhänge, Fensterbank, Dachfenster ---------- */
function vorhang(g, x, y, links) {
  const P = pen(g), r = P.r, FARB = ['#3f9a8a', '#5fb8a8', '#3f9a8a', '#2f7a6c'];
  for (let yy = 0; yy < 38; yy++) {
    const pinch = yy < 17 ? 0 : yy < 21 ? yy - 16 : yy < 25 ? 25 - yy : 0, bw = 11 - pinch + (yy > 25 ? Math.min(2, (yy - 25) * 0.4) | 0 : 0);
    for (let xx = 0; xx < bw; xx++) { const px = links ? x + xx : x + 11 - bw + xx, k = links ? xx : bw - 1 - xx; r(px, y + yy, 1, 1, k === 0 ? '#1f4a42' : FARB[(xx + (yy > 25 ? 1 : 0)) % 4]); }
    r(links ? x + bw : x + 11 - bw - 1, y + yy, 1, 1, '#1f4a42');
  }
  r(links ? x : x + 4, y + 20, 7, 2, '#e9b941'); r(links ? x : x + 4, y + 20, 7, 1, '#ffe08a');
}
function fensterSchmuck(g, fx, fy) {
  const P = pen(g), r = P.r, p = P.p;
  r(fx - 31, fy - 19, 62, 3, '#3a2620'); r(fx - 31, fy - 18, 62, 1, '#9a6a3e'); r(fx - 34, fy - 20, 3, 5, '#3a2620'); r(fx - 33, fy - 19, 2, 3, '#e9b941'); r(fx + 31, fy - 20, 3, 5, '#3a2620'); r(fx + 31, fy - 19, 2, 3, '#e9b941');
  vorhang(g, fx - 29, fy - 16, true); vorhang(g, fx + 18, fy - 16, false);
  for (let i = 0; i < 4; i++) { p(fx - 27 + i * 3, fy - 17, '#e9b941'); p(fx + 20 + i * 3, fy - 17, '#e9b941'); }
  r(fx - 30, fy + 15, 60, 5, '#3a2620'); r(fx - 29, fy + 16, 58, 3, '#8a5a34'); r(fx - 29, fy + 16, 58, 1, '#c8986a');
  r(fx - 24, fy + 10, 7, 6, '#a84a2a'); r(fx - 25, fy + 10, 9, 1, '#d8784a'); r(fx - 24, fy + 11, 2, 4, '#d8784a');
  r(fx - 22, fy + 2, 3, 8, '#4fa04a'); r(fx - 22, fy + 2, 1, 8, '#7ac862'); r(fx - 25, fy + 5, 3, 2, '#4fa04a'); r(fx - 25, fy + 3, 2, 3, '#4fa04a'); r(fx - 19, fy + 6, 3, 2, '#4fa04a'); r(fx - 18, fy + 4, 2, 3, '#4fa04a'); p(fx - 21, fy + 1, '#ff8ab0'); p(fx - 20, fy + 1, '#ff8ab0');
  r(fx - 14, fy + 11, 6, 5, '#3f78c8'); r(fx - 15, fy + 11, 8, 1, '#7aa8e8'); r(fx - 12, fy + 6, 1, 5, '#4fa04a'); r(fx - 11, fy + 8, 2, 1, '#62c370');
  r(fx - 14, fy + 3, 5, 3, '#ff9ec4'); r(fx - 13, fy + 2, 3, 1, '#ff9ec4'); r(fx - 13, fy + 6, 3, 1, '#ff9ec4'); p(fx - 12, fy + 4, '#ffd23f');
  r(fx + 22, fy + 12, 7, 3, '#c8432e'); r(fx + 22, fy + 12, 7, 1, '#e8645a'); r(fx + 23, fy + 9, 6, 3, '#2d63b3'); r(fx + 23, fy + 9, 6, 1, '#5b93d1'); p(fx + 24, fy + 8, '#fff4dc'); r(fx + 24, fy + 7, 1, 1, '#ffd23f');
}
function dachfenster(g, x, y, zeit, regen) {
  const P = pen(g), r = P.r, p = P.p, n = zeit === 'nacht', a = zeit === 'abend';
  const s1 = n ? '#1a2350' : a ? '#f0905a' : regen ? '#8a9aac' : '#8fd0f0', s2 = n ? '#26305a' : a ? '#f8b070' : regen ? '#a8b4c4' : '#bfe6fa';
  r(x - 2, y - 2, 18, 20, '#3a2620'); r(x - 1, y - 1, 16, 18, '#8a5a34'); r(x, y, 14, 16, s1); r(x, y + 7, 14, 9, s2);
  if (n) { p(x + 3, y + 3, '#fff4dc'); p(x + 10, y + 6, '#cfd8ff'); p(x + 5, y + 12, '#fff4dc'); } else if (!regen) { r(x + 2, y + 10, 6, 2, '#ffffff'); r(x + 3, y + 9, 3, 1, '#ffffff'); }
  r(x + 6, y, 2, 16, '#8a5a34'); r(x, y + 7, 14, 2, '#8a5a34'); p(x + 2, y + 2, 'rgba(255,255,255,0.8)'); p(x + 3, y + 3, 'rgba(255,255,255,0.6)'); p(x + 4, y + 4, 'rgba(255,255,255,0.4)');
  r(x - 3, y + 17, 20, 2, '#5e3a20'); r(x - 3, y + 17, 20, 1, '#8a5a34');
}
// Lichterkette quer über die Rückwand (Positionen gebraucht für Draht und Leuchten)
const KETTE_FARBEN = ['#ffd36b', '#ff8a6a', '#8fd8aa', '#8ec8f0', '#f6a8d0'];
function kettePunkte(W) { const L = [], x0 = 70, x1 = W - 70, mid = W / 2; let i = 0; for (let x = x0 + 5; x <= x1 - 5; x += 11, i++) { const t = (x - mid) / ((x1 - x0) / 2); L.push({ x, y: Math.round(13 + 11 * (1 - t * t)), c: KETTE_FARBEN[i % 5] }); } return L; }
function kette(W) {
  const { c, g } = cv(W, 34), P = pen(g), r = P.r, mid = W / 2, x0 = 70, x1 = W - 70;
  for (let x = x0 - 2; x <= x1 + 2; x++) { const t = (x - mid) / ((x1 - x0) / 2); r(x, Math.round(12 + 11 * (1 - t * t)), 1, 1, '#2a1e1c'); }
  kettePunkte(W).forEach(L => { r(L.x, L.y - 1, 1, 2, '#2a1e1c'); r(L.x - 1, L.y + 1, 3, 4, '#2a1e1c'); r(L.x, L.y + 1, 1, 3, L.c); p1(g, L.x - 1, L.y + 2, L.c); p1(g, L.x + 1, L.y + 2, L.c); p1(g, L.x, L.y + 1, '#ffffff'); });
  return c;
}
function p1(g, x, y, c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); }
// Hängepflanze (schwingt) – v 0: Efeu, v 1: rosa Blüten
function hang(v) {
  return bild(16, 38, (r, p) => {
    r(8, 0, 1, 7, '#6b707a'); r(3, 7, 11, 7, v ? '#2d63b3' : '#c8943a'); r(3, 7, 11, 1, v ? '#7aa8e8' : '#e8b868'); r(4, 9, 2, 4, v ? '#5b93d1' : '#e0b060'); r(3, 13, 11, 1, v ? '#1d4380' : '#8a6420');
    [[3, 20], [6, 30], [9, 24], [12, 34], [14, 18]].forEach(([x, len], i) => { r(x, 14, 1, len - 6 + (i % 2) * 4, v ? '#4fa04a' : '#3f8a3a'); for (let y = 16; y < 14 + len - 4; y += 4) { p(x + 1, y, v ? '#ff9ec4' : '#62c370'); p(x - 1, y + 2, v ? '#ffd23f' : '#4fa04a'); } });
  }, false);
}
// Schlafende Katze auf der Fensterbank
function gato() {
  return bild(18, 11, (r, p, E) => {
    E(9, 7, 8, 3.6, '#d49a5a'); E(9, 6.2, 7, 3, '#e8b070'); E(5, 5.6, 3.6, 3, '#e8b070'); r(2, 2, 2, 3, '#d49a5a'); r(7, 2, 2, 3, '#d49a5a'); p(3, 3, '#e88aa8'); p(8, 3, '#e88aa8');
    r(10, 3, 1, 4, '#b87a3a'); r(12, 4, 1, 4, '#b87a3a'); r(14, 5, 1, 3, '#b87a3a'); r(15, 8, 2, 1, '#d49a5a'); p(17, 7, '#d49a5a'); r(3, 6, 2, 1, '#3a2620'); r(6, 6, 2, 1, '#3a2620'); p(5, 7, '#e88aa8'); r(5, 9, 4, 1, '#fff4dc');
  });
}
// Fensterglas, lebendig: Wolken ziehen, Sterne funkeln, Sternschnuppe, Vogel, Regen (alle ~200 ms neu gemalt, 26 × 26 px)
function glas(g, t, o) {
  const S = 26, P = pen(g), r = P.r, p = P.p; g.save(); g.clearRect(0, 0, S, S); g.beginPath(); g.arc(13, 13, 12.5, 0, Math.PI * 2); g.clip();
  const [a, b] = o.nacht ? ['#141c44', '#2a346a'] : o.abend ? ['#e8704a', '#f8b878'] : o.regen ? ['#76879b', '#a8b4c4'] : ['#7cc4ec', '#c4e8fa'];
  const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, S, S);
  const wolke = (x, y, w, c1, c2) => { r(x, y, w, 3, c1); r(x + 2, y - 2, w - 5, 2, c1); r(x + 1, y + 3, w - 1, 1, c2); };
  if (o.nacht) {
    for (let i = 0; i < 10; i++) { const x = 2 + Math.floor(hash(i, 3, 7) * 22), y = 2 + Math.floor(hash(i, 9, 2) * 17), tw = (Math.sin(t / 650 + i * 1.9) + 1) / 2; p(x, y, tw > 0.6 ? '#fff4dc' : tw > 0.25 ? '#a8b4e0' : '#5a6498'); }
    ell(g, 19, 8, 4.2, 4.2, '#fff4d0'); ell(g, 20.8, 6.8, 3.8, 3.8, '#1c2450'); wolke(((t / 900) % 40) - 12, 17, 10, '#3a4678', '#2a3460');
    const k = (t % 26000) / 1000; if (k < 0.9) { const f = k / 0.9, x = 24 - f * 18, y = 2 + f * 11; for (let i = 0; i < 5; i++) p(Math.round(x + i), Math.round(y - i * 0.6), i ? 'rgba(255,255,255,' + (0.7 - i * 0.13) + ')' : '#ffffff'); }
  } else if (o.regen) {
    wolke(((t / 700) % 44) - 14, 3, 18, '#8a9aac', '#6a7a8c'); wolke(((t / 500 + 20) % 44) - 14, 8, 16, '#9aaabc', '#7a8a9c');
    for (let i = 0; i < 9; i++) { const x = 1 + (i * 3) % 24, y = ((t / 45 + i * 11) % 34) - 6; r(x, y, 1, 3, 'rgba(232,242,255,0.85)'); }
  } else {
    const ab = o.abend; if (ab) { ell(g, 7, 19, 8, 8, 'rgba(255,200,100,0.4)'); ell(g, 7, 19, 5, 5, '#ffd23f'); } else { ell(g, 19, 7, 6, 6, 'rgba(255,243,176,0.35)'); ell(g, 19, 7, 3.6, 3.6, '#fff3b0'); }
    wolke(((t / 450) % 44) - 14, 12, 12, ab ? '#ffd8c0' : '#ffffff', ab ? '#e8a890' : '#d4ecf8'); wolke(((t / 600 + 24) % 44) - 14, 5, 9, ab ? '#ffe0cc' : '#ffffff', ab ? '#f0b8a0' : '#d4ecf8');
    const k = (t % 38000) / 1000; if (k < 4.5) { const x = -4 + k * 7, y = 10 + Math.sin(k * 3) * 2.5, fl = ((t / 140) | 0) % 2; p(x, y + (fl ? 0 : 1), '#2a2a35'); p(x + 1, y + 1, '#2a2a35'); p(x + 2, y + (fl ? 0 : 1), '#2a2a35'); p(x + 3, y + (fl ? 1 : 0), '#2a2a35'); }
  }
  g.restore(); r(12, 0, 2, S, '#a8784a'); r(0, 12, S, 2, '#a8784a'); r(12, 0, 1, S, '#c8986a'); r(0, 12, S, 1, '#c8986a');
  if (o.regen) { p(7, 8, 'rgba(255,255,255,0.7)'); p(18, 17, 'rgba(255,255,255,0.7)'); p(19, 18, 'rgba(255,255,255,0.45)'); }
}
function dachboden(R, opt) {
  const W = R.w * 16, H = R.h * 16, WL = R.wall * 16, { c, g } = cv(W, H), P = pen(g), r = P.r, p = P.p;
  const nacht = opt.zeit === 'nacht', abend = opt.zeit === 'abend';
  muster(g, 0, WL, W, H - WL, opt.boden || 'madera', false);
  muster(g, 10, 0, W - 20, WL, opt.tapete || 'madera', true);
  // Dachschrägen links und rechts (Holzverschalung) mit Balken
  const schraeg = (links) => { for (let y = 0; y < WL; y++) { const w = Math.round(72 - y * 1.05); if (w <= 0) continue; const x = links ? 10 : W - 10 - w; for (let i = 0; i < w; i++) { const k = links ? i : w - 1 - i, d = (k + y) % 9; p(x + i, y, d === 0 ? '#5e3a20' : d < 3 ? '#8a5a34' : '#9a6a3e'); } p(links ? x + w : x - 1, y, '#3a2620'); p(links ? x + w - 1 : x, y, '#c8986a'); } };
  schraeg(true); schraeg(false);
  for (let y = 0; y < WL; y++) { const w = Math.round(72 - y * 1.05); if (w <= 0) break; [[10 + w - 2, 3], [W - 10 - w - 1, 3]].forEach(([x, bw]) => { r(x, y, bw, 1, '#5e3a20'); r(x + (x > W / 2 ? 2 : 0), y, 1, 1, '#c8986a'); }); }
  r(0, 0, W, 6, '#4a2c1a'); r(0, 6, W, 2, '#6e4425'); r(0, 8, W, 1, '#2a1a12');
  for (let x = 84; x < W - 84; x += 52) { r(x, 0, 6, WL, '#7a4e2a'); r(x, 0, 2, WL, '#9a6a3e'); r(x + 5, 0, 1, WL, '#4a2c1a'); }
  // Rundfenster (Ochsenauge) in der Mitte: Himmel je nach Tageszeit
  const fx = W / 2, fy = 30, himmel = nacht ? '#1a2350' : abend ? '#f0905a' : '#8fd0f0', himmel2 = nacht ? '#26305a' : abend ? '#f8b070' : '#bfe6fa';
  ell(g, fx, fy, 17, 17, '#4a2c1a'); ell(g, fx, fy, 15, 15, '#a8784a'); ell(g, fx, fy, 12, 12, himmel); ell(g, fx, fy - 4, 10, 6, himmel2);
  if (nacht) { p(fx - 5, fy - 6, '#fff4dc'); p(fx + 6, fy - 2, '#fff4dc'); p(fx + 2, fy + 5, '#cfd8ff'); ell(g, fx + 4, fy - 5, 3, 3, '#fff4d0'); ell(g, fx + 5, fy - 6, 2.5, 2.5, himmel); }
  else if (opt.regen) { ell(g, fx, fy, 12, 12, '#8a9aac'); ell(g, fx - 3, fy - 5, 7, 4, '#a8b4c4'); ell(g, fx + 4, fy - 3, 6, 3, '#b8c4d0'); }
  else { r(fx - 8, fy + 2, 8, 2, '#ffffff'); r(fx - 6, fy, 4, 2, '#ffffff'); ell(g, fx + 5, fy - 5, 3, 3, abend ? '#ffd23f' : '#fff3b0'); }
  if (opt.regen) { g.fillStyle = 'rgba(220,235,255,0.75)'; for (let i = 0; i < 9; i++) { const x = fx - 10 + ((i * 7) % 20), y = fy - 9 + ((i * 5) % 16); g.fillRect(x, y, 1, 3); } }
  r(fx - 1, fy - 12, 2, 24, '#a8784a'); r(fx - 12, fy - 1, 24, 2, '#a8784a'); r(fx - 13, fy + 13, 26, 3, '#7a4e2a');
  // Wärme ums Fenster, dunklere Ecken, Vorhänge, Fensterbank, Dachfenster
  { const wg = g.createRadialGradient(fx, fy + 6, 6, fx, fy + 6, 70); wg.addColorStop(0, nacht ? 'rgba(150,170,255,0.10)' : abend ? 'rgba(255,150,80,0.24)' : 'rgba(255,230,160,0.24)'); wg.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = wg; g.fillRect(10, 9, W - 20, WL - 9);
    const sg = g.createLinearGradient(10, 0, W - 10, 0); sg.addColorStop(0, 'rgba(30,14,6,0.38)'); sg.addColorStop(0.2, 'rgba(30,14,6,0)'); sg.addColorStop(0.8, 'rgba(30,14,6,0)'); sg.addColorStop(1, 'rgba(30,14,6,0.38)'); g.fillStyle = sg; g.fillRect(10, 9, W - 20, WL - 9); }
  fensterSchmuck(g, fx, fy);
  dachfenster(g, 21, 18, opt.zeit, opt.regen); dachfenster(g, W - 35, 18, opt.zeit, opt.regen);
  // Fußleiste und Schatten
  r(10, WL - 3, W - 20, 3, '#5e3a20'); r(10, WL - 3, W - 20, 1, '#8a5a34'); g.fillStyle = 'rgba(40,20,10,0.22)'; g.fillRect(10, WL, W - 20, 4);
  // Lichtfleck vom Fenster auf dem Boden (mit Schatten des Fensterkreuzes) und weiche Schatten an den Seiten
  { const a = nacht ? 0.12 : abend ? 0.17 : 0.2, rgb = nacht ? '170,190,255' : abend ? '255,170,100' : '255,246,210', lg = g.createLinearGradient(0, WL, 0, WL + 66); lg.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); lg.addColorStop(1, 'rgba(' + rgb + ',' + (a * 0.2) + ')');
    g.fillStyle = lg; g.beginPath(); g.moveTo(fx - 12, WL); g.lineTo(fx + 12, WL); g.lineTo(fx + 44, WL + 66); g.lineTo(fx - 22, WL + 66); g.closePath(); g.fill();
    const pg = g.createRadialGradient(fx + 12, WL + 80, 4, fx + 12, WL + 80, 34); pg.addColorStop(0, 'rgba(' + rgb + ',' + a * 1.1 + ')'); pg.addColorStop(0.7, 'rgba(' + rgb + ',' + a * 0.6 + ')'); pg.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = pg; g.beginPath(); g.ellipse(fx + 12, WL + 80, 36, 17, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(90,50,20,0.10)'; g.fillRect(fx + 11, WL + 68, 2, 24); g.fillRect(fx - 12, WL + 79, 48, 2); }
  { const l = g.createLinearGradient(10, 0, 40, 0); l.addColorStop(0, 'rgba(30,14,6,0.30)'); l.addColorStop(1, 'rgba(30,14,6,0)'); g.fillStyle = l; g.fillRect(10, WL, 30, H - WL);
    const rr = g.createLinearGradient(W - 10, 0, W - 40, 0); rr.addColorStop(0, 'rgba(30,14,6,0.30)'); rr.addColorStop(1, 'rgba(30,14,6,0)'); g.fillStyle = rr; g.fillRect(W - 40, WL, 30, H - WL); }
  // Seitenwände
  r(0, 0, 10, H, '#4a2c1a'); r(W - 10, 0, 10, H, '#4a2c1a'); r(9, WL, 1, H - WL, '#2a1a12'); r(W - 10, WL, 1, H - WL, '#2a1a12');
  // untere Kante mit Luke zur Leiter: Holme ragen aus dem Loch, warmes Licht von unten
  const ex = R.exit.x * 16; r(0, H - 10, W, 10, '#4a2c1a'); r(0, H - 10, W, 1, '#6e4425');
  r(ex - 18, H - 16, 36, 16, '#3a2620'); r(ex - 17, H - 15, 34, 15, '#7a4e2a'); r(ex - 17, H - 15, 34, 1, '#b88654'); r(ex - 15, H - 13, 30, 13, '#150f12');
  { const lg = g.createLinearGradient(0, H - 13, 0, H); lg.addColorStop(0, 'rgba(255,190,100,0)'); lg.addColorStop(1, 'rgba(255,190,100,0.55)'); g.fillStyle = lg; g.fillRect(ex - 15, H - 13, 30, 13); }
  for (let y = H - 9; y < H; y += 4) r(ex - 8, y, 16, 2, '#9a6438');
  [ex - 9, ex + 6].forEach(x => { r(x - 1, H - 25, 5, 25, '#3a2620'); r(x, H - 24, 3, 24, '#8a5a34'); r(x, H - 24, 1, 24, '#c8986a'); r(x + 2, H - 24, 1, 24, '#5e3a20'); });
  r(ex - 3, H - 14, 6, 1, '#d9c28a');
  return c;
}

LX.Zimmer50Grafik = {
  hat: n => !!D[n],
  // Textur für ein neues Möbel ('z50:name'), einmal je Spiel
  textur(scene, n, extra) {
    if (n === 'pecera') { const key = 'z50-pecera-' + (extra || []).join(''); if (!scene.textures.exists(key)) scene.textures.addCanvas(key, pecera(extra || [])); return key; }
    const key = 'z50-' + n; if (!scene.textures.exists(key)) { const f = D[n]; if (!f) return null; scene.textures.addCanvas(key, f()); } return key;
  },
  pluesch(scene, art) { const key = 'z50-mon-' + art; if (!scene.textures.exists(key)) scene.textures.addCanvas(key, pluesch(scene, art)); return key; },
  leiter(scene) { if (!scene.textures.exists('z50-leiter')) scene.textures.addCanvas('z50-leiter', leiter()); return 'z50-leiter'; },
  dachboden, kettePunkte, kette, hang, gato, glas,
  // Pixel-Bilder für das Modul dach-501.js
  bildCanvas: (n, v) => n === 'kette' ? kette(v) : n === 'hang' ? hang(v) : n === 'gato' ? gato() : null,
  // kleines Vorschaubild (für den Katalog) als Data-URL
  vorschau(n) { const f = D[n]; return f ? f().toDataURL() : ''; },
  musterBild(art, wand) { const { c, g } = cv(48, 32); muster(g, 0, 0, 48, 32, art, wand); return c.toDataURL(); }
};
})();
