/* =====================================================================
   lexiGÓ 4.5 · Postkarten neu gemalt (LX.Art.PK)
     motiv(name)   'abend' | 'feld' | 'dorf'  → PNG-Daten (256 × 160 Pixel, Pixel-Malerei mit Raster-Verlauf)
     marke()       Briefmarke mit Sonnenblume (gezackter Rand)
     kritzelMaske()  Bleistift-Skizze der Stiermaske (aus dem neuen Sprite) für Karte 3
     kritzelRose()   kleine Rose in Rot, wie mit Buntstift
   Alles aus Rechtecken und Ellipsen, kein Bild geladen, Zufall nur über feste Startwerte.
   ===================================================================== */
(function () {
if (!window.LX) return;
const W = 256, H = 160;
const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const hx = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
const rg = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const p = hx(a), q = hx(b); return rg(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t); };
const hell = (c, t) => mix(c, '#ffffff', t), dunkel = (c, t) => mix(c, '#101028', t);
const rnd = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return (s % 100000) / 100000; }; };

function neu(w, h) {
  const c = document.createElement('canvas'); c.width = w || W; c.height = h || H; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
  const T = {
    c, g,
    r(x, y, w, h, col, a) { g.globalAlpha = a == null ? 1 : a; g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); g.globalAlpha = 1; },
    p(x, y, col, a) { T.r(x, y, 1, 1, col, a); },
    E(cx, cy, rx, ry, col, a) { g.globalAlpha = a == null ? 1 : a; g.fillStyle = col; for (let y = -Math.floor(ry); y <= Math.floor(ry); y++) { const k = Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))), w = Math.round(rx * k); if (w >= 0) g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } g.globalAlpha = 1; },
    L(x0, y0, x1, y1, col, a) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) T.p(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col, a); },
    // Verlauf mit Raster-Muster (Bayer) – wirkt wie gemalt, ohne Streifen
    verlauf(x0, y0, w, h, stops) {
      const id = g.getImageData(x0, y0, w, h), d = id.data;
      for (let y = 0; y < h; y++) { const t = h > 1 ? y / (h - 1) : 0; let i = 0; while (i < stops.length - 2 && t > stops[i + 1][0]) i++; const a = stops[i], b = stops[i + 1], f = Math.max(0, Math.min(1, (t - a[0]) / Math.max(0.0001, b[0] - a[0]))), ca = hx(a[1]), cb = hx(b[1]);
        for (let x = 0; x < w; x++) { const sw = (B4[(y + y0) & 3][(x + x0) & 3] + 0.5) / 16 < f, c = sw ? cb : ca, o = (y * w + x) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; } }
      g.putImageData(id, x0, y0);
    },
    // Hügelreihe: Höhe je x aus Wellen, Fläche bis unten, oben eine hellere Kante
    huegel(basis, amp, wellen, col, unten, seed, kante) {
      const R = rnd(seed), ph = wellen.map(() => R() * 6.28);
      for (let x = 0; x < w0(); x++) { let hh = 0; wellen.forEach((wv, i) => { hh += Math.sin(x / wv[0] + ph[i]) * wv[1]; }); const y = Math.round(basis - amp - hh);
        T.r(x, y, 1, (unten == null ? H : unten) - y, col); if (kante) T.p(x, y, kante); }
    },
    wolke(x, y, s, licht, schatten, seed) { const R = rnd(seed || 3); for (let i = 0; i < 6; i++) { const dx = (i - 2.5) * 6 * s + (R() - 0.5) * 3, rr = (5 + R() * 4) * s; T.E(x + dx, y + 1.5 * s, rr, rr * 0.6, schatten); }
      const R2 = rnd((seed || 3) + 9); for (let i = 0; i < 6; i++) { const dx = (i - 2.5) * 6 * s + (R2() - 0.5) * 3, rr = (5 + R2() * 4) * s; T.E(x + dx, y - 0.6 * s, rr, rr * 0.55, licht); } },
    baum(x, y, s, krone, stamm, seed) { const R = rnd(seed || 5); T.r(x - 1 * s, y - 8 * s, 2 * s, 8 * s, stamm || '#5a3a22'); T.r(x, y - 8 * s, 1 * s, 8 * s, dunkel(stamm || '#5a3a22', 0.3));
      T.E(x, y - 13 * s, 8 * s, 7 * s, dunkel(krone, 0.28)); T.E(x - 1 * s, y - 14.5 * s, 7 * s, 6 * s, krone); T.E(x - 2.5 * s, y - 16 * s, 4.5 * s, 3.5 * s, hell(krone, 0.22));
      for (let i = 0; i < 14 * s; i++) { const a = R() * 6.28, d = R() * 6 * s; T.p(x - 1 + Math.cos(a) * d, y - 14 * s + Math.sin(a) * d * 0.8, hell(krone, 0.35 * R())); } },
    zypresse(x, y, s, col) { for (let i = 0; i < 22 * s; i++) { const t = i / (22 * s), rr = Math.sin(Math.min(1, t * 1.1) * Math.PI * 0.95 + 0.15) * 3.4 * s; T.r(x - rr, y - i, rr * 2, 1, i % 3 ? col : dunkel(col, 0.2)); } T.r(x - 0.5, y - 22 * s, 1, 22 * s, hell(col, 0.12), 0.5); },
    sonnenblume(x, y, s, blatt, bluete, mitte) { T.r(x, y, Math.max(1, Math.round(s * 0.8)), -Math.round(s * 7), dunkel(blatt, 0.2)); T.E(x - s * 2.4, y - s * 3, s * 2.2, s * 1.1, blatt); T.E(x + s * 2.6, y - s * 4.4, s * 2.2, s * 1.1, dunkel(blatt, 0.15));
      const cy = y - s * 8; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; T.E(x + Math.cos(a) * s * 3, cy + Math.sin(a) * s * 3, s * 1.5, s * 1.25, i % 2 ? bluete : hell(bluete, 0.18)); }
      T.E(x, cy, s * 2.2, s * 2.2, mitte); T.E(x - s * 0.5, cy - s * 0.5, s * 1.2, s * 1.1, hell(mitte, 0.25)); for (let i = 0; i < 4; i++) T.p(x + (i % 2 ? 1 : -1) * s, cy + (i < 2 ? -1 : 1) * s * 0.8, dunkel(mitte, 0.4)); },
    haus(x, y, w, h, wand, dach, tuer, fensterLicht) { const dw = Math.round(h * 0.55);
      T.r(x, y - h, w, h, wand); T.r(x + w - Math.round(w * 0.22), y - h, Math.round(w * 0.22), h, dunkel(wand, 0.16)); T.r(x, y - 2, w, 2, dunkel(wand, 0.25));
      for (let i = 0; i < dw; i++) T.r(x - 3 + i * 0.9, y - h - i - 1, w + 6 - i * 1.8, 1, i % 3 === 2 ? dunkel(dach, 0.25) : i % 3 ? dach : hell(dach, 0.12));
      T.r(x - 3, y - h, w + 6, 2, dunkel(dach, 0.35)); T.r(x + w * 0.7, y - h - dw * 0.8 - 3, 4, 6, '#c9b69a'); T.r(x + w * 0.7, y - h - dw * 0.8 - 3, 4, 1, '#8f7a5e');
      T.r(x + w * 0.42, y - h * 0.62, w * 0.17, h * 0.62, tuer); T.r(x + w * 0.42, y - h * 0.62, w * 0.17, 1, dunkel(tuer, 0.4));
      [x + w * 0.1, x + w * 0.72].forEach(fx => { T.r(fx, y - h * 0.72, w * 0.16, h * 0.3, fensterLicht || '#5a86b0'); T.r(fx, y - h * 0.72, w * 0.16, 1, '#ffffff', 0.5); T.r(fx - 1.5, y - h * 0.72, 1.5, h * 0.3, '#3f8f6a'); T.r(fx + w * 0.16, y - h * 0.72, 1.5, h * 0.3, '#3f8f6a'); }); },
    scheune(x, y, w, h, rot) { T.r(x, y - h, w, h, rot); T.r(x + w * 0.78, y - h, w * 0.22, h, dunkel(rot, 0.22)); for (let i = 2; i < w; i += 4) T.r(x + i, y - h, 1, h, dunkel(rot, 0.18), 0.5);
      for (let i = 0; i < h * 0.7; i++) T.r(x - 2 + i * 0.5 * (w / (h * 0.7)) * 0.9, y - h - i - 1, w + 4 - i * (w / (h * 0.7)) * 0.9, 1, i % 3 ? '#a8a0a8' : '#c0b8c0'); T.r(x - 2, y - h, w + 4, 2, '#3f3a45');
      const tw = w * 0.34, tx = x + w * 0.33; T.r(tx, y - h * 0.7, tw, h * 0.7, '#f3ead6'); T.r(tx + 1, y - h * 0.7 + 1, tw - 2, h * 0.7 - 1, dunkel(rot, 0.1)); T.L(tx + 1, y - h * 0.7 + 1, tx + tw - 2, y - 1, '#f3ead6'); T.L(tx + tw - 2, y - h * 0.7 + 1, tx + 1, y - 1, '#f3ead6'); },
    zaun(x0, x1, y, pfosten, col) { for (let x = x0; x < x1; x += pfosten) { T.r(x, y - 8, 2, 8, col); T.r(x + 1, y - 8, 1, 8, dunkel(col, 0.2)); } T.r(x0, y - 6, x1 - x0, 1, col); T.r(x0, y - 3, x1 - x0, 1, dunkel(col, 0.1)); },
    pferd(x, y, s, fell, mahne) { // steht nach links gewandt (Lucero)
      const d = dunkel(fell, 0.3); T.E(x, y - 8 * s, 6.5 * s, 3.6 * s, fell); T.E(x + 1 * s, y - 7 * s, 5 * s, 2 * s, hell(fell, 0.12), 0.0);
      T.r(x - 6 * s, y - 13 * s, 3 * s, 6 * s, fell); T.r(x - 9 * s, y - 14.5 * s, 4.5 * s, 2.6 * s, fell); T.r(x - 9.5 * s, y - 13 * s, 2 * s, 1.4 * s, d); T.r(x - 5 * s, y - 15 * s, 1.4 * s, 2 * s, d); T.r(x - 5.6 * s, y - 14.4 * s, 1.2 * s, 5.5 * s, mahne);
      [[-4.5, 0], [-2.6, 1], [3.4, 0], [5.2, 1]].forEach(([dx, k]) => { T.r(x + dx * s, y - 6 * s, 1.5 * s, 6 * s, k ? d : fell); T.r(x + dx * s, y - 1 * s, 1.5 * s, 1 * s, '#2a1810'); });
      T.r(x + 6 * s, y - 11 * s, 1.5 * s, 6 * s, mahne); T.r(x + 7 * s, y - 9 * s, 1.5 * s, 5 * s, mahne); T.r(x - 6.5 * s, y - 11 * s, 1 * s, 1 * s, '#fff'); },
    vogel(x, y, col) { T.p(x, y, col); T.p(x - 1, y - 1, col); T.p(x + 1, y - 1, col); T.p(x - 2, y - 1, col); T.p(x + 2, y - 1, col); T.p(x - 3, y, col, 0.7); T.p(x + 3, y, col, 0.7); },
    vignette(farbe, st) { const gr = g.createRadialGradient(w0() / 2, H / 2, H * 0.45, w0() / 2, H / 2, w0() * 0.62); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, farbe || 'rgba(40,10,0,' + (st || 0.35) + ')'); g.fillStyle = gr; g.fillRect(0, 0, w0(), H); },
    licht(cx, cy, rr, col, a) { const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(0, 0, w0(), H); }
  };
  const w0 = () => c.width; return T;
}

