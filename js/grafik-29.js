/* =====================================================================
   LX.Art (Teil 13, neu in 2.9) – „Räume mit Sinn, Welt zum Entdecken“
   Neue Möbel und Außen-Requisiten (Atlas „f29“), Wandschmuck (A.DEKO k29_*), Bodendetails (R.boden29 /
   Karte.decals29), Treppenhaus, Dachterrasse und organische Grasflächen (A.grasKacheln).
   Nur Zeichnungen und Objekttypen. Wo etwas steht, regelt js/welt-29.js.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Art || !LX.Art.cv) return;
const A = LX.Art, { cv, pen, outline, ell, hash } = A;
const sh = (h, a) => A.shade(h, a);
const T = 16, OUT = '#3a2620', GOUT = '#27461f';

/* ---------- Objekttypen (Kollision [dx, dy, w, h] relativ zur Unterkante-Mitte) ---------- */
const F29 = (frame, coll, extra) => Object.assign({ tex: 'f29', frame, coll }, extra || {});
const AN = (names, every, coll, extra) => Object.assign({ tex: 'f29', frame: names[0], frames: names.length, names, every, coll }, extra || {});
LX.TYPES_EXTRA = Object.assign(LX.TYPES_EXTRA || {}, {
  treppe29: F29('treppe29', [-24, -68, 48, 62]),
  us1: F29('us1', [-8, -8, 16, 7]), us2: F29('us2', [-10, -8, 20, 7]), us3: F29('us3', [-10, -8, 20, 7]), us4: F29('us4', [-8, -8, 16, 7]), us5: F29('us5', [-10, -8, 20, 7]),
  bank29: F29('bank29', [-14, -8, 28, 7]), seitsessel: F29('seitsessel', [-8, -9, 16, 8]), badregal: F29('badregal', [-8, -7, 16, 6]),
  zitrone29: F29('zitrone', [-5, -5, 10, 4], { sw: 7 }), pergola: F29('pergola', [[-46, -5, 5, 4], [41, -5, 5, 4]]), fernrohr: F29('fernrohr', [-5, -4, 10, 3]),
  kraeuter: F29('kraeuter', [-15, -6, 30, 5]), kissen29: F29('kissen29', null),
  lavendel: F29('lavendel', null), blumen29: F29('blumen29', null), farn: F29('farn', null),
  tomaten: F29('tomaten', [-5, -5, 10, 4]), salat: F29('salat', null), kuerbis: F29('kuerbis', [-5, -5, 10, 4]),
  scheuche: F29('scheuche', [-3, -4, 6, 3], { sw: 7 }), bogen: F29('bogen', [[-23, -9, 11, 8], [12, -9, 11, 8]], { sw: 0 }), saeule: F29('saeule', [-6, -6, 12, 5], { sw: 7 }),
  steinmann: F29('steinmann', [-5, -4, 10, 3], { sw: 6 }), leiter: F29('leiter', [-5, -4, 10, 3]), vogelhaus: F29('vogelhaus', [-3, -3, 6, 2], { sw: 5 }),
  blumenfass: F29('blumenfass', [-7, -7, 14, 6], { sw: 8 }), kruege: F29('kruege', [-12, -6, 24, 5], { sw: 12 }), angel: F29('angel', null),
  zelt: F29('zelt', [-18, -14, 36, 13], { sw: 20 }), lagerfeuer: AN(['feuer0', 'feuer1'], 210, [-7, -6, 14, 5]), windrad: AN(['wind0', 'wind1'], 170, [-3, -3, 6, 2]),
  obstkiste: F29('obstkiste', [-8, -8, 16, 7], { sw: 9 }), steg: F29('steg', null, { flach: true }), glitzer: AN(['glitzer0', 'glitzer1', 'glitzer2', 'glitzer1'], 190, null)
});

