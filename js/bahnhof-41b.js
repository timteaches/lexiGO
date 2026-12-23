/* =====================================================================
   lexiGÓ 4.1 · Bahnhof Villapalabra, Teil 2 (LX.Bhf): Gebäude, Gleise, Bahnsteig, Wasserturm, Signal, Gepäck, Litfaßsäule …
     Bodendetails   gleise · bahnsteig · weinberg (überschreibt/ergänzt LX.Art.BODEN29)
     Atlas „u3bhf“  Objekte (Typen unten in LX.TYPES_EXTRA), erst beim ersten Betreten von Unidad 3 gezeichnet
     ambient(scene) Schornsteinrauch, Wimpelkette, Telegrafendrähte mit Vögeln, tropfender Wasserturm, Dampf der Lok im Leerlauf
   Stil: Stilbrief – Licht von oben links, 1 px dunkler Umriss, gedämpfte Farben, Rauschen im Putz.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Art || !LX.Art.cv || !LX.Bhf) return;
const A = LX.Art, { cv, pen, outline, ell, hash } = A, B = LX.Bhf, tp = v => v * 16;
const sh = (h, a) => A.shade ? A.shade(h, a) : h;
const AUS = (LX.U2 && LX.U2.ausAdresse) || /aus-u3/.test((location.hash || '') + (location.search || ''));
const pick = (arr, n) => arr[Math.floor(n * arr.length) % arr.length];

/* ---------- Bodendetails ---------- */
if (A.BODEN29) Object.assign(A.BODEN29, {
  // Gleise von oben-schräg: Schotterbett, Holzschwellen mit Maserung, zwei Stahlschienen mit Lichtkante, Laschen, Unkraut, Ölflecken
  gleise(g, x, y, w, h) {
    const P = pen(g, x, y), mid = Math.round(h / 2), r1 = mid - 7, r2 = mid + 5;
    for (let k = 0; k < w; k++) for (let j = 0; j < h; j++) { const n = hash(x + k, y + j, 221); P.p(k, j, n < 0.22 ? '#7d7466' : n < 0.5 ? '#8f8678' : n < 0.78 ? '#a09686' : n < 0.93 ? '#b4aa98' : '#6a6256'); }
    for (let k = 0; k < w; k += 9) { const v = hash(x + k, 5, 7), c = v < 0.33 ? '#6e4a2c' : v < 0.66 ? '#5e3e24' : '#7a5632'; P.r(k + 2, 3, 5, h - 6, c); P.r(k + 2, 3, 5, 1, sh(c, 30)); P.r(k + 6, 4, 1, h - 7, sh(c, -34)); P.r(k + 3, 5 + (k % 3), 1, h - 11, sh(c, -14)); P.r(k + 1, h - 3, 7, 2, 'rgba(30,24,20,0.28)'); }
    [r1, r2].forEach((sy, i) => {
      P.r(0, sy + 3, w, 2, 'rgba(24,20,24,0.38)');   // Schatten der Schiene
      P.r(0, sy, w, 3, '#8a8f9c'); P.r(0, sy, w, 1, '#eef1f6'); P.r(0, sy + 1, w, 1, '#b8bcc8'); P.r(0, sy + 2, w, 1, '#55586a');
      for (let k = 2; k < w; k += 9) { P.r(k, sy - 1, 7, 1, '#4a3a2e'); P.p(k + 1, sy, '#9a8a7a'); P.p(k + 5, sy, '#9a8a7a'); }   // Unterlegplatten mit Nägeln
      for (let k = 38; k < w; k += 90) { P.r(k, sy, 1, 3, '#2a2a34'); P.r(k + 1, sy - 1, 4, 5, '#6a5a50'); P.r(k + 1, sy - 1, 4, 1, '#8a7a6a'); }   // Schienenstoß mit Lasche
      for (let k = 6 + i * 31; k < w; k += 57) P.r(k, sy + 1, 6 + (k % 5), 1, 'rgba(150,80,40,0.45)');   // Rostspuren
    });
    for (let k = 0; k < w; k += 11) { const gx = k + Math.floor(hash(k, y, 13) * 8), gy = hash(k, y, 14) < 0.5 ? 1 : h - 3; if (hash(k, y, 15) < 0.55) { P.p(gx, gy, '#5a8a3a'); P.p(gx, gy - 1, '#7ab04a'); P.p(gx + 1, gy, '#4a7a30'); } }
    for (let k = 0; k < 5; k++) { const ox = 20 + Math.floor(hash(k, x, 16) * (w - 40)); P.r(ox, mid - 1, 5 + k % 3, 1, 'rgba(20,16,16,0.4)'); P.r(ox + 1, mid, 3, 1, 'rgba(20,16,16,0.3)'); }
  },
  // Bahnsteig: Platten mit Fugen, Randstein, gelbe Sicherheitslinie, Schatten zum Gleis
  bahnsteig(g, x, y, w, h) {
    const P = pen(g, x, y), bh = Math.max(8, h - 8);
    for (let j = 0; j < bh; j++) for (let k = 0; k < w; k++) { const sx = Math.floor(k / 20), sy = Math.floor(j / 10), v = hash(sx + x, sy + 3, 55); P.p(k, j, v < 0.3 ? '#ddd1b8' : v < 0.6 ? '#e5dac2' : v < 0.85 ? '#ebe1ca' : '#d3c7ae'); }
    for (let k = 0; k < w; k += 20) P.r(k, 0, 1, bh, '#bfb298'); for (let j = 10; j < bh; j += 10) P.r(0, j, w, 1, '#c6b99f'); for (let k = 3; k < w; k += 20) for (let j = 1; j < bh; j += 10) P.p(k, j, '#f6eedc');
    for (let k = 0; k < w; k += 3) if (hash(k, y, 56) < 0.18) P.p(k, Math.floor(hash(k, 4, 57) * bh), '#b6a98e');
    const ky = bh - 5;   // Randstein
    P.r(0, ky, w, 3, '#f2e8d0'); P.r(0, ky, w, 1, '#fff9ea'); P.r(0, ky + 3, w, 4, '#a89a82'); P.r(0, ky + 3, w, 1, '#c4b69c'); for (let k = 10; k < w; k += 30) P.r(k, ky, 1, 7, '#8a7c66');
    for (let k = 0; k < w; k++) if (hash(k, y, 58) > 0.14) { P.p(k, ky + 1, '#f3cc3a'); if (hash(k, y, 59) > 0.4) P.p(k, ky + 2, '#d9a826'); }   // gelbe Linie mit Abnutzung
    P.r(0, ky + 7, w, h - ky - 7, 'rgba(30,24,30,0.32)');
  },
  // Weinberg: Pfosten, Draht, Rebzeilen mit Blattwerk und blauen Trauben
  weinberg(g, x, y, w, h) {
    const P = pen(g, x, y);
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) { const n = hash(x + k, y + j, 61); P.p(k, j, n < 0.3 ? '#8a6240' : n < 0.7 ? '#9a7048' : '#a87c52'); }
    for (let j = 0; j + 6 <= h; j += 8) {
      P.r(0, j + 4, w, 2, 'rgba(50,30,16,0.35)');
      for (let k = 0; k < w; k++) { const hh = 3 + Math.round(Math.sin(k * 0.7 + j) * 0.8 + hash(k, j, 62) * 1.8); P.r(k, j + 4 - hh, 1, hh + 1, ['#3f8a3a', '#4f9a44', '#5aa84e', '#337a30'][(k + j) % 4]); if (hash(k, j, 63) < 0.12) P.p(k, j + 4 - hh, '#8fd070'); if (hash(k, j, 64) < 0.06) P.r(k, j + 4, 1, 2, '#5a2a6a'); }
      for (let k = 6; k < w; k += 24) { P.r(k, j, 2, 7, '#5a3a22'); P.p(k, j, '#8a5a34'); }
    }
  }
});

