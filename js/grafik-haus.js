/* =====================================================================
   LX.Art (Teil 12, neu in 2.0) – Casa de {name}: Fassade, Möbel, Wandschmuck, Raumstile, Bewohner
   Wird vor szenen.js geladen und liefert dort nur Objekttypen (LX.TYPES_EXTRA). Gezeichnet wird ALLES erst,
   wenn ein Raum der Casa zum ersten Mal betreten wird (A.u2Texturen, A.u2Looks) – nichts im Startpfad.
   Stil: Stilbrief §3/§4/§7 – Holz, Fliesen, Azulejo-Bänder, Teppiche, Fensterläden, Lichtflächen; Umriss 1 px dunkel.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Art || !LX.Art.cv) { window.LX = window.LX || {}; LX.TYPES_EXTRA = {}; return; }
const A = LX.Art, { cv, pen, outline, ell, hash } = A;
const sh = (h, a) => A.shade ? A.shade(h, a) : h;
const OUT = '#3a2620';

/* ---------- Schrift: Zeichen ergänzen (Z, W, X, Í, Ú, +, -, Ü) – bestehende Zeichen unverändert ---------- */
(function schrift() {
  if (LX.U2 && LX.U2.ausAdresse) return;   // mit ?aus=u2 bleibt die Schrift exakt wie in 1.9.6.2
  const alt = A.drawText, altW = A.textWidth;
  const NEU = { Z: ['111', '001', '010', '100', '111'], W: ['10001', '10001', '10101', '11011', '10001'], X: ['101', '101', '010', '101', '101'],
    '+': ['000', '010', '111', '010', '000'], '-': ['000', '000', '111', '000', '000'], '.': ['0', '0', '0', '0', '1'] };
  const BASIS = { 'Í': 'I', 'Ú': 'U', 'Á': 'A', 'Ü': 'U' };
  A.textWidth = (s, sc = 1) => { let w = 0; for (const ch of String(s)) { const gl = NEU[ch]; w += gl ? (gl[0].length + 1) * sc : altW(BASIS[ch] || ch, sc) + sc; } return w - sc; };
  A.drawText = (g, s, x, y, col, sc = 1) => {
    let cx = x;
    for (const ch of String(s)) {
      const gl = NEU[ch];
      if (gl) { g.fillStyle = col; gl.forEach((row, ry) => { for (let rx = 0; rx < row.length; rx++) if (row[rx] === '1') g.fillRect(cx + rx * sc, y + ry * sc, sc, sc); }); cx += (gl[0].length + 1) * sc; continue; }
      const b = BASIS[ch] || ch; alt(g, b, cx, y, col, sc);
      if (BASIS[ch]) { g.fillStyle = col; g.fillRect(cx + (b === 'A' ? 2 : 1) * sc, y - 2 * sc, sc, sc); }
      cx += altW(b, sc) + sc;
    }
  };
})();

/* ---------- Objekttypen für szenen.js (Kollision relativ zur Unterkante-Mitte) ---------- */
const M = (frame, coll, extra) => Object.assign({ tex: 'u2moebel', frame, coll }, extra || {});
const MA = (names, every, coll, extra) => Object.assign({ tex: 'u2moebel', frame: names[0], frames: names.length, names, every, coll }, extra || {});
const figur = () => (LX.State && LX.State.figur) || 'pedro';
LX.TYPES_EXTRA = {
  u2casa: { tex: () => 'u2-casa-' + figur(), coll: [[-92, -74, 78, 72], [14, -74, 78, 72], [-14, -74, 28, 60]], sw: 96 },
  u2hauswand: { tex: o => 'u2wand-' + o.w, coll: o => [[-o.w * 8, -40, o.w * 8 - 14, 38], [14, -40, o.w * 8 - 14, 38], [-14, -40, 28, 28]], sw: 0 },
  u2gartentor: M('gartentor', null), u2leer: M('leer', null),
  u2tele: MA(['tele0', 'tele1', 'tele2'], 260, [-17, -10, 34, 9]), u2sofaback: M('sofaback', [-23, -12, 46, 11]), u2couchtisch: M('couchtisch', [-15, -8, 30, 7]),
  u2radiotisch: MA(['radio0', 'radio1'], 380, [-7, -5, 14, 4]), u2kuehlschrank: M('kuehlschrank', [-10, -8, 20, 7]), u2herd: M('herd', [-11, -8, 22, 7]),
  u2theke: M('theke', [-14, -8, 28, 7]), u2spuele: MA(['spuele0', 'spuele1'], 700, [-14, -8, 28, 7]), u2esstisch: M('esstisch', [-23, -12, 46, 11]), u2stuhl: M('stuhl', [-5, -4, 10, 3]),
  u2badewanne: M('badewanne', [-19, -10, 38, 9]), u2dusche: MA(['dusche0', 'dusche1'], 300, [-11, -8, 22, 7]), u2waschbecken: M('waschbecken', [-8, -5, 16, 4]), u2wc: M('wc', [-6, -6, 12, 5]),
  u2waschmaschine: MA(['wm0', 'wm1', 'wm2'], 120, [-9, -7, 18, 6]), u2waeschekorb: M('waeschekorb', [-6, -4, 12, 3]), u2werkzeug: M('werkzeug', null), u2ente: M('ente', null),
  u2bett: M('bett', [-11, -26, 22, 25]), u2bett2: M('bett2', [-11, -26, 22, 25]), u2doppelbett: M('doppelbett', [-19, -28, 38, 27]),
  u2konsole: MA(['konsole0', 'konsole1'], 420, [-13, -6, 26, 5]), u2schreibtisch: M('schreibtisch', [-14, -8, 28, 7]), u2schreibtisch2: M('schreibtisch2', [-16, -9, 32, 8]),
  u2spiegel: M('spiegel', [-5, -4, 10, 3]), u2schuhregal: M('schuhregal', [-10, -5, 20, 4]), u2treppe: M('treppe', [-18, -38, 36, 26]), u2matte: M('matte', null, { flach: true }),
  u2liegestuhl: M('liegestuhl', [-13, -6, 26, 5]), u2haengematte: MA(['haenge0', 'haenge1'], 650, [[-24, -6, 4, 5], [20, -6, 4, 5]]), u2schaukel: MA(['schaukel0', 'schaukel1'], 700, [[-15, -4, 3, 3], [12, -4, 3, 3]]),
  u2schuppen: M('schuppen', [-19, -26, 38, 24], { sw: 22 }), u2huehnerstall: M('stall', [-14, -14, 28, 12], { sw: 16 }), u2grill: M('grill', [-6, -5, 12, 4], { sw: 7 }), u2laub: M('laub', [-9, -5, 18, 4]),
  u2pendeluhr: MA(['pendel0', 'pendel1'], 520, [-6, -5, 12, 4]), u2ball: M('ball', null), u2buegelbrett: M('buegel', [-14, -4, 28, 3]), u2katzenkorb: M('katzenkorb', null), u2pflanze3: M('monstera', [-6, -5, 12, 4])
};

