/* =====================================================================
   LX.FX Muster (neu in 2.6, Teil 4) – Pixel-Sprites für Attacken, alles zur Laufzeit gezeichnet (keine Bilddateien)
   Jeder Erzeuger liefert einen Streifen aus n Bildern: { c, n, fw, fh, ox, oy }. Farben als Hex, Größe in Bildpunkten.
   Regeln: ganze Pixel, kein Weichzeichnen; Leuchten nur in wenigen Stufen (Alpha 0,25 / 0,5); dunkler Umriss nur, wo der Effekt
   auf hellem Boden lesbar bleiben muss (Option "umriss").
   ===================================================================== */
(function () {
const FX = LX.FX, OUT = '#1c1530';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return { c, g }; };
const R = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const rgb = h => { const n = parseInt(String(h).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const hell = (c, t) => mix(c, '#ffffff', t), dunkel = (c, t) => mix(c, '#14102a', t);
const PI = Math.PI;
function ell(g, cx, cy, rx, ry, col) { g.fillStyle = col; for (let y = -Math.ceil(ry); y <= Math.ceil(ry); y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry || 1)))); g.fillRect(Math.round(cx - w), Math.round(cy + y), Math.max(1, w * 2), 1); } }
// Linie in ganzen Pixeln, Dicke th
function linie(g, x0, y0, x1, y1, col, th) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1, t = th || 1; g.fillStyle = col; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n - (t - 1) / 2), Math.round(y0 + (y1 - y0) * i / n - (t - 1) / 2), t, t); }
// dunkler Umriss (1 px) um alles Sichtbare
function umriss(c) { const w = c.width + 2, h = c.height + 2, { c: o, g } = cv(w, h), sd = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const an = (x, y) => x >= 0 && y >= 0 && x < c.width && y < c.height && sd[(y * c.width + x) * 4 + 3] > 40;
  g.fillStyle = OUT; for (let y = -1; y <= c.height; y++) for (let x = -1; x <= c.width; x++) if (!an(x, y) && (an(x - 1, y) || an(x + 1, y) || an(x, y - 1) || an(x, y + 1))) g.fillRect(x + 1, y + 1, 1, 1); g.drawImage(c, 1, 1); return o; }
// Streifen aus n Bildern bauen: fn(g, i, fw, fh) malt Bild i
function bauen(n, fw, fh, fn, opt) { const { c, g } = cv(n * fw, fh); for (let i = 0; i < n; i++) { const t = cv(fw, fh); fn(t.g, i, fw, fh); g.drawImage(t.c, i * fw, 0); } return { c, n, fw, fh }; }
function mitUmriss(r, an) { if (!an) return r; const n = r.n, fw = r.fw, fh = r.fh, { c, g } = cv(n * (fw + 2), fh + 2); for (let i = 0; i < n; i++) { const t = cv(fw, fh); t.g.drawImage(r.c, i * fw, 0, fw, fh, 0, 0, fw, fh); g.drawImage(umriss(t.c), i * (fw + 2), 0); } return { c, n, fw: fw + 2, fh: fh + 2 }; }
const reg = (name, fn) => FX.registriere(name, par => mitUmriss(fn(par), par.umriss));
const sym = (g, cx, cy, x, y, col) => { R(g, cx + x, cy + y, 1, 1, col); };

/* ---------- Kugel (Sonne/Energie): Kern, Hülle, Strahlen drehen sich weiter ---------- */
reg('orb', ({ col = '#ffb02e', r = 6, n = 4 }) => { const m = r + 7, fw = m * 2 + 1;
  return bauen(n, fw, fw, (g, i) => { const c = m, pul = i % 2;
    ell(g, c, c, r + 5 + pul, r + 5 + pul, hex(rgb(col)) + '40'); ell(g, c, c, r + 3, r + 3, col + '70');
    for (let k = 0; k < 8; k++) { const a = k * PI / 4 + i * PI / 16, len = r + 2 + (k % 2 ? 1 : 3) + pul; for (let t = r - 1; t < len + 1; t++) R(g, c + Math.cos(a) * t, c + Math.sin(a) * t, 1, 1, k % 2 ? col : hell(col, 0.5)); }
    ell(g, c, c, r, r, dunkel(col, 0.15)); ell(g, c, c, r - 1, r - 1, col); ell(g, c - 1, c - 1, Math.max(1, r - 3), Math.max(1, r - 3), hell(col, 0.45)); ell(g, c - 1, c - 1, Math.max(1, r - 5), Math.max(1, r - 5), '#ffffff'); }); });