/* ---------- Atlas „u3bhf“ ---------- */
function atlas() {
  const W = 512, { c, g } = cv(W, 300), frames = []; let cx = 0, cy = 0, rowH = 0;
  const F = (n, w, h, fn, ol) => { if (cx + w > W) { cx = 0; cy += rowH + 1; rowH = 0; } const x = cx, y = cy, P = pen(g, x, y); fn(P.r, P.p, (ex, ey, rx, ry, col) => ell(g, ex, ey, rx, ry, col, x, y), x, y); outline(g, x, y, w, h, ol || '#2e2018'); frames.push([n, x, y, w, h]); cx += w + 1; rowH = Math.max(rowH, h); };
  const holz = (r, x, y, w, h, b) => { r(x, y, w, h, b); r(x, y, w, 1, sh(b, 28)); r(x, y + h - 1, w, 1, sh(b, -32)); };

  F('wasserturm', 48, 96, (r, p, E, ox, oy) => {
    // Steinfüße, Stützbalken mit Kreuzstreben
    [[6, 94], [34, 94]].forEach(([x, y]) => { r(x - 2, y - 6, 8, 6, '#9a8c76'); r(x - 2, y - 6, 8, 1, '#c4b69c'); r(x + 1, y - 5, 1, 5, '#7a6c58'); });
    [[8, 36, '#8a5a34'], [34, 36, '#6e4425']].forEach(([x, y0, col]) => { r(x, y0, 4, 58, col); r(x, y0, 1, 58, sh(col, 30)); });
    [[16, 36, '#5a3a22'], [28, 36, '#4a2e1a']].forEach(([x, y0, col]) => r(x, y0, 3, 56, col));
    for (let k = 0; k < 2; k++) { const y0 = 48 + k * 22; for (let i = 0; i <= 26; i++) { p(12 + i, y0 + Math.round(i * 0.85), '#7a5632'); p(12 + i, y0 + 22 - Math.round(i * 0.85), '#7a5632'); p(13 + i, y0 + Math.round(i * 0.85), '#5a3a22'); } }
    r(8, 66, 30, 2, '#6e4425'); r(8, 66, 30, 1, '#8a5a34');
    // Fassbehälter aus Dauben mit Eisenreifen
    for (let x = 6; x < 42; x++) { const t = (x - 6) / 36, c = t < 0.22 ? '#c99358' : t < 0.55 ? '#b0793f' : t < 0.82 ? '#8f5e2f' : '#6e4524'; r(x, 18, 1, 28, c); if ((x - 6) % 4 === 0) r(x, 18, 1, 28, sh(c, -20)); }
    r(6, 18, 36, 1, '#e0b078'); r(5, 20, 1, 24, '#6e4524'); r(42, 20, 1, 24, '#4a2e1a');
    [[22, 2], [32, 2], [42, 2]].forEach(([y]) => { r(5, y - 2, 38, 3, '#2e2e38'); r(5, y - 2, 38, 1, '#6a6c7a'); r(5, y, 38, 1, '#16161c'); p(8, y - 1, '#c9ccd2'); p(39, y - 1, '#c9ccd2'); });
    r(12, 26, 24, 6, '#2a1a12'); r(13, 27, 22, 4, '#3a2a1e'); A.drawText(g, 'AGUA', ox + 24 - (A.textWidth('AGUA') >> 1), oy + 27, '#f3ead6');
    for (let k = 0; k < 9; k++) { const x = 8 + Math.floor(hash(k, 3, 81) * 32); r(x, 19 + (k % 4), 1, 6 + (k % 5) * 2, 'rgba(30,60,50,0.32)'); }
    // Kegeldach aus Schindeln
    for (let y = 4; y < 19; y++) { const half = Math.round(2 + (y - 4) * 1.35); for (let x = 24 - half; x <= 24 + half; x++) { const row = Math.floor((y - 4) / 3), cc = (x + row * 2) % 5 === 0 ? '#4a3a36' : x < 22 ? '#8a6e60' : x < 28 ? '#6e564c' : '#54423c'; p(x, y, cc); } r(24 - Math.round(2 + (y - 4) * 1.35), y, 1, 1, '#a88a78'); }
    r(23, 1, 2, 4, '#3a2a22'); p(23, 0, '#c9a23a'); r(21, 18, 6, 1, '#2e2e38');
    // Leiter, Rohr mit Schlauch und Messinggelenk
    r(44, 22, 1, 70, '#5a5a62'); r(47, 22, 1, 70, '#4a4a52'); for (let y = 26; y < 92; y += 5) r(44, y, 4, 1, '#7a7a84');
    r(21, 46, 6, 3, '#6a6f79'); r(23, 48, 3, 12, '#8a8f99'); r(23, 48, 1, 12, '#c9ccd2'); r(20, 59, 10, 3, '#8a8f99'); r(18, 59, 3, 3, '#c9a23a'); r(14, 60, 5, 2, '#6a6f79');
    r(15, 62, 3, 11, '#3a2a22'); r(15, 62, 1, 11, '#5a4a3e'); r(14, 72, 5, 2, '#2a1a12');
  }, '#2a1c14');

  for (let f = 0; f < 2; f++) F('sem' + f, 26, 54, (r, p, E) => {
    r(12, 10, 3, 44, '#6a6c76'); r(12, 10, 1, 44, '#a0a2ae'); for (let y = 14; y < 52; y += 5) { r(11, y, 5, 1, '#4a4c56'); p(11, y + 1, '#8a8c98'); p(15, y + 2, '#8a8c98'); }
    r(8, 52, 11, 2, '#4a4c56'); r(9, 51, 9, 1, '#6a6c76');
    r(9, 4, 9, 12, '#2a2b32'); r(9, 4, 9, 1, '#5a5c6a'); r(10, 5, 7, 10, '#1a1a20');
    E(13, 9, 3, 3, f ? '#3fae58' : '#6ee088'); E(13, 9, 1.4, 1.4, f ? '#a8f0b8' : '#eafff0'); if (!f) { E(13, 9, 5, 5, 'rgba(110,224,136,0.18)'); }
    E(13, 13, 2, 2, '#4a1a1a');
    // Flügel (nach unten geneigt = Fahrt frei), rot mit weißem Streifen
    for (let i = 0; i < 14; i++) { const x = 11 - i, y = 7 + Math.round(i * 0.55); r(x, y, 1, 4, i % 5 < 2 ? '#f3ead6' : '#c8432e'); if (i === 0) r(x + 1, y, 1, 4, '#8a2a20'); }
    r(0, 9, 1, 2, '#c8432e');
  });

  F('koffer', 40, 32, (r, p, E) => {
    r(2, 16, 30, 14, '#8a5a34'); r(2, 16, 30, 3, '#b07a48'); r(2, 29, 30, 1, '#4a2e1a'); r(2, 19, 30, 1, '#6a4224'); for (let x = 4; x < 31; x += 4) r(x, 17, 1, 12, '#7a4c2a');
    r(7, 16, 3, 14, '#2a1a12'); r(23, 16, 3, 14, '#2a1a12'); r(7, 16, 3, 1, '#5a4030'); r(2, 16, 3, 3, '#c9a23a'); r(29, 16, 3, 3, '#c9a23a'); r(14, 21, 5, 4, '#c9a23a'); r(15, 22, 3, 2, '#f3d878'); p(16, 23, '#3a2a10'); r(2, 27, 3, 3, '#c9a23a'); r(29, 27, 3, 3, '#c9a23a');
    r(5, 7, 20, 9, '#2d63b3'); r(5, 7, 20, 2, '#5a8ae0'); r(5, 15, 20, 1, '#1a3f7a'); r(14, 4, 4, 3, '#2a1a12'); r(15, 5, 2, 1, '#8a8f99'); r(5, 10, 20, 1, '#1a3f7a'); E(10, 12, 2, 2, '#f3ead6'); p(10, 12, '#c8432e'); r(18, 11, 4, 3, '#ffd23f'); r(19, 12, 2, 1, '#c8432e');
    E(31, 12, 5, 4, '#c8432e'); r(26, 10, 10, 4, '#c8432e'); r(26, 12, 10, 1, '#f3ead6'); r(27, 8, 8, 2, '#e8564a'); r(30, 5, 2, 3, '#2a1a12');
    r(34, 20, 5, 10, '#c8a878'); r(34, 20, 5, 2, '#e0c898'); r(35, 18, 3, 3, '#a8885a'); r(36, 23, 1, 5, '#8a6a3a');
  });
  F('briefkasten', 16, 34, (r, p, E) => {
    r(7, 18, 3, 16, '#3a3b44'); r(7, 18, 1, 16, '#6a6c7a'); r(4, 32, 9, 2, '#2e2f38'); r(3, 6, 11, 14, '#c8322a'); r(3, 6, 1, 14, '#e8564a'); r(13, 6, 1, 14, '#8a1e18');
    for (let y = 2; y < 7; y++) r(3 + Math.max(0, 5 - y - 0) , y, 11 - Math.max(0, 5 - y) * 2, 1, y < 4 ? '#e8564a' : '#c8322a'); r(5, 10, 7, 1, '#2a0a0a'); r(5, 11, 7, 1, '#8a1e18'); E(8, 16, 2, 2, '#ffd23f'); r(7, 15, 4, 1, '#ffd23f'); r(10, 14, 1, 2, '#ffd23f');
  });
  F('saeule', 22, 54, (r, p, E, ox, oy) => {
    r(2, 46, 18, 7, '#4a4c56'); r(2, 46, 18, 1, '#7a7c8a'); r(4, 44, 14, 3, '#3a3b44');
    for (let x = 3; x < 19; x++) { const t = (x - 3) / 16; r(x, 8, 1, 38, t < 0.3 ? '#fff0c8' : t < 0.7 ? '#f3d9a0' : '#b8965a'); }
    const pl = [[10, '#c8432e', 'FIESTA'], [20, '#2d63b3', ''], [32, '#e9b941', '']];
    r(3, 10, 16, 9, '#c8432e'); r(3, 10, 16, 1, '#e8564a'); A.drawText(g, 'SOL', ox + 11 - (A.textWidth('SOL') >> 1), oy + 12, '#fff3c8');
    r(3, 21, 7, 11, '#2d63b3'); r(3, 21, 7, 1, '#5a8ae0'); E(6, 26, 2, 3, '#f3ead6'); r(11, 21, 8, 11, '#e9b941'); r(11, 21, 8, 1, '#ffe27a'); r(13, 24, 4, 1, '#8a2a20'); r(13, 27, 4, 1, '#8a2a20'); r(13, 30, 3, 1, '#8a2a20');
    r(3, 34, 16, 9, '#3f9a6a'); r(3, 34, 16, 1, '#62c08a'); for (let k = 0; k < 5; k++) p(5 + k * 3, 38, '#fff3c8');
    for (let y = 9; y < 45; y += 6) r(3, y, 16, 1, 'rgba(60,40,20,0.25)'); r(17, 8, 2, 38, 'rgba(40,24,12,0.3)');
    for (let y = 2; y < 9; y++) { const h = Math.round(Math.sqrt(Math.max(0, 64 - Math.pow(y - 9, 2)))); r(11 - h, y, h * 2, 1, y < 5 ? '#3f9a6a' : '#2f7a52'); } r(10, 0, 2, 3, '#c9a23a');
  });
  F('fass', 16, 18, (r, p, E) => {
    for (let x = 1; x < 15; x++) { const t = (x - 1) / 13, c = t < 0.25 ? '#c99358' : t < 0.6 ? '#a8733c' : '#7a4c28'; r(x, 4, 1, 12, c); if ((x & 1) === 0) r(x, 4, 1, 12, sh(c, -16)); }
    r(2, 3, 12, 1, '#7a4c28'); r(2, 16, 12, 1, '#4a2e1a'); r(0, 7, 16, 2, '#2e2e38'); r(0, 7, 16, 1, '#6a6c7a'); r(0, 13, 16, 2, '#2e2e38'); r(0, 13, 16, 1, '#6a6c7a'); E(8, 4, 6, 2, '#2a4a5a'); E(7, 4, 3, 1, '#8fc8e0');
  });
  F('kisten', 30, 26, (r, p) => {
    const kiste = (x, y, w, h, b) => { r(x, y, w, h, b); r(x, y, w, 2, sh(b, 28)); r(x, y + h - 1, w, 1, sh(b, -34)); for (let k = 3; k < h - 1; k += 4) r(x, y + k, w, 1, sh(b, -18)); r(x, y, 2, h, sh(b, -22)); r(x + w - 2, y, 2, h, sh(b, -22)); r(x, y, w, 1, sh(b, 40)); };
    kiste(1, 12, 16, 13, '#c8a06a'); kiste(15, 14, 14, 11, '#b8904e'); kiste(5, 1, 14, 11, '#d4ac72');
    r(8, 5, 8, 4, '#f3ead6'); r(9, 6, 6, 1, '#c8432e'); r(9, 8, 4, 1, '#5a5a62'); r(19, 17, 6, 3, '#f3ead6'); r(20, 18, 4, 1, '#3f8a3a'); p(5, 20, '#8a5a34'); r(1, 24, 28, 1, '#3a2a1e');
  });
  F('fahrrad', 28, 20, (r, p, E) => {
    [[5, 14], [22, 14]].forEach(([x, y]) => { E(x, y, 5, 5, '#1c1c24'); E(x, y, 4, 4, '#e8e2d6'); E(x, y, 3, 3, '#6a8a9a'); E(x, y, 1, 1, '#c9a23a'); p(x, y - 3, '#8a8f99'); p(x - 3, y, '#8a8f99'); p(x + 3, y, '#8a8f99'); p(x, y + 3, '#8a8f99'); });
    for (let i = 0; i < 12; i++) { p(5 + i, 14 - Math.round(i * 0.72), '#b8402c'); p(6 + i, 14 - Math.round(i * 0.72), '#d4503a'); } for (let i = 0; i < 9; i++) p(14 + i, 6 + Math.round(i * 0.9), '#b8402c'); for (let i = 0; i < 8; i++) p(11 + i, 5, '#b8402c');
    r(8, 3, 5, 2, '#3a2a22'); r(19, 4, 5, 1, '#2a2b32'); r(22, 3, 2, 2, '#2a2b32'); r(12, 15, 3, 1, '#c9a23a'); r(6, 6, 6, 5, '#c8a06a'); r(6, 6, 6, 1, '#e0c898');
  });
  [['#d4403a', '#ff8a7a'], ['#e0609a', '#ffb0d0'], ['#e9b941', '#fff0a0']].forEach(([a, b], k) => F('bk' + k, 28, 14, (r, p, E) => {
    r(1, 7, 26, 7, '#8a5a34'); r(1, 7, 26, 1, '#b07a48'); r(1, 13, 26, 1, '#4a2e1a'); for (let x = 5; x < 26; x += 6) r(x, 8, 1, 5, '#6e4425');
    for (let x = 2; x < 26; x += 2) { const h = 3 + Math.floor(hash(x, k, 41) * 4); r(x, 7 - h, 2, h, hash(x, k, 42) < 0.5 ? '#3f8a3a' : '#5aa84e'); }
    for (let x = 3; x < 26; x += 4) { const y = 2 + Math.floor(hash(x, k, 43) * 3); E(x, y, 1.8, 1.6, a); p(x - 1, y - 1, b); }
  }, '#2a2218'));
  return { canvas: c, frames };
}