function banner(T, text, farbe, mitte) { const A = LX.Art; if (!A || !A.drawText) return; const tw = A.textWidth(text), x = Math.round((mitte || W / 2) - tw / 2); T.r(x - 6, 6, tw + 12, 13, '#fffaf0', 0.92); T.r(x - 6, 6, tw + 12, 1, farbe); T.r(x - 6, 18, tw + 12, 1, farbe); T.r(x - 8, 9, 2, 7, farbe); T.r(x + tw + 6, 9, 2, 7, farbe); A.drawText(T.g, text, x, 9, farbe); }

/* ---------- Motiv 1: Abendsonne über der Granja ---------- */
function abend() {
  const T = neu(); const { g } = T;
  T.verlauf(0, 0, W, 78, [[0, '#f0845c'], [0.35, '#ffb066'], [0.7, '#ffd890'], [1, '#fff0c2']]);
  T.E(176, 60, 30, 30, '#ffd890', 0.28); T.E(176, 60, 20, 20, '#ffe6a0', 0.4); T.E(176, 60, 13, 13, '#ffd460'); T.E(176, 60, 11, 11, '#fff2b0'); T.E(174, 58, 6, 6, '#ffffff', 0.6);
  T.wolke(60, 22, 1.5, '#ffc59a', '#e8805e', 4); T.wolke(214, 16, 1.1, '#ffd2a0', '#e8905e', 8); T.wolke(130, 38, 1.0, '#ffe0b0', '#f0a070', 12); T.wolke(18, 44, 0.9, '#ffd0a0', '#e88a60', 15);
  for (let i = 0; i < 70; i++) { const R = rnd(i + 31), y = 14 + Math.floor(R() * 40), x = 8 + Math.floor(R() * 150); if (R() > 0.7) T.r(x, y, 6 + R() * 10, 1, '#ffffff', 0.18); }
  T.huegel(80, 6, [[34, 5], [13, 2]], '#d99a76', 90, 2, '#e8b08c');   // ferne Berge im Dunst
  T.huegel(92, 4, [[27, 5], [9, 1.5]], '#a9955a', 110, 5, '#c4ad68');   // gelbe Felder
  T.huegel(104, 3, [[40, 6], [11, 1.2]], '#7a9b46', H, 7, '#95b45a');    // Wiese
  [[8, 94, 1.1], [26, 92, 0.9], [236, 96, 1.2], [248, 94, 1]].forEach(([x, y, s], i) => T.zypresse(x, y + 8, s, '#3f6a38'));
  T.baum(98, 106, 1.0, '#5f8a34', '#5a3a22', 3); T.baum(206, 104, 0.85, '#6a9438', '#5a3a22', 8);
  T.haus(28, 108, 48, 22, '#f4ead4', '#c75a34', '#7a4b29', '#5a86b0');
  T.scheune(150, 106, 40, 26, '#b8402e');
  T.E(112, 112, 8, 1.5, '#2b3a20', 0.45); T.zaun(96, 150, 114, 8, '#f3ead4'); T.pferd(124, 114, 1.0, '#8a4a2a', '#2e1a10');
  T.E(54, 109, 26, 2, '#3a4a22', 0.4); T.E(170, 107, 26, 2, '#3a4a22', 0.4);
  // Pfad
  for (let y = 112; y < H; y++) { const t = (y - 112) / (H - 112), cx = 78 + Math.sin(t * 2.2) * 8 + t * 26, bw = 3 + t * 22; T.r(cx - bw / 2, y, bw, 1, y % 5 ? '#d8b878' : '#c9a468'); T.r(cx - bw / 2, y, 1, 1, '#a88650'); T.r(cx + bw / 2, y, 1, 1, '#a88650'); }
  // Sonnenblumen: drei Reihen, nach vorne größer
  const reihen = [[118, 1.0, 20], [132, 1.5, 15], [150, 2.3, 10]];
  reihen.forEach(([y, s, n], ri) => { const R = rnd(ri * 17 + 3); for (let i = 0; i < n; i++) { const x = (i + R() * 0.7) * (W / n); if (y > 140 || Math.abs(x - (ri === 2 ? 130 : 104)) > (ri === 0 ? 0 : 20 + ri * 8)) T.sonnenblume(x, y + R() * 5, s, '#3f7a30', ri % 2 ? '#f6b820' : '#ffc72a', '#6a3a18'); } });
  for (let x = 0; x < W; x += 2) T.r(x, H - 4 + (x % 4 ? 1 : 0), 2, 4, '#2c4a22', 0.65);
  [[150, 22], [165, 14], [182, 20], [198, 12], [78, 30]].forEach(([x, y]) => T.vogel(x, y, '#5a2a30'));
  g.globalCompositeOperation = 'screen'; T.licht(176, 60, 120, 'rgba(255,170,80,A)', 0.35); g.globalCompositeOperation = 'source-over';
  T.vignette('rgba(70,20,10,0.42)'); banner(T, 'SALUDOS DESDE CAMPOLINDO', '#b8402e'); return T.c;
}

