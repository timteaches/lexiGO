/* =====================================================================
   lexiGÓ 4.1 · Granja, Räume: Möbel und Wandschmuck für Wohnküche, Gästezimmer und Scheune (Atlas „u3gi“, A.DEKO u41_*)
   Nur Zeichnungen und Objekttypen. Leben und Tiere: js/granja-41c.js. Außenobjekte: js/granja-41.js.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Art || !LX.Art.cv) return;
const A = LX.Art, { cv, pen, outline, ell, hash } = A, sh = (h, a) => A.shade(h, a), OUT = '#3a2620';
const AUS = (LX.U2 && LX.U2.ausAdresse) || /aus-u3/.test((location.hash || '') + (location.search || ''));
const Gr = LX.Gr = LX.Gr || {};
const lin = (r, x0, y0, x1, y1, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) r(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1, col); };
const holz = (r, x, y, w, h, b) => { r(x, y, w, h, b); r(x, y, w, 1, sh(b, 26)); if (h > 2) r(x, y + h - 1, w, 1, sh(b, -30)); };

const MI = (frame, coll, extra) => Object.assign({ tex: 'u3gi', frame, coll }, extra || {});
const MIA = (names, every, coll, extra) => Object.assign({ tex: 'u3gi', frame: names[0], frames: names.length, names, every, coll }, extra || {});
LX.TYPES_EXTRA = LX.TYPES_EXTRA || {};
Object.assign(LX.TYPES_EXTRA, {
  u3spuele: MI('spuele', [-22, -10, 44, 9], { sw: 24 }), u3arbeit: MI('arbeit', [-22, -10, 44, 9], { sw: 24 }), u3schaukel: MIA(['sch0', 'sch1', 'sch2', 'sch1'], 650, [-10, -6, 20, 5], { sw: 14 }),
  u3holzkiste: MI('holzkiste', [-14, -7, 28, 6], { sw: 16 }), u3stiefel: MI('stiefel', [-15, -6, 30, 5], { sw: 16 }), u3gedeck: MI('gedeck', null, { sw: 0 }),
  u3hundekorb: MIA(['hk0', 'hk1'], 1400, [-14, -6, 28, 5], { sw: 16 }), u3waschkorb: MI('waschkorb', [-9, -6, 18, 5], { sw: 10 }), u3truhe: MI('truhe', [-18, -9, 36, 8], { sw: 20 }),
  u3regal: MI('regal', [-17, -9, 34, 8], { sw: 18 }), u3schrank: MI('schrank', [-18, -9, 36, 8], { sw: 20 }), u3spielkiste: MI('spielkiste', [-15, -7, 30, 6], { sw: 16 }),
  u3globus: MI('globus', [-6, -4, 12, 3], { sw: 8 }), u3sitzsack: MI('sitzsack', [-13, -6, 26, 5], { sw: 15 }), u3spielbahn: MI('spielbahn', null, { sw: 0, flach: true }),
  u3boxesel: MIA(['be0', 'be1', 'be2', 'be0', 'be3'], 520, [-22, -10, 44, 9], { sw: 26 }), u3pferdebox: MI('bp', [-26, -10, 52, 9], { sw: 30 }), u3huehnerkiste: MIA(['hh0', 'hh1', 'hh2'], 900, [-17, -7, 34, 6], { sw: 18 }),
  u3wagenrad: MI('wagenrad', [-9, -5, 18, 4], { sw: 10 }), u3heugabeln: MI('heugabeln', [-8, -4, 16, 3], { sw: 9 }), u3eule: MIA(['eu0', 'eu0', 'eu0', 'eu1'], 900, null, { sw: 0 }), u3sackstapel: MI('sackstapel', [-18, -9, 36, 8], { sw: 20 }),
  u3futterkiste: MI('futterkiste', [-12, -6, 24, 5], { sw: 14 }), u3teppichrolle: MI('teppichrolle', [-9, -4, 18, 3], { sw: 10 }), u3melkschemel: MI('melkschemel', [-6, -3, 12, 2], { sw: 7 })
});

function atlas() {
  const W = 512, { c, g } = cv(W, 480), frames = []; let cx = 0, cy = 0, rowH = 0;
  const F = (n, w, h, fn, ol = OUT) => { if (cx + w > W) { cx = 0; cy += rowH + 1; rowH = 0; } const x = cx, y = cy, P = pen(g, x, y), E = (ex, ey, rx, ry, col) => ell(g, ex, ey, rx, ry, col, x, y);
    fn(P.r, P.p, E, x, y); if (ol) outline(g, x, y, w, h, ol); frames.push([n, x, y, w, h]); cx += w + 1; rowH = Math.max(rowH, h); };
  /* Spüle aus Stein mit Wasserhahn, Schneidebrett, Geschirrständer */
  F('spuele', 48, 38, (r, p, E) => {
    holz(r, 0, 14, 48, 22, '#b8783f'); r(0, 12, 48, 4, '#d8d2c4'); r(0, 12, 48, 1, '#ffffff'); r(0, 15, 48, 1, '#a8a294'); for (let i = 0; i < 3; i++) { r(2 + i * 16, 18, 14, 16, '#a86b36'); r(2 + i * 16, 18, 14, 1, '#cc8a4a'); r(8 + i * 16, 25, 3, 3, '#e9c46a'); }
    r(4, 12, 20, 3, '#8a95a4'); r(5, 13, 18, 2, '#5a6474'); r(8, 6, 2, 7, '#aab0bd'); r(8, 6, 6, 2, '#aab0bd'); r(13, 8, 1, 3, '#8a90a0'); p(13, 11, '#9fd0e8');
    r(28, 7, 16, 5, '#f6f0e0'); for (let i = 0; i < 4; i++) { r(29 + i * 4, 3, 1, 9, '#dcd6c8'); } r(28, 11, 16, 1, '#a8a294'); r(30, 4, 12, 1, '#ffffff'); r(28, 12, 16, 1, '#8a8478');
    r(36, 0, 3, 5, '#c8432e'); r(40, 1, 3, 4, '#2d63b3'); r(33, 2, 2, 3, '#e9c46a');
  });
  /* Arbeitsplatte mit Zwiebelzopf, Brotlaib, Topf, Brett */
  F('arbeit', 48, 38, (r, p, E) => {
    holz(r, 0, 16, 48, 20, '#b8783f'); r(0, 14, 48, 4, '#c8a070'); r(0, 14, 48, 1, '#e0c090'); for (let i = 0; i < 24; i++) p(2 + i * 2, 16, '#a88050'); r(2, 20, 44, 14, '#a86b36'); r(23, 20, 1, 14, '#7a4b29'); r(20, 26, 3, 3, '#e9c46a'); r(25, 26, 3, 3, '#e9c46a');
    r(4, 10, 14, 4, '#e0c898'); r(4, 10, 14, 1, '#f6e8c0'); E(10, 8, 6, 3, '#d8a060'); E(10, 7, 5, 2, '#e8b878'); p(7, 6, '#fff0c0'); r(5, 9, 10, 1, '#b88040');
    r(22, 2, 10, 12, '#6a7080'); r(22, 2, 10, 2, '#8a90a0'); r(31, 6, 3, 2, '#4a5060'); r(20, 7, 2, 2, '#4a5060'); r(26, 0, 2, 3, '#8a5a34'); for (let k = 0; k < 3; k++) p(25 + k * 2, 1, '#e8f0f6');
    r(35, 9, 9, 5, '#8a5a34'); r(35, 9, 9, 1, '#c8a070'); E(37, 8, 2, 2, '#d4302a'); E(41, 8, 2, 2, '#7ac84e'); r(40, 5, 2, 3, '#e8e8ee'); r(43, 12, 4, 1, '#c8ccd6'); E(44, 13, 3, 1, '#e8e8ee');
  });
  /* Schaukelstuhl mit Decke und Strickzeug (3 Bilder) */
  [0, 1, 2].forEach(f => F('sch' + f, 30, 34, (r, p, E) => {
    const tilt = f === 0 ? -2 : f === 2 ? 2 : 0;
    lin(r, 6 + tilt, 8, 9 + tilt, 28, '#6e4425'); lin(r, 7 + tilt, 8, 10 + tilt, 28, '#9a6438'); lin(r, 24 + tilt, 8, 21 + tilt, 28, '#6e4425'); r(8 + tilt, 20, 14, 3, '#8a5a34');
    r(6 + tilt, 2, 3, 20, '#8a5a34'); r(6 + tilt, 2, 1, 20, '#b8803f'); for (let k = 0; k < 4; k++) r(7 + tilt, 4 + k * 4, 6, 2, '#d8b060');
    r(8 + tilt, 20, 17, 5, '#c8432e'); r(8 + tilt, 20, 17, 1, '#e8604a'); r(9 + tilt, 14, 8, 7, '#6a8a9a'); r(9 + tilt, 14, 8, 1, '#9ab8c8'); for (let k = 0; k < 5; k++) { p(10 + tilt + k * 1.5, 16, '#4a6a7a'); p(11 + tilt + k * 1.5, 18, '#4a6a7a'); }
    r(18 + tilt, 24, 4, 3, '#e9c46a'); E(19 + tilt, 22, 2.4, 2, '#e04a5c'); lin(r, 15 + tilt, 20, 21 + tilt, 14, '#c9a03a'); lin(r, 16 + tilt, 20, 22 + tilt, 15, '#e8d8a0');
    r(2 + tilt * 0.5, 27 + 0, 26, 2, '#6e4425'); r(2, 29, 26, 1, '#4a2e1a'); p(1, 28, '#6e4425'); p(28, 28, '#6e4425');
  }));
  F('holzkiste', 32, 24, (r, p, E) => { holz(r, 0, 8, 32, 14, '#8a5a34'); r(0, 8, 32, 2, '#b8803f'); for (let i = 3; i < 30; i += 5) r(i, 10, 1, 12, '#6e4425'); for (let k = 0; k < 7; k++) { const x = 3 + k * 4; E(x, 6, 2.4, 2.6, '#8a5a34'); E(x, 6, 1.4, 1.5, '#d4a468'); } for (let k = 0; k < 6; k++) { const x = 5 + k * 4; E(x, 3, 2.4, 2.6, '#9a6438'); E(x, 3, 1.4, 1.5, '#e0b878'); } r(0, 22, 32, 1, '#4a2e1a'); });
  /* Stiefelregal mit Gummistiefeln, Strohhut, Gießkanne */
  F('stiefel', 34, 26, (r, p, E) => {
    holz(r, 0, 16, 34, 3, '#8a5a34'); r(1, 19, 2, 6, '#6e4425'); r(31, 19, 2, 6, '#6e4425'); r(0, 24, 34, 1, '#4a2e1a'); holz(r, 0, 6, 34, 2, '#8a5a34'); r(1, 8, 2, 8, '#6e4425'); r(31, 8, 2, 8, '#6e4425');
    [[4, '#3f6a4a'], [12, '#c8432e'], [20, '#2d63b3']].forEach(([x, c]) => { r(x, 8, 5, 8, c); r(x, 8, 1, 8, sh(c, 30)); r(x - 1, 14, 8, 3, c); r(x - 1, 16, 8, 1, '#1a1a22'); r(x, 5, 5, 3, sh(c, -20)); });
    [[6], [16]].forEach(([x]) => { r(x, 20, 9, 4, '#8a5a34'); r(x + 7, 17, 3, 4, '#6e4425'); r(x - 1, 23, 10, 1, '#3a2418'); }); E(26, 21, 6, 3, '#e0b858'); E(26, 19, 4, 3, '#e0b858'); r(21, 21, 10, 1, '#b89030'); r(23, 17, 6, 2, '#c8432e'); r(25, 20, 8, 3, '#7a8aa0'); r(24, 20, 2, 2, '#aab0bd');
  });
  /* Gedeck auf dem Esstisch (Überlagerung): Teller, Krug, Obstschale, Brot, Kerze */
  F('gedeck', 64, 16, (r, p, E) => {
    [[8], [28], [44]].forEach(([x], i) => { E(x + 4, 12, 5, 2.4, '#e8e4dc'); E(x + 4, 11, 4, 1.8, '#ffffff'); E(x + 4, 11, 2.4, 1, '#2d63b3'); if (i !== 1) { r(x + 10, 9, 1, 4, '#c8ccd6'); } });
    r(20, 3, 6, 9, '#2d63b3'); r(20, 3, 2, 9, '#5a86d8'); r(22, 1, 2, 2, '#2d63b3'); r(26, 5, 2, 4, '#2d63b3');
    E(36, 13, 7, 3, '#b8803f'); r(30, 8, 12, 5, '#d8a060'); E(34, 8, 3, 2.4, '#d4302a'); E(38, 7, 3, 2.4, '#e8902a'); E(36, 5, 2.4, 2.2, '#7ac84e'); p(33, 6, '#ff8a7a'); p(37, 5, '#ffd060');
    E(55, 11, 6, 2.6, '#e0b060'); E(55, 10, 5, 2, '#f0cc84'); p(52, 9, '#fff0c0'); r(2, 2, 2, 7, '#f6f0e0'); r(2, 1, 2, 1, '#ffd060'); p(2, 0, '#ffffff');
  }, null);
  F('hk0', 34, 18, (r, p, E) => { E(17, 12, 16, 5.6, '#6e4425'); E(17, 11, 15, 5, '#c8432e'); E(17, 11, 12, 3.6, '#e0a040'); E(15, 10, 8, 2.4, '#f0c060'); for (let k = 0; k < 20; k++) p(8 + (k * 5) % 20, 8 + (k % 5), '#d8902a'); r(24, 8, 6, 3, '#f6f0e0'); r(24, 8, 6, 1, '#ffffff'); E(26, 9, 3, 1.6, '#e8e0cc'); r(5, 13, 3, 2, '#fffaf0'); r(4, 14, 2, 2, '#fffaf0'); });
  F('hk1', 34, 18, (r, p, E) => { E(17, 12, 16, 5.6, '#6e4425'); E(17, 11, 15, 5, '#c8432e'); E(17, 11, 12, 3.6, '#e0a040'); E(15, 10, 8, 2.4, '#f0c060'); for (let k = 0; k < 20; k++) p(8 + (k * 5) % 20, 8 + (k % 5), '#d8902a'); r(24, 8, 6, 3, '#f6f0e0'); r(24, 8, 6, 1, '#ffffff'); E(26, 9, 3, 1.6, '#e8e0cc'); r(5, 13, 3, 2, '#fffaf0'); r(4, 14, 2, 2, '#fffaf0'); r(3, 12, 2, 2, '#e0a040'); });
  F('waschkorb', 24, 22, (r, p, E) => { E(12, 14, 10, 6, '#6e4425'); r(2, 8, 20, 10, '#c8a060'); for (let i = 2; i < 22; i += 3) { r(i, 8, 1, 10, '#a88040'); } for (let j = 9; j < 18; j += 3) r(2, j, 20, 1, '#a88040'); r(2, 7, 20, 2, '#d8b070'); E(12, 6, 9, 3, '#f6f0e0'); E(10, 5, 5, 2, '#ffffff'); r(14, 4, 6, 2, '#2d63b3'); r(6, 3, 5, 2, '#e9c46a'); p(15, 3, '#d4302a'); });
  F('truhe', 40, 28, (r, p, E) => { holz(r, 0, 10, 40, 16, '#a8392c'); r(0, 10, 40, 2, '#c8503a'); for (let i = 0; i < 40; i += 5) r(i, 12, 1, 14, '#8a2a20'); for (let k = 0; k < 5; k++) { E(4 + k * 8, 18, 3, 3, '#e9c46a'); p(3 + k * 8, 17, '#fff0a0'); } for (let i = 1; i < 39; i += 2) p(i, 14, '#e9c46a'); E(20, 8, 20, 6, '#8a2a20'); E(20, 7, 19, 5, '#b8402c'); r(1, 7, 38, 2, '#c8503a'); r(2, 3, 36, 4, '#a8392c'); for (let i = 3; i < 37; i += 4) p(i, 4, '#e9c46a'); r(18, 11, 4, 5, '#e9c46a'); r(19, 13, 2, 2, '#3a2a10'); r(0, 25, 40, 2, '#4a2e1a'); r(2, 26, 4, 2, '#4a2e1a'); r(34, 26, 4, 2, '#4a2e1a'); });
  /* Gästezimmer */
  F('regal', 38, 52, (r, p, E) => {
    holz(r, 0, 0, 38, 50, '#8a5a34'); r(2, 2, 34, 46, '#4a3220'); [3, 17, 31].forEach(y => { r(2, y + 12, 34, 3, '#a8703c'); r(2, y + 12, 34, 1, '#d4a468'); });
    const bu = (x, y, w, h, c) => { r(x, y, w, h, c); r(x, y, 1, h, sh(c, 30)); r(x + w - 1, y, 1, h, sh(c, -30)); };
    ['#c8432e', '#2d63b3', '#e9c46a', '#3f8a5a', '#8a5aa8', '#d4602a', '#4a8a9a', '#c8432e'].forEach((c, i) => bu(3 + i * 4, 17 - 8 - (i % 3) * 2 + 4 - 4 + (i % 3 === 0 ? 0 : 0), 4, 10 + (i % 3) * 2, c));
    r(32, 6, 3, 9, '#4a2e1a');
    r(3, 21, 12, 2, '#e8dcc0'); ['#2d63b3', '#e9c46a', '#c8432e', '#3f8a5a', '#d4602a'].forEach((c, i) => bu(16 + i * 4, 18, 4, 9, c)); r(5, 25, 8, 1, '#c8432e');
    E(10, 36, 5, 3, '#4f9a44'); E(10, 35, 4, 2, '#7ac84e'); r(7, 37, 6, 3, '#c4603a'); r(7, 37, 6, 1, '#d4784a'); r(3, 40, 2, 6, '#2d63b3'); r(24, 31, 12, 9, '#5aa84e'); r(24, 31, 12, 2, '#7ac84e'); r(26, 28, 2, 3, '#5aa84e'); r(30, 28, 2, 3, '#5aa84e'); r(26, 33, 2, 2, '#fff'); r(31, 33, 2, 2, '#fff'); p(27, 34, '#1a1a1a'); p(32, 34, '#1a1a1a'); r(27, 36, 5, 1, '#3f7a3a'); for (let k = 0; k < 4; k++) r(24 + k * 3, 29, 2, 2, '#3f7a3a');
    r(4, 41, 5, 5, '#e8e0cc'); r(6, 42, 2, 3, '#c8432e'); lin(r, 14, 40, 30, 46, '#8a5a34'); r(15, 44, 18, 2, '#c8432e'); [[17], [22], [27]].forEach(([x]) => { E(x + 1, 44, 2, 2, '#2a2a34'); });
  });
  F('schrank', 40, 58, (r, p, E) => {
    holz(r, 0, 4, 40, 52, '#a8703c'); r(0, 0, 40, 6, '#8a5a34'); r(0, 0, 40, 1, '#d4a468'); for (let i = 0; i < 2; i++) { const x = 3 + i * 18; r(x, 8, 16, 42, '#b8803f'); r(x + 2, 10, 12, 18, '#c89860'); r(x + 2, 31, 12, 17, '#c89860'); r(x + 2, 10, 12, 1, '#e0b878'); r(x + 2, 31, 12, 1, '#e0b878'); }
    r(8, 12, 6, 14, '#cfe8ef'); r(8, 12, 2, 14, '#eef9ff'); r(26, 12, 6, 14, '#bfe0ea'); r(17, 29, 2, 3, '#e9c46a'); r(21, 29, 2, 3, '#e9c46a'); r(0, 54, 40, 2, '#4a2e1a'); r(2, 56, 4, 2, '#4a2e1a'); r(34, 56, 4, 2, '#4a2e1a');
    r(14, 0, 12, 2, '#d4a468');
  });
  F('spielkiste', 34, 26, (r, p, E) => { holz(r, 0, 10, 34, 14, '#2d63b3'); r(0, 10, 34, 2, '#5a86d8'); for (let i = 2; i < 32; i += 6) r(i, 12, 3, 10, '#2455a0'); r(14, 14, 6, 6, '#e9c46a'); E(7, 8, 5, 3, '#6a9a58'); r(2, 4, 3, 5, '#6a9a58'); r(8, 3, 6, 6, '#6a9a58'); r(2, 3, 2, 2, '#8ac078'); p(3, 3, '#1a1a1a'); r(10, 1, 1, 2, '#c8432e'); r(12, 1, 1, 2, '#c8432e'); E(22, 7, 4, 4, '#d4302a'); E(21, 6, 2, 2, '#ff7a6a'); r(26, 2, 6, 8, '#e9c46a'); r(26, 2, 6, 1, '#fff0a0'); r(28, 4, 2, 2, '#8a5a34'); p(27, 3, '#1a1a1a'); p(30, 3, '#1a1a1a'); r(0, 23, 34, 2, '#1a3a70'); });
  F('globus', 20, 30, (r, p, E) => { r(8, 20, 4, 8, '#6e4425'); r(4, 27, 12, 3, '#6e4425'); r(4, 27, 12, 1, '#9a6438'); E(10, 12, 9, 9, '#2d63b3'); E(10, 12, 8, 8, '#4a8ac8'); [[6, 8, 5, 3], [10, 13, 5, 4], [7, 15, 3, 2]].forEach(([x, y, w, h]) => { r(x, y, w, h, '#7ab058'); r(x, y, w, 1, '#a0d078'); }); r(5, 6, 3, 2, '#b8d8f0'); E(7, 8, 3, 3, '#7ac8f8'); lin(r, 2, 4, 3, 18, '#c9a03a'); lin(r, 3, 3, 4, 18, '#e8c868'); lin(r, 16, 4, 17, 18, '#c9a03a'); });
  F('sitzsack', 32, 22, (r, p, E) => { E(16, 14, 15, 7, '#1f6a66'); E(16, 12, 14, 8, '#2a8a84'); E(14, 9, 9, 4, '#4ab0a8'); for (let k = 0; k < 5; k++) p(8 + k * 4, 14 + (k % 2), '#1f6a66'); r(14, 4, 4, 3, '#2a8a84'); r(15, 4, 2, 1, '#6acac0'); E(26, 17, 3, 2, '#e9c46a'); });
  F('spielbahn', 40, 18, (r, p, E) => { lin(r, 2, 12, 36, 12, '#8a8f9c'); lin(r, 2, 15, 36, 15, '#8a8f9c'); for (let i = 3; i < 36; i += 4) r(i, 11, 2, 5, '#6e4425'); r(14, 4, 20, 8, '#c8432e'); r(14, 4, 20, 1, '#e8604a'); r(28, 1, 6, 4, '#2a2a30'); r(20, 6, 3, 3, '#cfe8ef'); r(25, 6, 3, 3, '#cfe8ef'); r(8, 6, 6, 6, '#2d63b3'); r(8, 6, 6, 1, '#5a86d8'); E(16, 13, 2, 2, '#2a2a30'); E(32, 13, 2, 2, '#2a2a30'); E(10, 13, 2, 2, '#2a2a30'); p(30, 0, '#e8e8ee'); p(31, -1, '#e8e8ee'); }, null);
  /* Scheune: Eselbox (5 Bilder: Ohr, Ohr, Blinzeln, Muffeln), Hühnerkiste, Wagenrad, Heugabeln, Eule, Sackstapel */
  const box = (r, p, E) => { r(0, 14, 48, 42, '#6a3e22'); for (let i = 0; i < 48; i += 6) { r(i, 14, 1, 42, '#3a2012'); r(i + 1, 14, 1, 42, '#8a5a34'); } r(0, 14, 48, 3, '#4a2812'); r(0, 14, 48, 1, '#9a6438'); r(0, 54, 48, 2, '#2a1a10'); r(0, 8, 3, 48, '#8a5a34'); r(45, 8, 3, 48, '#8a5a34'); r(0, 8, 48, 8, '#8a5a34'); r(0, 8, 48, 1, '#b8803f'); r(2, 40, 44, 14, '#c8a040'); for (let k = 0; k < 20; k++) r(3 + (k * 9) % 40, 42 + (k % 5) * 2, 4, 1, '#e8cc6a'); };
  [0, 1, 2, 3].forEach(f => F('be' + f, 48, 58, (r, p, E, x, y) => {
    box(r, p, E); // 4.5: Eselkopf in passender Größe (halb so hoch wie vorher), schaut über die Halbtür
    r(8, 17, 32, 33, '#3a2c22');                                   // dunkler Stall dahinter
    r(14, 24, 20, 26, '#7e746a'); r(14, 24, 3, 26, '#6a6158');     // Hals und Schulter
    const ear = f === 1 ? 1 : 0, ear2 = f === 3 ? 1 : 0;
    lin(r, 18, 27, 15 + ear, 17 + ear, '#9a8f84'); lin(r, 19, 27, 16 + ear, 17 + ear, '#9a8f84'); lin(r, 20, 27, 17 + ear, 18 + ear, '#8a7e72'); p(16 + ear, 18 + ear, '#d8b8a8'); p(17 + ear, 20 + ear, '#d8b8a8');
    lin(r, 30, 27, 33, 17 + ear2, '#9a8f84'); lin(r, 29, 27, 32, 17 + ear2, '#9a8f84'); lin(r, 28, 27, 31, 18 + ear2, '#8a7e72'); p(32, 18 + ear2, '#d8b8a8'); p(31, 20 + ear2, '#d8b8a8');
    E(24, 33, 8, 9, '#a89c90'); E(23, 31, 5.5, 6, '#b8ac9e'); r(20, 24, 8, 3, '#4a4038'); r(21, 22, 6, 3, '#3a3028');   // Kopf, Stirn, Mähne
    E(24, 42, 5.5, 4, '#e8e0d2'); E(24, 43, 3.5, 2.4, '#d8b8a0'); p(21, 43, '#4a3a34'); p(26, 43, '#4a3a34');             // Maul, Nüstern
    if (f === 2) { r(18, 32, 3, 1, '#1a1a1a'); r(27, 32, 3, 1, '#1a1a1a'); } else { r(18, 31, 3, 2, '#1a1a1a'); r(27, 31, 3, 2, '#1a1a1a'); p(18, 31, '#ffffff'); p(27, 31, '#ffffff'); }
    if (f === 3) { r(22, 45, 4, 1, '#6a4a3a'); }
    r(0, 8, 48, 8, '#8a5a34'); r(0, 8, 48, 1, '#b8803f'); r(0, 15, 48, 1, '#4a2e18');
    r(20, 44, 4, 2, '#e8cc6a'); r(26, 46, 3, 1, '#c8a040');   // Heuhalme am Maul
    r(0, 50, 48, 8, '#6a3e22'); for (let i = 0; i < 48; i += 6) { r(i, 50, 1, 8, '#3a2012'); r(i + 1, 50, 1, 8, '#8a5a34'); } r(0, 50, 48, 2, '#4a2812'); r(0, 56, 48, 2, '#2a1a10'); r(18, 52, 3, 3, '#6a6e7a'); r(18, 52, 3, 1, '#9aa0ac'); r(30, 52, 3, 3, '#6a6e7a');
    r(8, 9, 32, 7, '#e8d8b0'); r(8, 9, 32, 1, '#fff4d8'); r(8, 15, 32, 1, '#b8a070'); A.drawText(g, 'ESEL', x + 24 - (A.textWidth('ESEL') >> 1), y + 10, '#4a2e18');   // Namensschild
  }));
  /* Pferdebox (Lucero ist auf dem Koppel): gleiche Bauart wie die Eselbox, aber breiter und höher, leer mit Halfter, Eimer und Heu */
  F('bp', 56, 58, (r, p, E, x, y) => {
    const W2 = 56; r(0, 14, W2, 42, '#6a3e22'); for (let i = 0; i < W2; i += 6) { r(i, 14, 1, 42, '#3a2012'); r(i + 1, 14, 1, 42, '#8a5a34'); }
    r(0, 14, W2, 3, '#4a2812'); r(0, 8, 3, 48, '#8a5a34'); r(W2 - 3, 8, 3, 48, '#8a5a34');
    r(3, 17, W2 - 6, 33, '#3a2c22'); for (let i = 5; i < W2 - 3; i += 6) { r(i, 17, 1, 33, '#2a1e16'); }
    r(3, 38, W2 - 6, 12, '#c8a040'); for (let k = 0; k < 26; k++) r(4 + (k * 11) % 46, 38 + (k % 5) * 2, 5, 1, '#e8cc6a'); for (let k = 0; k < 9; k++) r(5 + (k * 7) % 44, 36 + (k % 3), 1, 3, '#e0bc58');
    r(40, 22, 2, 2, '#2a2018'); lin(r, 41, 24, 41, 31, '#8a5a34'); lin(r, 41, 31, 37, 36, '#8a5a34'); r(35, 35, 6, 2, '#6e4425'); r(35, 35, 1, 5, '#6e4425'); r(40, 35, 1, 5, '#6e4425');   // Halfter an der Wand
    r(9, 41, 9, 8, '#5a6474'); r(9, 41, 9, 1, '#9aa0ac'); r(9, 48, 9, 1, '#3a4254'); r(10, 42, 7, 2, '#5a86b0');   // Wassereimer
    r(0, 8, W2, 8, '#8a5a34'); r(0, 8, W2, 1, '#b8803f'); r(0, 15, W2, 1, '#4a2e18');
    r(0, 50, W2, 8, '#6a3e22'); for (let i = 0; i < W2; i += 6) { r(i, 50, 1, 8, '#3a2012'); r(i + 1, 50, 1, 8, '#8a5a34'); } r(0, 50, W2, 2, '#4a2812'); r(0, 56, W2, 2, '#2a1a10'); r(22, 52, 3, 3, '#6a6e7a'); r(22, 52, 3, 1, '#9aa0ac'); r(34, 52, 3, 3, '#6a6e7a');
    r(10, 9, 36, 7, '#e8d8b0'); r(10, 9, 36, 1, '#fff4d8'); r(10, 15, 36, 1, '#b8a070'); A.drawText(g, 'LUCERO', x + 28 - (A.textWidth('LUCERO') >> 1), y + 10, '#4a2e18');   // Namensschild
  });
  [0, 1, 2].forEach(f => F('hh' + f, 38, 26, (r, p, E) => {
    r(0, 12, 38, 12, '#8a5a34'); r(0, 12, 38, 2, '#b8803f'); for (let i = 4; i < 36; i += 8) r(i, 14, 1, 10, '#5e3a20'); r(0, 22, 38, 2, '#4a2e18'); for (let k = 0; k < 30; k++) r(1 + (k * 5) % 34, 9 + (k % 4), 4, 1, '#e8cc6a');
    [[9, 0], [25, 1]].forEach(([x, i]) => { const bob = (f + i) % 3 === 0 ? 1 : 0; E(x, 9, 7, 5, i ? '#e8d8b8' : '#c87a3a'); E(x - 1, 8, 5, 3, i ? '#f6ecd0' : '#e0985a'); r(x - 8, 4 + bob, 3, 3, i ? '#e8d8b8' : '#c87a3a'); r(x - 8, 3 + bob, 2, 2, '#d4302a'); p(x - 9, 5 + bob, '#e8902a'); p(x - 7, 4 + bob, '#1a1a1a'); r(x + 5, 5, 2, 4, i ? '#c8b898' : '#8a4a1a'); }); E(34, 10, 2.2, 2.8, '#f0e0c0'); p(33, 8, '#ffffff'); E(17, 11, 2, 2.4, '#f0e0c0');
  }));
  F('wagenrad', 26, 30, (r, p, E) => { E(13, 15, 12, 12, '#4a2e1a'); E(13, 15, 10.6, 10.6, '#9a6438'); E(13, 15, 8.4, 8.4, '#4a2e18'); E(13, 15, 3.4, 3.4, '#9a6438'); E(13, 15, 1.4, 1.4, '#3a2418'); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; lin(r, 13 + Math.cos(a) * 3, 15 + Math.sin(a) * 3, 13 + Math.cos(a) * 9, 15 + Math.sin(a) * 9, '#8a5a34'); } r(18, 22, 7, 8, '#6a3e22'); });
  F('heugabeln', 22, 40, (r, p) => { [[4, 0], [11, 1], [17, 2]].forEach(([x, i]) => { r(x, 6, 2, 32, i === 1 ? '#8a5a34' : '#9a6438'); r(x, 6, 1, 32, '#b8803f'); r(x - 2, 0 + i, 6, 2, '#8a90a0'); for (let k = 0; k < 3; k++) r(x - 2 + k * 2, 0 + i - 0, 1, 7 - i, '#aab0bd'); }); r(0, 38, 22, 2, '#4a2e1a'); });
  [0, 1].forEach(f => F('eu' + f, 18, 20, (r, p, E) => { E(9, 12, 6, 7, '#8a6a4a'); E(9, 11, 5, 6, '#a8845a'); E(9, 14, 3.6, 4, '#e0c898'); for (let k = 0; k < 3; k++) { p(7 + k * 2, 13 + k % 2, '#8a6a4a'); p(8 + k, 16, '#8a6a4a'); } r(4, 4, 3, 4, '#8a6a4a'); r(12, 4, 3, 4, '#8a6a4a'); E(6, 9, 3.4, 3.4, '#f0e8d0'); E(12, 9, 3.4, 3.4, '#f0e8d0'); f ? (r(5, 9, 3, 1, '#4a3a2a'), r(11, 9, 3, 1, '#4a3a2a')) : (E(6, 9, 1.6, 1.6, '#e8a020'), E(12, 9, 1.6, 1.6, '#e8a020'), p(6, 9, '#1a1a1a'), p(12, 9, '#1a1a1a')); r(8, 10, 3, 2, '#e8902a'); r(5, 17, 8, 3, '#6a4a2a'); }));
  F('sackstapel', 40, 32, (r, p, E) => { [[2, 18, 18], [20, 18, 18], [11, 6, 18]].forEach(([x, y, w], i) => { E(x + w / 2, y + 10, w / 2, 7, '#a89060'); E(x + w / 2, y + 8, w / 2 - 1, 6, '#c8b078'); r(x + w / 2 - 3, y - 1, 6, 4, '#c8b078'); r(x + w / 2 - 4, y + 1, 8, 1, '#8a7040'); r(x + w / 2 - 2, y + 1, 4, 1, '#6a4a28'); for (let k = 0; k < 6; k++) p(x + 3 + k * 2, y + 6 + (k % 3) * 2, '#a89060'); }); r(5, 24, 6, 3, '#c8432e'); r(26, 24, 7, 3, '#2d63b3'); });
  F('futterkiste', 28, 22, (r, p, E) => { holz(r, 0, 8, 28, 12, '#8a5a34'); for (let i = 4; i < 26; i += 6) r(i, 10, 1, 10, '#5e3a20'); r(0, 8, 28, 2, '#b8803f'); for (let k = 0; k < 14; k++) E(2 + k * 2, 6 - (k % 3), 1.6, 1.4, ['#e8cc6a', '#c8a040', '#a88028'][k % 3]); r(0, 20, 28, 2, '#4a2e1a'); r(10, 12, 8, 5, '#f6f0e0'); });
  F('teppichrolle', 24, 14, (r, p, E) => { E(12, 8, 11, 5, '#a8392c'); E(12, 7, 10, 4, '#c8432e'); r(2, 6, 18, 2, '#e9c46a'); E(20, 7, 3, 3.6, '#e0b878'); E(20, 7, 1.6, 2, '#a8392c'); p(5, 4, '#fff7e8'); r(4, 10, 16, 1, '#8a2a20'); });
  F('melkschemel', 14, 14, (r, p, E) => { E(7, 5, 6, 2.6, '#c89860'); r(1, 5, 12, 2, '#8a5a34'); r(2, 7, 2, 6, '#6e4425'); r(10, 7, 2, 6, '#6e4425'); r(6, 7, 2, 4, '#6e4425'); });
  return { canvas: c, frames };
}