/* ---------- Möbel-Atlas „u2moebel“ ---------- */
function atlas() {
  const W = 512, { c, g } = cv(W, 320), frames = []; let cx = 0, cy = 0, rowH = 0;
  const F = (n, w, h, fn, ol = OUT) => { if (cx + w > W) { cx = 0; cy += rowH + 1; rowH = 0; } const x = cx, y = cy, P = pen(g, x, y); fn(P.r, P.p, (ex, ey, rx, ry, col) => ell(g, ex, ey, rx, ry, col, x, y)); if (ol) outline(g, x, y, w, h, ol); frames.push([n, x, y, w, h]); cx += w + 1; rowH = Math.max(rowH, h); };
  const holz = (r, x, y, w, h, b) => { r(x, y, w, h, b || '#9a6438'); r(x, y, w, 1, sh(b || '#9a6438', 26)); r(x, y + h - 1, w, 1, sh(b || '#9a6438', -30)); };
  F('leer', 1, 1, () => {}, null);
  // Fernseher auf Lowboard (3 Bilder flimmern)
  [0, 1, 2].forEach(f => F('tele' + f, 36, 30, (r, p) => { holz(r, 1, 18, 34, 11, '#7a4b29'); r(3, 21, 14, 6, '#8a5a34'); r(19, 21, 14, 6, '#8a5a34'); p(10, 24, '#e9b941'); p(26, 24, '#e9b941'); r(2, 29, 2, 1, '#4a2e1a'); r(32, 29, 2, 1, '#4a2e1a');
    r(5, 1, 26, 16, '#26232b'); r(6, 2, 24, 13, ['#5fb8e8', '#7ad0a0', '#f2c56b'][f]); r(6, 2, 24, 4, ['#9fd8f4', '#a8e6c0', '#ffe2a0'][f]);
    if (f === 0) { r(10, 9, 6, 4, '#ffffff'); r(19, 8, 7, 5, '#2f5d4a'); } if (f === 1) { r(9, 7, 4, 6, '#e8424a'); r(16, 9, 10, 4, '#3f8f3c'); } if (f === 2) { r(8, 10, 18, 3, '#c8432e'); r(14, 5, 4, 5, '#ffffff'); }
    r(16, 15, 4, 3, '#26232b'); r(28, 13, 1, 1, f === 1 ? '#62c370' : '#e8424a'); }));
  F('sofaback', 48, 22, (r, p) => { r(1, 6, 46, 12, '#4f7fa8'); r(1, 6, 46, 2, '#6f9fc8'); r(0, 9, 4, 11, '#3f6a90'); r(44, 9, 4, 11, '#3f6a90'); r(4, 1, 13, 7, '#e9c46a'); r(31, 2, 12, 6, '#d4603a'); r(19, 3, 9, 5, '#62c370');
    for (let x = 6; x < 44; x += 8) r(x, 9, 1, 8, '#41698d'); r(2, 18, 44, 2, '#2f5374'); r(2, 20, 2, 2, '#5e3a20'); r(44, 20, 2, 2, '#5e3a20'); });
  F('couchtisch', 32, 16, (r, p, E) => { holz(r, 1, 4, 30, 6, '#8a5a34'); r(2, 10, 2, 5, '#5e3a20'); r(28, 10, 2, 5, '#5e3a20'); E(9, 3, 4, 2, '#f3efe4'); r(8, 1, 2, 2, '#f6a23a'); r(10, 1, 2, 2, '#e8424a'); r(19, 2, 7, 3, '#2d63b3'); r(20, 1, 5, 1, '#5b93d1'); p(28, 3, '#ffffff'); });
  [0, 1].forEach(f => F('radio' + f, 16, 24, (r, p) => { holz(r, 1, 12, 14, 3, '#8a5a34'); r(3, 15, 2, 8, '#6e4425'); r(11, 15, 2, 8, '#6e4425'); r(3, 20, 10, 1, '#6e4425');
    r(2, 3, 12, 9, '#c8432e'); r(2, 3, 12, 1, '#e8645a'); r(3, 5, 6, 5, '#3a2a22'); for (let y = 5; y < 10; y += 2) r(3, y, 6, 1, '#5e4a3e'); r(10, 5, 3, 2, '#f3ead2'); p(11, 8, f ? '#ffd23f' : '#e9b941'); r(12, 0, 1, 3, '#3b3d4a'); if (f) p(1, 1, '#ffd23f'); }));
  F('kuehlschrank', 22, 38, (r, p) => { r(1, 1, 20, 36, '#e9edf0'); r(1, 1, 20, 1, '#ffffff'); r(19, 2, 2, 35, '#c4c9d1'); r(1, 13, 20, 1, '#b4bac4'); r(16, 5, 2, 6, '#9aa0aa'); r(16, 17, 2, 10, '#9aa0aa');
    r(4, 17, 5, 6, '#fff7e8'); r(5, 18, 3, 1, '#2d63b3'); r(5, 20, 3, 1, '#2d63b3'); p(6, 16, '#e8424a'); r(10, 22, 3, 3, '#ffd23f'); r(4, 26, 4, 3, '#62c370'); r(4, 5, 7, 5, '#ff9ec4'); r(5, 6, 5, 1, '#ffffff'); r(2, 37, 3, 1, '#6b707a'); r(17, 37, 3, 1, '#6b707a'); });
  F('herd', 24, 30, (r, p, E) => { r(1, 10, 22, 19, '#f1ece0'); r(1, 10, 22, 2, '#ffffff'); r(3, 15, 18, 10, '#3a3a44'); r(4, 16, 16, 8, '#4a4a56'); r(6, 17, 12, 1, '#7a7a88'); r(19, 11, 3, 3, '#b4bac4');
    [4, 9, 14].forEach(x => p(x, 13, '#3a3a44')); E(12, 9, 9, 3, '#2b2a30'); r(5, 3, 14, 6, '#b8783f'); r(5, 3, 14, 1, '#d29a5f'); r(4, 4, 2, 1, '#8a5a34'); r(18, 4, 2, 1, '#8a5a34'); r(7, 2, 10, 1, '#c98d55'); p(12, 1, '#5e3a20'); });
  F('theke', 30, 26, (r, p, E) => { holz(r, 1, 9, 28, 16, '#b8783f'); r(1, 7, 28, 3, '#e6e0d4'); r(3, 13, 11, 10, '#a86b36'); r(16, 13, 11, 10, '#a86b36'); p(13, 17, '#e9b941'); p(16, 17, '#e9b941');
    r(5, 4, 12, 3, '#d29a5f'); E(8, 4, 2.5, 2, '#e8424a'); E(13, 4, 2.5, 2, '#d03a3a'); r(18, 3, 7, 4, '#e9c46a'); r(18, 3, 7, 1, '#f6dc8a'); p(26, 5, '#f3efe4'); r(26, 3, 2, 2, '#ffffff'); });
  [0, 1].forEach(f => F('spuele' + f, 30, 26, (r, p) => { holz(r, 1, 9, 28, 16, '#b8783f'); r(1, 7, 28, 3, '#e6e0d4'); r(4, 8, 16, 2, '#9aa0aa'); r(3, 13, 11, 10, '#a86b36'); r(16, 13, 11, 10, '#a86b36');
    r(11, 1, 2, 7, '#b4bac4'); r(11, 1, 6, 2, '#b4bac4'); p(16, 3, '#9aa0aa'); if (f) p(16, 5, '#7fc7f0'); else p(16, 7, '#7fc7f0'); r(22, 4, 5, 4, '#f3efe4'); r(23, 2, 3, 2, '#62c370'); }));
  F('esstisch', 48, 28, (r, p, E) => { r(2, 6, 44, 14, '#f3efe4'); for (let x = 2; x < 46; x += 4) for (let y = 6; y < 20; y += 4) if (((x + y) >> 2) & 1) r(x, y, 4, 4, '#e8a0a0'); r(2, 19, 44, 3, '#d8c8b8');
    r(4, 22, 2, 5, '#6e4425'); r(42, 22, 2, 5, '#6e4425'); E(12, 11, 4, 2.5, '#ffffff'); E(36, 11, 4, 2.5, '#ffffff'); E(24, 10, 6, 3, '#c4603a'); E(23, 9, 2, 1.5, '#f6a23a'); E(26, 9, 2, 1.5, '#ffd23f'); p(24, 7, '#62c370');
    r(18, 14, 3, 3, '#e8f4ff'); r(28, 14, 3, 3, '#ffb347'); r(8, 15, 6, 1, '#b4bac4'); r(34, 15, 6, 1, '#b4bac4'); });
  F('stuhl', 12, 18, (r, p) => { r(2, 1, 8, 7, '#9a6438'); for (let x = 3; x < 10; x += 2) r(x, 2, 1, 5, '#c98d55'); r(1, 8, 10, 3, '#d8b070'); r(1, 8, 10, 1, '#ecc88a'); r(2, 11, 1, 6, '#6e4425'); r(9, 11, 1, 6, '#6e4425'); });
  F('badewanne', 40, 24, (r, p, E) => { r(1, 6, 38, 16, '#f6f8fa'); r(1, 6, 38, 2, '#ffffff'); r(4, 8, 32, 8, '#bfe6f8'); r(4, 8, 32, 2, '#e6f6ff'); [8, 15, 22, 29].forEach((x, i) => E(x, 9, 2.5, 1.5, '#ffffff')); r(2, 22, 3, 1, '#c9a03a'); r(35, 22, 3, 1, '#c9a03a');
    r(33, 1, 2, 7, '#b4bac4'); r(31, 1, 6, 2, '#b4bac4'); r(3, 0, 1, 7, '#c9a03a'); for (let y = 0; y < 7; y++) r(4, y, 3, 1, y % 2 ? '#f6d8e8' : '#ffc0dc'); });
  [0, 1].forEach(f => F('dusche' + f, 24, 40, (r, p) => { r(1, 2, 22, 36, '#cfe8ef'); r(1, 2, 22, 1, '#ffffff'); r(2, 36, 20, 3, '#e6eef2'); r(17, 3, 3, 2, '#b4bac4'); r(18, 5, 1, 2, '#9aa0aa');
    for (let k = 0; k < 6; k++) p(6 + (k * 7 + f * 3) % 12, 10 + ((k * 9 + f * 13) % 24), '#7fc7f0'); r(1, 2, 3, 36, 'rgba(255,255,255,0.5)'); for (let y = 4; y < 36; y += 6) r(21, y, 1, 4, '#9fd3e8'); r(2, 0, 20, 2, '#b4bac4'); }));
  F('waschbecken', 18, 26, (r, p, E) => { r(4, 10, 10, 15, '#e9edf0'); r(12, 10, 2, 15, '#c4c9d1'); E(9, 9, 8, 3, '#f6f8fa'); E(9, 8, 6, 2, '#cfe8ef'); r(8, 3, 2, 4, '#b4bac4'); r(7, 3, 4, 1, '#b4bac4'); r(1, 6, 3, 3, '#ff9ec4'); p(2, 4, '#62c370'); p(16, 6, '#7fc7f0'); r(15, 5, 2, 3, '#ffd23f'); });
  F('wc', 14, 20, (r, p, E) => { r(2, 1, 10, 7, '#f6f8fa'); r(2, 1, 10, 1, '#ffffff'); r(10, 3, 2, 1, '#b4bac4'); E(7, 12, 5.5, 4, '#f6f8fa'); E(7, 12, 4, 2.6, '#e6eef2'); r(4, 15, 6, 4, '#e9edf0'); r(3, 6, 8, 3, '#fff7e8'); r(4, 7, 6, 1, '#9a8f8f'); });
  [0, 1, 2].forEach(f => F('wm' + f, 20, 22, (r, p, E) => { r(1, 1, 18, 20, '#f1ece0'); r(1, 1, 18, 1, '#ffffff'); r(2, 2, 16, 4, '#d8dbe0'); p(15, 3, '#62c370'); r(3, 3, 6, 1, '#9aa0aa');
    E(10, 13, 6, 6, '#9aa0aa'); E(10, 13, 4.6, 4.6, '#7fc7f0'); const a = f * 2.1; for (let k = 0; k < 3; k++) { const t = a + k * 2.1; p(Math.round(10 + Math.cos(t) * 3), Math.round(13 + Math.sin(t) * 3), ['#e8424a', '#ffd23f', '#ffffff'][k]); } }));
  F('waeschekorb', 14, 14, (r, p) => { r(1, 4, 12, 9, '#c9a26a'); for (let y = 5; y < 13; y += 2) r(1, y, 12, 1, '#a8804a'); r(2, 1, 4, 4, '#e8424a'); r(6, 0, 4, 4, '#3f86d8'); r(9, 2, 3, 3, '#ffd23f'); p(4, 0, '#ffffff'); });
  F('werkzeug', 16, 10, (r, p) => { r(1, 3, 14, 6, '#c8432e'); r(1, 3, 14, 1, '#e8645a'); r(5, 1, 6, 2, '#3b3d4a'); r(3, 5, 3, 1, '#b4bac4'); r(10, 5, 4, 1, '#ffd23f'); });
  F('ente', 8, 7, (r, p) => { r(1, 3, 6, 3, '#ffd23f'); r(4, 1, 3, 3, '#ffd23f'); p(7, 2, '#f39a2a'); p(5, 2, '#2b1d1f'); });
  const bett = (n, decke, deckeL, muster) => F(n, 24, 36, (r, p, E) => { holz(r, 0, 0, 24, 6, '#8a5a34'); r(2, 2, 20, 2, '#b07a4c'); r(2, 6, 20, 7, '#fff7e8'); r(3, 7, 18, 4, '#ffffff'); r(1, 12, 22, 21, decke); r(1, 12, 22, 2, deckeL);
    muster(r, p, E); r(1, 32, 22, 2, sh(decke, -30)); r(0, 6, 1, 28, '#6e4425'); r(23, 6, 1, 28, '#6e4425'); r(1, 34, 2, 2, '#5e3a20'); r(21, 34, 2, 2, '#5e3a20'); });
  bett('bett', '#3f6fb8', '#5b8fd6', (r, p) => { [[5, 17], [14, 20], [8, 25], [18, 27], [11, 30], [4, 29]].forEach(([x, y]) => { p(x, y, '#ffd23f'); p(x - 1, y, '#ffe88a'); p(x + 1, y, '#ffe88a'); p(x, y - 1, '#ffe88a'); }); });
  bett('bett2', '#c8432e', '#e8645a', (r, p) => { r(6, 18, 10, 6, '#62c370'); r(14, 15, 4, 4, '#62c370'); p(16, 16, '#1c1418'); r(4, 23, 3, 3, '#62c370'); r(8, 24, 2, 4, '#4f9a3c'); r(13, 24, 2, 4, '#4f9a3c'); for (let x = 7; x < 15; x += 2) p(x, 17, '#ffd23f'); r(15, 26, 8, 7, '#e8645a'); });
  F('doppelbett', 40, 38, (r, p) => { holz(r, 0, 0, 40, 7, '#7a4b29'); r(3, 2, 34, 3, '#9a6438'); r(3, 7, 15, 6, '#fff7e8'); r(22, 7, 15, 6, '#fff7e8'); p(10, 9, '#b48ae0'); p(29, 9, '#b48ae0');
    r(1, 12, 38, 23, '#f2e4c8'); r(1, 12, 38, 2, '#fff4dc'); for (let y = 16; y < 34; y += 4) for (let x = 3; x < 38; x += 6) { p(x, y, '#d8b880'); p(x + 1, y + 1, '#c9a26a'); } r(1, 26, 38, 6, '#8a6aa8'); r(1, 26, 38, 1, '#a88ac6'); r(0, 35, 40, 2, '#5e3a20'); r(1, 37, 2, 1, '#4a2e1a'); r(37, 37, 2, 1, '#4a2e1a'); });
  [0, 1].forEach(f => F('konsole' + f, 28, 24, (r, p) => { holz(r, 1, 15, 26, 6, '#b8783f'); r(3, 21, 2, 2, '#6e4425'); r(23, 21, 2, 2, '#6e4425'); r(5, 2, 18, 12, '#26232b'); r(6, 3, 16, 9, f ? '#8b5cc8' : '#2d63b3');
    r(7, 9, 14, 2, '#62c370'); r(8 + f * 6, 7, 3, 2, '#e8424a'); r(16 - f * 4, 5, 2, 2, '#ffd23f'); r(12, 14, 4, 1, '#26232b'); r(4, 16, 8, 3, '#e9edf0'); r(16, 16, 6, 3, '#3a3a44'); p(18, 17, '#e8424a'); p(20, 17, '#3f86d8'); }));
  F('schreibtisch', 30, 24, (r, p, E) => { holz(r, 1, 10, 28, 4, '#c98d55'); r(2, 14, 2, 9, '#8a5a34'); r(20, 14, 8, 9, '#a86b36'); r(21, 16, 6, 2, '#8a5a34'); r(21, 19, 6, 2, '#8a5a34');
    r(3, 6, 9, 4, '#fff7e8'); r(4, 7, 7, 1, '#9a8f8f'); r(13, 5, 5, 5, '#3f86d8'); r(13, 5, 5, 1, '#6aa8f0'); r(22, 2, 1, 8, '#3b3d4a'); r(20, 1, 6, 3, '#62c370'); r(24, 7, 3, 3, '#e8424a'); p(8, 4, '#ffd23f'); });
  F('schreibtisch2', 34, 28, (r, p, E) => { holz(r, 1, 13, 32, 4, '#7a4b29'); r(2, 17, 9, 10, '#6e4425'); r(23, 17, 9, 10, '#6e4425'); r(3, 19, 7, 3, '#5e3a20'); r(24, 19, 7, 3, '#5e3a20');
    r(11, 2, 14, 10, '#3b3d4a'); r(12, 3, 12, 7, '#5fb8e8'); r(13, 4, 6, 1, '#ffffff'); r(13, 6, 9, 1, '#bfe6f8'); r(16, 12, 4, 1, '#3b3d4a'); r(2, 9, 8, 4, '#fff7e8'); r(3, 8, 8, 4, '#f3efe4'); r(27, 9, 3, 4, '#f3efe4'); r(27, 8, 3, 1, '#8a5a34'); p(28, 7, '#c8a070'); r(12, 13, 10, 1, '#d8dbe0'); });
  F('spiegel', 14, 30, (r, p, E) => { E(7, 12, 6, 11, '#c9a03a'); E(7, 12, 4.6, 9.4, '#cfe8ef'); r(4, 6, 2, 6, '#ffffff'); p(9, 16, '#a6cdd8'); r(5, 23, 4, 4, '#8a5a34'); r(2, 27, 10, 2, '#7a4b29'); });
  F('schuhregal', 22, 14, (r, p) => { holz(r, 1, 3, 20, 10, '#8a5a34'); r(2, 7, 18, 1, '#6e4425'); r(3, 4, 4, 3, '#e8424a'); r(8, 4, 4, 3, '#3a3a44'); r(14, 4, 5, 3, '#3f86d8'); r(3, 9, 5, 3, '#f6f2ea'); r(10, 9, 4, 3, '#62c370'); r(16, 8, 3, 4, '#ffd23f'); });
  F('treppe', 40, 56, (r, p) => { for (let i = 0; i < 9; i++) { const y = 50 - i * 6, x = 4 + i * 1; r(x, y, 30 - i, 6, i % 2 ? '#a86b36' : '#b8783f'); r(x, y, 30 - i, 1, '#d29a5f'); r(x, y + 5, 30 - i, 1, '#7a4b29'); }
    for (let i = 0; i < 9; i++) r(36 - i, 4 + i * 6, 2, 50 - i * 6, '#6e4425'); r(0, 20, 3, 36, '#5e3a20'); for (let y = 24; y < 54; y += 6) r(1, y, 1, 4, '#8a5a34'); r(0, 18, 4, 3, '#c9a03a'); r(28, 0, 10, 8, 'rgba(40,20,10,0.25)'); });
  F('matte', 24, 10, (r, p) => { r(0, 1, 24, 8, '#8a6a3a'); r(1, 2, 22, 6, '#a8804a'); [3, 7, 11, 15, 19].forEach((x, i) => r(x, 4, 2, 2, ['#e8424a', '#ffd23f', '#62c370', '#3f86d8', '#ff8fb1'][i])); }, null);
  F('liegestuhl', 28, 16, (r, p) => { for (let x = 2; x < 26; x += 4) r(x, 3, 2, 8, ((x >> 2) & 1) ? '#ffffff' : '#2d8ac8'); r(1, 3, 26, 1, '#8a5a34'); r(1, 11, 26, 1, '#8a5a34'); r(2, 12, 1, 3, '#6e4425'); r(25, 12, 1, 3, '#6e4425'); r(20, 1, 6, 3, '#e9edf0'); });
  [0, 1].forEach(f => F('haenge' + f, 48, 26, (r, p) => { r(1, 2, 3, 23, '#7a4b29'); r(44, 2, 3, 23, '#7a4b29'); const d = f ? 1 : 0; for (let x = 4; x < 44; x++) { const y = Math.round(9 + Math.sin((x - 4) / 40 * Math.PI) * (7 + d)); r(x, y, 1, 3, ((x >> 2) & 1) ? '#e8a33d' : '#d4603a'); }
    r(18, 14 + d, 9, 3, '#5a3f7a'); r(18, 14 + d, 9, 1, '#7a5f9a'); p(26, 15 + d, '#e9b941'); }));
  [0, 1].forEach(f => F('schaukel' + f, 32, 36, (r, p) => { r(1, 4, 2, 31, '#8a5a34'); r(29, 4, 2, 31, '#8a5a34'); r(0, 2, 32, 3, '#6e4425'); const o = f ? 2 : -1; r(10 + o, 5, 1, 20, '#c9b08a'); r(21 + o, 5, 1, 20, '#c9b08a'); r(8 + o, 25, 16, 3, '#c8432e'); r(8 + o, 25, 16, 1, '#e8645a'); }));
  F('schuppen', 40, 40, (r, p) => { r(3, 14, 34, 25, '#a86b36'); for (let x = 3; x < 37; x += 4) r(x, 14, 1, 25, '#8a5a34'); for (let i = 0; i < 12; i++) r(1 + i, 13 - i, 38 - i * 2, 1, i % 3 ? '#4f7a3a' : '#3f6a30');
    r(15, 22, 11, 17, '#6e4425'); r(16, 23, 9, 15, '#7a4b29'); p(23, 31, '#e9b941'); r(5, 18, 7, 6, '#bfe6f8'); r(8, 18, 1, 6, '#6e4425'); r(5, 21, 7, 1, '#6e4425'); r(28, 30, 6, 9, '#c9b08a'); r(29, 26, 1, 4, '#8a8f99'); });
  F('stall', 30, 28, (r, p) => { r(3, 10, 24, 15, '#e8d6b0'); for (let x = 3; x < 27; x += 3) r(x, 10, 1, 15, '#c9b08a'); for (let i = 0; i < 9; i++) r(1 + i, 9 - i, 28 - i * 2, 1, '#c4603a'); r(11, 15, 8, 10, '#5e3a20'); r(12, 16, 6, 9, '#3a2a22');
    r(13, 18, 4, 3, '#f6f2ea'); p(16, 18, '#e0483a'); r(4, 25, 2, 2, '#6e4425'); r(24, 25, 2, 2, '#6e4425'); r(20, 22, 6, 3, '#e8c46a'); });
  F('grill', 16, 20, (r, p, E) => { E(8, 7, 7, 4, '#2b2a30'); r(2, 4, 12, 1, '#5a5a66'); for (let x = 3; x < 14; x += 2) p(x, 5, '#8a8f99'); r(7, 10, 2, 8, '#3b3d4a'); r(3, 17, 10, 2, '#3b3d4a'); r(4, 2, 3, 2, '#e8424a'); r(9, 2, 3, 2, '#c98d55'); });
  F('laub', 22, 12, (r, p, E) => { E(11, 7, 10, 5, '#b8783f'); for (let k = 0; k < 40; k++) p(2 + Math.floor(hash(k, 1, 91) * 18), 3 + Math.floor(hash(k, 2, 91) * 8), ['#d29a5f', '#e8a33d', '#c4603a', '#8a5a34', '#e9c46a'][k % 5]); });
  F('ball', 8, 8, (r, p, E) => { E(4, 4, 3.5, 3.5, '#f6f2ea'); p(3, 3, '#2b2a30'); p(5, 5, '#2b2a30'); p(5, 2, '#2b2a30'); r(2, 5, 2, 1, '#2b2a30'); });
  F('buegel', 32, 20, (r, p, E) => { E(16, 6, 15, 3, '#d8dbe0'); r(2, 4, 28, 3, '#9fd3e8'); for (let x = 3; x < 29; x += 3) p(x, 5, '#ffffff'); r(8, 9, 1, 10, '#8a8f99'); r(23, 9, 1, 10, '#8a8f99'); r(8, 13, 16, 1, '#8a8f99');
    r(20, 0, 8, 4, '#f6f8fa'); r(21, 0, 6, 1, '#ffffff'); r(3, 1, 10, 3, '#e8424a'); r(3, 1, 10, 1, '#ff7a7a'); });
  F('katzenkorb', 16, 10, (r, p, E) => { E(8, 6, 7, 3.6, '#c9a26a'); E(8, 5, 5, 2.4, '#e8d6b0'); for (let x = 2; x < 15; x += 2) p(x, 8, '#a8804a'); p(6, 5, '#8a8f99'); });
  F('monstera', 18, 30, (r, p, E) => { r(5, 22, 8, 7, '#e9e3d6'); r(4, 21, 10, 2, '#ffffff'); r(8, 12, 2, 10, '#4f7a3a');
    [[4, 10, 5, 4], [13, 9, 5, 4], [6, 4, 4, 4], [12, 3, 4, 3], [9, 14, 4, 3]].forEach(([x, y, rx, ry]) => { E(x, y, rx, ry, '#2f7a3a'); E(x - 1, y - 1, rx - 1.5, ry - 1.5, '#3f8f3c'); p(x, y, '#e9e3d6'); p(x + 1, y + 1, '#1f5a2a'); }); });
  [0, 1].forEach(f => F('vorhang' + f, 7, 33, (r, p) => { for (let y = 0; y < 33; y++) { const dx = f ? Math.round(Math.sin(y / 33 * Math.PI) * 1.4) : 0; r(dx, y, 7, 1, '#d9603b'); if (y % 3 === 0) { p(2 + dx, y, '#b04b2f'); p(5 + dx, y, '#e8805a'); } } r(0, 0, 7, 2, '#6e4425'); }, null));
  [0, 1].forEach(f => F('pendel' + f, 14, 36, (r, p, E) => { r(2, 6, 10, 28, '#7a4b29'); r(1, 2, 12, 6, '#8a5a34'); r(1, 2, 12, 1, '#b07a4c'); E(7, 6, 4, 4, '#fff7e8'); r(7, 3, 1, 3, '#17393f'); r(7, 6, 2, 1, '#17393f');
    r(4, 14, 6, 16, '#3a2414'); const x = f ? 8 : 5; r(x, 15, 1, 9, '#c9a03a'); E(x + 0.5, 25, 2, 2, '#e9c46a'); r(1, 33, 12, 2, '#5e3a20'); }));
  F('gartentor', 32, 36, (r, p) => { r(0, 4, 5, 31, '#e9dcc6'); r(27, 4, 5, 31, '#e9dcc6'); r(0, 2, 6, 3, '#c4603a'); r(26, 2, 6, 3, '#c4603a');
    for (let x = 5; x < 12; x += 2) r(x, 10, 1, 24, '#3f8f6a'); r(5, 12, 7, 2, '#2f7a5a'); r(5, 28, 7, 2, '#2f7a5a'); p(12, 20, '#e9b941'); }, null);
  return { canvas: c, frames };
}