/* ---------- Atlas „f29“ ---------- */
function atlas() {
  const W = 512, { c, g } = cv(W, 384), frames = []; let cx = 0, cy = 0, rowH = 0;
  const F = (n, w, h, fn, ol = OUT) => { if (cx + w > W) { cx = 0; cy += rowH + 1; rowH = 0; } const x = cx, y = cy, P = pen(g, x, y);
    const E = (ex, ey, rx, ry, col) => ell(g, ex, ey, rx, ry, col, x, y); fn(P.r, P.p, E, x, y); if (ol) outline(g, x, y, w, h, ol); frames.push([n, x, y, w, h]); cx += w + 1; rowH = Math.max(rowH, h); };
  const holz = (r, x, y, w, h, b) => { r(x, y, w, h, b); r(x, y, w, 1, sh(b, 28)); r(x, y + h - 1, w, 1, sh(b, -32)); };

  /* Treppe nach oben: Durchbruch in der Wand (oben), Stufen mit rotem Läufer in den Raum, Geländer links */
  F('treppe29', 52, 104, (r, p) => {
    // Durchbruch mit Bogen und Rahmen
    for (let y = 2; y < 40; y++) { const k = y < 12 ? Math.round(12 - Math.sqrt(Math.max(0, 144 - (12 - y) * (12 - y)))) : 0; r(4 + k, y, 46 - k * 2, 1, '#6e4425'); if (y > 4) r(8 + k, y, 38 - k * 2, 1, y < 18 ? '#2b1a14' : '#3d251a'); }
    r(18, 7, 14, 13, '#ffd98a'); r(20, 9, 10, 11, '#fff0bd'); r(24, 7, 2, 13, '#b8783f'); r(18, 13, 14, 1, '#b8783f');   // Fenster im Obergeschoss
    // Stufen im Durchbruch: nach oben schmaler und dunkler
    for (let i = 0; i < 4; i++) { const y = 20 + i * 5, w = 22 + i * 5, x = 27 - (w >> 1), t = ['#7a4b29', '#8a5a34', '#9a6438', '#a86b36'][i];
      r(x, y, w, 2, sh(t, 30)); r(x, y + 2, w, 3, sh(t, -24)); r(27 - 4 - i, y, 8 + i * 2, 2, '#a8392c'); r(27 - 4 - i, y + 2, 8 + i * 2, 3, '#7e2a22'); }
    // Stufen im Raum
    for (let i = 0; i < 8; i++) { const y = 40 + i * 8, w = 40 + (i > 5 ? 2 : 0), x = 9;
      r(x, y, w, 4, i % 2 ? '#c08a4f' : '#cc9659'); r(x, y, w, 1, '#e6b77c'); r(x, y + 4, w, 4, '#8a5a34'); r(x, y + 7, w, 1, '#5e3a20');
      r(20, y, 16, 4, '#c8432e'); r(20, y + 4, 16, 4, '#97301f'); r(20, y, 1, 8, '#e9c46a'); r(35, y, 1, 8, '#e9c46a'); r(19, y + 4, 18, 1, '#e9c46a'); }
    // Wange rechts
    r(47, 40, 4, 62, '#6e4425'); r(47, 40, 1, 62, '#9a6438');
    // Geländer links: Pfosten und Handlauf
    for (let i = 0; i < 6; i++) { const y = 38 + i * 11; r(4, y - 10, 2, 14, '#8a5a34'); p(4, y - 10, '#b07a4c'); }
    r(2, 22, 5, 74, '#5e3a20'); r(3, 22, 1, 74, '#b07a4c'); for (let y = 30; y < 94; y += 8) r(2, y, 5, 3, '#7a4b29');
    r(1, 90, 8, 13, '#6e4425'); r(2, 90, 2, 12, '#9a6438'); r(0, 87, 10, 4, '#c9a03a'); p(3, 88, '#ffe39a');
  });

  /* Küchenzeile: Unterschränke, gleiche Höhe wie Theke und Spüle */
  const unter = (n, w, deko) => F(n, w, 26, (r, p, E) => { holz(r, 0, 9, w, 16, '#b8783f'); r(0, 7, w, 3, '#e6e0d4'); r(0, 7, w, 1, '#ffffff'); r(2, 12, w - 4, 4, '#a86b36'); r(2, 18, w - 4, 5, '#a86b36'); r((w >> 1) - 1, 13, 3, 1, '#e9b941'); r((w >> 1) - 1, 20, 3, 1, '#e9b941'); r(1, 25, w - 2, 1, '#5e3a20'); deko(r, p, E); }, OUT);
  unter('us1', 16, (r, p) => { r(3, 1, 4, 6, '#e9c46a'); r(3, 1, 4, 1, '#8a5a34'); r(9, 2, 4, 5, '#d4603a'); r(9, 2, 4, 1, '#8a5a34'); p(4, 3, '#ffffff'); });
  unter('us2', 20, (r, p, E) => { E(7, 4, 4, 3, '#2d63b3'); r(4, 1, 6, 1, '#1f4a8a'); r(10, 3, 3, 1, '#2d63b3'); p(5, 3, '#9fd3f2'); r(14, 3, 4, 4, '#ffffff'); r(15, 4, 2, 1, '#6e4425'); });
  unter('us3', 20, (r, p, E) => { E(10, 6, 8, 2, '#8a5a34'); E(7, 4, 3, 2.5, '#f6a23a'); E(12, 4, 3, 2.5, '#e8424a'); E(10, 2, 2.5, 2, '#f2d43a'); p(15, 3, '#62c370'); p(10, 0, '#4f9a3c'); });
  unter('us4', 16, (r) => { r(2, 1, 6, 6, '#7a4b29'); r(3, 0, 1, 3, '#d8dbe0'); r(5, 0, 1, 3, '#d8dbe0'); r(10, 3, 4, 4, '#62c370'); r(11, 1, 2, 2, '#3f8f3c'); });
  unter('us5', 20, (r) => { r(2, 6, 15, 1, '#8a8f99'); [3, 6, 9].forEach(x => { r(x, 1, 2, 5, '#ffffff'); r(x, 2, 2, 1, '#2d63b3'); }); r(13, 3, 3, 3, '#9fd3f2'); });

  F('bank29', 30, 18, (r, p) => { holz(r, 1, 9, 28, 4, '#8a5a34'); r(3, 13, 2, 4, '#5e3a20'); r(25, 13, 2, 4, '#5e3a20'); r(2, 5, 26, 4, '#2a7f7a'); r(2, 5, 26, 1, '#3a9b95'); r(4, 1, 8, 5, '#e9c46a'); r(4, 1, 8, 1, '#f6dc8a'); r(19, 2, 7, 4, '#d4603a'); p(22, 3, '#fff4dc'); });
  F('seitsessel', 18, 22, (r, p) => { r(1, 1, 6, 17, '#22706b'); r(1, 1, 6, 2, '#3a9b95'); r(5, 10, 12, 7, '#3a9b95'); r(5, 10, 12, 1, '#5ab8b0'); r(6, 7, 11, 4, '#2a7f7a'); r(6, 7, 11, 1, '#4aa8a2'); r(5, 16, 12, 3, '#22706b'); r(2, 19, 2, 2, '#5e3a20'); r(14, 19, 2, 2, '#5e3a20'); r(6, 6, 4, 4, '#e9c46a'); });
  F('badregal', 16, 30, (r, p) => { holz(r, 1, 1, 14, 28, '#e9e3d6'); [10, 19].forEach(y => r(2, y, 12, 1, '#b8ae9c')); [[3, '#ff8fb1', 6], [7, '#62c3b0', 7], [11, '#ffd23f', 5]].forEach(([x, col, h]) => { r(x, 10 - h, 3, h, col); p(x + 1, 9 - h, '#8a8f99'); });
    r(3, 13, 10, 3, '#9fd3f2'); r(3, 16, 10, 3, '#fff4dc'); r(3, 22, 10, 6, '#c9a26a'); for (let x = 4; x < 13; x += 2) r(x, 22, 1, 6, '#a8804a'); });
  F('zitrone', 18, 32, (r, p, E) => { r(4, 23, 10, 8, '#c4603a'); r(3, 22, 12, 2, '#d9774e'); r(5, 26, 8, 1, '#fff4dc'); r(8, 16, 2, 7, '#7a5236'); E(9, 10, 8, 8, '#3f8f3e'); E(6, 7, 4, 4, '#62b04e'); E(12, 13, 4, 3, '#2c7034');
    [[5, 9], [11, 5], [13, 11], [8, 14]].forEach(([x, y]) => { r(x, y, 2, 2, '#f2d43a'); p(x, y, '#fff3a0'); }); });
  F('pergola', 96, 64, (r, p, E) => { [2, 90].forEach(x => { holz(r, x, 12, 4, 51, '#8a5a34'); r(x - 1, 61, 6, 2, '#6e4425'); });
    holz(r, 0, 9, 96, 4, '#9a6438'); for (let x = 8; x < 92; x += 12) holz(r, x, 5, 4, 8, '#8a5a34'); holz(r, 0, 4, 96, 2, '#7a4b29');
    for (let k = 0; k < 90; k++) { const x = 2 + Math.floor(hash(k, 1, 191) * 90), y = 2 + Math.floor(hash(k, 2, 191) * 12); E(x, y, 3, 2, ['#3f8f3c', '#2f7a34', '#5fae4c'][k % 3]); }
    for (let k = 0; k < 7; k++) { const x = 10 + k * 12 + Math.floor(hash(k, 3, 191) * 5), y = 15 + (k % 3); E(x, y, 2, 2, '#8b5cc8'); E(x, y + 3, 1.5, 1.5, '#7a4ab4'); p(x - 1, y - 1, '#b48ae0'); }
    for (let y = 18; y < 58; y += 5) { E(3, y, 2.5, 2, y % 2 ? '#3f8f3c' : '#5fae4c'); E(93, y + 2, 2.5, 2, '#3f8f3c'); } }, GOUT);
  F('fernrohr', 16, 24, (r, p) => { for (let i = 0; i < 11; i++) r(1 + i, 10 - Math.floor(i * 0.7), 3, 4, i > 8 ? '#c9a03a' : '#3b3d4a'); r(2, 11, 3, 1, '#8a8f99'); r(7, 12, 2, 6, '#6e4425'); for (let i = 0; i < 6; i++) { p(7 - i, 18 + i, '#8a5a34'); p(8 + i, 18 + i, '#8a5a34'); p(8, 18 + i, '#8a5a34'); } });
  F('kraeuter', 30, 16, (r, p, E) => { r(1, 9, 28, 6, '#c4603a'); r(1, 9, 28, 1, '#d9774e'); r(3, 11, 24, 1, '#fff4dc'); [4, 10, 16, 22, 26].forEach((x, i) => { E(x, 6, 3, 4, ['#4f9a3c', '#6fbf55', '#3f8f3c', '#7fbf50', '#5fae4c'][i]); p(x, 2, '#9ed06a'); }); p(10, 3, '#b98ef0'); p(22, 4, '#ffffff'); }, GOUT);
  F('kissen29', 14, 9, (r, p, E) => { E(7, 5, 6.5, 3.5, '#d4603a'); E(7, 4, 5, 2.4, '#e98456'); p(7, 4, '#ffd23f'); p(3, 5, '#ffd23f'); p(11, 5, '#ffd23f'); });

  /* Pflanzen draußen */
  F('lavendel', 18, 14, (r, p, E) => { E(9, 11, 8, 3, '#5f7a39'); for (let k = 0; k < 14; k++) { const x = 2 + Math.floor(hash(k, 1, 192) * 14), y = 2 + Math.floor(hash(k, 2, 192) * 6); r(x, y + 3, 1, 4, '#7f9a4c'); r(x, y, 1, 3, k % 2 ? '#8b5cc8' : '#a97fe0'); } }, '#33431f');
  F('blumen29', 18, 16, (r, p, E) => { E(9, 11, 8, 4.5, '#3f8f3c'); E(7, 9, 5, 3.5, '#5fae4c'); [[4, 7, '#e8424a'], [9, 5, '#ffd23f'], [13, 8, '#ff8fb1'], [7, 11, '#ffffff'], [12, 12, '#e8424a']].forEach(([x, y, col]) => { p(x - 1, y, col); p(x + 1, y, col); p(x, y - 1, col); p(x, y + 1, col); p(x, y, '#ffe27a'); }); }, GOUT);
  F('farn', 22, 14, (r, p) => { [[-2.9, 10], [-2.4, 11], [-1.9, 10], [-1.2, 10], [-0.7, 11], [-0.2, 10]].forEach(([a, l], k) => { for (let i = 0; i < l; i++) { const t = i / l, x = Math.round(11 + Math.cos(a) * i), y = Math.round(12 + Math.sin(a) * i * 0.8 + t * t * 4); p(x, y, k % 2 ? '#4fa24a' : '#64b04a'); if (i % 2 === 0) { p(x, y - 1, '#7cc35a'); p(x, y + 1, '#2f7a3a'); } } }); }, null);
  F('tomaten', 14, 22, (r, p, E) => { r(6, 2, 1, 19, '#8a5a34'); E(7, 9, 5, 7, '#4f9a3c'); E(5, 7, 3, 4, '#6fbf55'); [[4, 11], [9, 8], [8, 14], [3, 6]].forEach(([x, y]) => { E(x, y, 2, 2, '#e8424a'); p(x - 1, y - 1, '#ff9a9a'); }); r(2, 20, 10, 2, '#7a4f33'); }, GOUT);
  F('salat', 28, 10, (r, p, E) => { r(0, 7, 28, 3, '#7a4f33'); [5, 14, 23].forEach(x => { E(x, 5, 4.5, 4, '#6fbf55'); E(x, 4, 2.5, 2.5, '#a9db78'); p(x, 3, '#d8f2a8'); }); }, GOUT);
  F('kuerbis', 14, 12, (r, p, E) => { E(7, 7, 6, 4.5, '#e8862e'); E(5, 6, 2.5, 3.5, '#f6a23a'); r(7, 3, 1, 8, '#c4661e'); r(7, 1, 2, 2, '#5f7a39'); p(10, 2, '#6fbf55'); });
  F('scheuche', 20, 34, (r, p, E) => { r(9, 14, 2, 19, '#8a5a34'); r(2, 15, 16, 2, '#8a5a34'); r(5, 14, 10, 10, '#c8432e'); r(5, 18, 10, 1, '#8e2e1f'); [2, 17].forEach(x => { r(x, 17, 1, 3, '#e9c46a'); }); E(10, 9, 4.5, 4.5, '#e9c46a'); p(8, 8, '#3a2a22'); p(12, 8, '#3a2a22'); r(8, 11, 4, 1, '#3a2a22'); r(3, 5, 14, 2, '#8a6a3a'); r(6, 1, 8, 4, '#a8804a'); r(7, 24, 2, 4, '#e9c46a'); r(11, 24, 2, 3, '#e9c46a'); });
  F('bogen', 48, 52, (r, p, E) => { const S = '#cbbfa6', SD = '#a1947c', SL = '#e6dccb'; [1, 37].forEach(x => { r(x, 20, 10, 31, S); r(x, 20, 2, 31, SL); r(x + 8, 20, 2, 31, SD); for (let y = 26; y < 50; y += 7) r(x, y, 10, 1, SD); r(x - 1, 48, 12, 3, SD); });
    for (let y = 2; y < 22; y++) for (let x = 1; x < 47; x++) { const d = Math.hypot(x - 23.5, y - 22); if (d <= 22.5 && d >= 13) p(x, y, d > 20 ? SL : d < 15 ? SD : (Math.floor(Math.atan2(y - 22, x - 23.5) * 5) % 2 ? S : '#d8ccb2')); }
    for (let k = 0; k < 46; k++) { const x = 2 + Math.floor(hash(k, 4, 193) * 14), y = 8 + Math.floor(hash(k, 5, 193) * 34); E(x, y, 1.8, 1.5, ['#3f8f3c', '#5fae4c', '#2f7a34'][k % 3]); } p(8, 14, '#ff8fb1'); p(5, 24, '#ff8fb1'); p(12, 9, '#ffffff'); }, '#4a4034');
  F('saeule', 12, 18, (r, p) => { r(2, 5, 8, 12, '#cbbfa6'); r(2, 5, 2, 12, '#e6dccb'); r(8, 5, 2, 12, '#a1947c'); r(1, 15, 10, 3, '#a1947c'); r(2, 3, 4, 2, '#cbbfa6'); r(6, 4, 3, 1, '#cbbfa6'); p(5, 9, '#7f705a'); p(6, 10, '#7f705a'); r(3, 13, 3, 1, '#6fbf55'); }, '#4a4034');
  F('steinmann', 10, 16, (r, p, E) => { E(5, 13, 4.5, 2.6, '#a39279'); E(5, 9.5, 3.5, 2.2, '#c2b29a'); E(5, 6, 2.8, 1.8, '#a39279'); E(5, 3, 2, 1.5, '#d8ccb2'); }, '#4a4034');
  F('leiter', 12, 34, (r) => { r(1, 1, 2, 32, '#9a6438'); r(9, 1, 2, 32, '#7a4b29'); for (let y = 5; y < 32; y += 5) r(1, y, 10, 2, '#b8783f'); });
  F('vogelhaus', 12, 30, (r, p) => { r(5, 13, 2, 16, '#7a4b29'); r(2, 6, 8, 8, '#e9c46a'); r(2, 6, 8, 1, '#f6dc8a'); r(5, 8, 2, 3, '#3a2a22'); r(1, 4, 10, 2, '#c4603a'); r(3, 2, 6, 2, '#c4603a'); r(5, 1, 2, 1, '#d9774e'); r(3, 13, 6, 1, '#8a5a34'); });
  F('blumenfass', 16, 18, (r, p, E) => { r(2, 9, 12, 8, '#8a5a34'); r(2, 11, 12, 1, '#4a4a56'); r(2, 15, 12, 1, '#4a4a56'); E(8, 7, 7, 4.5, '#3f8f3c'); [[4, 5, '#e8424a'], [8, 3, '#ffd23f'], [12, 6, '#ff8fb1'], [7, 8, '#ffffff']].forEach(([x, y, col]) => { r(x - 1, y, 3, 1, col); r(x, y - 1, 1, 3, col); }); });
  F('kruege', 26, 18, (r, p, E) => { E(7, 11, 6, 6, '#c4603a'); r(5, 3, 4, 3, '#c4603a'); r(4, 2, 6, 2, '#d9774e'); r(3, 9, 8, 1, '#fff4dc'); E(18, 13, 5, 4, '#2d63b3'); r(16, 7, 4, 3, '#2d63b3'); r(15, 12, 7, 1, '#eef6ff'); E(23, 15, 2.5, 2, '#d4703f'); p(5, 8, '#e8a083'); p(16, 11, '#7fa8e0'); });
  F('angel', 18, 24, (r, p) => { for (let i = 0; i < 20; i++) p(2 + Math.floor(i * 0.7), 21 - i, '#8a5a34'); for (let y = 2; y < 18; y++) p(16, y, '#d8dbe0'); r(15, 18, 3, 3, '#e8424a'); r(15, 20, 3, 1, '#ffffff'); r(1, 19, 6, 4, '#8a8f99'); r(2, 18, 4, 1, '#b4bfca'); }, null);
  F('zelt', 40, 28, (r, p) => { for (let y = 2; y < 27; y++) { const w = Math.round((y - 2) * 0.78); r(20 - w, y, w, 1, '#e8a33d'); r(20, y, w, 1, '#c9822a'); } for (let y = 9; y < 27; y++) { const w = Math.round((y - 9) * 0.45); r(20 - w, y, w * 2, 1, '#4a2e1a'); }
    r(19, 0, 2, 4, '#6e4425'); r(21, 0, 5, 3, '#d4603a'); for (let y = 12; y < 26; y++) p(20 - Math.round((y - 2) * 0.62), y, '#f6dc8a'); });
  [0, 1].forEach(f => F('feuer' + f, 16, 16, (r, p, E) => { [2, 5, 8, 11, 13].forEach((x, i) => E(x, 13 + (i % 2), 2, 1.6, '#a39279')); r(3, 11, 10, 2, '#6e4425'); r(5, 9, 6, 2, '#8a5a34');
    const fl = f ? [[5, 5, 3], [7, 2, 3], [10, 6, 2]] : [[4, 6, 2], [7, 3, 3], [9, 4, 3]]; fl.forEach(([x, y, w]) => { r(x, y, w, 10 - y, '#f37a2a'); r(x + 1, y + 2, Math.max(1, w - 2), 8 - y, '#ffd23f'); p(x + 1, y - 1, '#f37a2a'); }); }));
  [0, 1].forEach(f => F('wind' + f, 18, 30, (r, p) => { r(8, 9, 2, 20, '#8a5a34'); const C4 = ['#e8424a', '#ffd23f', '#2ec4b6', '#9b5de5'];
    const D = f ? [[1, -1], [1, 1], [-1, 1], [-1, -1]] : [[0, -1], [1, 0], [0, 1], [-1, 0]]; D.forEach(([dx, dy], i) => { for (let k = 1; k < 8; k++) { r(8 + dx * k, 8 + dy * k, 2, 2, C4[i]); if (k > 2) r(8 + dx * k + (dy ? 2 : 0), 8 + dy * k + (dx ? 2 : 0), 1, 1, C4[i]); } }); r(8, 8, 2, 2, '#fff4dc'); }));
  F('obstkiste', 18, 16, (r, p, E) => { holz(r, 1, 7, 16, 8, '#b88450'); r(1, 11, 16, 1, '#7c552f'); [[4, 6, '#f6a23a'], [9, 5, '#f6a23a'], [13, 6, '#e8424a'], [7, 3, '#f2d43a'], [11, 3, '#62c370']].forEach(([x, y, col]) => { E(x, y, 2.5, 2.3, col); p(x - 1, y - 1, '#ffffff'); }); });
  F('steg', 34, 22, (r, p) => { for (let x = 0; x < 34; x += 6) { r(x, 1, 5, 20, '#a86b36'); r(x, 1, 5, 1, '#c98d55'); r(x, 20, 5, 1, '#6e4425'); p(x + 2, 4, '#6e4425'); p(x + 2, 17, '#6e4425'); } }, null);
  [0, 1, 2].forEach(f => F('glitzer' + f, 11, 11, (r, p) => { const l = [1, 3, 5][f]; r(5, 5 - l, 1, l * 2 + 1, '#fff6c8'); r(5 - l, 5, l * 2 + 1, 1, '#fff6c8'); p(5, 5, '#ffffff'); if (f === 2) { p(3, 3, '#ffd23f'); p(7, 3, '#ffd23f'); p(3, 7, '#ffd23f'); p(7, 7, '#ffd23f'); } }, null));
  return { canvas: c, frames };
}
function registriere(scene) {
  const tx = scene && scene.textures; if (!tx || (tx.exists && tx.exists('f29'))) return;
  try { const a = atlas(), t = tx.addCanvas('f29', a.canvas); a.frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h)); } catch (e) { console.warn('f29', e); }
}
['register', 'registerRoomArt', 'u2Texturen'].forEach(n => { const alt = A[n]; if (alt) A[n] = function (scene) { const r = alt.apply(this, arguments); registriere(scene); return r; }; });