/* ---------- Motiv 2: Sommerfeld, am Tor steht ein grauer Mann ---------- */
function feld() {
  const T = neu(); const { g } = T;
  T.verlauf(0, 0, W, 80, [[0, '#4aa6e8'], [0.5, '#8ccdf2'], [1, '#d8f0fa']]);
  T.wolke(70, 24, 1.8, '#ffffff', '#b8d4ea', 2); T.wolke(190, 34, 1.4, '#ffffff', '#bcd8ee', 7); T.wolke(240, 14, 1.0, '#f6fbff', '#c4dcf0', 11); T.wolke(20, 52, 0.9, '#ffffff', '#c4dcf0', 13);
  T.E(30, 20, 9, 9, '#fff6c0', 0.5); T.E(30, 20, 6, 6, '#fffbe0');
  T.huegel(82, 8, [[30, 6], [12, 2]], '#7a9ac0', 100, 4, '#a4c0dc');
  T.huegel(96, 5, [[26, 5], [8, 1.5]], '#79a851', 118, 6, '#98c868');
  // Weizenfeld
  T.r(0, 100, W, 28, '#e0b84a'); for (let i = 0; i < 380; i++) { const R = rnd(i + 90), x = Math.floor(R() * W), y = 100 + Math.floor(R() * 26); T.r(x, y, 1, 2 + R() * 3, R() > 0.5 ? '#f4d46a' : '#c89a32', 0.8); }
  for (let y = 102; y < 126; y += 5) for (let x = (y % 10) * 2; x < W; x += 20) T.r(x, y, 12, 1, '#f9e08a', 0.45);
  T.haus(204, 104, 38, 18, '#f4ead4', '#c75a34', '#7a4b29', '#5a86b0'); T.scheune(6, 108, 38, 24, '#b8402e'); T.baum(148, 108, 1.1, '#4f8a34', '#5a3a22', 5); T.baum(60, 106, 0.8, '#5a9438', '#5a3a22', 9);
  T.verlauf(0, 118, W, H - 118, [[0, '#7ab04c'], [1, '#4a8a38']]);
  // Weg und Tor
  for (let y = 120; y < H; y++) { const t = (y - 120) / (H - 120); T.r(116 - t * 70 + 10 * Math.sin(t * 3), y, 30 + t * 120, 1, y % 5 ? '#dcc08a' : '#cba96e'); }
  T.r(0, 130, W, 30, '#6aa844', 0.0);
  T.zaun(102, 176, 124, 10, '#8a5a34');   // Holztor
  T.r(132, 112, 3, 12, '#7a4a2a'); T.r(146, 112, 3, 12, '#7a4a2a'); T.r(134, 116, 12, 1, '#a06a3a'); T.r(134, 120, 12, 1, '#a06a3a');
  // der graue Mann am Tor (klein, ohne Gesicht)
  const gx = 163, gy = 124; T.r(gx, gy - 14, 5, 11, '#7a7d88'); T.r(gx + 3, gy - 14, 2, 11, '#5f626d'); T.r(gx + 1, gy - 3, 1, 4, '#4a4c56'); T.r(gx + 3, gy - 3, 1, 4, '#4a4c56'); T.E(gx + 2.5, gy - 17, 2.2, 2.2, '#d6cdc2'); T.r(gx - 1, gy - 20, 8, 1, '#5f626d'); T.r(gx + 1, gy - 22, 4, 3, '#6d707b'); T.r(gx + 5, gy - 10, 3, 4, '#d9d6cc'); T.E(gx + 2, gy + 1, 5, 1, '#2c4a22', 0.4);
  // Sonnenblumen im Vordergrund
  [[134, 1.8, 11], [152, 2.6, 8]].forEach(([y, s, n], ri) => { const R = rnd(ri * 11 + 5); for (let i = 0; i < n; i++) { const x = (i + R() * 0.8) * (W / n); if (Math.abs(x - 132) > 26 + ri * 10) T.sonnenblume(x, y + R() * 6, s, '#3f7a30', '#ffc02a', '#5e3414'); } });
  for (let x = 0; x < W; x += 2) T.r(x, H - 3 + (x % 4 ? 1 : 0), 2, 3, '#2c4a22', 0.6);
  [[110, 30], [126, 22], [150, 36]].forEach(([x, y]) => T.vogel(x, y, '#2a3a5a'));
  T.vignette('rgba(10,30,60,0.28)'); banner(T, 'VERANO EN EL CAMPO', '#2d63b3'); return T.c;
}