/* ---------- Fassade der Casa (192×144) mit Namensschild ---------- */
function casa(name) {
  const W = 192, H = 144, { c, g } = cv(W, H), { r, p } = pen(g), E = (x, y, rx, ry, col) => ell(g, x, y, rx, ry, col);
  const PUTZ = '#f7efe0', PUTZS = '#e8dcc6';
  // Wand mit Putzstruktur
  for (let y = 40; y < 132; y++) for (let x = 8; x < 184; x++) { const n = A.vnoise ? A.vnoise(x, y, 5, 41) + A.dith(x, y) * 0.2 : hash(x, y, 4); p(x, y, n < 0.22 ? PUTZS : n > 0.82 ? '#fffaf0' : PUTZ); }
  // Eckquader und Sockel
  for (let y = 44; y < 132; y += 8) { r(8, y, 7, 7, '#e2cfaa'); r(177, y + 4, 7, 7, '#e2cfaa'); }
  r(8, 128, 176, 16, '#c9b48e'); for (let x = 8; x < 184; x += 12) r(x, 128, 1, 16, '#a89470'); r(8, 128, 176, 1, '#e2cfaa');
  // Dach: Mönch-und-Nonne-Ziegel mit Traufe
  for (let y = 20; y < 42; y++) { const ins = Math.max(0, Math.round((26 - y) * 1.6)); for (let x = ins; x < W - ins; x++) { const t = ((x + (y & 4 ? 3 : 0)) % 7); p(x, y, t < 1 ? '#8e3a1f' : t < 3 ? '#c4603a' : t < 5 ? '#d4703f' : '#b4502e'); } }
  for (let x = 0; x < W; x += 7) r(x, 40, 6, 3, '#a84a2a'); r(0, 43, W, 2, 'rgba(60,30,10,0.35)'); r(150, 4, 14, 20, '#e2cfaa'); r(148, 2, 18, 4, '#c4603a'); r(152, 8, 10, 1, '#c9b48e');
  // Fenster unten mit Gittern, Läden und Blumenkästen
  const fenster = (x, y, w, h, offen) => { r(x - 2, y - 2, w + 4, h + 4, '#d8c8a8'); r(x, y, w, h, '#2b3a55'); r(x + 2, y + 2, w - 4, h - 6, '#4a6a8a'); r(x + 3, y + 3, 4, 3, '#9fc8e8');
    if (offen) { r(x + 3, y + 2, 5, h - 6, '#f6e3c8'); r(x + w - 8, y + 2, 5, h - 6, '#f6e3c8'); }
    const L = '#3f8f6a', LS = '#2f6a50'; r(x - 10, y, 8, h, L); r(x + w + 2, y, 8, h, L); for (let k = y + 2; k < y + h; k += 3) { r(x - 9, k, 6, 1, LS); r(x + w + 3, k, 6, 1, LS); } };
  const gitter = (x, y, w, h) => { for (let k = x + 2; k < x + w; k += 5) r(k, y, 1, h, '#2b2a30'); r(x, y + 4, w, 1, '#2b2a30'); r(x, y + h - 5, w, 1, '#2b2a30'); };
  const kasten = (x, y, w) => { r(x, y, w, 5, '#c4603a'); r(x, y, w, 1, '#d9774e'); for (let k = x + 1; k < x + w - 1; k += 3) { E(k + 1, y - 1, 2, 2, '#3f8f3c'); p(k + 1, y - 3, '#e8424a'); p(k, y - 2, '#ff6a6a'); p(k + 2, y - 2, '#d03a3a'); } };
  fenster(26, 94, 26, 28, true); gitter(26, 94, 26, 28); kasten(23, 122, 32);
  fenster(140, 94, 26, 28, false); gitter(140, 94, 26, 28); kasten(137, 122, 32);
  // Haustür mit Bogen, Kachelrahmen, Schild, Laterne, Stufen
  for (let y = 84; y < 132; y++) for (let x = 78; x < 114; x++) { const inB = y > 92 || Math.hypot(x - 96, y - 96) < 18; if (!inB) continue; const rand = x < 82 || x > 109 || (y < 98 && Math.hypot(x - 96, y - 96) > 14); p(x, y, rand ? (((x + y) >> 2) & 1 ? '#2d63b3' : '#eef6ff') : '#3f8f6a'); }
  r(83, 98, 26, 32, '#3f8f6a'); r(95, 98, 2, 32, '#2f6a50'); for (let y = 102; y < 128; y += 8) { r(85, y, 9, 6, '#4fa07a'); r(98, y, 9, 6, '#4fa07a'); } p(93, 114, '#e9b941'); p(99, 114, '#e9b941'); r(90, 92, 12, 4, '#9fc8e8');
  r(84, 130, 24, 3, '#d8c8a8'); r(80, 133, 32, 4, '#c9b48e'); r(76, 137, 40, 5, '#b8a47c');
  r(118, 98, 2, 8, '#2b2a30'); r(115, 104, 8, 9, '#2b2a30'); r(116, 105, 6, 7, '#ffd56a'); r(117, 106, 2, 3, '#fff3c0');
  // Balkon oben mit Fenstertür, Geländer, Töpfen; Fenster links mit geschlossenen Läden, rechts offen
  r(66, 48, 60, 30, '#d8c8a8'); r(70, 50, 52, 26, '#2b3a55'); r(72, 52, 22, 24, '#4a6a8a'); r(98, 52, 22, 24, '#4a6a8a'); r(74, 53, 6, 22, '#f6e3c8'); r(112, 53, 6, 22, '#f6e3c8'); r(95, 50, 2, 26, '#d8c8a8');
  r(60, 76, 72, 4, '#bfae8a'); r(60, 80, 72, 2, 'rgba(60,30,10,0.3)'); r(60, 62, 72, 2, '#2b2a30'); for (let x = 61; x < 132; x += 4) r(x, 62, 1, 14, '#2b2a30'); r(60, 70, 72, 1, '#2b2a30');
  [64, 78, 114, 126].forEach((x, i) => { r(x - 3, 56, 7, 6, '#c4603a'); E(x, 54, 4, 3, '#3f8f3c'); p(x - 1, 52, ['#e8424a', '#ffd23f', '#ff8fb1', '#e8424a'][i]); p(x + 2, 53, ['#ff6a6a', '#ffe88a', '#ffb0d0', '#ff6a6a'][i]); });
  const laeden = (x, y, w, h, zu) => { const L = '#3f8f6a', LS = '#2f6a50'; r(x - 2, y - 2, w + 4, h + 4, '#d8c8a8'); if (zu) { r(x, y, w, h, L); r(x + (w >> 1), y, 1, h, LS); for (let k = y + 2; k < y + h; k += 3) r(x + 1, k, w - 2, 1, LS); }
    else { r(x, y, w, h, '#2b3a55'); r(x + 2, y + 2, w - 4, h - 4, '#4a6a8a'); r(x + 3, y + 3, 5, h - 6, '#f6e3c8'); r(x - 9, y, 7, h, L); r(x + w + 2, y, 7, h, L); } };
  { const txt = ('CASA DE ' + String(name || '').toUpperCase()).slice(0, 18), tw = A.textWidth(txt), bx = 96 - Math.round(tw / 2) - 4;
    r(bx - 1, 63, tw + 10, 11, '#1f4a8a'); r(bx, 64, tw + 8, 9, '#eef6ff'); r(bx, 64, tw + 8, 1, '#ffffff'); r(bx, 72, tw + 8, 1, '#2d63b3'); A.drawText(g, txt, bx + 4, 66, '#1f4a8a'); p(bx + 1, 65, '#ffd23f'); p(bx + tw + 6, 65, '#ffd23f'); }
  laeden(24, 52, 24, 24, true); laeden(144, 52, 24, 24, false); r(22, 77, 28, 3, '#bfae8a'); r(142, 77, 28, 3, '#bfae8a');
  // Bougainvillea an der rechten Ecke, Efeu links
  for (let k = 0; k < 220; k++) { const t = hash(k, 7, 42), y = 40 + Math.floor(t * 92), x = 168 + Math.floor(hash(k, 8, 42) * 18) - Math.floor((132 - y) * 0.06); p(x, y, ['#c2307a', '#e04a9a', '#9a2a6a', '#3f8f3c', '#f06ab0'][k % 5]); }
  for (let k = 0; k < 120; k++) { const y = 80 + Math.floor(hash(k, 9, 43) * 48), x = 8 + Math.floor(hash(k, 10, 43) * 12); p(x, y, ['#3f8f3c', '#2f7a34', '#5fae4c'][k % 3]); }
  // Schatten unter der Traufe
  g.fillStyle = 'rgba(60,30,10,0.18)'; g.fillRect(8, 45, 176, 4);
  outline(g, 0, 0, W, H, '#4a3028');
  return c;
}
/* ---------- Rückwand zum Garten (Länge w Kacheln, 64 hoch) mit Küchentür in der Mitte ---------- */
function rueckwand(w) {
  const W = w * 16, H = 64, { c, g } = cv(W, H), { r, p } = pen(g), mid = W >> 1;
  for (let y = 10; y < 56; y++) for (let x = 0; x < W; x++) { const n = A.vnoise ? A.vnoise(x, y, 5, 44) + A.dith(x, y) * 0.2 : hash(x, y, 5); p(x, y, n < 0.22 ? '#e8dcc6' : n > 0.82 ? '#fffaf0' : '#f7efe0'); }
  for (let y = 0; y < 10; y++) for (let x = 0; x < W; x++) { const t = (x + (y & 4 ? 3 : 0)) % 7; p(x, y, t < 1 ? '#8e3a1f' : t < 3 ? '#c4603a' : '#d4703f'); }
  r(0, 10, W, 2, 'rgba(60,30,10,0.3)'); r(0, 54, W, 10, '#c9b48e'); r(0, 54, W, 1, '#e2cfaa');
  for (let x = 24; x < W - 20; x += 56) { if (Math.abs(x + 11 - mid) < 30) continue; r(x - 2, 20, 26, 24, '#d8c8a8'); r(x, 22, 22, 20, '#2b3a55'); r(x + 2, 24, 18, 16, '#4a6a8a'); r(x + 3, 25, 4, 3, '#9fc8e8'); r(x - 8, 22, 6, 20, '#3f8f6a'); r(x + 24, 22, 6, 20, '#3f8f6a'); r(x - 2, 43, 26, 3, '#c4603a'); for (let k = x; k < x + 22; k += 3) p(k + 1, 42, '#e8424a'); }
  r(mid - 15, 22, 30, 34, '#d8c8a8'); r(mid - 13, 24, 26, 32, '#2a1d1a'); r(mid - 13, 24, 8, 32, '#3f8f6a'); r(mid - 12, 26, 6, 28, '#4fa07a'); r(mid - 3, 30, 14, 26, 'rgba(255,220,160,0.15)'); r(mid - 15, 56, 30, 4, '#c9b48e');
  for (let k = 0; k < Math.floor(W / 3); k++) { const x = Math.floor(hash(k, 1, 45) * W), y = 12 + Math.floor(hash(k, 2, 45) * 40); if (Math.abs(x - mid) < 18) continue; if (hash(k, 3, 45) < 0.5) p(x, y, ['#3f8f3c', '#2f7a34', '#5fae4c'][k % 3]); }
  outline(g, 0, 0, W, H, '#4a3028');
  return c;
}