/* ---------- Welle: Sichel (Brecher) mit Schaumrand, Azulejo-Muster im Wasser, Spritzer; Blick nach rechts (mit fx spiegeln) ---------- */
reg('welle', ({ pal = ['#1f4a8a', '#2d63b3', '#6fb0e8', '#fff6c8'], h = 30, n = 6, gold = '#ffd23f' }) => { const fh = h + 6, fw = Math.round(h * 1.05) + 6;
  return bauen(n, fw, fh, (g, i) => {
    const id = g.createImageData(fw, fh), d = id.data, rg = pal.map(rgb), au = rgb(gold), wob = Math.sin(i / n * PI * 2);
    const ox = fw * 0.50, oy = fh * 0.5, rx = fw * 0.50 - 3, ry = fh * 0.5 - 3 + wob * 0.8, ix = fw * 0.04 - wob * 0.8, iy = oy, irx = fw * 0.50, iry = ry * 0.72;
    const put = (x, y, c) => { if (x < 0 || y < 0 || x >= fw || y >= fh) return; const k = (y * fw + x) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; };
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const no = Math.sqrt(((x + 0.5 - ox) / rx) ** 2 + ((y + 0.5 - oy) / ry) ** 2), ni = Math.sqrt(((x + 0.5 - ix) / irx) ** 2 + ((y + 0.5 - iy) / iry) ** 2);
      if (no > 1 || ni < 1) continue; const e = (1 - no) * Math.min(rx, ry), dick = Math.min(ni - 1, 1) , tiefe = (ni - 1) * irx;   // e: Abstand vom Außenrand in Pixeln
      let c;
      if (e < 2.2) c = rg[3]; else if (e < 4.5) c = rg[2]; else {
        const kachel = (((x + i) >> 1) + (y >> 1)) & 1, mitteBand = e > 5.5 && e < 12;
        c = e < 8 ? rg[1] : rg[0]; if (mitteBand && kachel) c = e < 8 ? rg[2] : rg[1];
        if (mitteBand && ((x + i) & 3) === 0 && (y & 3) === 1) c = au;   // goldener Punkt wie auf Azulejos
      }
      put(x, y, c); }
    // Spritzer am Vorderrand und Schaumbläschen dahinter
    for (let k = 0; k < 9; k++) { const a = -PI / 2 + (k / 8) * PI + Math.sin(i + k) * 0.15, r = 1.02 + ((k * 7 + i * 3) % 5) * 0.035, px = Math.round(ox + Math.cos(a) * rx * r), py = Math.round(oy + Math.sin(a) * ry * r); put(px, py, rg[3]); if (k % 3 === i % 3) put(px + 1, py - 1, rg[3]); }
    g.putImageData(id, 0, 0); }); });

/* ---------- Ring: wächst von r*0.3 bis r (n Bilder); squash = 0.45 für Bodenwellen ---------- */
reg('ring', ({ col = '#ffd23f', r = 24, squash = 0.45, n = 7, th = 3, innen }) => { const fw = r * 2 + 6, fh = Math.round(r * 2 * squash) + 8;
  return bauen(n, fw, fh, (g, i) => { const f = (i + 1) / n, rr = r * (0.25 + 0.75 * f), dick = Math.max(1, Math.round(th * (1.15 - f * 0.9))), cx = fw / 2, cy = fh / 2, id = g.createImageData(fw, fh), d = id.data, c1 = rgb(col), c2 = rgb(hell(col, 0.6));
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) { const nx = (x + 0.5 - cx) / rr, ny = (y + 0.5 - cy) / (rr * squash), q = Math.sqrt(nx * nx + ny * ny) * rr, edge = rr - q;
      if (edge >= 0 && edge < dick) { const k = (y * fw + x) * 4, c = edge < 1 ? c2 : c1; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; } else if (innen && edge >= dick && edge < dick + 3 && q > 1) { const k = (y * fw + x) * 4; d[k] = c1[0]; d[k + 1] = c1[1]; d[k + 2] = c1[2]; d[k + 3] = (x + y) % 2 ? 90 : 0; } }
    g.putImageData(id, 0, 0); }); });

/* ---------- Sternblitz am Einschlag: Spitzen wachsen und schrumpfen, weißer Kern ---------- */
reg('stern', ({ col = '#ffd23f', r = 14, n = 5, spitzen = 8 }) => { const m = r + 3, fw = m * 2 + 1;
  return bauen(n, fw, fw, (g, i) => { const f = i / (n - 1), len = r * (i < 2 ? 0.45 + i * 0.3 : 1 - (i - 2) * 0.22), core = Math.max(1, Math.round(r * 0.5 * (1 - f * 0.8)));
    for (let k = 0; k < spitzen; k++) { const a = k * 2 * PI / spitzen + 0.2, l = len * (k % 2 ? 0.62 : 1); linie(g, m + Math.cos(a) * core * 0.6, m + Math.sin(a) * core * 0.6, m + Math.cos(a) * l, m + Math.sin(a) * l, k % 2 ? col : hell(col, 0.55), k % 2 ? 1 : 2); }
    ell(g, m, m, core + 1, core + 1, col); ell(g, m, m, core, core, hell(col, 0.75)); if (core > 3) ell(g, m, m, core - 2, core - 2, '#ffffff'); }); });