/* ---------- Motiv 3: Campolindo bei Nacht – rechts verblasst das Bild ---------- */
function dorf() {
  const T = neu(); const { g } = T;
  T.verlauf(0, 0, W, 100, [[0, '#0d1230'], [0.5, '#262b66'], [0.85, '#4d4482'], [1, '#7a5f90']]);
  for (let i = 0; i < 90; i++) { const R = rnd(i + 5), x = Math.floor(R() * W), y = Math.floor(R() * 70); T.p(x, y, R() > 0.8 ? '#ffffff' : '#bcc4ff', 0.4 + R() * 0.6); if (R() > 0.93) { T.p(x - 1, y, '#ffffff', 0.4); T.p(x + 1, y, '#ffffff', 0.4); T.p(x, y - 1, '#ffffff', 0.4); T.p(x, y + 1, '#ffffff', 0.4); } }
  T.E(206, 30, 19, 19, '#bcc4ff', 0.18); T.E(206, 30, 13, 13, '#e8e8ff'); T.E(210, 27, 11, 11, '#262b66'); T.E(206, 30, 13, 13, '#e8e8ff', 0.0);
  T.huegel(100, 8, [[30, 6], [11, 2]], '#2a2f5a', 112, 3, '#3b4078');
  T.huegel(112, 4, [[24, 4], [8, 1]], '#1e3a3a', H, 6, '#2c5048');
  // Kirche mit Turm und Uhr
  T.r(150, 58, 28, 54, '#d8d4e6'); T.r(168, 58, 10, 54, '#aaa6c4'); for (let i = 0; i < 12; i++) T.r(146 + i * 1.0, 57 - i, 36 - i * 2, 1, i % 3 ? '#7a4a62' : '#945c78');
  T.r(162, 35, 4, 12, '#7a4a62'); T.r(160, 39, 8, 1, '#945c78');
  T.E(164, 72, 8, 8, '#2a2740'); T.E(164, 72, 7, 7, '#fff2b8'); T.L(164, 72, 164, 66, '#2a2740'); T.L(164, 72, 160, 72, '#2a2740'); T.E(164, 72, 8, 8, '#ffcf60', 0.0);
  T.r(158, 86, 12, 26, '#2a2740'); T.E(164, 87, 6, 4, '#2a2740'); T.r(160, 90, 8, 22, '#5a3a22', 0.0);
  // Häuser
  [[12, 112, 40, 24, '#c9c4d8'], [52, 112, 32, 20, '#d8d2e6'], [88, 112, 44, 26, '#bcb6d0'], [190, 112, 40, 22, '#cfc8dc']].forEach(([x, y, w, h, wd], i) => { T.haus(x, y, w, h, wd, i % 2 ? '#6e4a6a' : '#7a4a5a', '#3a2a3a', '#ffd070'); });
  // erleuchtete / erloschene Fenster
  [[18, 96, 1], [28, 96, 1], [64, 98, 0], [100, 94, 1], [120, 94, 0], [200, 96, 1], [214, 96, 0]].forEach(([x, y, an]) => { if (an) { T.r(x, y, 5, 7, '#ffd070'); T.E(x + 2, y + 3, 9, 9, '#ffb040', 0.1); } else T.r(x, y, 5, 7, '#2c2a44'); });
  T.zypresse(140, 116, 1.2, '#14302c'); T.zypresse(238, 118, 1.1, '#14302c'); T.zypresse(4, 120, 1.0, '#14302c');
  // Pflaster der Plaza mit Mondlicht
  T.r(0, 116, W, 44, '#4a4868'); for (let y = 116; y < H; y += 5) for (let x = (Math.floor(y / 5) % 2) * 6; x < W; x += 12) { T.r(x, y, 11, 4, (x + y) % 7 ? '#5a5878' : '#66648a'); }
  T.E(80, 138, 28, 9, '#8a9ad8', 0.18); T.E(80, 138, 16, 5, '#8a9ad8', 0.25);
  // Brunnen
  T.E(80, 138, 16, 5, '#7a7898'); T.E(80, 137, 14, 4, '#2e5a8a'); T.E(80, 137, 14, 4, '#5a8ac0', 0.35); T.r(79, 122, 3, 14, '#9a98b6'); T.E(80, 122, 6, 2, '#9a98b6'); T.E(80, 121, 3, 1.4, '#bcd4f0');
  for (let i = 0; i < 6; i++) { T.L(80, 121, 74 + i * 2.4, 134, '#bcd4f0', 0.55); }
  // Laternen
  [[34, 142], [126, 142]].forEach(([x, y]) => { T.r(x, y - 26, 2, 26, '#1a1830'); T.E(x + 1, y - 29, 4, 4, '#ffd070'); T.E(x + 1, y - 29, 10, 10, '#ffb040', 0.16); });
  // eine Rose im Vordergrund (einzige Farbe, die bleibt)
  T.r(200, 150, 1, 8, '#3f8f3c'); T.E(199, 152, 2, 1, '#3f8f3c'); T.E(201, 147, 3.2, 3, '#a81c30'); T.E(200, 146, 2, 2, '#d8283e'); T.p(200, 145, '#ff7a8a');
  // Verblassen: von rechts zu Grau und Weiß, unten ein heller Schleier
  const id = g.getImageData(0, 0, W, H), d = id.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4; if (x > 194 && x < 206 && y > 142) continue; const f = Math.max(0, Math.min(1, (x - 120) / 130 + (y - 90) / 300 + (B4[y & 3][x & 3] - 7.5) / 80)); if (f <= 0) continue;
    const gr = d[o] * 0.3 + d[o + 1] * 0.59 + d[o + 2] * 0.11, k = Math.min(1, f * 1.3), l = Math.min(1, Math.max(0, f - 0.5) * 1.4);
    d[o] = (d[o] + (gr - d[o]) * k) + (232 - d[o]) * l * 0.55; d[o + 1] = (d[o + 1] + (gr - d[o + 1]) * k) + (232 - d[o + 1]) * l * 0.55; d[o + 2] = (d[o + 2] + (gr - d[o + 2]) * k) + (236 - d[o + 2]) * l * 0.55; }
  g.putImageData(id, 0, 0);
  for (let i = 0; i < 40; i++) { const R = rnd(i + 70), x = 150 + Math.floor(R() * 100), y = Math.floor(R() * H); if (R() > 0.4) T.r(x, y, 4 + R() * 12, 1, '#f4f2ee', 0.35); }
  T.vignette('rgba(6,6,24,0.5)'); banner(T, 'CAMPOLINDO', '#6a6a9a'); return T.c;
}