/* ---------- Bahnhofsgebäude (Villapalabra) ---------- */
function bahnhof() {
  const W = 176, H = 120, ux = W >> 1, { c, g } = cv(W, H), { r, p } = pen(g), E = (x, y, rx, ry, col) => ell(g, x, y, rx, ry, col);
  const putz = (x0, y0, w, h, base, seed) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const n = hash(x, y, seed), sx = (x - x0) / w; let col = n < 0.1 ? sh(base, -22) : n < 0.27 ? sh(base, -9) : n > 0.93 ? sh(base, 26) : n > 0.8 ? sh(base, 12) : base; if (sx > 0.88) col = sh(col, -16); else if (sx < 0.04) col = sh(col, 14); p(x, y, col); } };
  // Wand, Sockel aus Naturstein
  putz(6, 36, W - 12, H - 38, '#f0cd74', 82); r(6, 36, W - 12, 2, '#fbe6a4');
  for (let y = H - 15; y < H - 2; y++) for (let x = 6; x < W - 6; x++) { const row = Math.floor((y - (H - 15)) / 4), off = (row % 2) * 7, bx = Math.floor((x + off) / 14), n = hash(bx, row, 83); p(x, y, ((x + off) % 14 === 0 || (y - (H - 15)) % 4 === 0) ? '#74685a' : n < 0.3 ? '#9a8c76' : n < 0.65 ? '#a89a84' : '#b8aa94'); }
  r(6, H - 16, W - 12, 1, '#d0c4aa'); r(6, H - 15, W - 12, 1, '#c4b69c');
  // Eckquader
  [[6], [W - 16]].forEach(([x]) => { for (let y = 40; y < H - 16; y += 8) { r(x, y, 10, 7, (y / 8) % 2 ? '#f8ecc8' : '#f2e0b0'); r(x, y, 10, 1, '#fff9e6'); r(x, y + 6, 10, 1, '#c8b480'); r(x + 9, y, 1, 7, '#c8b480'); } });
  // Regenrohr
  r(11, 38, 3, H - 54, '#6a6e78'); r(11, 38, 1, H - 54, '#a0a4b0'); for (let y = 44; y < H - 18; y += 22) r(10, y, 5, 2, '#3a3d46'); r(9, H - 18, 7, 2, '#4a4d58');
  // Dach: Walmdach mit Hohlziegeln
  for (let y = 8; y < 36; y++) {
    const ins = (34 - y) * 0.95 >= 0 ? Math.round((36 - y) * 1.0) : 0, x0 = Math.max(0, ins), x1 = Math.min(W, W - ins), row = Math.floor((y - 8) / 4), ph = (y - 8) % 4;
    for (let x = x0; x < x1; x++) { const col = Math.floor((x + (row % 2) * 3) / 6), n = hash(col, row, 84), lx = (x + (row % 2) * 3) % 6;
      let cc = n < 0.2 ? '#b4502e' : n < 0.55 ? '#c4603a' : n < 0.85 ? '#d0704a' : '#a84a2a'; if (lx === 0) cc = sh(cc, -34); else if (lx === 1) cc = sh(cc, 22); if (ph === 3) cc = sh(cc, -40); if (ph === 0) cc = sh(cc, 14);
      if (x - x0 < 3 + (y > 28 ? 0 : 1)) cc = sh(cc, 18); if (x1 - x < 3) cc = sh(cc, -22); p(x, y, cc); }
    if (hash(y, 9, 85) < 0.5) p(x0 + 2 + Math.floor(hash(y, 8, 86) * 10), y, '#6a9a4a');
  }
  r(30, 6, W - 60, 3, '#9c4026'); r(30, 6, W - 60, 1, '#d4724a'); r(30, 9, W - 60, 1, '#6a2a18'); for (let x = 30; x < W - 30; x += 5) { r(x, 5, 4, 2, '#b4502e'); r(x, 5, 4, 1, '#e8794e'); }
  r(0, 35, W, 2, '#8a3a22'); r(0, 37, W, 3, 'rgba(60,30,10,0.35)'); for (let x = 0; x < W; x += 6) { r(x, 34, 5, 2, '#a84a2a'); r(x, 34, 5, 1, '#d4724a'); }
  // Kamin
  r(128, 0, 14, 22, '#a8462a'); for (let y = 1; y < 22; y += 3) { r(128, y, 14, 1, '#6a2a1a'); for (let x = 128 + (y % 6 ? 3 : 0); x < 142; x += 6) r(x, y, 1, 3, '#6a2a1a'); } r(128, 0, 3, 22, '#c8603a'); r(139, 0, 3, 22, '#7a301e'); r(126, 0, 18, 3, '#5a4a44'); r(126, 0, 18, 1, '#8a7a70'); r(129, 22, 12, 2, 'rgba(30,14,8,0.4)');
  // Giebelaufsatz mit Uhr
  for (let y = 3; y < 36; y++) { const half = Math.round((y - 3) * 0.62); for (let x = ux - half; x <= ux + half; x++) p(x, y, hash(x, y, 87) < 0.1 ? '#e8d8a8' : x < ux - half + 2 ? '#fff6d8' : x > ux + half - 3 ? '#cdbb86' : '#f2e4b8'); }
  for (let y = 3; y < 36; y++) { const half = Math.round((y - 3) * 0.62); p(ux - half, y, '#fffaf0'); p(ux - half - 1, y, '#c9b27a'); p(ux + half, y, '#a8956a'); p(ux + half + 1, y, '#8a7650'); }
  E(ux, 22, 9, 9, '#3a2620'); E(ux, 22, 8, 8, '#c9a23a'); E(ux, 22, 7, 7, '#fff7e8'); E(ux - 1, 21, 5, 5, '#fffdf4');
  for (let k = 0; k < 12; k++) { const t = k / 12 * Math.PI * 2; p(Math.round(ux + Math.cos(t) * 6), Math.round(22 + Math.sin(t) * 6), k % 3 ? '#9a8f8f' : '#3a2620'); }
  r(ux, 17, 1, 6, '#3a2620'); for (let i = 1; i < 5; i++) p(ux + i, 22 - Math.round(i * 0.25), '#3a2620'); p(ux, 22, '#c8432e');
  r(ux, 0, 1, 4, '#2b2a30'); r(ux - 3, 0, 7, 1, '#2b2a30'); p(ux + 3, 1, '#c9a23a'); r(ux - 1, 4, 3, 1, '#c9a23a');
  // Schild „ESTACIÓN“ (blaue Emailletafel) mit zwei Lampen
  const t = 'ESTACIÓN', tw = A.textWidth(t), bx = ux - (tw >> 1) - 6;
  r(bx - 2, 39, tw + 16, 13, '#16365e'); r(bx - 1, 40, tw + 14, 11, '#1f4a8a'); r(bx, 41, tw + 12, 9, '#eef6ff'); r(bx, 41, tw + 12, 1, '#ffffff'); r(bx, 49, tw + 12, 1, '#2d63b3'); A.drawText(g, t, bx + 6, 43, '#1f4a8a');
  [[bx - 6], [bx + tw + 14]].forEach(([x]) => { r(x, 41, 2, 7, '#2a2b32'); r(x - 1, 44, 4, 4, '#c9a23a'); r(x, 45, 2, 2, '#fff0a0'); });
  // Fenster mit Fensterläden und Blumenkasten
  const fenster = (x, y, w, h, laeden) => {
    const bogen = (xx, yy) => yy > y + w / 2 || Math.hypot(xx - (x + w / 2 - 0.5), yy - (y + w / 2)) < w / 2;
    for (let yy = y - 2; yy < y + h + 3; yy++) for (let xx = x - 2; xx < x + w + 2; xx++) { const inner = bogen(xx, yy) && xx >= x && xx < x + w && yy < y + h; if (inner) { const lt = (yy - y) / h; p(xx, yy, lt < 0.4 ? '#34527a' : '#233a5a'); } else if (yy < y + h + 2 && (yy > y + w / 2 - 2 || Math.hypot(xx - (x + w / 2 - 0.5), yy - (y + w / 2)) < w / 2 + 2)) p(xx, yy, xx < x ? '#fff6d8' : xx >= x + w ? '#b8a070' : '#f2e4b8'); }
    r(x + (w >> 1), y + 2, 1, h - 2, '#f2e4b8'); r(x, y + (h >> 1) + 2, w, 1, '#f2e4b8'); r(x + 2, y + w / 2, 3, 3, '#9fd0e8'); p(x + 3, y + w / 2 + 3, '#cfe8f4'); for (let k = 0; k < 4; k++) p(x + 2 + k, y + h - 4 - k, 'rgba(190,230,250,0.5)');
    r(x - 3, y + h, w + 6, 3, '#e8d8a8'); r(x - 3, y + h, w + 6, 1, '#fff6d8'); r(x - 3, y + h + 2, w + 6, 1, '#a8956a');
    if (laeden) [[x - 7, 0], [x + w + 1, 1]].forEach(([sx, rt]) => { r(sx, y + 1, 6, h - 1, '#3f7a5a'); r(sx, y + 1, 6, 1, '#62a07a'); r(sx + (rt ? 5 : 0), y + 1, 1, h - 1, '#2a5a40'); for (let yy = y + 3; yy < y + h - 1; yy += 3) { r(sx + 1, yy, 4, 1, '#2a5a40'); r(sx + 1, yy + 1, 4, 1, '#58936f'); } });
    r(x - 2, y + h + 3, w + 4, 5, '#8a5a34'); r(x - 2, y + h + 3, w + 4, 1, '#b07a48'); r(x - 2, y + h + 7, w + 4, 1, '#4a2e1a');
    for (let k = 0; k < w + 2; k += 2) { r(x - 1 + k, y + h + 1, 2, 3, k % 4 ? '#3f8a3a' : '#5aa84e'); const col = ['#e8424a', '#ff7a8a', '#ffb0b8', '#d4302a'][k % 4]; p(x - 1 + k, y + h, col); p(x + k, y + h - 1, col); }
  };
  fenster(22, 64, 16, 28, true); fenster(52, 64, 16, 28, true); fenster(144, 64, 16, 28, true);
  // Eingangstür: Rundbogen, Oberlicht, Doppelflügel, Steinstufen
  { const x = ux - 11, y = 62, w = 22, h = 44;
    for (let yy = y - 2; yy < y + h; yy++) for (let xx = x - 3; xx < x + w + 3; xx++) { const inB = yy > y + w / 2 || Math.hypot(xx - (x + w / 2 - 0.5), yy - (y + w / 2)) < w / 2 + 3; if (!inB) continue; const inner = xx >= x && xx < x + w && (yy > y + w / 2 || Math.hypot(xx - (x + w / 2 - 0.5), yy - (y + w / 2)) < w / 2); p(xx, yy, inner ? (yy < y + 12 ? '#2a4a6a' : '#3f6a8a') : xx < x ? '#fff6d8' : '#c9b27a'); }
    for (let k = 0; k < 7; k++) { const a = Math.PI + k * Math.PI / 6; for (let s = 0; s < 10; s++) p(Math.round(ux - 0.5 + Math.cos(a) * s), Math.round(y + 11 + Math.sin(a) * s), '#e8d8a8'); } r(ux - 10, y + 11, 20, 1, '#e8d8a8');
    r(ux, y + 12, 1, h - 12, '#1e3a52'); for (let yy = y + 16; yy < y + h - 2; yy += 14) { r(x + 2, yy, 8, 10, '#34607f'); r(ux + 2, yy, 8, 10, '#2f5a78'); r(x + 2, yy, 8, 1, '#5a8aaa'); r(ux + 2, yy, 8, 1, '#4a7a9a'); }
    r(ux - 3, y + 26, 2, 4, '#e2c25a'); r(ux + 2, y + 26, 2, 4, '#e2c25a'); r(ux - 3, y + 26, 1, 1, '#fff0a0');
    for (let k = 0; k < 3; k++) r(ux - 16 + k * 2, y + h + k * 2 - 0, 32 - k * 4, 2, k ? '#a89a84' : '#d0c4aa');
  }
  // Fahrkartenschalter: Fenster mit Gitter, gestreifte Markise, Schild „BILLETES“
  { const x = 112, y = 70; r(x - 2, y - 2, 28, 24, '#f2e4b8'); r(x, y, 24, 20, '#1a1a20'); r(x + 1, y + 1, 22, 18, '#3a3028'); r(x + 2, y + 2, 20, 10, '#f2d890'); r(x + 2, y + 2, 20, 2, '#fff0b0'); for (let k = x + 4; k < x + 22; k += 3) r(k, y + 2, 1, 10, '#6a5a3a');
    r(x + 6, y + 12, 5, 3, '#c9a23a'); r(x + 14, y + 12, 5, 3, '#c9a23a'); r(x, y + 14, 24, 3, '#8a5a34'); r(x, y + 14, 24, 1, '#b07a48'); r(x + 17, y + 5, 3, 3, '#e8b890'); r(x + 17, y + 4, 3, 1, '#3a2418');
    for (let i = 0; i < 28; i++) { const s = Math.floor(i / 4) % 2; for (let j = 0; j < 8; j++) { const ww = 28 - Math.abs(0); p(x - 2 + i, y - 12 + j + Math.floor(j / 1) * 0, s ? '#f3ead6' : '#c8432e'); } }
    for (let i = 0; i < 28; i++) { const s = Math.floor(i / 4) % 2; r(x - 2 + i, y - 4, 1, 3 + (i % 4 === 1 || i % 4 === 2 ? 1 : 0), s ? '#f3ead6' : '#c8432e'); } r(x - 2, y - 12, 28, 1, '#fff6e8'); r(x - 2, y - 5, 28, 1, 'rgba(40,10,10,0.35)');
    { const tw = A.textWidth('BILLETES'), sx = x + 12 - ((tw + 6) >> 1); r(sx - 1, y - 22, tw + 8, 11, '#5e3a20'); r(sx, y - 21, tw + 6, 9, '#fff1cf'); r(sx, y - 21, tw + 6, 1, '#ffffff'); r(sx, y - 13, tw + 6, 1, '#c8a878'); A.drawText(g, 'BILLETES', sx + 3, y - 19, '#b8402c'); } }
  // Wandlaterne, Plakatbrett
  r(ux - 22, 70, 2, 12, '#2a2b32'); r(ux - 26, 70, 5, 1, '#2a2b32'); r(ux - 27, 71, 4, 6, '#c9a23a'); r(ux - 26, 72, 2, 4, '#ffe9a0'); r(ux - 27, 70, 4, 1, '#76591c');
  // Bougainvillea am rechten Ende und am linken Rand
  const bou = (x0, y0, w, h, seed) => { for (let k = 0; k < w * h / 3; k++) { const x = x0 + Math.floor(hash(k, seed, 91) * w), y = y0 + Math.floor(hash(k, seed, 92) * h), d = Math.abs(x - (x0 + w / 2)) / (w / 2), pr = 1 - (y - y0) / h * 0.4; if (hash(k, seed, 93) > pr - d * 0.6) continue;
    const n = hash(k, seed, 94); p(x, y, n < 0.35 ? '#3f7a3a' : n < 0.5 ? '#5aa84e' : n < 0.72 ? '#c8327a' : n < 0.88 ? '#e05a9a' : '#8a1e52'); if (n > 0.55 && n < 0.88) p(x + 1, y, n < 0.7 ? '#e05a9a' : '#c8327a'); } };
  bou(W - 15, 52, 9, 56, 1); bou(6, 76, 8, 30, 3);
  outline(g, 0, 0, W, H, '#4a3028'); return c;
}