/* ---------- Registrierung (beim ersten Betreten eines Raums der Casa) ---------- */
A.u2Texturen = function (scene) {
  const tx = scene.textures;
  if (!tx.exists('u2moebel')) { const at = atlas(), t = tx.addCanvas('u2moebel', at.canvas); at.frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h)); }
  const key = 'u2-casa-' + figur(); if (!tx.exists(key)) tx.addCanvas(key, casa(LX.State && LX.State.name));
  const C = LX.Content; Object.values(C.gebiete || {}).concat(Object.values(C.rooms || {})).filter(d => d.u2).forEach(d => (d.objects || []).forEach(o => { if (o.k === 'u2hauswand' && !tx.exists('u2wand-' + o.w)) tx.addCanvas('u2wand-' + o.w, rueckwand(o.w)); }));
};
A.u2Glow = function (scene) { const k = 'u2-glow'; if (!scene.textures.exists(k)) { const { c, g } = cv(72, 72); for (let rr = 34; rr > 0; rr -= 2) { g.fillStyle = `rgba(255,214,120,${(0.05 + (34 - rr) * 0.006).toFixed(3)})`; ell(g, 36, 36, rr, rr * 0.9, g.fillStyle); } scene.textures.addCanvas(k, c); } return k; };
A.u2Punkt = function (scene, col) { const k = 'u2-pt-' + col; if (!scene.textures.exists(k)) { const { c, g } = cv(2, 2); g.fillStyle = col; g.fillRect(0, 0, 2, 2); g.clearRect(1, 1, 1, 1); scene.textures.addCanvas(k, c); } return k; };
A.u2Licht = function (scene, w, h, col) { const k = 'u2-licht-' + w + 'x' + h + col; if (!scene.textures.exists(k)) { const { c, g } = cv(w, h); for (let y = 0; y < h; y++) { const a = 0.9 * (1 - y / h); g.fillStyle = col; g.globalAlpha = a; g.fillRect(Math.round(y * 0.3), y, w - Math.round(y * 0.6), 1); } g.globalAlpha = 1; scene.textures.addCanvas(k, c); } return k; };

