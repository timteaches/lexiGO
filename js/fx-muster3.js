/* =====================================================================
   LX.FX Muster 3 (neu in 4.4) – Pixel-Sprites für die Attacken der Monster aus Unidad 3
   flamme (züngelt) · jahr (Blüte, Sommerblatt, Herbstlaub, Schneeflocke; taumelt) · ameise (läuft, Blick nach rechts)
   · zifferblatt (Uhr mit laufenden Zeigern) · maske (Federmaske) · kalender (Abreißblatt)
   Regeln wie in fx-muster.js: ganze Pixel, kein Weichzeichnen.
   ===================================================================== */
(function () {
const M = LX.FX.Muster, { R, mix, hell, dunkel, ell, linie, bauen, reg } = M, PI = Math.PI, OUT = '#1c1530';

/* ---------- Flamme: Zunge aus Zeilen, die Spitze pendelt ---------- */
reg('flamme', ({ h = 18, n = 6, pal = ['#8f1d14', '#e8321f', '#ff9a2a', '#ffe36a'] }) => { const fw = Math.round(h * 0.8) + 4, fh = h + 4;
  return bauen(n, fw, fh, (g, i) => { const c = fw / 2, H = h * (0.86 + 0.14 * Math.sin(i / n * PI * 2));
    pal.forEach((col, k) => { const hh = H * (1 - k * 0.2), br = h * 0.34 * (1 - k * 0.22);
      for (let y = 0; y < hh; y++) { const t = y / hh, w = br * (t < 0.25 ? 0.68 + 0.32 * Math.sin(t / 0.25 * PI / 2) : Math.pow(Math.max(0, Math.cos((t - 0.25) / 0.75 * PI / 2)), 1.25)), sch = Math.sin(i / n * PI * 2 + t * 3.4) * t * h * 0.13; if (w < 0.4) continue;
        R(g, c + sch - w, fh - 2 - y, Math.max(1, w * 2), 1, col); } }); }); });

/* ---------- Jahreszeiten-Teilchen: taumeln beim Fliegen ---------- */
reg('jahr', ({ typ = 'bluete', r = 5, n = 6 }) => { const fw = r * 2 + 5;
  return bauen(n, fw, fw, (g, i) => { const c = fw / 2, w = i / n * PI * 2;
    if (typ === 'flocke') { for (let k = 0; k < 6; k++) { const a = k * PI / 3 + w / 6; linie(g, c, c, c + Math.cos(a) * r, c + Math.sin(a) * r, '#5f8fc8', 2); }
      for (let k = 0; k < 6; k++) { const a = k * PI / 3 + w / 6; linie(g, c, c, c + Math.cos(a) * r, c + Math.sin(a) * r, '#ffffff', 1); const x = c + Math.cos(a) * r * 0.6, y = c + Math.sin(a) * r * 0.6; R(g, x - 1, y, 3, 1, '#cfe6ff'); R(g, x, y - 1, 1, 3, '#cfe6ff'); } return; }
    if (typ === 'bluete') { for (let k = 0; k < 5; k++) { const a = k * PI * 2 / 5 + w, x = c + Math.cos(a) * r * 0.5, y = c + Math.sin(a) * r * 0.5; ell(g, x, y, r * 0.46 + 0.6, r * 0.46 + 0.6, '#a83a64'); }
      for (let k = 0; k < 5; k++) { const a = k * PI * 2 / 5 + w; ell(g, c + Math.cos(a) * r * 0.5, c + Math.sin(a) * r * 0.5, r * 0.36, r * 0.36, k % 2 ? '#ff9ab8' : '#ffc0d2'); } ell(g, c, c, 1, 1, '#ffe36a'); return; }
    const [d, m, l] = typ === 'laub' ? ['#8a2f14', '#e8681f', '#ffb03a'] : ['#24582a', '#4f9a3c', '#a8d458'], k = Math.max(0.25, Math.abs(Math.cos(w)));   // Blatt kippt
    for (let y = -r; y <= r; y++) { const b = r * 0.62 * k * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(y) / r, 1.5))), x = c + y * 0.35 * Math.sin(w); R(g, x - b - 1, c + y, b * 2 + 2, 1, d); if (b > 0.6) { R(g, x - b, c + y, b * 2, 1, m); R(g, x - b, c + y, Math.max(1, b), 1, l); } }
    linie(g, c - r * 0.3 * Math.sin(w), c - r, c + r * 0.4 * Math.sin(w), c + r, d, 1); }); });