/* ---------- Briefmarke: Sonnenblume mit Zackenrand ---------- */
function marke() {
  const T = neu(30, 36), { g } = T; T.r(0, 0, 30, 36, '#fffdf4');
  for (let k = 1; k < 30; k += 4) { g.clearRect(k, 0, 2, 2); g.clearRect(k, 34, 2, 2); } for (let k = 1; k < 36; k += 4) { g.clearRect(0, k, 2, 2); g.clearRect(28, k, 2, 2); }
  T.r(3, 3, 24, 30, '#bfe0f0'); T.verlauf(3, 3, 24, 18, [[0, '#7fc6ee'], [1, '#e8f6fa']]); T.r(3, 21, 24, 12, '#7cb050'); T.r(3, 21, 24, 1, '#5a8a3a');
  T.sonnenblume(15, 31, 1.55, '#3f7a30', '#ffc02a', '#6a3a18');
  T.r(5, 5, 12, 5, '#fffdf4', 0.85); T.r(6, 6, 10, 1, '#b8402e'); T.r(6, 8, 6, 1, '#b8402e');
  T.r(18, 4, 8, 6, '#b8402e'); T.r(19, 5, 6, 4, '#fffdf4'); T.r(20, 6, 1, 2, '#b8402e'); T.r(22, 6, 1, 2, '#b8402e'); T.r(21, 6, 1, 1, '#b8402e'); T.r(24, 6, 1, 2, '#b8402e');
  return T.c.toDataURL();
}