/* ---------- Wandschmuck ---------- */
const D = A.DEKO || (A.DEKO = {});
Object.assign(D, {
  k29_haengeschrank(g, x) { const P = pen(g, x - 24, 11); P.r(0, 0, 48, 27, '#8a5a34'); P.r(0, 0, 48, 1, '#b07a4c'); [1, 17, 33].forEach((a, i) => { P.r(a, 2, 14, 23, '#b8783f'); P.r(a + 2, 4, 10, 16, '#cfe8ef'); P.r(a + 2, 4, 3, 10, '#eef9ff'); P.r(a + 2, 12, 10, 1, '#8a5a34');
      [[3, 8, '#ffffff'], [8, 7, '#2d63b3'], [3, 16, '#d4603a'], [8, 15, '#62c370']].forEach(([bx, by, col]) => P.r(a + bx, by + (i % 2), 3, 4 - (i % 2), col)); P.r(a + 6, 21, 2, 2, '#e9b941'); }); P.r(0, 27, 48, 2, 'rgba(50,25,10,0.28)'); },
  k29_haube(g, x) { const P = pen(g, x - 14, 7); P.r(9, 0, 10, 18, '#b4bac4'); P.r(9, 0, 3, 18, '#d8dbe0'); for (let i = 0; i < 12; i++) P.r(9 - i * 0.75 | 0, 18 + i, 10 + (i * 1.5 | 0), 1, i < 9 ? '#b4bac4' : '#8a8f99'); P.r(1, 30, 26, 2, '#6b707a'); P.r(4, 28, 2, 1, '#ffd23f'); },
  k29_gewuerz(g, x) { const P = pen(g, x - 16, 14); P.r(0, 10, 32, 2, '#8a5a34'); [['#e8424a', 2], ['#e9c46a', 8], ['#62c370', 14], ['#8a5a34', 20], ['#d4603a', 26]].forEach(([col, a]) => { P.r(a, 4, 4, 6, '#cfe8ef'); P.r(a, 6, 4, 4, col); P.r(a, 3, 4, 1, '#6e4425'); });
    [3, 29].forEach(a => { P.r(a, 12, 1, 3, '#6e4425'); for (let k = 0; k < 5; k++) ell(g, a + (k % 2 ? 1 : -1), 16 + k * 3, 2, 2, a === 3 ? '#f3ead2' : '#c8432e', x - 16, 14); }); },
  k29_badregal(g, x) { const P = pen(g, x - 12, 18); P.r(0, 8, 24, 2, '#b4bac4'); P.r(2, 0, 4, 8, '#7fc7f0'); P.r(8, 2, 4, 6, '#ff8fb1'); P.r(14, 3, 3, 5, '#62c370'); P.r(19, 5, 4, 3, '#fff4dc'); P.r(3, -2, 2, 2, '#ffffff'); P.r(9, 0, 2, 2, '#c4c9d1'); },
  k29_badfenster(g, x) { const P = pen(g, x - 13, 12); P.r(0, 0, 26, 24, '#e9edf0'); P.r(2, 2, 22, 20, '#bfe6f8'); for (let k = 0; k < 40; k++) P.p(3 + Math.floor(hash(k, 1, 194) * 20), 3 + Math.floor(hash(k, 2, 194) * 18), '#e6f6ff'); P.r(12, 2, 2, 20, '#e9edf0'); P.r(2, 12, 22, 1, '#e9edf0'); P.r(0, 24, 26, 3, '#c4c9d1'); P.r(17, 19, 5, 3, '#c4603a'); ell(g, 19, 18, 3, 2, '#4f9a3c', x - 13, 12); },
  k29_wandlampe(g, x) { const P = pen(g, x - 4, 18); P.r(3, 7, 2, 5, '#6e4425'); P.r(0, 1, 8, 6, '#ffe39a'); P.r(1, 1, 2, 6, '#fff6d0'); P.r(0, 0, 8, 1, '#c9a03a'); g.fillStyle = 'rgba(255,230,150,0.14)'; for (let y = 0; y < 22; y++) g.fillRect(x - 4 - (y >> 1), 25 + y, 8 + (y & ~1), 1); },
  k29_kranz(g, x) { for (let a = 0; a < 6.28; a += 0.4) { ell(g, x + Math.cos(a) * 7, 24 + Math.sin(a) * 7, 2.4, 2.4, '#3f8f3c'); } [[0, -7, '#e8424a'], [7, 1, '#ffd23f'], [-6, 4, '#ff8fb1']].forEach(([dx, dy, col]) => ell(g, x + dx, 24 + dy, 1.8, 1.8, col)); },
  k29_bilderreihe(g, x) { [[-18, 16, '#bfe6f8', '#8ec96a'], [-4, 13, '#ffd9b0', '#d4603a'], [10, 17, '#cde8c0', '#2d63b3']].forEach(([dx, y, a, b]) => { const P = pen(g, x + dx, y); P.r(0, 0, 11, 13, '#6e4425'); P.r(1, 1, 9, 11, a); P.r(1, 8, 9, 4, b); ell(g, 6, 6, 2, 2, '#fff4dc', x + dx, y); }); },
  k29_efeu(g, x) { for (let k = 0; k < 70; k++) { const t = hash(k, 3, 195), y = 7 + Math.floor(t * t * 36), dx = Math.round((hash(k, 4, 195) - 0.5) * (34 - y * 0.5)); ell(g, x + dx, y, 2, 1.6, ['#3f8f3c', '#2f7a34', '#5fae4c'][k % 3]); } },
  k29_stundenplan(g, x) { const P = pen(g, x - 15, 12); P.r(0, 0, 30, 26, '#fff7e8'); P.r(0, 0, 30, 5, '#2d63b3'); for (let a = 0; a < 5; a++) for (let b = 0; b < 4; b++) P.r(2 + a * 5.5 | 0, 7 + b * 5, 4, 3, ['#ffd3e4', '#ffe58a', '#bdeee8', '#e9e3d6', '#cde8c0'][(a * 2 + b) % 5]); P.p(2, 1, '#e8424a'); P.p(27, 1, '#e8424a'); },
  k29_regalkueche(g, x) { const P = pen(g, x - 20, 16); P.r(0, 12, 40, 2, '#8a5a34'); P.r(0, 12, 40, 1, '#b07a4c'); [[2, '#d4603a'], [12, '#2d63b3'], [22, '#f3efe4'], [31, '#62c370']].forEach(([a, col], i) => { ell(g, a + 4, 7 + (i % 2), 4, 5 - (i % 2), col, x - 20, 16); P.r(a + 2, 1 + (i % 2) * 2, 4, 2, sh(col, -30)); }); }
});