/* ---------- Wandschmuck (A.DEKO, wie in grafik-29.js): g = Wandfläche, x = Mitte in px ---------- */
const D = A.DEKO || (A.DEKO = {});
Object.assign(D, {
  u41_jamon(g, x) { const P = pen(g, x - 26, 8), r = P.r, p = P.p; r(0, 0, 52, 3, '#5e3a20'); r(0, 0, 52, 1, '#8a5a34'); [[8, 17, 11], [26, 12, 9], [42, 16, 10]].forEach(([a, h, w], i) => { r(a, 3, 1, 4, '#c8a870'); if (i === 1) { ell(g, x - 26 + a + 1, 8 + 3 + h, 6, h, '#7a2a1e', 0, 0); ell(g, x - 26 + a, 8 + 3 + h - 2, 5, h - 3, '#b8483a', 0, 0); r(a - 1, 3, 3, 3, '#e8dcc0'); r(a - 1, 6 + h * 1.6, 3, 4, '#2a2018'); } else { for (let k = 0; k < 4; k++) { ell(g, x - 26 + a, 8 + 9 + k * 5, 2.4, 2.8, k % 2 ? '#a8392c' : '#c8503a', 0, 0); } r(a, 3, 1, 22, '#c8a870'); } }); r(2, 3, 2, 8, '#e8d8b0'); for (let k = 0; k < 5; k++) { P.p(1, 4 + k, '#f0e8c8'); } },
  u41_chilis(g, x) { const P = pen(g, x - 12, 6), r = P.r; r(5, 0, 2, 3, '#6a4426'); r(6, 0, 12, 1, '#c8a870'); for (let k = 0; k < 9; k++) { const col = k % 3 ? '#c8243a' : '#e8402a', yy = 2 + k * 3, xx = 6 + (k % 2) * 2; ell(g, x - 12 + xx, 6 + yy, 3, 2, col, 0, 0); r(xx + 2, yy + 4, 2, 2, '#3f8a3a'); P.p(xx - 1, yy + 3, '#ff8a7a'); } r(14, 0, 1, 5, '#c8a870'); for (let k = 0; k < 5; k++) { ell(g, x - 12 + 14, 6 + 5 + k * 4, 2.4, 2.2, '#f3ead2', 0, 0); P.p(13, 9 + k * 4, '#fffaf0'); } },
  u41_tellerreihe(g, x) { const P = pen(g, x - 30, 12), r = P.r; r(0, 14, 60, 3, '#8a5a34'); r(0, 14, 60, 1, '#c89860'); r(0, 17, 60, 1, '#4a2e1a'); for (let i = 0; i < 7; i++) { const cx = 5 + i * 8.4; ell(g, x - 30 + cx, 12 + 7, 5, 6, '#f6f2ea', 0, 0); ell(g, x - 30 + cx, 12 + 7, 4, 5, i % 2 ? '#e8e4dc' : '#ffffff', 0, 0); ell(g, x - 30 + cx, 12 + 7, 3, 3.6, i % 3 === 0 ? '#2d63b3' : i % 3 === 1 ? '#c8432e' : '#3f8a5a', 0, 0); ell(g, x - 30 + cx, 12 + 7, 1.4, 1.6, '#f6f2ea', 0, 0); r(cx - 4, 16, 8, 1, '#c8c0aa'); } r(54, 10, 5, 4, '#2d63b3'); r(55, 8, 3, 2, '#2d63b3'); r(0, 8, 1, 6, '#6e4425'); },
  u41_garderobe(g, x) { const P = pen(g, x - 20, 8), r = P.r; r(0, 0, 40, 4, '#8a5a34'); r(0, 0, 40, 1, '#b8803f'); r(0, 3, 40, 1, '#4a2e1a'); [[6, '#e0b858'], [18, '#5a7a58'], [30, '#a8392c']].forEach(([a, c], i) => { r(a, 4, 3, 3, '#3a3b44'); r(a + 1, 6, 1, 2, '#3a3b44'); }); r(1, 4, 11, 2, '#e0b858'); ell(g, x - 20 + 6, 8 + 6, 7, 2.4, '#d8b060', 0, 0); ell(g, x - 20 + 6, 8 + 5, 3.6, 3, '#e8c878', 0, 0); r(3, 7, 7, 1, '#c8432e'); r(14, 7, 10, 22, '#5a7a58'); r(14, 7, 10, 1, '#7a9a78'); r(14, 7, 2, 22, '#7a9a78'); r(22, 7, 2, 22, '#3a5a38'); r(16, 12, 6, 6, '#4a6a48'); r(17, 13, 1, 5, '#c9a03a'); r(26, 7, 8, 18, '#a8392c'); r(26, 7, 1, 18, '#c8503a'); r(33, 7, 1, 18, '#7a2a20'); r(24, 4, 12, 3, '#e8d8a0'); r(35, 6, 2, 14, '#e8d8a0'); },
  u41_radio(g, x) { const P = pen(g, x - 16, 14), r = P.r; r(0, 10, 32, 3, '#8a5a34'); r(0, 10, 32, 1, '#c89860'); r(3, 0, 16, 10, '#8a5a34'); r(3, 0, 16, 1, '#b8803f'); r(4, 1, 8, 8, '#4a3a28'); for (let k = 0; k < 4; k++) r(5, 2 + k * 2, 6, 1, '#2a2018'); r(13, 2, 5, 4, '#e8d8a0'); r(14, 3, 3, 1, '#a8392c'); r(14, 7, 1, 1, '#e9c46a'); r(17, 7, 1, 1, '#e9c46a'); ell(g, x - 16 + 26, 14 + 5, 3, 5, '#f6f0e0', 0, 0); r(24, 3, 5, 1, '#ffd060'); r(25, 1, 2, 2, '#ffd060'); P.p(25, 0, '#ffffff'); r(22, 8, 8, 2, '#c8432e'); },
  u41_dino(g, x) { const P = pen(g, x - 13, 8), r = P.r; r(0, 0, 26, 32, '#fff7e8'); r(0, 0, 26, 1, '#ffffff'); r(0, 31, 26, 1, '#d8ccae'); r(0, 0, 26, 4, '#e8b02a'); r(2, 8, 22, 20, '#7ac8f0'); r(2, 20, 22, 8, '#6aa04c'); ell(g, x - 13 + 12, 8 + 20, 9, 5, '#4f9a44', 0, 0); ell(g, x - 13 + 9, 8 + 19, 5, 4, '#6ac05a', 0, 0); r(4, 15, 12, 6, '#4f9a44'); r(14, 11, 7, 5, '#4f9a44'); r(18, 12, 1, 1, '#1a1a1a'); r(20, 14, 2, 1, '#e8f0e0'); for (let k = 0; k < 4; k++) { r(6 + k * 3, 13 - (k % 2), 2, 2, '#d4302a'); } r(3, 19, 4, 2, '#3f8a3a'); r(8, 21, 2, 3, '#3f8a3a'); r(13, 21, 2, 3, '#3f8a3a'); ell(g, x - 13 + 22, 8 + 12, 2.6, 2.6, '#ffd23f', 0, 0); r(6, 3, 14, 1, '#fffaf0'); },
  u41_wimpel(g, x) { const P = pen(g, x - 36, 6), r = P.r, cols = ['#c8432e', '#e9c46a', '#2d63b3', '#3f8a5a', '#d4602a', '#ff8fb1']; for (let i = 0; i < 72; i++) { const y = Math.round(Math.sin(i / 72 * Math.PI) * 5); r(i, y, 1, 1, '#4a3a2a'); } for (let k = 0; k < 8; k++) { const i = 6 + k * 8, y = Math.round(Math.sin(i / 72 * Math.PI) * 5) + 1; for (let j = 0; j < 7; j++) r(i - 3 + (j >> 1), y + j, 7 - j, 1, cols[k % cols.length]); r(i - 3, y, 7, 1, sh(cols[k % cols.length], 28)); } },
  u41_landkarte(g, x) { const P = pen(g, x - 21, 8), r = P.r; r(0, 0, 42, 32, '#6e4425'); r(0, 0, 42, 1, '#b8803f'); r(2, 2, 38, 28, '#e0d0a0'); for (let j = 0; j < 28; j++) for (let i = 0; i < 38; i++) { const t = hash(i, j, 441); const land = i > 4 && i < 34 && j > 3 && j < 24 && ((i - 19) * (i - 19) / 150 + (j - 14) * (j - 14) / 60 < 1); P.p(2 + i, 2 + j, land ? (t < 0.14 ? '#a8b070' : '#c8c890') : (t < 0.1 ? '#6a9ab8' : '#8ab8d0')); } [[12, 12], [20, 17], [27, 10], [16, 20]].forEach(([a, b], i) => { r(2 + a, 2 + b, 2, 2, '#d4302a'); P.p(2 + a, 1 + b, '#ff8a7a'); }); for (let k = 0; k < 13; k++) P.p(14 + k, 14 + Math.round(Math.sin(k * 0.5) * 3), '#a8392c'); r(32, 24, 6, 4, '#fff7e8'); P.p(34, 25, '#2d63b3'); },
  u41_brett(g, x) { const P = pen(g, x - 24, 14), r = P.r; r(0, 13, 48, 3, '#8a5a34'); r(0, 13, 48, 1, '#c89860'); r(0, 16, 48, 1, '#4a2e1a'); r(4, 16, 2, 4, '#6e4425'); r(42, 16, 2, 4, '#6e4425'); r(3, 8, 20, 5, '#2d63b3'); r(3, 8, 20, 1, '#5a86d8'); r(6, 5, 6, 3, '#2d63b3'); r(14, 6, 6, 2, '#cfe8ef'); ell(g, x - 24 + 7, 14 + 12, 2, 2, '#2a2a30', 0, 0); ell(g, x - 24 + 18, 14 + 12, 2, 2, '#2a2a30', 0, 0); r(26, 9, 10, 4, '#d4302a'); r(28, 7, 6, 2, '#a8202a'); r(28, 8, 2, 1, '#cfe8ef'); ell(g, x - 24 + 28, 14 + 12, 1.6, 1.6, '#2a2a30', 0, 0); ell(g, x - 24 + 34, 14 + 12, 1.6, 1.6, '#2a2a30', 0, 0); r(39, 6, 6, 7, '#e9c46a'); r(40, 7, 4, 3, '#fff0a0'); r(39, 5, 6, 1, '#c9a03a'); r(41, 3, 2, 2, '#c9a03a'); },
  u41_fotoleine(g, x) { const P = pen(g, x - 28, 8), r = P.r; for (let i = 0; i < 56; i++) r(i, Math.round(Math.sin(i / 56 * Math.PI) * 4), 1, 1, '#6a5a44'); [[6, '#bfe6f8', '#8ec96a'], [18, '#ffd9b0', '#d4602a'], [30, '#cde8c0', '#2d63b3'], [42, '#f0d8e8', '#c8327a']].forEach(([a, c, d], i) => { const y = Math.round(Math.sin(a / 56 * Math.PI) * 4) + 1; r(a - 1, y, 2, 2, '#9a6438'); r(a - 4, y + 2, 9, 11, '#fff7e8'); r(a - 3, y + 3, 7, 7, c); r(a - 3, y + 8, 7, 2, d); ell(g, x - 28 + a, 8 + y + 6, 1.6, 1.6, '#e8b890', 0, 0); }); },
  u41_heuboden(g, x) { const P = pen(g, x - 66, 0), r = P.r, W2 = 132; r(0, 0, W2, 22, '#3a2012'); for (let i = 0; i < W2; i += 7) { r(i, 0, 1, 22, '#2a1608'); r(i + 1, 0, 1, 22, '#5a3418'); } for (let k = 0; k < 120; k++) { const a = Math.floor(hash(k, 1, 451) * W2), b = Math.floor(hash(k, 2, 451) * 14); r(a, b, 3 + (k % 3), 1, ['#f0d278', '#e0bc58', '#c8a040', '#a88028'][k % 4]); } for (let k = 0; k < 40; k++) { const a = Math.floor(hash(k, 3, 451) * W2), l = 3 + Math.floor(hash(k, 4, 451) * 8); r(a, 14, 1, l, '#e0bc58'); } r(0, 18, W2, 4, '#8a5a34'); r(0, 18, W2, 1, '#c89860'); r(0, 21, W2, 1, '#2a1608'); for (let i = 4; i < W2; i += 12) { r(i, 12, 3, 10, '#6e4425'); } r(0, 12, W2, 2, '#6e4425'); r(0, 12, W2, 1, '#9a6438'); },
  u41_lampe(g, x) { const P = pen(g, x - 6, 6), r = P.r; r(5, 0, 1, 8, '#2a2a30'); r(2, 8, 7, 2, '#2a2a30'); r(3, 10, 5, 8, '#ffe9a0'); r(3, 10, 2, 8, '#fff7d0'); r(2, 18, 7, 2, '#2a2a30'); r(5, 20, 1, 2, '#2a2a30'); g.fillStyle = 'rgba(255,220,140,0.10)'; for (let y = 0; y < 34; y++) { const w = 4 + y * 0.8; g.fillRect(x - w, 6 + 14 + y * 0.8, w * 2, 1); } },
  u41_sattelwand(g, x) { const P = pen(g, x - 24, 8), r = P.r; r(0, 0, 48, 3, '#5e3a20'); [[4, '#8a5a34', '#c89860'], [26, '#6e3e22', '#a8703c']].forEach(([a, c, d]) => { r(a + 2, 3, 3, 4, '#2a2018'); ell(g, x - 24 + a + 10, 8 + 14, 10, 7, c, 0, 0); ell(g, x - 24 + a + 9, 8 + 12, 7, 4, d, 0, 0); r(a, 17, 4, 12, c); r(a + 16, 17, 4, 12, c); r(a + 3, 26, 2, 2, '#9aa0ac'); r(a + 15, 26, 2, 2, '#9aa0ac'); }); lin(P.r, 20, 4, 22, 24, '#2a2018'); r(21, 24, 3, 4, '#9aa0ac'); r(44, 4, 2, 22, '#3a2418'); r(42, 24, 6, 3, '#9aa0ac'); },
  u41_spinnweb(g, x) { const P = pen(g, x, 8); for (let k = 0; k < 5; k++) lin(P.r, 0, 0, 14 - k * 3, k * 4 + 2, 'rgba(240,240,250,0.55)'); for (let k = 1; k < 5; k++) { for (let a = 0; a < 5; a++) P.p(Math.round(k * 3 * Math.cos(a * 0.4)), Math.round(k * 3.4 * Math.sin(a * 0.4 + 0.2)), 'rgba(240,240,250,0.5)'); } }
});
if (A.BODEN29) Object.assign(A.BODEN29, {
  u41_krimskrams(g, x, y, w, h) { const P = pen(g, x, y); [[0, 4, '#e8424a', 5, 5], [8, 6, '#ffd23f', 5, 5], [4, 0, '#3f86d8', 5, 5], [20, 4, '#62c370', 9, 3], [34, 1, '#fff7e8', 8, 6], [26, 8, '#d4602a', 3, 3]].forEach(([a, b, c, ww, hh]) => { P.r(a + 1, b + hh, ww, 1, 'rgba(50,25,10,0.25)'); P.r(a, b, ww, hh, c); P.r(a, b, ww, 1, sh(c, 36)); }); P.r(36, 3, 3, 1, '#2d63b3'); P.r(37, 4, 1, 1, '#d4302a'); },
  u41_lichtbalken(g, x, y, w, h) { for (let k = 0; k < 3; k++) { const x0 = x + k * Math.round(w / 3); g.fillStyle = 'rgba(255,240,180,0.13)'; g.beginPath(); g.moveTo(x0 + 8, y); g.lineTo(x0 + 22, y); g.lineTo(x0 + 22 - Math.round(h * 0.5), y + h); g.lineTo(x0 + 8 - Math.round(h * 0.5), y + h); g.closePath(); g.fill(); } },
  u41_kacheln(g, x, y, w, h) { for (let k = 0; k < w * h / 60; k++) { const a = Math.floor(hash(k, x, 461) * w), b = Math.floor(hash(k, y, 462) * h), P = pen(g, x + a, y + b); P.p(0, 0, '#b8604a'); P.p(1, 0, '#e0906a'); P.r(0, 1, 2, 1, '#9a4a38'); } }
});
Gr.atlasInnen = atlas;
const wrap = A.u3Texturen;
A.u3Texturen = function (scene) {
  const tx = scene.textures;
  if (!AUS) { try { if (!tx.exists('u3gi')) { const at = atlas(), t = tx.addCanvas('u3gi', at.canvas); at.frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h)); } } catch (e) { console.warn('Granja 4.1 · Atlas innen', e); } }
  return wrap ? wrap.apply(this, arguments) : undefined;
};
})();
