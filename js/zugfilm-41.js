/* =====================================================================
   lexiGÓ 4.1 · Zugfilm, Teil 1: Malwerkzeug und Ebenen (LX.ZugFilm)
   Leinwand 480 × 270. Alle Ebenen werden einmal als Pixelbilder gemalt (waagerecht kachelbar) und dann je Bild nur
   verschoben (Parallaxe). Himmel mit Raster-Verlauf, Wolken, zwei Gebirgszüge mit Licht und Schnee, Hügel mit Feldern
   und Dörfern, Olivenhain, Felder mit Sonnenblumen, Brücke, Fluss. Palette „tag“ (Hinfahrt) und „abend“ (Rückfahrt).
   Teil 2 (js/zugfilm-41b.js): Abteil, Szenen und der Ablauf des Films.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Art) return;
const hash = LX.Art.hash, W = 480, H = 270, TAU = Math.PI * 2;
const rn = (a, b, c) => hash(a | 0, b | 0, c | 0);

/* ---------- Pixelpuffer: schnelle Pixel-, Rechteck-, Ellipsen- und Linienbefehle auf ImageData ---------- */
const cc = {}; const rgb = h => cc[h] || (cc[h] = h.length === 4 ? [parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16), parseInt(h[3] + h[3], 16)] : [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const mixh = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + [0, 1, 2].map(i => Math.round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, '0')).join(''); };
const lig = (a, d) => { const A = rgb(a); return '#' + A.map(v => Math.max(0, Math.min(255, Math.round(v + d))).toString(16).padStart(2, '0')).join(''); };
function Buf(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const img = g.createImageData(w, h), d = img.data;
  const o = {
    c, g, w, h,
    p(x, y, col, a) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4, v = rgb(col); if (a !== undefined && a < 1) { const k = a; d[i] = d[i] * (1 - k) + v[0] * k; d[i + 1] = d[i + 1] * (1 - k) + v[1] * k; d[i + 2] = d[i + 2] * (1 - k) + v[2] * k; d[i + 3] = Math.max(d[i + 3], 255 * k); } else { d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255; } },
    x0(x, y, ww, hh) { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) { const q = ((y + j) * w + x + i) * 4; if (q >= 0 && q < d.length) d[q + 3] = 0; } },
    pa(x, y, col, a) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4, v = rgb(col); d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = Math.round(255 * a); },
    r(x, y, ww, hh, col, a) { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) o.p(x + i, y + j, col, a); },
    e(cx, cy, rx, ry, col, a) { for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) { const t = (y - cy) / ry, hw = rx * Math.sqrt(Math.max(0, 1 - t * t)); for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) o.p(x, y, col, a); } },
    l(x0, y0, x1, y1, col, th) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) o.r(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, th || 1, th || 1, col); },
    done() { g.putImageData(img, 0, 0); return c; }
  }; return o;
}
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
// Verlauf mit Raster (Ordered Dithering) zwischen mehreren Stufen, N sichtbare Farbstufen
function verlauf(b, x, y, w, h, stops, N) {
  N = N || 12; const lerp = t => { t = Math.max(0, Math.min(1, t)); const k = t * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(k)); return mixh(stops[i], stops[i + 1], k - i); };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = j / Math.max(1, h - 1), q = Math.floor(t * N + BAY[(j & 3) * 4 + (i & 3)]) / N; b.p(x + i, y + j, lerp(q)); }
}
// periodische Höhenfunktion (kachelbar über Wb)
const per = (x, Wb, seed, ks, am) => { let s = 0; for (let i = 0; i < ks.length; i++) s += am[i] * Math.sin(TAU * ks[i] * x / Wb + rn(seed, i, 7) * TAU); return s; };