/* ---------- Bodendetails (flach, ohne Kollision): Raum R.boden29, Karte decals29 = [[art, x, y, w?, h?]] in Kacheln ---------- */
const BODEN = {
  schuhe(g, x, y) { const P = pen(g, x, y); [[0, '#e8424a'], [11, '#3a3a44']].forEach(([a, col]) => { P.r(a, 0, 4, 7, col); P.r(a + 5, 0, 4, 7, col); P.r(a, 0, 4, 2, '#fff4dc'); P.r(a + 5, 0, 4, 2, '#fff4dc'); P.r(a, 7, 9, 1, 'rgba(50,25,10,0.25)'); }); },
  spielzeug(g, x, y) { const P = pen(g, x, y); P.r(0, 6, 5, 5, '#e8424a'); P.r(6, 8, 5, 5, '#ffd23f'); P.r(3, 1, 5, 5, '#3f86d8'); P.r(15, 5, 10, 4, '#62c370'); P.r(17, 3, 5, 2, '#62c370'); P.r(16, 9, 2, 2, '#2b2a30'); P.r(22, 9, 2, 2, '#2b2a30'); ell(g, 31, 11, 3, 3, '#ff8fb1', x, y); },
  papiere(g, x, y) { [[0, 2], [12, 0], [7, 11], [22, 8]].forEach(([a, b], i) => { const P = pen(g, x + a, y + b); P.r(1, 1, 8, 7, 'rgba(50,25,10,0.18)'); P.r(0, 0, 8, 7, '#fff7e8'); P.r(1, 2, 6, 1, '#9a8f8f'); P.r(1, 4, i % 2 ? 4 : 5, 1, i === 2 ? '#c8432e' : '#9a8f8f'); }); },
  kissen(g, x, y) { [[7, 5, '#e9c46a'], [22, 9, '#2a7f7a']].forEach(([a, b, col]) => { ell(g, x + a, y + b + 1, 7, 5, 'rgba(50,25,10,0.22)'); ell(g, x + a, y + b, 7, 4.5, col); ell(g, x + a - 1, y + b - 1, 4, 2.5, sh(col, 30)); pen(g).p(x + a, y + b, '#c8432e'); }); },
  badmatte(g, x, y, w, h) { const P = pen(g, x, y); P.r(0, 0, w, h, '#2d8ac8'); P.r(2, 2, w - 4, h - 4, '#7fc7f0'); for (let a = 4; a < w - 4; a += 5) P.r(a, 3, 2, h - 6, '#e6f6ff'); },
  pfuetze(g, x, y) { ell(g, x + 8, y + 4, 8, 3.5, 'rgba(120,190,240,0.55)'); ell(g, x + 17, y + 7, 3, 1.6, 'rgba(120,190,240,0.55)'); pen(g).r(x + 4, y + 2, 4, 1, '#ffffff'); },
  socken(g, x, y) { const P = pen(g, x, y); P.r(0, 0, 3, 6, '#e8424a'); P.r(0, 4, 6, 3, '#e8424a'); P.r(0, 0, 3, 1, '#fff4dc'); P.r(11, 3, 3, 6, '#3f86d8'); P.r(8, 7, 6, 3, '#3f86d8'); },
  buecherboden(g, x, y) { [[0, 4, '#c8432e'], [9, 0, '#2d63b3'], [13, 8, '#e9b941']].forEach(([a, b, col]) => { const P = pen(g, x + a, y + b); P.r(1, 1, 9, 7, 'rgba(50,25,10,0.2)'); P.r(0, 0, 9, 7, col); P.r(2, 1, 6, 5, '#fff7e8'); P.r(3, 2, 4, 1, '#9a8f8f'); }); },
  wolle(g, x, y) { ell(g, x + 4, y + 4, 4, 4, '#e8424a'); pen(g).r(x + 2, y + 3, 5, 1, '#ff9a9a'); for (let i = 0; i < 16; i++) pen(g).p(x + 8 + i, y + 6 + Math.round(Math.sin(i / 2.4) * 2), '#e8424a'); },
  klebeband(g, x, y, w, h) { const P = pen(g, x, y); for (let b = 0; b < h; b += 9) P.r(0, b, 3, 6, '#ffd23f'); },
  strasse(g, x, y, w, h) { const P = pen(g, x, y); P.r(0, 0, w, h, '#3f8f3c'); P.r(2, 2, w - 4, h - 4, '#8ed97e'); const S = '#5a5a66';
    P.r(8, 8, w - 16, 12, S); P.r(8, h - 20, w - 16, 12, S); P.r(8, 8, 12, h - 16, S); P.r(w - 20, 8, 12, h - 16, S); P.r((w >> 1) - 6, 8, 12, h - 16, S);
    for (let a = 12; a < w - 14; a += 9) { P.r(a, 13, 4, 1, '#ffffff'); P.r(a, h - 14, 4, 1, '#ffffff'); }
    for (let b = 24; b < h - 24; b += 9) { P.r(13, b, 1, 4, '#ffffff'); P.r(w - 14, b, 1, 4, '#ffffff'); }
    [[30, 26, '#e8424a'], [w - 44, h - 38, '#2d63b3']].forEach(([a, b, col]) => { P.r(a, b, 12, 10, col); P.r(a, b - 4, 12, 4, '#c4603a'); P.r(a + 4, b + 4, 4, 6, '#fff4dc'); });
    [[14, 9, '#ffd23f'], [w - 40, 9, '#ff8fb1'], [26, h - 18, '#fff4dc']].forEach(([a, b, col]) => { P.r(a, b + 2, 9, 5, col); P.r(a + 2, b, 5, 3, col); P.r(a + 1, b + 7, 2, 1, '#1c1418'); P.r(a + 6, b + 7, 2, 1, '#1c1418'); }); },
  kreide(g, x, y) { const P = pen(g, x, y), W = 'rgba(255,255,255,0.8)'; const box = (a, b, n) => { P.r(a, b, 14, 1, W); P.r(a, b + 11, 14, 1, W); P.r(a, b, 1, 12, W); P.r(a + 13, b, 1, 12, W); if (A.textWidth) A.drawText(g, String(n), x + a + 5, y + b + 4, W); };
    box(7, 48, 1); box(7, 36, 2); box(0, 24, 3); box(14, 24, 4); box(7, 12, 5); box(7, 0, 6); },
  laub(g, x, y) { for (let k = 0; k < 18; k++) { const a = Math.floor(hash(k, x, 196) * 26), b = Math.floor(hash(k, y, 197) * 12); pen(g).r(x + a, y + b, 2, 1, ['#d29a5f', '#e8a33d', '#c4603a', '#9a7a3a'][k % 4]); } },
  blumenfeld(g, x, y, w, h) { const FL = [['#ffffff', '#ffe27a'], ['#ffe066', '#f08a2b'], ['#ff9fc0', '#ffe27a'], ['#c3a2f2', '#fff4dc'], ['#ff7a5c', '#ffe27a']], k0 = Math.floor(hash(x, y, 198) * FL.length), P = pen(g);
    for (let k = 0; k < (w * h) / 42; k++) { const u = hash(k, x, 199) * 2 - 1, v = hash(k, y, 200) * 2 - 1; if (u * u + v * v > 1) continue; const px = Math.round(x + w / 2 + u * w / 2), py = Math.round(y + h / 2 + v * h / 2), [f, m] = FL[(k0 + (hash(k, 7, 201) < 0.22 ? 1 : 0)) % FL.length];
      P.p(px, py + 2, '#3f8333'); P.p(px - 1, py, f); P.p(px + 1, py, f); P.p(px, py - 1, f); P.p(px, py + 1, f); P.p(px, py, m); } },
  trittsteine(g, x, y, w, h) { const n = Math.max(2, Math.round(Math.hypot(w, h) / 13)); for (let i = 0; i < n; i++) { const t = i / (n - 1), px = x + t * w + (i % 2 ? 2 : -2), py = y + t * h; ell(g, px, py + 1, 6, 3.6, 'rgba(30,45,20,0.3)'); ell(g, px, py, 5.5, 3.2, '#c9bfae'); ell(g, px - 1, py - 1, 3.5, 1.6, '#e6dccb'); } },
  erde(g, x, y, w, h) { for (let k = 0; k < (w * h) / 9; k++) { const u = hash(k, x, 202) * 2 - 1, v = hash(k, y, 203) * 2 - 1; if (u * u + v * v > 1 - hash(k, 3, 204) * 0.3) continue; pen(g).r(Math.round(x + w / 2 + u * w / 2), Math.round(y + h / 2 + v * h / 2), 2, 2, ['#cfac72', '#e3c690', '#b08752'][k % 3]); } },
  seerosen(g, x, y) { [[4, 4], [16, 10], [27, 2]].forEach(([a, b], i) => { ell(g, x + a, y + b, 5, 3, '#3f8f3c'); ell(g, x + a - 1, y + b - 1, 3.6, 2, '#5fae4c'); if (i !== 1) { pen(g).r(x + a - 1, y + b - 3, 3, 2, '#ff8fb8'); pen(g).p(x + a, y + b - 2, '#ffe27a'); } }); }
};
A.BODEN29 = BODEN;
A.maleDetails = function (g, liste) { (liste || []).forEach(([k, x, y, w, h]) => { const f = BODEN[k]; if (f) try { f(g, Math.round(x * T), Math.round(y * T), Math.round((w || 1) * T), Math.round((h || 1) * T)); } catch (e) { console.warn('Detail', k, e); } }); };