/* ---------- Bewohner und Nachbarn (Aussehen; Bild erst bei Bedarf) ---------- */
const SK = [{ skin: '#eab78f', skinS: '#cf9270' }, { skin: '#dca47b', skinS: '#bd8460' }, { skin: '#c98d63', skinS: '#a8714c' }, { skin: '#f0c6a2', skinS: '#d6a27e' }, { skin: '#a8714c', skinS: '#8a5a3a' }];
const LK = (sk, style, hair, shirt, pants, extra) => Object.assign({ ...SK[sk], style, hair, hairL: sh(hair, 40), shirt, shirtS: sh(shirt, -40), shirtL: sh(shirt, 45), pants, pantsS: sh(pants, -30), shoe: '#3a2a22', shoeS: '#271c17' }, extra || {});
A.U2_LOOKS = {
  u2inma: LK(1, 'bun', '#3b2419', '#d4603a', '#3c4660', { chest: (r, p, y) => { r(4, y + 3, 8, 3, '#fff7e8'); } }),
  u2andres: LK(0, 'short', '#2b1b16', '#5a7fb0', '#4b4f5a', { chest: (r, p, y) => { r(7, y, 2, 3, '#f3ead2'); } }),
  u2clara: LK(1, 'curlyLong', '#2b1b16', '#9b5de5', '#2c3e6b'),
  u2tomi: LK(0, 'curlyShort', '#3b2419', '#62c370', '#3c4660', { shoe: '#e9483f', shoeS: '#a9332e' }),
  u2lalo: LK(4, 'cap', '#1f1512', '#f2b33d', '#3a3a44', { cap: '#c8432e', capS: '#a53232' }),
  u2valeria: LK(3, 'pigtails', '#c8873e', '#2ec4b6', '#4b4f7a', { rib: '#ff5f87' }),
  u2pura: LK(2, 'bun', '#d8d4cc', '#7a4fb0', '#3b3350'),
  u2benito: LK(2, 'cap', '#4a3a30', '#2f6fb3', '#2f5f9e', { cap: '#e9b941', capS: '#c99a21' }),
  u2cati: LK(3, 'bob', '#e3e0da', '#c86aa6', '#4b4f7a'),
  u2nuria: LK(0, 'bob', '#8a3a22', '#62a8a0', '#5b4a3a'),
  u2yoli: LK(4, 'curlyLong', '#1f1512', '#ffd23f', '#3e70aa'),
  u2fermin: LK(0, 'hat', '#bdb6aa', '#e9e3d6', '#6b5844', { hat: '#ecd391', hatS: '#c9ad62', hatL: '#fff0bd', band: '#2d63b3' }),
  u2ortega: LK(2, 'bald', '#d8d4cc', '#8b6a48', '#4c5a4a'),
  u2marisol: LK(1, 'scarf', '#2b1b16', '#e05a7a', '#3e4a5e', { sc: '#ffd23f', scS: '#d7a41f' }),
  u2kiko: LK(4, 'short', '#1f1512', '#e8424a', '#3c4660'),
  u2begona: LK(3, 'scarf', '#5a3a2a', '#5a9150', '#5b3f6e', { sc: '#2d63b3', scS: '#20508a' }),
  u2chema: LK(2, 'hat', '#2b1b16', '#b8a07a', '#4c5a4a', { hat: '#c9a26a', hatS: '#a8804a', hatL: '#e8c890', band: '#5e3a20' })
};
A.u2Looks = function (scene, looks) {
  const tx = scene.textures, an = scene.anims;
  (looks || []).forEach(k => {
    if (!k || !A.U2_LOOKS[k]) return;
    A.LOOKS[k] = A.LOOKS[k] || A.U2_LOOKS[k];
    if (!tx.exists('chr-' + k)) { const cvs = A.getChar(k), t = tx.addCanvas('chr-' + k, cvs); for (let i = 0; i < 16; i++) t.add(i, 0, (i % 4) * 16, Math.floor(i / 4) * 24, 16, 24); }
    if (A.heldTextur) A.heldTextur(scene, k);   // 2.8: neue Figuren (48 Bilder, 8-Phasen-Gang, eigene Animationen)
    ['down', 'left', 'right', 'up'].forEach((d, ri) => {
      if (!an.exists(`${k}-walk-${d}`)) an.create({ key: `${k}-walk-${d}`, frames: [1, 0, 2, 0].map(f => ({ key: 'chr-' + k, frame: ri * 4 + f })), frameRate: 8, repeat: -1 });
      if (!an.exists(`${k}-idle-${d}`)) an.create({ key: `${k}-idle-${d}`, frames: [0, 3].map(f => ({ key: 'chr-' + k, frame: ri * 4 + f })), frameRate: 1.6, repeat: -1 });
    });
  });
};