/* ---------- Paletten ---------- */
const PAL = {
  tag: { himmel: ['#5f9ad2', '#8cc0e6', '#cfe6ee', '#f6ecc8'], sonne: '#fff6c8', glut: '#ffe9a0', dunst: '#cfdde8',
    fernL: '#a9bcd8', fernS: '#8a9cc0', schneeL: '#ffffff', schneeS: '#cfd9ec', nahL: '#7f9cc4', nahS: '#5e7aa8', nahSchnee: '#f4f8ff', nahSchneeS: '#b8c8e4',
    felder: ['#d9b85a', '#a8b85a', '#c8a050', '#7da64a', '#b8a070', '#9a9a58', '#c7b06a'], hang: '#7aa352', hangS: '#5a8040',
    dach: '#c4603a', dachS: '#9c4026', putz: '#f4ead2', putzS: '#d2c4a6', baum: ['#2e5a34', '#437a3f', '#6aa04c', '#9ac45e'], olive: ['#4f6a4a', '#728c62', '#9db08a', '#c4d0a8'],
    wasser: ['#6fb0c4', '#4a8ea6', '#2f6a86'], bank: '#7a9a4a', fels: '#b8a88a', ton: [255, 255, 255, 0], tint: null },
  abend: { himmel: ['#4a5c9a', '#b86a8a', '#f0905a', '#ffd08a'], sonne: '#fff0b0', glut: '#ffb868', dunst: '#e6b6a0',
    fernL: '#c8a0b8', fernS: '#8a7aa6', schneeL: '#ffe8d8', schneeS: '#c8a8c0', nahL: '#a07a9c', nahS: '#6a5c8a', nahSchnee: '#ffd8c0', nahSchneeS: '#b890b0',
    felder: ['#d8a84a', '#9aa44a', '#c08a44', '#6e9640', '#a88a60', '#8a8a50', '#c09a58'], hang: '#6a8c48', hangS: '#4a6c38',
    dach: '#c05a38', dachS: '#8a3a28', putz: '#f2dcc0', putzS: '#c8a890', baum: ['#27493a', '#3a6838', '#5a8c44', '#86b052'], olive: ['#44604a', '#628060', '#8aa07c', '#b4c098'],
    wasser: ['#d0907a', '#8a6a8a', '#4a4a7a'], bank: '#6a8a46', fels: '#b09484', ton: [255, 120, 60, 0.12], tint: 'rgba(255,130,70,0.10)' }
};