/* ---------- Treppenloch im Obergeschoss (ersetzt die schmale Lücke) ---------- */
function treppenloch(g, R, W, H) {
  const P = pen(g), ex = Math.round(R.exit.x * T), top = H - 56;
  P.r(ex - 20, top - 2, 40, H - top + 2, '#6e4425'); P.r(ex - 18, top, 36, H - top, '#1f120d');
  for (let i = 0; i < 7; i++) { const y = top + 2 + i * 8, d = i * 20; P.r(ex - 18, y, 36, 5, sh('#c99257', -d)); P.r(ex - 18, y, 36, 1, sh('#e6b77c', -d)); P.r(ex - 18, y + 5, 36, 3, sh('#7a4b29', -d));
    P.r(ex - 8, y, 16, 5, sh('#c8432e', -d)); P.r(ex - 8, y + 5, 16, 3, sh('#8e2e1f', -d)); P.r(ex - 8, y, 1, 8, sh('#e9c46a', -d)); P.r(ex + 7, y, 1, 8, sh('#e9c46a', -d)); }
  [ex - 24, ex + 20].forEach(x => { for (let y = top - 4; y < H - 4; y += 9) { P.r(x + 1, y, 2, 12, '#8a5a34'); P.p(x + 1, y, '#b07a4c'); } P.r(x, top - 6, 4, H - top, '#5e3a20'); P.r(x + 1, top - 6, 1, H - top, '#b07a4c'); P.r(x - 1, top - 10, 6, 6, '#6e4425'); P.r(x, top - 11, 4, 2, '#c9a03a'); });
}