/* ---------- Registrierung ---------- */
LX.TYPES_EXTRA = LX.TYPES_EXTRA || {};
const MB = (frame, coll, extra) => Object.assign({ tex: 'u3bhf', frame, coll }, extra || {});
Object.assign(LX.TYPES_EXTRA, {
  u3wasserturm: MB('wasserturm', [-18, -9, 36, 8], { sw: 34 }),
  u3semaforo: Object.assign(MB('sem0', [-2, -3, 4, 2], { sw: 5 }), { frames: 2, names: ['sem0', 'sem1'], every: 700 }),
  u3kofferhaufen: MB('koffer', [-17, -7, 34, 6], { sw: 20 }), u3briefkasten: MB('briefkasten', [-5, -3, 10, 2], { sw: 8 }), u3saeule: MB('saeule', [-8, -6, 16, 5], { sw: 11 }),
  u3fass: MB('fass', [-7, -4, 14, 3], { sw: 8 }), u3kisten: MB('kisten', [-13, -7, 26, 6], { sw: 15 }), u3fahrrad: MB('fahrrad', [-10, -4, 20, 3], { sw: 12 }),
  u3bk0: MB('bk0', null, { sw: 0 }), u3bk1: MB('bk1', null, { sw: 0 }), u3bk2: MB('bk2', null, { sw: 0 })
});
const wrap = A.u3Texturen;
A.u3Texturen = function (scene) {
  const tx = scene.textures;
  if (!AUS) {
    if (!tx.exists('u3bhf')) { const at = atlas(), t = tx.addCanvas('u3bhf', at.canvas); at.frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h)); }
    if (!tx.exists('u3-bahnhof-villa')) tx.addCanvas('u3-bahnhof-villa', bahnhof());   // vor dem alten Gebäude, das dann nicht mehr gezeichnet wird
    B.texturen(scene);
  }
  return wrap ? wrap.apply(this, arguments) : undefined;
};
B.bahnhofCanvas = bahnhof; B.atlas = atlas;