/* ---------- Strahlenkranz für Impact-Frames: eine weiße Grafik, wird beim Zeigen gefärbt ---------- */
FX.registriere('strahlen', ({ n = 22, r = 70, seed = 5 }) => { const m = r, fw = m * 2 + 1, rn = FX.rng(seed), { c, g } = cv(fw, fw);
  for (let k = 0; k < n; k++) { const a = (k + rn() * 0.7) * 2 * PI / n, r0 = r * (0.22 + rn() * 0.2), r1 = r * (0.62 + rn() * 0.38), th = rn() < 0.3 ? 3 : rn() < 0.6 ? 2 : 1;
    for (let t = r0; t <= r1; t += 0.5) { const w = Math.max(1, Math.round(th * (1 - (t - r0) / (r1 - r0) * 0.8))); R(g, m + Math.cos(a) * t - w / 2, m + Math.sin(a) * t - w / 2, w, w, '#ffffff'); } }
  return { c, n: 1, fw, fh: fw }; });

/* ---------- Bodenzeichen (Sigil): Ellipse mit Ring, gestrichelter Innenring und drehenden Strahlenspitzen ---------- */
reg('sigil', ({ col = '#ffb02e', r = 28, squash = 0.45, n = 6, spitzen = 12 }) => { const fw = r * 2 + 8, fh = Math.round(r * 2 * squash) + 8;
  return bauen(n, fw, fh, (g, i) => { const cx = fw / 2, cy = fh / 2, id = g.createImageData(fw, fh), d = id.data, c1 = rgb(col), c2 = rgb(hell(col, 0.55)), put = (x, y, c, a) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= fw || y >= fh) return; const k = (y * fw + x) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = a == null ? 255 : a; };
    for (let a = 0; a < 360; a += 1.5) { const t = a * PI / 180, ex = Math.cos(t), ey = Math.sin(t); put(cx + ex * r, cy + ey * r * squash, c2); put(cx + ex * (r - 1), cy + ey * (r - 1) * squash, c1, 180);
      const dash = Math.floor((a + i * 30) / 15) % 2; if (dash) { put(cx + ex * r * 0.7, cy + ey * r * 0.7 * squash, c1); } }
    for (let k = 0; k < spitzen; k++) { const t = k * 2 * PI / spitzen + i * PI / 24, ex = Math.cos(t), ey = Math.sin(t); for (let q = 0.74; q < 0.94; q += 0.03) put(cx + ex * r * q, cy + ey * r * q * squash, k % 2 ? c1 : c2); }
    for (let a = 0; a < 360; a += 6) { const t = a * PI / 180; put(cx + Math.cos(t) * r * 0.32, cy + Math.sin(t) * r * 0.32 * squash, c2, 200); }
    g.putImageData(id, 0, 0); }); });

/* ---------- Große Sonne (Stufe 3): Scheibe mit 12 Strahlen, pulsiert ---------- */
reg('sonne', ({ col = '#ffc93c', r = 16, n = 4 }) => { const m = r + 12, fw = m * 2 + 1;
  return bauen(n, fw, fw, (g, i) => { const pul = [0, 1, 2, 1][i % 4];
    ell(g, m, m, r + 9, r + 9, col + '28'); ell(g, m, m, r + 5, r + 5, col + '48');
    for (let k = 0; k < 12; k++) { const a = k * PI / 6 + (i % 2) * PI / 12, l = r + (k % 2 ? 6 : 10) + pul; linie(g, m + Math.cos(a) * (r - 1), m + Math.sin(a) * (r - 1), m + Math.cos(a) * l, m + Math.sin(a) * l, k % 2 ? col : hell(col, 0.6), k % 2 ? 2 : 3); }
    ell(g, m, m, r, r, '#e2842a'); ell(g, m, m, r - 1, r - 1, col); ell(g, m - 2, m - 2, r - 4, r - 4, hell(col, 0.4)); ell(g, m - 3, m - 3, Math.max(2, r - 8), Math.max(2, r - 8), '#fff6c8'); }); });

/* ---------- Funkeln (Plus-Stern): 4 Bilder, wächst und vergeht ---------- */
reg('funkel', ({ col = '#fff6c8', r = 5, n = 4 }) => { const m = r + 1, fw = m * 2 + 1;
  return bauen(n, fw, fw, (g, i) => { const l = Math.max(1, Math.round(r * [0.4, 1, 0.7, 0.35][i % 4]));
    R(g, m - l, m, l * 2 + 1, 1, col); R(g, m, m - l, 1, l * 2 + 1, col); R(g, m - 1, m - 1, 3, 3, '#ffffff'); if (l > 2) { sym(g, m, m, -l / 2, -l / 2, col); sym(g, m, m, l / 2, -l / 2, col); sym(g, m, m, -l / 2, l / 2, col); sym(g, m, m, l / 2, l / 2, col); } }); });

FX.Muster = { cv, R, rgb, hex, mix, hell, dunkel, ell, linie, umriss, bauen, mitUmriss, reg, sym };
})();