/* ---------- Dachterrasse: Himmel, Dächer, Brüstung statt Zimmerwände ---------- */
function dach(g, R, W, H, WALL) {
  const P = pen(g);
  for (let y = 0; y < WALL - 18; y++) P.r(0, y, W, 1, y < 12 ? '#7fc4ee' : y < 24 ? '#9bd4f2' : y < 34 ? '#bfe5f4' : '#d8f0f6');
  [[46, 11], [150, 7], [262, 15], [340, 9]].forEach(([cx, cy]) => { if (cx < W) [[0, 0, 9, 3], [6, -2, 7, 4], [-6, 1, 6, 2]].forEach(([dx, dy, rx, ry]) => ell(g, cx + dx, cy + dy, rx, ry, '#ffffff')); });
  for (let x = 0; x < W; x++) { const h1 = 26 + Math.round(Math.sin(x / 37) * 5 + Math.sin(x / 13) * 2); P.r(x, h1, 1, 46 - h1, '#8fb9a8'); const h2 = 33 + Math.round(Math.sin(x / 23 + 2) * 4); P.r(x, h2, 1, 46 - h2, '#6fa07a'); }
  for (let x = -6, k = 0; x < W; k++) { const bw = 18 + Math.floor(hash(k, 1, 205) * 18), top = 28 + Math.floor(hash(k, 2, 205) * 10), col = ['#f7efe0', '#f3e2c4', '#ffffff', '#f2d4b8'][k % 4];
    P.r(x, top, bw, 46 - top, col); P.r(x + bw - 2, top, 2, 46 - top, sh(col, -30)); for (let i = 0; i < 4; i++) P.r(x - 1 + i, top - i, bw + 2 - i * 2, 1, i % 2 ? '#c4603a' : '#d4703f');
    for (let wx = x + 4; wx < x + bw - 4; wx += 8) { P.r(wx, top + 4, 3, 4, '#4a6a8a'); P.r(wx - 1, top + 8, 5, 1, '#c4603a'); } x += bw + 3; }
  const kx = Math.round(W * 0.8); P.r(kx, 10, 12, 36, '#efe2c8'); P.r(kx + 9, 10, 3, 36, '#d8c8a8'); P.r(kx - 1, 8, 14, 3, '#c4603a'); P.r(kx + 2, 4, 8, 4, '#c4603a'); P.r(kx + 5, 0, 2, 4, '#c9a03a'); P.r(kx + 3, 14, 6, 8, '#4a6a8a'); ell(g, kx + 6, 18, 2, 2, '#e9c46a');
  // Brüstung
  const BY = WALL - 20, mauer = (x, y, w, h) => { P.r(x, y, w, h, '#f7efe0'); for (let k = 0; k < (w * h) / 22; k++) P.p(x + Math.floor(hash(k, x, 206) * w), y + Math.floor(hash(k, y, 207) * h), '#e8dcc6'); };
  mauer(0, BY, W, 20); P.r(0, BY - 1, W, 4, '#c4603a'); P.r(0, BY - 1, W, 1, '#e0805a'); P.r(0, BY + 3, W, 1, '#8e3a1f'); for (let x = 0; x < W; x += 10) P.r(x, BY, 1, 3, '#8e3a1f');
  for (let x = 28; x < W - 20; x += 52) { P.r(x, BY + 7, 10, 9, '#2d63b3'); P.r(x + 1, BY + 8, 8, 7, '#eef6ff'); ell(g, x + 5, BY + 11.5, 2.5, 2.5, '#2d63b3'); P.p(x + 5, BY + 11, '#ffd23f'); }
  P.r(0, WALL - 2, W, 2, '#d8c8a8');
  [0, W - 10].forEach(x => { mauer(x, BY, 10, H - BY); P.r(x + (x ? 0 : 8), BY, 2, H - BY, '#c4603a'); P.r(x + (x ? 2 : 6), BY, 1, H - BY, '#d8c8a8'); });
  const ex = Math.round(R.exit.x * T); [[0, ex - 18], [ex + 18, W - ex - 18]].forEach(([x, w]) => { mauer(x, H - 12, w, 12); P.r(x, H - 13, w, 3, '#c4603a'); P.r(x, H - 13, w, 1, '#e0805a'); });
  P.r(ex - 18, H - 12, 36, 12, '#5e3a20'); for (let i = 0; i < 3; i++) { P.r(ex - 16, H - 12 + i * 4, 32, 3, sh('#c99257', -i * 26)); P.r(ex - 16, H - 12 + i * 4, 32, 1, sh('#e6b77c', -i * 26)); }
  g.fillStyle = 'rgba(70,40,20,0.16)'; g.fillRect(10, WALL, W - 20, 5);
}