/* ---------- Leben im Bahnhof ---------- */
B.ambient = function (scene) {
  if (!scene || !scene.add || scene._bhf) return; scene._bhf = true;
  const gr = scene.add.graphics().setDepth(9300), live = () => scene.scene && scene.sys && scene.sys.isActive();
  // Schornstein des Bahnhofs (Gebäude steht bei x = 17 Kacheln, Unterkante y = 8 Kacheln; Kamin bei Bildpunkt 135 | 0)
  const kx = tp(17) - 88 + 135, ky = tp(8) - 120 + 2;
  scene.time.addEvent({ delay: 1300, loop: true, callback: () => { if (live()) B.puff(scene, kx, ky, { dx: 14, steig: 36, dauer: 3200, alpha: 0.55, depth: 9200 }); } });
  // Wimpelkette zwischen Laternen und Uhr (Papel picado), sanft im Wind
  const kette = [[4, 11.4, 13, 11.4], [13, 11.4, 22.4, 11.4]], farben = [0xd4603a, 0xffc93c, 0x1f8a86, 0xfff7e8, 0xc8327a];
  const wimpel = t => { gr.clear(); kette.forEach(([ax, ay, bx, by], s) => { const x0 = tp(ax), y0 = tp(ay) - 30, x1 = tp(bx), y1 = tp(by) - 30, n = 14; gr.lineStyle(1, 0x3a2a22, 0.8); gr.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 9; if (i) gr.lineTo(x, y); else gr.moveTo(x, y); } gr.strokePath();
    for (let i = 1; i < n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 9, sw = Math.sin(t / 420 + i * 0.9 + s) * 1.6; gr.fillStyle(farben[(i + s) % farben.length], 1); gr.fillTriangle(x - 3, y, x + 3, y, x + sw, y + 7); gr.fillStyle(0x000000, 0.18); gr.fillTriangle(x + 1, y, x + 3, y, x + sw, y + 7); } }); };
  wimpel(0); scene.time.addEvent({ delay: 140, loop: true, callback: () => { if (live()) wimpel(scene.time.now); } });
  // Telegrafendrähte zwischen den drei Masten, darauf Vögel
  const masten = [5, 16, 27].map(x => tp(x)), my = tp(15.5) - 44, dr = scene.add.graphics().setDepth(9310);
  const draht = (xa, xb, dy) => { dr.lineStyle(1, 0x2a2a32, 0.6); dr.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, x = xa + (xb - xa) * u, y = my + dy + Math.sin(u * Math.PI) * 5; if (i) dr.lineTo(x, y); else dr.moveTo(x, y); } dr.strokePath(); };
  const sx = [-60].concat(masten).concat([tp(34) + 60]); for (let i = 0; i < sx.length - 1; i++) [0, 5].forEach(dy => draht(sx[i], sx[i + 1], dy));
  if (scene.textures.exists('vogel-spatz')) [[tp(10.5), 0], [tp(11.2), 3], [tp(21.6), 0]].forEach(([x, dy], i) => { const y = my + dy + Math.sin(((x - masten[i < 2 ? 0 : 1]) / (masten[i < 2 ? 1 : 2] - masten[i < 2 ? 0 : 1])) * Math.PI) * 5 + 1;
    const v = scene.add.sprite(x, y, 'vogel-spatz', 0).setOrigin(0.5, 1).setDepth(9320).setFlipX(i % 2 === 1);
    const flug = () => { if (!live() || !v.active) return; if (scene.anims.exists('vogel-spatz-flug')) v.play('vogel-spatz-flug'); scene.tweens.add({ targets: v, x: x + (i % 2 ? 140 : -140), y: y - 60, duration: 1600, ease: 'Sine.easeIn', onComplete: () => { v.setPosition(x - (i % 2 ? 140 : -140), y - 50); if (v.anims) v.anims.stop(); v.setFrame(2); scene.tweens.add({ targets: v, x, y, duration: 1300, ease: 'Sine.easeOut', onComplete: () => { v.setFrame(0); scene.time.delayedCall(9000 + i * 3000, flug); } }); } }); };
    scene.time.delayedCall(6000 + i * 4500, flug); });
  // Wasserturm tropft
  const t = (scene.objs || scene.objects || []); const wt = scene.children.list.find(o => o.texture && o.texture.key === 'u3bhf' && o.frame && o.frame.name === 'wasserturm');
  if (wt) scene.time.addEvent({ delay: 1500, loop: true, callback: () => { if (!live()) return; const x = wt.x - 8, y = wt.y - 96 * 0.28 + 4, d = scene.add.rectangle(x, y, 1, 2, 0x9fd0e8).setDepth(wt.depth + 1); scene.tweens.add({ targets: d, y: wt.y - 3, duration: 380, ease: 'Quad.easeIn', onComplete: () => { d.destroy(); for (let k = 0; k < 3; k++) { const s = scene.add.rectangle(x, wt.y - 3, 1, 1, 0xcfe8f4).setDepth(wt.depth + 1); scene.tweens.add({ targets: s, x: x + (k - 1) * 3, y: wt.y - 7, alpha: 0, duration: 260, onComplete: () => s.destroy() }); } } }); } });
};
if (LX.U2) { const n0 = LX.U2.nachher; LX.U2.nachher = function (scene, def) { n0.apply(this, arguments); try { if (def && def.u3 && scene.gebietId === 'u3_estacion') B.ambient(scene); } catch (e) { console.warn('Bahnhof-Leben', e); } }; }
})();