/* ---------- Bleistift-Skizzen für Karte 3 ---------- */
function graphit(src, breite, hoehe, schwelle) {
  const T = neu(breite, hoehe), { g } = T; g.drawImage(src, 0, 0); const id = g.getImageData(0, 0, breite, hoehe), d = id.data;
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 40) { d[i + 3] = 0; continue; } const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11, a = Math.max(0, Math.min(1, 1 - l / (schwelle || 255))); d[i] = 44; d[i + 1] = 48; d[i + 2] = 66; d[i + 3] = Math.round(70 + a * 180); }
  g.putImageData(id, 0, 0); return T.c;
}
function kritzelMaske() {
  const A = LX.Art; if (!A || !A.u3Maske) return '';
  const q = A.u3Maske(), B = (q.width / 2) | 0, T = neu(B, 28), { g } = T; g.drawImage(q, 0, 0, B, 28, 0, 0, B, 28);
  return graphit(T.c, B, 28, 210).toDataURL();
}
function kritzelRose() {
  const T = neu(20, 28), { g } = T; T.r(9, 12, 1, 15, '#4a8a3c'); T.E(6, 20, 3, 1.4, '#4a8a3c'); T.E(13, 17, 3, 1.4, '#4a8a3c'); T.E(10, 8, 5, 5, '#a81c30'); T.E(9, 7, 3.4, 3.4, '#c8243a'); T.E(10, 9, 2, 2, '#8e1426'); T.p(8, 6, '#ff6a7a'); T.p(11, 7, '#8e1426');
  return T.c.toDataURL();
}

const MOTIVE = { abend, feld, dorf }, fertig = {};   // 4.6: weitere Motive hängen sich in PK.motive ein (js/postkarten-46.js)
const PK = { motive: MOTIVE, werkzeug: { neu, rnd, hell, dunkel, mix, banner }, motiv: n => { n = n || 'abend'; try { return fertig[n] || (fertig[n] = MOTIVE[n]().toDataURL()); } catch (e) { console.warn('Postkarte', e); return ''; } }, marke, kritzelMaske, kritzelRose, W, H };
LX.Art = LX.Art || {}; LX.Art.PK = PK;
})();