/* ---------- Wandschmuck (auf der Wand der Räume, x in px) ---------- */
const D = A.DEKO || (A.DEKO = {});
Object.assign(D, {
  u2fotos(g, x) { const P = pen(g, x - 22, 12); [[0, 2, 12, 10, '#c9a03a'], [14, 0, 10, 13, '#6e4425'], [26, 3, 14, 10, '#2b2a30'], [3, 15, 10, 12, '#6e4425'], [16, 16, 14, 10, '#c9a03a'], [32, 15, 10, 12, '#f3efe4']].forEach(([a, b, w, h, rc], i) => {
    P.r(a, b, w, h, rc); P.r(a + 1, b + 1, w - 2, h - 2, ['#bfe6f8', '#ffd9b0', '#cde8c0', '#f6d8e8', '#bfe6f8', '#ffe8a0'][i]); P.r(a + 2, b + h - 4, w - 4, 2, ['#e9c46a', '#8ec96a', '#2d63b3', '#d4603a', '#62c370', '#c8432e'][i]); ell(g, a + (w >> 1), b + 4, 1.6, 1.6, '#a8714c', x - 22, 12); P.p(a + (w >> 1), b + 2, '#3b2419'); }); },
  u2haken(g, x) { const P = pen(g, x - 12, 18); P.r(0, 0, 24, 3, '#8a5a34'); P.r(0, 0, 24, 1, '#b07a4c'); [3, 11, 19].forEach(k => { P.p(k, 3, '#c9a03a'); P.p(k, 4, '#c9a03a'); }); P.r(1, 5, 5, 14, '#e8424a'); P.r(9, 5, 6, 10, '#ffd23f'); P.r(17, 5, 5, 12, '#2d63b3'); },
  u2fliesenbild(g, x) { const P = pen(g, x - 10, 14); P.r(-1, -1, 22, 22, '#1f4a8a'); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { P.r(a * 10, b * 10, 10, 10, '#eef6ff'); ell(g, a * 10 + 5, b * 10 + 5, 3, 3, '#2d63b3', x - 10, 14); P.p(a * 10 + 5, b * 10 + 5, '#ffd23f'); P.p(a * 10, b * 10, '#2d63b3'); } },
  u2pfannen(g, x) { const P = pen(g, x - 20, 12); P.r(0, 0, 40, 2, '#3b3d4a'); [[4, 8, '#3a3a44'], [16, 10, '#c4603a'], [30, 7, '#8a8f99']].forEach(([a, rr, col]) => { P.r(a, 2, 1, 4, '#3b3d4a'); ell(g, a, 6 + rr, rr * 0.7, rr * 0.7, col, x - 20, 12); P.r(a - 1, 4, 3, 2, '#5e3a20'); }); },
  u2regalbrett(g, x) { const P = pen(g, x - 18, 22); P.r(0, 8, 36, 3, '#8a5a34'); P.r(0, 8, 36, 1, '#b07a4c'); [[2, '#e8424a', 6], [8, '#f3efe4', 7], [14, '#62c370', 5], [20, '#ffd23f', 6], [27, '#2d63b3', 7]].forEach(([a, col, h]) => { P.r(a, 8 - h, 5, h, col); P.r(a + 1, 7 - h, 3, 1, '#c9a03a'); P.p(a + 1, 9 - h, sh(col, 40)); }); },
  u2gemaelde(g, x) { const P = pen(g, x - 16, 12); P.r(0, 0, 32, 22, '#c9a03a'); P.r(0, 0, 32, 1, '#ecc861'); P.r(2, 2, 28, 18, '#9fd3f2'); P.r(2, 13, 28, 7, '#e9c46a'); ell(g, 22, 7, 3, 3, '#fff3b0', x - 16, 12); P.r(6, 9, 8, 5, '#f7efe0'); P.r(6, 8, 8, 1, '#c4603a'); P.r(9, 11, 2, 3, '#3f8f6a'); P.r(17, 11, 1, 3, '#5e3d27'); ell(g, 17.5, 10, 2.5, 2, '#3f8f3c', x - 16, 12); },
  u2spiegelbad(g, x) { const P = pen(g, x - 10, 10); P.r(0, 0, 20, 24, '#e9edf0'); P.r(1, 1, 18, 22, '#cfe8ef'); P.r(3, 3, 3, 10, '#ffffff'); P.r(0, 24, 20, 3, '#c4c9d1'); P.r(3, 21, 3, 3, '#ff9ec4'); P.r(13, 20, 2, 4, '#62c370'); },
  u2handtuch(g, x) { const P = pen(g, x - 9, 26); P.r(0, 0, 18, 2, '#b4bac4'); P.r(2, 2, 6, 16, '#ff8fb1'); P.r(2, 14, 6, 2, '#ffffff'); P.r(10, 2, 6, 13, '#62c3b0'); P.r(10, 11, 6, 2, '#ffffff'); },
  u2kacheln(g, x) { const P = pen(g, x - 8, 20); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { P.r(a * 8, b * 8, 8, 8, (a + b) % 2 ? '#2d63b3' : '#eef6ff'); P.p(a * 8 + 4, b * 8 + 4, '#ffd23f'); } },
  u2tuerschild(g, x) { const P = pen(g, x - 9, 20); P.r(0, 0, 18, 12, '#d8b070'); P.r(0, 0, 18, 1, '#ecc88a'); P.r(2, 3, 6, 1, '#c8432e'); P.r(2, 6, 12, 1, '#2d63b3'); P.r(10, 3, 5, 1, '#3f8f3c'); P.p(15, 9, '#ffd23f'); P.p(4, 9, '#c8432e'); },
  u2lichterkette(g, x) { for (let k = -64; k <= 64; k++) { const y = 12 + Math.round(Math.sin((k + 64) / 128 * Math.PI) * 5); g.fillStyle = '#4a3a30'; g.fillRect(x + k, y, 1, 1); if ((k + 64) % 9 === 0) { g.fillStyle = ['#ffd23f', '#ff8fb1', '#7fe0ff', '#9fff9f'][((k + 64) / 9) % 4]; g.fillRect(x + k - 1, y + 1, 3, 3); g.fillStyle = 'rgba(255,240,200,0.35)'; g.fillRect(x + k - 2, y + 4, 5, 2); } } },
  u2poster(g, x) { const P = pen(g, x - 13, 12); P.r(0, 0, 26, 34, '#2b2a30'); P.r(1, 1, 24, 32, '#3a2a5a'); ell(g, 13, 14, 9, 9, '#e8424a', x - 13, 12); ell(g, 13, 14, 6, 6, '#ffd23f', x - 13, 12); [[6, 22], [11, 20], [16, 21], [20, 23]].forEach(([a, b]) => { P.r(a, b, 3, 7, '#1c1418'); P.p(a + 1, b - 1, '#1c1418'); }); A.drawText(g, 'ROCK', x - (A.textWidth('ROCK') >> 1), 12 + 2, '#ffffff'); P.r(3, 30, 20, 1, '#ffd23f'); },
  u2zeichnungen(g, x) { const P = pen(g, x - 16, 16); [[0, 2, '#fff7e8'], [11, 0, '#fffbd0'], [22, 3, '#eef6ff']].forEach(([a, b, col], i) => { P.r(a, b, 10, 12, col); P.p(a + 5, b, '#c8432e');
    if (i === 0) { ell(g, a + 5, b + 5, 3, 3, '#ffd23f', x - 16, 16); P.r(a + 1, b + 9, 8, 2, '#62c370'); } if (i === 1) { P.r(a + 2, b + 4, 6, 5, '#e8424a'); P.r(a + 1, b + 3, 8, 1, '#5e3a20'); } if (i === 2) { P.r(a + 2, b + 6, 6, 3, '#62c370'); P.r(a + 6, b + 3, 3, 3, '#62c370'); P.p(a + 7, b + 4, '#1c1418'); } }); }
});