/* ---------- Ameise: kleine Arbeiterin, sechs Beine im Wechsel ---------- */
reg('ameise', ({ n = 4, col = '#4a4a5e', rot = '#e8542a' }) => bauen(n, 19, 13, (g, i) => { const b = i % 2;
  [[5, b], [9, 1 - b], [13, b]].forEach(([x, f]) => { linie(g, x, 7, x + (f ? 2 : -2), 11, OUT, 1); linie(g, x + 1, 7, x + (f ? -1 : 3), 11, OUT, 1); });
  ell(g, 4, 6, 3.6, 3, OUT); ell(g, 4, 6, 2.6, 2, rot); R(g, 4, 4, 1, 4, '#ffc060'); ell(g, 9, 7, 2.6, 2, OUT); ell(g, 9, 7, 1.4, 1, col); ell(g, 14, 6, 3, 2.8, OUT); ell(g, 14, 6, 2, 1.8, col); R(g, 15, 5, 1, 1, '#ffe36a');
  linie(g, 15, 3, 17, 1 + b, '#f3dcb0', 1); linie(g, 13, 3, 14, b, '#f3dcb0', 1); }));

/* ---------- Zifferblatt: Goldrand, zwölf Marken, Zeiger rasen ---------- */
reg('zifferblatt', ({ r = 24, n = 12, col = '#ffd23f' }) => { const fw = r * 2 + 5;
  return bauen(n, fw, fw, (g, i) => { const c = fw / 2; ell(g, c, c, r + 1, r + 1, '#5a3a0c'); ell(g, c, c, r, r, col); ell(g, c, c, r - 3, r - 3, '#a8701a'); ell(g, c, c, r - 4, r - 4, '#fff1c4'); ell(g, c, c, r - 8, r - 8, '#f6dc94');
    for (let k = 0; k < 12; k++) { const a = k * PI / 6, q = k % 3 ? 1 : 2; linie(g, c + Math.cos(a) * (r - 8), c + Math.sin(a) * (r - 8), c + Math.cos(a) * (r - 5), c + Math.sin(a) * (r - 5), '#6b420e', q); }
    const m = i / n * PI * 2 - PI / 2, st = m / 3; linie(g, c, c, c + Math.cos(st) * r * 0.42, c + Math.sin(st) * r * 0.42, '#14503f', 3); linie(g, c, c, c + Math.cos(m) * r * 0.66, c + Math.sin(m) * r * 0.66, '#1c1530', 2); ell(g, c, c, 2, 2, '#e8321f'); }); });

/* ---------- Federmaske: Goldrahmen, zwei Augenschlitze, drei Federn; dreht sich um die Hochachse ---------- */
reg('maske', ({ n = 8, b = 22, col = '#f5ac2c', f1 = '#6a3a9a', f2 = '#e8541f' }) => { const fw = b + 6, fh = b + 2;
  return bauen(n, fw, fh, (g, i) => { const k = Math.max(0.18, Math.abs(Math.cos(i / n * PI))), c = fw / 2, x = v => c + v * k;
    [[-5, f2, 7], [0, f1, 10], [5, f2, 7]].forEach(([v, fc, l]) => { linie(g, x(v * 0.7), fh * 0.5, x(v * 1.3), fh * 0.5 - l, OUT, 5); linie(g, x(v * 0.7), fh * 0.5, x(v * 1.3), fh * 0.5 - l + 1, fc, 3); });
    for (let y = 0; y < 11; y++) { const w = (b / 2) * (y < 5 ? 1 : 1 - (y - 4) * 0.13); R(g, c - w * k - 1, fh * 0.44 + y, w * 2 * k + 2, 1, OUT); R(g, c - w * k, fh * 0.44 + y, w * 2 * k, 1, y < 2 ? hell(col, 0.4) : col); }
    [-1, 1].forEach(s => { R(g, x(s * 5.5) - 2.5 * k, fh * 0.44 + 4, 5 * k, 3, OUT); R(g, x(s * 5), fh * 0.44 + 5, Math.max(1, 2 * k), 1, '#ffe36a'); }); R(g, c - 1, fh * 0.44 + 1, 2, 3, f1); }); });

/* ---------- Abreißkalender-Blatt: roter Kopf, Zahl aus Pixeln ---------- */
const ZI = { 1: ['.X.', 'XX.', '.X.', '.X.', 'XXX'], 2: ['XX.', '..X', '.X.', 'X..', 'XXX'], 3: ['XX.', '..X', '.X.', '..X', 'XX.'], 5: ['XXX', 'X..', 'XX.', '..X', 'XX.'], 7: ['XXX', '..X', '.X.', '.X.', '.X.'] };
reg('kalender', ({ zahl = 7, n = 6 }) => bauen(n, 17, 18, (g, i) => { const k = Math.max(0.2, Math.abs(Math.cos(i / n * PI))), w = 13 * k, c = 8.5; R(g, c - w / 2 - 1, 1, w + 2, 16, OUT); R(g, c - w / 2, 2, w, 14, '#fff7e8'); R(g, c - w / 2, 2, w, 4, '#d8432c');
  (ZI[zahl] || ZI[7]).forEach((z, y) => z.split('').forEach((p, x) => { if (p === 'X') R(g, c + (x * 2 - 3) * k, 7 + y * 1.6, Math.max(1, 2 * k), 2, '#3a2a4a'); })); }));
})();
