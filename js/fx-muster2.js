/* =====================================================================
   LX.FX Muster 2 (neu in 2.6, Teil 4b) – weitere Pixel-Sprites für die Attacken der übrigen Monster
   kratzer (Krallenspuren) · biss (Kiefer) · feder · schall (Schallbögen) · glyph (¡ ¿ ! ?) · sichel (Schwung) · shuriken · rauch / staub
   · wabe (Honigwabe) · kristall · pfote · stachel · blatt (Buchseite)
   Alle Streifen blicken nach rechts und werden bei Bedarf gespiegelt (fx). Ganze Pixel, kein Weichzeichnen.
   ===================================================================== */
(function () {
const M = LX.FX.Muster, { cv, R, rgb, hex, mix, hell, dunkel, ell, linie, bauen, reg, sym } = M, PI = Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hashf = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/* ---------- Kratzer: n parallele Krallenspuren, die nacheinander aufreißen; Blick nach rechts (schräg von oben links nach unten rechts) ---------- */
reg('kratzer', ({ col = '#e8a87c', r = 22, n = 3, frames = 6 }) => { const fw = r * 2 + 8, fh = r * 2 + 8, ab = Math.max(4, Math.round(r * 0.42));
  return bauen(frames, fw, fh, (g, i) => {
    const aus = i >= frames - 2, ph = (i + 1) / (frames - 2);
    for (let k = 0; k < n; k++) { const off = (k - (n - 1) / 2) * ab, p = clamp(ph - k * 0.16, 0, 1), L = r * 1.5 * (aus ? 1 : p), x0 = fw / 2 - r * 0.55 + off * 0.7 - 2, y0 = fh / 2 - r * 0.75 - off * 0.7 - 2;
      if (L < 2) continue; const dx = 0.62, dy = 0.78;
      for (let t = 0; t < L; t++) { const f = t / (r * 1.5), w = aus ? (i === frames - 1 ? 1 : 2) : clamp(Math.round(1 + 3.2 * Math.sin(Math.PI * clamp(f, 0.02, 1))), 1, 4), x = x0 + dx * t + k * 0.5, y = y0 + dy * t;
        R(g, x - w / 2 - 1, y - w / 2 - 1, w + 2, w + 2, col); }
      for (let t = 0; t < L; t++) { const f = t / (r * 1.5), w = aus ? 1 : clamp(Math.round(3.2 * Math.sin(Math.PI * clamp(f, 0.02, 1))), 1, 3), x = x0 + dx * t + k * 0.5, y = y0 + dy * t; if (w > 0) R(g, x - w / 2, y - w / 2, w, w, i === frames - 1 ? hell(col, 0.4) : '#ffffff'); } } }); });

/* ---------- Biss: zwei Kiefer mit Zähnen schließen sich, am Ende bleiben zwei Einstiche ---------- */
reg('biss', ({ col = '#e8443a', r = 18, n = 8, zaehne = 4 }) => { const fw = r * 2 + 6, fh = r * 2 + 8, th = Math.round(r * 0.55), nz = n - 4;
  return bauen(n, fw, fh, (g, i) => { const cx = fw / 2, cy = fh / 2, zu = Math.min(1, i / (nz - 1)), gap = Math.round((1 - zu) * r * 0.75) + 1, aus = i >= nz;
    if (!aus) for (const sg of [-1, 1]) { const baseY = cy + sg * (gap + th);
      R(g, cx - r * 0.95, sg < 0 ? baseY - 3 : baseY, r * 1.9, 3, dunkel(col, 0.25));
      for (let z = 0; z < zaehne; z++) { const x = cx - r * 0.78 + z * (r * 1.56 / (zaehne - 1));
        for (let k = 0; k < th; k++) { const w = Math.max(1, Math.round(7 * (1 - k / th))); R(g, x - w / 2 - 1, baseY - sg * k, w + 2, 1, col); }
        for (let k = 0; k < th; k++) { const w = Math.max(1, Math.round(7 * (1 - k / th)) - 2); R(g, x - w / 2, baseY - sg * k, w, 1, k < th - 2 ? '#fff6e8' : '#ffffff'); } } }
    else { const hl = i - nz < 2; for (const x of [cx - r * 0.45, cx + r * 0.45]) { for (let k = 0; k < 8; k++) R(g, x - 1, cy - 4 + k, 2, 1, hl ? col : hell(col, 0.5)); R(g, x - 1, cy - 4, 2, 2, hl ? '#ffe0d0' : '#ffffff'); } } }); });

/* ---------- Feder: kippt beim Fallen (Breite wechselt), n Bilder ---------- */
reg('feder', ({ col = '#2d63b3', col2 = '#e8943a', h = 9, n = 6 }) => { const fw = Math.round(h * 0.7) + 3, fh = h + 3;
  return bauen(n, fw, fh, (g, i) => { const dreh = Math.cos(i / n * PI * 2), br = Math.max(1, Math.round(Math.abs(dreh) * h * 0.28)), sch = Math.round(dreh * 2), cx = fw / 2;
    for (let y = 0; y < h; y++) { const t = y / h, w = Math.max(1, Math.round(br * Math.sin(PI * clamp(t * 0.9 + 0.1, 0, 1)))), x = cx + sch * (t - 0.5) * 1.5; R(g, x - w / 2, y + 1, w, 1, t < 0.55 ? col : col2); if (w > 2) R(g, x - w / 2, y + 1, 1, 1, hell(col, 0.35)); }
    R(g, cx + sch * 0.7 - 0.5, 1, 1, h, dunkel(col, 0.35)); }); });

/* ---------- Schall: drei Bögen „)))“, wachsen nach rechts ---------- */
reg('schall', ({ col = '#c9c2ee', r = 20, n = 5, bogen = 62, th = 2 }) => { const fw = r * 2 + 6, fh = r * 2 + 6;
  return bauen(n, fw, fh, (g, i) => { const f = (i + 1) / n; for (let k = 0; k < 3; k++) { const rr = r * (0.3 + 0.7 * clamp(f * 1.25 - k * 0.14, 0.05, 1)); if (rr < 3) continue; const a0 = bogen * (1 - k * 0.15) * PI / 180, al = f > 0.8 ? 0.5 : 1;
      for (let a = -a0; a <= a0; a += 0.5 / rr) { const x = fw * 0.1 + Math.cos(a) * rr + rr * 0.0, y = fh / 2 + Math.sin(a) * rr; R(g, x + r * 0.2, y, th, th, al < 1 ? hell(col, 0.2) : (k === 0 ? '#ffffff' : col)); } } }); });

/* ---------- Glyphen ¡ ¿ ! ? (Pixelschrift, Zeichen aus der spanischen Zeichensetzung) ---------- */
const GL = { '!': ['XX', 'XX', 'XX', 'XX', 'XX', '..', 'XX', 'XX'], '?': ['.XXX.', 'XX.XX', '...XX', '..XX.', '.XX..', '.XX..', '.....', '.XX..'] };
function glyphBits(ch) { const flipY = ch === '¡' || ch === '¿', flipX = ch === '¿', b = (GL[ch === '¡' ? '!' : ch === '¿' ? '?' : ch] || GL['!']).slice(); if (flipY) b.reverse(); return flipX ? b.map(r => r.split('').reverse().join('')) : b; }
reg('glyph', ({ ch = '!', col = '#c9c2ee', z = 2, n = 4 }) => { const bits = glyphBits(ch), w = bits[0].length * z, h = bits.length * z, fw = w + 6, fh = h + 8;
  return bauen(n, fw, fh, (g, i) => { const dy = [0, -1, 0, 1][i % 4] + 3;
    bits.forEach((row, y) => row.split('').forEach((c, x) => { if (c === 'X') { R(g, 3 + x * z - 1, dy + y * z - 1, z + 2, z + 2, dunkel(col, 0.55)); } }));
    bits.forEach((row, y) => row.split('').forEach((c, x) => { if (c === 'X') { R(g, 3 + x * z, dy + y * z, z, z, y < 2 ? '#ffffff' : col); } })); }); });

/* ---------- Sichel: schmale Schwungspur (Bogen), Spitze läuft voran; Blick nach rechts, schwingt von oben nach unten ---------- */
reg('sichel', ({ col = '#fff6c8', h = 30, n = 6, dick = 4 }) => { const fw = Math.round(h * 0.9) + 8, fh = h * 2 + 8;
  return bauen(n, fw, fh, (g, i) => { const cx = 4, cy = fh / 2, p = (i + 1) / n, a1 = -PI * 0.5 + PI * p * 0.95, a0 = Math.max(-PI * 0.5, a1 - PI * 0.75);
    for (let a = a0; a <= a1; a += 0.5 / h) { const t = (a - a0) / Math.max(0.01, a1 - a0), w = Math.max(1, Math.round(dick * t * (1 - (i === n - 1 ? 0.5 : 0)))), x = cx + Math.cos(a) * h * 0.95, y = cy + Math.sin(a) * h; R(g, x - w / 2 - 1, y - w / 2 - 1, w + 2, w + 2, col); }
    for (let a = a0; a <= a1; a += 0.5 / h) { const t = (a - a0) / Math.max(0.01, a1 - a0), w = Math.max(0, Math.round(dick * t) - 2), x = cx + Math.cos(a) * h * 0.95, y = cy + Math.sin(a) * h; if (w > 0) R(g, x - w / 2, y - w / 2, w, w, '#ffffff'); } }); });

/* ---------- Shuriken: vierzackiger Wurfstern, dreht sich ---------- */
reg('shuriken', ({ col = '#e2443c', r = 8, n = 4 }) => { const fw = r * 2 + 3;
  return bauen(n, fw, fw, (g, i) => { const rot = i * PI / 8, c = fw / 2;
    for (let y = 0; y < fw; y++) for (let x = 0; x < fw; x++) { const px = x + 0.5 - c, py = y + 0.5 - c, u = px * Math.cos(rot) + py * Math.sin(rot), v = -px * Math.sin(rot) + py * Math.cos(rot), q = Math.pow(Math.abs(u) / r, 0.55) + Math.pow(Math.abs(v) / r, 0.55), d = Math.hypot(px, py);
      if (q < 1.0 && d > r * 0.2) { const rand = q > 0.8; R(g, x, y, 1, 1, rand ? '#2a2438' : (u * v > 0 ? '#c3cad8' : '#7c849c')); } }
    ell(g, c, c, 2, 2, '#2a2438'); ell(g, c, c, 1, 1, col); }); });

/* ---------- Rauch / Staub: Wolke wächst, wird löchrig und vergeht; Pal [dunkel, mittel, hell] ---------- */
reg('rauch', ({ pal = ['#8a8499', '#b9b3c6', '#e6e1ee'], r = 14, n = 6, seed = 1 }) => { const fw = r * 2 + 6, fh = r * 2 + 6;
  return bauen(n, fw, fh, (g, i) => { const f = i / (n - 1), rr = r * (0.45 + 0.55 * Math.min(1, f * 1.5)), c = fw / 2, id = g.createImageData(fw, fh), d = id.data, lob = [[0, 0, 1], [-0.55, 0.15, 0.62], [0.55, 0.1, 0.66], [0.15, -0.5, 0.58], [-0.2, 0.5, 0.55]];
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) { let best = 9; lob.forEach(([ox, oy, sc]) => { const q = Math.hypot((x + 0.5 - c) - ox * rr, ((y + 0.5 - c) - oy * rr * 0.9) / 0.88) / (rr * sc); if (q < best) best = q; });
      if (best > 1) continue; const loch = f > 0.45 && hashf(x + seed * 7, y + i * 3) < (f - 0.45) * 1.6 + best * 0.25 * f; if (loch) continue; const sh = (y - c) / rr * 0.5 + best * 0.6 + (x - c) / rr * 0.1, col = rgb(sh > 0.62 ? pal[0] : sh > 0.25 ? pal[1] : pal[2]), k = (y * fw + x) * 4; d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = 255; }
    g.putImageData(id, 0, 0); }); });

/* ---------- Honigwabe: Sechseck, füllt sich und zerspringt ---------- */
reg('wabe', ({ col = '#f2b51b', r = 9, n = 5 }) => { const fw = r * 2 + 5;
  return bauen(n, fw, fw, (g, i) => { const c = fw / 2, f = i / (n - 1), rr = r * (1 - f * 0.25);
    for (let y = 0; y < fw; y++) for (let x = 0; x < fw; x++) { const px = Math.abs(x + 0.5 - c), py = Math.abs(y + 0.5 - c), hx = px * 0.866 + py * 0.5, q = Math.max(hx, py) / rr; if (q > 1) continue; if (f > 0.7 && hashf(x, y + i) < (f - 0.7) * 2.4) continue;
      const rand = q > 0.8; R(g, x, y, 1, 1, rand ? dunkel(col, 0.4) : (q < 0.45 ? hell(col, 0.5 - f * 0.3) : col)); } }); });

/* ---------- Kristallsplitter: schmale Raute mit Facetten, glitzert ---------- */
reg('kristall', ({ col = '#8f7ae6', h = 16, n = 4 }) => { const fw = Math.round(h * 0.55) + 4, fh = h + 4;
  return bauen(n, fw, fh, (g, i) => { const c = fw / 2;
    for (let y = 0; y < h; y++) { const t = y / (h - 1), w = Math.round((t < 0.4 ? t / 0.4 : (1 - t) / 0.6) * (fw - 4) / 2 * 2) / 2 + 0.5;
      for (let x = -Math.ceil(w); x <= Math.ceil(w); x++) { if (Math.abs(x + 0.5) > w) continue; const kante = Math.abs(x + 0.5) > w - 1.1; R(g, c + x, y + 2, 1, 1, kante ? dunkel(col, 0.45) : (x < 0 ? hell(col, 0.35) : col)); } }
    const gl = [0.2, 0.45, 0.7, 0.45][i % 4]; R(g, c - 1, 2 + h * gl, 1, 2, '#ffffff'); }); });

/* ---------- Pfotenabdruck (Quedagato) ---------- */
reg('pfote', ({ col = '#e8a87c', r = 7, n = 4 }) => { const fw = r * 2 + 4;
  return bauen(n, fw, fw, (g, i) => { const c = fw / 2, f = i / (n - 1), k = f > 0.6 ? 0.5 : 1, cc = f > 0.6 ? hell(col, 0.35) : col;
    ell(g, c, c + r * 0.3, r * 0.55, r * 0.45, dunkel(col, 0.4)); ell(g, c, c + r * 0.3, r * 0.45, r * 0.35, cc);
    [[-0.62, -0.25], [-0.22, -0.62], [0.22, -0.62], [0.62, -0.25]].forEach(([x, y]) => { ell(g, c + x * r, c + y * r, r * 0.25 + 0.6, r * 0.28 + 0.6, dunkel(col, 0.4)); ell(g, c + x * r, c + y * r, r * 0.2, r * 0.23, cc); }); }); });

/* ---------- Stachel: Nadel nach rechts, mit Leuchtspitze (Hobbee) ---------- */
reg('stachel', ({ col = '#f2b51b', len = 22, n = 3 }) => { const fw = len + 8, fh = 9;
  return bauen(n, fw, fh, (g, i) => { const c = 4, L = len - (i === 2 ? 6 : 0);
    for (let x = 0; x < L; x++) { const w = Math.max(1, Math.round(3 * (1 - x / L) + 0.6)); R(g, 4 + x, c - w / 2, 1, w, '#2a2438'); if (w > 1) R(g, 4 + x, c - 0.5, 1, 1, '#d8d2e8'); }
    R(g, 4 + L - 1, c - 1, 3, 3, hell(col, 0.5)); R(g, 4 + L, c, 1, 1, '#ffffff'); if (i === 1) R(g, 2, c - 1, 3, 3, col); }); });

/* ---------- Buchseite (Hablarabe Stufe 3): flatternde Seite ---------- */
reg('blatt', ({ col = '#fff6e0', h = 12, n = 6 }) => { const fw = h + 4, fh = h + 4;
  return bauen(n, fw, fh, (g, i) => { const dreh = Math.cos(i / n * PI * 2), w = Math.max(2, Math.round(Math.abs(dreh) * h * 0.8)), c = fw / 2;
    R(g, c - w / 2 - 1, 1, w + 2, h + 2, '#5a4a6a'); R(g, c - w / 2, 2, w, h, col); for (let k = 0; k < 4; k++) R(g, c - w / 2 + 1, 4 + k * 2, Math.max(1, w - 2 - (k % 2)), 1, '#9a8aa8'); }); });
})();