/* ---------- Bausteine ---------- */
function haus(b, x, y, w, h, P, o) {   // Giebelhaus: Wand mit Schattenseite, Dach darüber (richtig herum), Fenster, Tür
  o = o || {}; const wand = o.wand || P.putz, ws = mixh(wand, P.putzS, 0.8), dach = o.dach || P.dach, rh = Math.max(3, Math.round(w * 0.5));
  b.r(x, y - h, w, h, wand); b.r(x + w - Math.max(2, w >> 2), y - h, Math.max(2, w >> 2), h, ws); b.r(x, y - h, 1, h, lig(wand, 14));
  for (let i = 0; i < rh; i++) { const half = Math.round((i + 1) / rh * (w + 2) / 2), cx = x + w / 2, yy = y - h - rh + i; for (let xx = Math.round(cx - half); xx <= Math.round(cx + half - 1); xx++) b.p(xx, yy, xx < cx - half * 0.2 ? lig(dach, 18) : xx > cx + half * 0.5 ? mixh(dach, P.dachS, 0.8) : dach); }
  b.r(Math.round(x - 1), y - h - 1, w + 2, 1, P.dachS);
  if (w >= 9) for (let k = 0; k < Math.floor(w / 6); k++) { b.r(x + 2 + k * 5, y - h + 3, 2, 3, '#31445f'); if (k === 0) b.p(x + 2, y - h + 3, '#9ab8d0'); }
  if (h >= 10 && w >= 8) { b.r(x + (w >> 1) - 1, y - 4, 3, 4, '#5a3a24'); }
  if (o.schornstein) { b.r(x + 2, y - h - rh - 3, 2, 4, '#8a4a34'); b.r(x + 1, y - h - rh - 4, 4, 1, '#5a3a2a'); }
}
function kirche(b, x, y, P) {   // Kirche mit Turm, Glockenöffnung, spitzem Dach und Kreuz
  haus(b, x, y, 20, 14, P, { wand: P.putz });
  b.r(x + 14, y - 40, 9, 40, P.putz); b.r(x + 20, y - 40, 3, 40, mixh(P.putz, P.putzS, 0.8)); b.r(x + 14, y - 40, 1, 40, lig(P.putz, 14));
  b.r(x + 16, y - 36, 4, 7, '#2a3448'); b.e(x + 18, y - 36, 2, 2, '#2a3448'); b.p(x + 18, y - 32, '#e9b941');
  for (let i = 0; i < 12; i++) { const half = Math.round((12 - i) * 0.42 + 0.5); for (let xx = Math.round(x + 18.5 - half); xx <= Math.round(x + 18.5 + half - 1); xx++) b.p(xx, y - 52 + i, xx < x + 18 ? lig(P.dach, 14) : P.dachS); }
  b.r(x + 18, y - 59, 1, 8, '#3a2a22'); b.r(x + 16, y - 57, 5, 1, '#3a2a22'); b.r(x + 15, y - 41, 7, 1, P.dachS);
  b.e(x + 18.5, y - 24, 2, 2, '#fff4d8'); b.p(x + 18, y - 24, '#3a2a22');
}
function zypresse(b, x, y, h, P) { for (let j = 0; j < h; j++) { const t = j / h, hw = Math.sin(Math.min(1, t * 1.1) * Math.PI * 0.62 + 0.25) * (h * 0.14) + 0.4; for (let i = Math.round(-hw); i <= hw; i++) b.p(x + i, y - h + j, i < -hw * 0.3 ? P.baum[2] : i > hw * 0.35 ? P.baum[0] : P.baum[1]); } b.p(x, y - h, P.baum[3]); b.p(x - 1, y - h + 3, P.baum[3]); }
function olive(b, x, y, s, P, seed) {   // Olivenbaum: knorriger Stamm, Krone aus Büscheln, silbrige Lichter
  b.e(x + 1, y + 1, s * 1.1, 2, '#3a4a28', 0.45); b.r(x - 1, y - s * 0.7, 3, s * 0.7, '#5a4634'); b.r(x - 1, y - s * 0.7, 1, s * 0.7, '#7a6448'); b.l(x, y - s * 0.5, x - 3, y - s * 0.9, '#5a4634', 1); b.l(x + 1, y - s * 0.5, x + 4, y - s * 0.85, '#5a4634', 1);
  const cl = [[0, -s * 1.15, s * 0.85, s * 0.55], [-s * 0.7, -s * 0.9, s * 0.6, s * 0.4], [s * 0.7, -s * 0.9, s * 0.62, s * 0.42], [-s * 0.2, -s * 1.45, s * 0.6, s * 0.4], [s * 0.35, -s * 1.3, s * 0.5, s * 0.36]];
  cl.forEach(([dx, dy, rx, ry]) => b.e(x + dx, y + dy + 1, rx, ry, P.olive[0]));
  cl.forEach(([dx, dy, rx, ry]) => b.e(x + dx - 0.5, y + dy, rx * 0.9, ry * 0.85, P.olive[1]));
  cl.forEach(([dx, dy, rx, ry]) => b.e(x + dx - rx * 0.25, y + dy - ry * 0.3, rx * 0.6, ry * 0.5, P.olive[2]));
  for (let k = 0; k < s * 2.2; k++) b.p(x + (rn(k, seed, 3) - 0.5) * s * 1.8, y - s * (0.7 + rn(k, seed, 4) * 0.9), rn(k, seed, 5) < 0.5 ? P.olive[3] : P.olive[0]);
}
function wolke(w, h, tag) {
  const b = Buf(w, h), n = Math.round(w / 14);
  for (let i = 0; i < n; i++) { const cx = w * (0.15 + 0.7 * (i + rn(i, w, 1) * 0.5) / n), cy = h * (0.6 - Math.sin((i + 0.5) / n * Math.PI) * 0.28), rx = w * (0.1 + rn(i, w, 2) * 0.1), ry = h * (0.22 + rn(i, w, 3) * 0.16); b.e(cx, cy + 2, rx, ry, tag.s); }
  for (let i = 0; i < n; i++) { const cx = w * (0.15 + 0.7 * (i + rn(i, w, 1) * 0.5) / n), cy = h * (0.6 - Math.sin((i + 0.5) / n * Math.PI) * 0.28), rx = w * (0.1 + rn(i, w, 2) * 0.1), ry = h * (0.22 + rn(i, w, 3) * 0.16); b.e(cx - 1, cy, rx, ry, tag.m); b.e(cx - rx * 0.3, cy - ry * 0.35, rx * 0.65, ry * 0.55, tag.l); }
  return b.done();
}