/* ---------- Raumstile: Tapete/Kacheln/Himmel ersetzen nur den einfachen Putz (Fenster, Schmuck, Türen bleiben) ---------- */
const roomAlt = A.roomGround;
A.roomGround = function (R, LS) {
  if (!R || !R.u2) return roomAlt(R, LS);
  const n = ((LX.State && LX.State.name) || 'P').charAt(0).toUpperCase();
  const R2 = Object.assign({}, R, { tueren: (R.tueren || []).map(t => Object.assign({}, t, { schild: String(t.schild || '').replace('{N}', n) })) });
  const c = roomAlt(R2, LS);
  try { stil(c, R2); } catch (e) { console.warn('Raumstil', e); }
  return c;
};
function stil(c, R) {
  const s = R.u2stil; if (!s) return;
  const g = c.getContext('2d'), W = c.width, WALL = R.wall * 16, wc = R.wand || '#f1e3c6', PL = [wc, sh(wc, -16), sh(wc, 8)].map(h => A.rgb(h).join(','));
  const top = 9, unten = WALL - 20, img = g.getImageData(0, 0, W, WALL), d = img.data;
  const set = (x, y, hex) => { const [rr, gg, bb] = A.rgb(hex), i = (y * W + x) * 4; d[i] = rr; d[i + 1] = gg; d[i + 2] = bb; d[i + 3] = 255; };
  const putz = (x, y) => { const i = (y * W + x) * 4; return PL.includes(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); };
  for (let y = top; y < unten; y++) for (let x = 0; x < W; x++) {
    if (!putz(x, y)) continue; let col = null;
    if (s === 'bad') { const fx = x % 12, fy = (y - top) % 12; col = fx === 0 || fy === 0 ? '#c9d8de' : (((x / 12 | 0) + ((y - top) / 12 | 0)) % 7 === 3 ? '#4f86d6' : (fy < 2 ? '#ffffff' : '#eef4f6')); }
    else if (s === 'kueche') { if (y > unten - 22) { const fx = x % 10, fy = (y - unten + 22) % 10; col = fx === 0 || fy === 0 ? '#c9b8a0' : ((((x / 10) | 0) + (((y - unten + 22) / 10) | 0)) % 2 ? '#eef6ff' : '#fff7e8'); if (fx === 5 && fy === 5) col = '#2d63b3'; } }
    else if (s === 'zimmer') { col = ((x + 6) % 32 < 16) ? '#cfe3f0' : '#c4dbea'; const sx = x % 23, sy = (y - top) % 19, k = hash((x / 23) | 0, ((y - top) / 19) | 0, 81); if (k < 0.35 && ((sx === 11 && Math.abs(sy - 9) <= 1) || (sy === 9 && Math.abs(sx - 11) <= 1))) col = sx === 11 && sy === 9 ? '#fff6c8' : '#e9f3fa'; }
    else if (s === 'eltern') { const k = x % 18; col = k < 2 ? '#e2cdb4' : k === 9 ? '#d8bfa4' : '#f1e2d2'; if (k > 4 && k < 14 && (y - top) % 14 === 7 && Math.abs(k - 9) < 2) col = '#c9a26a'; }
    else if (s === 'estudio') { const k = (y - top) % 16; col = k === 0 ? '#d8cdb8' : ((x + (((y - top) / 16 | 0) % 2) * 12) % 24 === 0 ? '#d8cdb8' : '#e9e0cf'); }
    else if (s === 'terrasse') { const t = (y - top) / (unten - top); col = t < 0.55 ? (t < 0.25 ? '#8fcff0' : '#a9dcf2') : null;
      if (!col) { const hx = Math.floor(x / 22), hh = 6 + Math.floor(hash(hx, 1, 82) * 10), base = unten - 2; col = y > base - hh ? (hash(hx, 2, 82) < 0.5 ? '#f3e8d4' : '#ecdcc2') : '#bfe5f4'; if (y === base - hh && hash(hx, 3, 82) < 0.6) col = '#c4603a'; if (y > base - hh && (x % 22) === 7 && y < base - 2) col = '#4a6a8a'; } }
    else if (s === 'og') { col = null; }
    if (col) set(x, y, col);
  }
  g.putImageData(img, 0, 0);
  if (R.floor === 'schach') { const H = c.height, fi = g.getImageData(0, WALL, W, H - WALL), fd = fi.data, MAP = { '63,74,90': [126, 160, 190], '86,98,122': [158, 190, 214], '44,52,66': [98, 130, 160], '241,236,224': [246, 248, 244], '214,207,191': [222, 228, 226] };
    for (let i = 0; i < fd.length; i += 4) { const m = MAP[fd[i] + ',' + fd[i + 1] + ',' + fd[i + 2]]; if (m) { fd[i] = m[0]; fd[i + 1] = m[1]; fd[i + 2] = m[2]; } } g.putImageData(fi, 0, WALL); }
  if (s === 'terrasse') { const P = pen(g); [[40, 30], [170, 26]].forEach(([cx, cy]) => { [[0, 0, 7, 3], [5, -2, 6, 4], [-5, 1, 5, 2]].forEach(([dx, dy, rx, ry]) => ell(g, cx + dx, cy + dy, rx, ry, '#ffffff')); });
    const kx = Math.round(W * 0.78); P.r(kx, unten - 26, 8, 24, '#efe2c8'); P.r(kx + 1, unten - 30, 6, 4, '#c4603a'); P.r(kx + 3, unten - 22, 2, 4, '#2b3a55'); P.p(kx + 4, unten - 33, '#c9a03a'); }
  if (s === 'og') { const H = c.height, ex = Math.round(R.exit.x * 16), P = pen(g); for (let i = 0; i < 4; i++) { P.r(ex - 16 + i, H - 30 + i * 5, 32 - i * 2, 5, i % 2 ? '#a86b36' : '#b8783f'); P.r(ex - 16 + i, H - 30 + i * 5, 32 - i * 2, 1, '#d29a5f'); }
    P.r(ex - 20, H - 34, 3, 24, '#6e4425'); P.r(ex + 17, H - 34, 3, 24, '#6e4425'); P.r(ex - 20, H - 35, 40, 2, '#8a5a34'); }
}