const roomAlt = A.roomGround;
A.roomGround = function (R, LS) {
  const c = roomAlt.apply(this, arguments);
  try {
    const g = c.getContext('2d'), W = c.width, H = c.height, WALL = R.wall * T;
    if (R.dach29) dach(g, R, W, H, WALL);
    if (R.treppenloch29) treppenloch(g, R, W, H);
    // Rasenflecken unter hohem Gras im Innenhof
    if (R.patio && R.gras) A.grasBoden(g, R.gras, true);
    A.maleDetails(g, R.boden29);
  } catch (e) { console.warn('2.9 Raum', e); }
  return c;
};

/* ---------- Organische Grasflächen: Ecken fallen weg, Ränder fransen aus (Boden und Halme nutzen dieselbe Liste) ---------- */
A.grasKacheln = function (list) {
  const out = [], da = {};
  (list || []).forEach(z => {
    const [x0, y0, w, h] = z.r || z;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = x0 + i, y = y0 + j, k = x + ',' + y; if (da[k]) continue;
      const ex = i === 0 || i === w - 1, ey = j === 0 || j === h - 1;
      if (w >= 3 && h >= 3) { if (ex && ey) continue; if ((ex || ey) && hash(x, y, 208) < 0.22) continue; }
      da[k] = 1; out.push({ x, y, z, rand: ex || ey });
    }
  });
  return out;
};
A.grasBoden = function (g, list, rasen) {
  const K = A.grasKacheln(list);
  if (rasen) K.forEach(t => ell(g, t.x * T + 8, t.y * T + 9, 12, 11, '#78ba51'));
  K.forEach(t => ell(g, t.x * T + 8 + Math.round((hash(t.x, t.y, 209) - 0.5) * 4), t.y * T + 10, t.rand ? 9 : 11, t.rand ? 7 : 9, '#5a9c42'));
  K.forEach(t => { for (let k = 0; k < 5; k++) pen(g).p(t.x * T + Math.floor(hash(t.x, k, 210) * 16), t.y * T + Math.floor(hash(t.y, k, 211) * 16), k % 2 ? '#4a8836' : '#8fcb62'); });
};

/* ---------- Außenboden: Grasflecken weich statt eckig, dazu Details ---------- */
const groundAlt = A.ground;
A.ground = function (C, shadows) {
  const M = C.map, gras = M.gras;
  M.gras = []; let c;
  try { c = groundAlt.call(this, C, []); } finally { M.gras = gras; }
  try {
    const g = c.getContext('2d');
    A.grasBoden(g, gras);
    A.maleDetails(g, M.decals29);
    for (const s of shadows || []) { if (!s.sw) continue; const ry = Math.max(2.5, Math.min(7, s.sw * 0.16)); ell(g, s.x + 2, s.y - 1, s.sw, ry, 'rgba(24,46,30,0.24)'); }
  } catch (e) { console.warn('2.9 Boden', e); }
  return c;
};
})();