/* ---------- Ebenen ---------- */
const Wb = 960;
function himmel(P) { const b = Buf(W, 200); verlauf(b, 0, 0, W, 200, P.himmel, 16); return b.done(); }
function sonne(P) { const b = Buf(120, 120); for (let r = 58; r > 12; r -= 2) b.e(60, 60, r, r, P.glut, 0.018); b.e(60, 60, 12, 12, P.glut); b.e(60, 60, 10, 10, P.sonne); b.e(58, 58, 6, 6, '#ffffff'); return b.done(); }
const vn = (x, y, cell, seed) => { const gx = x / cell, gy = y / cell, n = Wb / cell, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), q = (i, j) => rn(((i % n) + n) % n, j, seed);
  return (q(x0, y0) * (1 - sx) + q(x0 + 1, y0) * sx) * (1 - sy) + (q(x0, y0 + 1) * (1 - sx) + q(x0 + 1, y0 + 1) * sx) * sy; };
function sierra(P, tief) {   // Gebirge mit spitzen Graten (Ridged Noise); Licht von links, Schattengrenze zieht schräg nach unten; Schnee, Felsflächen, Dunst am Fuß
  const Hb = 150, b = Buf(Wb, Hb), rng = (base, amp, seed, cl, cs, sl, ss, snowLine, dunstT) => {
    const hs = new Float32Array(Wb);
    for (let x = 0; x < Wb; x++) { let h = 0; [[2, 0.55], [4, 0.4], [7, 0.3], [12, 0.18], [21, 0.1]].forEach(([k, a], i) => { h += a * (1 - Math.abs(Math.sin(TAU * k * x / Wb + rn(seed, i, 7) * TAU))); }); hs[x] = base + (h - 0.7) * amp + (vn(x, 3, 5, seed) - 0.5) * 5; }
    const sm = x => hs[(x + 3 + Wb) % Wb] - hs[(x - 3 + Wb) % Wb];
    for (let x = 0; x < Wb; x++) { const h = hs[x], top = Hb - h;
      for (let y = Math.max(0, Math.ceil(top)); y < Hb; y++) { const d = y - top, lit = sm(Math.round(x - d * 0.35)) >= 0, n = vn(x + y * 0.6, y, 7, seed + 1);
        let c = lit ? cl : cs; const q = Math.floor(n * 3 + BAY[(y & 3) * 4 + (x & 3)]); c = lig(c, (q - 1) * (lit ? 13 : 10));
        if (n > 0.62 && d > 4 && BAY[(y & 3) * 4 + (x & 3)] < 0.5 && ((x + y) % 3 === 0)) c = lig(c, lit ? -20 : -14);
        const sd = (h - snowLine) * 0.85 + (vn(x, y * 0.7, 5, seed + 2) - 0.5) * 12; if (h > snowLine && d < sd) c = (lit ? sl : ss);
        const fh = (y - (Hb - 56)) / 56; if (fh > 0) c = mixh(c, P.dunst, Math.min(1, Math.floor(fh * 5 + BAY[(y & 3) * 4 + (x & 3)]) / 5 * dunstT)); b.p(x, y, c); }
      if (top >= 0) b.p(x, Math.ceil(top), sm(x) >= 0 ? lig(cl, 26) : lig(cs, 8)); }
  };
  if (!tief) rng(80, 54, 3, P.fernL, P.fernS, P.schneeL, P.schneeS, 86, 0.95); else rng(56, 46, 8, P.nahL, P.nahS, P.nahSchnee, P.nahSchneeS, 74, 0.7);
  return b.done();
}
function huegel(P) {   // Hügel mit schrägen Feldstreifen, Zypressen, Dörfern und Kirche
  const Hb = 110, b = Buf(Wb, Hb), hs = new Float32Array(Wb);
  for (let x = 0; x < Wb; x++) hs[x] = 54 + per(x, Wb, 21, [3, 5, 9, 17], [8, 6, 3, 1.2]);
  for (let x = 0; x < Wb; x++) { const top = Hb - hs[x], lit = hs[(x + 1) % Wb] >= hs[(x + Wb - 1) % Wb];
    for (let y = Math.ceil(top); y < Hb; y++) { const u = Math.floor((x * 0.55 + y * 1.35 + 200) / (9 + rn(Math.floor((x * 0.55 + y * 1.35 + 200) / 9), 4, 1) * 7)), id = Math.floor((x * 0.55 + y * 1.35 + 200) / 12);
      let c = P.felder[Math.floor(rn(id, 5, 31) * P.felder.length)]; if (y - top < 5) c = mixh(c, P.hang, 0.55); if (!lit) c = lig(c, -14); else c = lig(c, 4);
      const fh = (y - (Hb - 40)) / 40; if (fh > 0 && BAY[(y & 3) * 4 + (x & 3)] < fh * 0.3) c = mixh(c, P.dunst, 0.6);
      if (u % 4 === 0 && rn(x, y, 6) < 0.08) c = lig(c, -20); b.p(x, y, c); }
    b.p(x, Math.ceil(top), lig(P.hang, 18)); }
  for (let x = 6; x < Wb; x += 13) { const t = rn(x, 9, 2); if (t < 0.55) b.e(x + rn(x, 3, 3) * 5, Hb - hs[x] + 3 + rn(x, 4, 5) * 10, 2, 1.6, P.baum[rn(x, 5, 6) < 0.5 ? 1 : 0]); }
  [60, 350, 700].forEach((x0, k) => { const n = 7 + k; for (let i = 0; i < n; i++) { const hx = x0 + i * 9 + (i % 2) * 3, base = Hb - hs[hx % Wb] + 10 + (i % 3) * 4; haus(b, hx, base, 6 + (i * 3 % 5), 6 + (i * 5 % 4), P, { dach: i % 3 ? P.dach : lig(P.dach, 12), schornstein: i % 4 === 0 }); } });
  kirche(b, 232, Hb - hs[232] + 12, P); kirche(b, 800, Hb - hs[800] + 12, P);
  [[40, 9], [150, 11], [160, 8], [300, 10], [310, 7], [470, 11], [610, 9], [620, 12], [760, 8], [900, 10]].forEach(([x, h]) => zypresse(b, x, Hb - hs[x] + 14, h * 2.2, P));
  return b.done();
}
function olivar(P) {   // Hang mit Olivenbäumen, Trockenmauer, Finca, Heuballen
  const Hb = 84, b = Buf(Wb, Hb);
  for (let y = 22; y < Hb; y++) for (let x = 0; x < Wb; x++) { const g0 = y - 22 + Math.sin(x * 0.02) * 2, c = g0 < 6 ? P.hang : mixh(P.hangS, '#b89a5a', Math.min(1, (g0 - 6) / 60)); b.p(x, y, rn(x, y, 41) < 0.12 ? lig(c, -12) : rn(x, y, 42) > 0.93 ? lig(c, 14) : c); }
  for (let x = 0; x < Wb; x++) { b.p(x, 22 + Math.round(Math.sin(x * 0.02) * 2) - 1, lig(P.hang, 22)); }
  for (let x = 0; x < Wb; x += 3) { const hh = 5 + Math.round(rn(x, 1, 1) * 2); b.r(x, 52 - hh, 3, hh, rn(x, 2, 2) < 0.5 ? '#b8a88a' : '#a89878'); b.r(x, 52 - hh, 3, 1, '#d8ccb0'); } b.r(0, 52, Wb, 2, '#6a5c48');
  for (let i = 0; i < 16; i++) { const x = 20 + i * 60 + rn(i, 8, 9) * 24, s = 9 + rn(i, 9, 9) * 5; olive(b, x, 50 + (i % 3) * 6, s, P, i); }
  haus(b, 410, 40, 34, 16, P, { schornstein: true }); b.r(412, 28, 4, 6, '#3a4a68'); b.r(426, 28, 4, 6, '#3a4a68'); b.r(420, 34, 6, 6, '#5a3a24'); b.r(404, 34, 6, 6, P.putz); b.r(404, 30, 6, 4, P.dach);
  for (let i = 0; i < 4; i++) { const x = 140 + i * 14 + (i % 2) * 4, y = 74; b.e(x, y, 5, 4, '#d4b050'); b.e(x - 1, y - 1, 3, 2, '#f0d070'); b.r(x - 5, y + 3, 10, 1, '#a88030'); }
  [[300, 18], [330, 22], [610, 20], [900, 18]].forEach(([x, h]) => zypresse(b, x, 56, h, P));
  return b.done();
}
function campo(P) {   // Vordergrund: Felder mit Sonnenblumen und Getreide, Weg, Schafe, Traktor, Steinmauer
  const Hb = 76, b = Buf(Wb, Hb);
  for (let y = 0; y < Hb; y++) for (let x = 0; x < Wb; x++) { const row = Math.floor(y / 5), c = row % 2 ? '#c8a64a' : '#b89a3a'; b.p(x, y, y < 4 ? mixh(P.hang, c, y / 4) : (rn(x, y, 51) < 0.1 ? lig(c, -16) : rn(x, y, 52) > 0.92 ? lig(c, 18) : c)); }
  for (let y = 4; y < Hb; y += 5) for (let x = (y * 3) % 5; x < Wb; x += 5) { const h = 4 + Math.round(rn(x, y, 53) * 3); b.r(x, y - h + 4, 1, h, rn(x, y, 54) < 0.5 ? '#e0c060' : '#9a7a28'); }
  for (let i = 0; i < 140; i++) { const x = Math.floor(rn(i, 1, 61) * Wb), y = 14 + Math.floor(rn(i, 2, 62) * 56), s = 2 + Math.floor(y / 22);   // Sonnenblumen, nach unten (näher) größer
    b.r(x, y, 1, s + 3, '#3f7a30'); b.p(x - 1, y + s, '#5aa84e'); b.p(x + 1, y + s + 1, '#5aa84e'); b.e(x, y - 1, s + 1, s + 1, '#e8a81c'); b.e(x - 0.5, y - 1.5, s, s, '#ffd23f'); b.e(x, y - 1, s * 0.5, s * 0.5, '#5a3418'); b.p(x - 1, y - 2, '#8a5a2a'); }
  b.r(430, 0, 36, Hb, '#b89468'); for (let y = 0; y < Hb; y++) for (let x = 430; x < 466; x++) if (rn(x, y, 63) < 0.15) b.p(x, y, '#9a7a50'); b.r(430, 0, 2, Hb, '#d8c090'); b.r(464, 0, 2, Hb, '#8a6a44');
  [[250, 26], [270, 30], [290, 24], [262, 38]].forEach(([x, y], i) => { b.e(x, y, 4, 3, '#f3efe4'); b.e(x - 1, y - 1, 2, 1.4, '#ffffff'); b.e(x + 4, y - 1, 2, 2, '#3a3038'); b.r(x - 2, y + 2, 1, 2, '#3a3038'); b.r(x + 2, y + 2, 1, 2, '#3a3038'); });
  b.r(700, 14, 26, 14, '#c8432e'); b.r(700, 14, 26, 2, '#e8564a'); b.r(716, 6, 10, 9, '#9fc8e8'); b.r(716, 6, 10, 2, '#c8432e'); b.e(706, 32, 8, 8, '#2b2a30'); b.e(706, 32, 4, 4, '#e9b941'); b.e(722, 34, 5, 5, '#2b2a30'); b.e(722, 34, 3, 3, '#e9b941'); b.r(720, 2, 2, 6, '#3a3a44');
  return b.done();
}
const cache = { };
function ebenen(tag) {
  const k = tag ? 'abend' : 'tag'; if (cache[k]) return cache[k]; const P = PAL[k], t0 = performance.now(), L = { P, k };
  L.himmel = himmel(P); L.sonne = sonne(P); L.fern = sierra(P, 0); L.nah = sierra(P, 1); L.huegel = huegel(P); L.olivar = olivar(P); L.campo = campo(P);
  const wt = tag ? { s: '#b890a8', m: '#f0b8a0', l: '#ffe6c8' } : { s: '#aebfd8', m: '#e4ecf6', l: '#ffffff' };
  L.wolken = [wolke(110, 30, wt), wolke(80, 24, wt), wolke(140, 36, wt), wolke(64, 20, wt)];
  L.dauer = Math.round(performance.now() - t0); return (cache[k] = L);
}

LX.ZugFilm = { W, H, PAL, Buf, verlauf, mixh, lig, rn, per, haus, kirche, zypresse, olive, wolke, ebenen, BAY, rgb };
})();