/* ---------- Kampf-Hintergrund „zuhause“ (Wohnzimmer der Casa) ---------- */
const bgAlt = A.kampfHintergrund;
if (bgAlt) A.kampfHintergrund = function (scene, name) {
  if (name !== 'zuhause') return bgAlt(scene, name);
  const key = 'bt-bg-zuhause';
  if (!scene.textures.exists(key)) { try { scene.textures.addCanvas(key, zuhauseBg()); } catch (e) { return bgAlt(scene, 'klasse'); } }
  return key;
};
function zuhauseBg() {
  const W = 640, H = 480, { c, g } = cv(W, H), r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  r(0, 0, W, 170, '#f2dcc0'); for (let x = 0; x < W; x += 40) r(x, 0, 20, 170, '#ecd4b6'); r(0, 0, W, 14, '#7a4b2a');
  for (let x = 0; x < W; x += 16) { const k = (x >> 4) % 2; r(x, 150, 16, 16, k ? '#2d63b3' : '#eef6ff'); r(x + 6, 156, 4, 4, '#ffd23f'); } r(0, 166, W, 6, '#6e4425');
  r(250, 30, 140, 100, '#6e4425'); r(258, 38, 124, 84, '#9fd3f2'); r(258, 90, 124, 32, '#8ec96a'); r(318, 38, 4, 84, '#6e4425'); r(230, 26, 24, 112, '#d9603b'); r(386, 26, 24, 112, '#d9603b');
  for (let y = 172; y < H; y += 16) { const row = (y - 172) >> 4; for (let x = -((row * 24) % 64); x < W; x += 64) { r(x, y, 63, 15, row % 2 ? '#c99257' : '#c08a4f'); r(x, y, 63, 1, '#d8a46a'); } }
  r(170, 300, 300, 120, '#a8452a'); r(176, 306, 288, 108, '#c4603a'); for (let x = 190; x < 450; x += 20) for (let y = 320; y < 400; y += 20) r(x, y, 6, 6, '#e9c46a');
  return c;
}
})();
