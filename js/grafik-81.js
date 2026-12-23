/* =====================================================================
   LX.Art (8.1) – Feinschliff: Gebäude aus 8.0 bekommen Ziegeldächer, Putz, Schatten, Läden und Pflanzen wie die älteren Häuser,
   dazu Fußballtore von der Seite, Pádel-Platz mit Glaswänden, lesbare Schilder, runde Sandburg und Häuserzeilen als Kulisse.
   Setzt an A.u4Texturen / A.u5Texturen an und ändert Zeichnungen in A.Z80 / A.Z805, bevor die Atlanten entstehen. Schalter: #aus-grafik81
   ===================================================================== */
(function () {
if (!window.LX || !LX.Art || !LX.V81 || !LX.Art.TL || !LX.Art.Z80 || LX.V81.aus('grafik81')) return;
const A = LX.Art, { cv, pen, outline, ell, hash, vnoise, dith } = A, sh = (h, a) => A.shade(h, a), { dach, putz, fenster, tuer, bougainvillea } = A.TL, OUT = '#3a2620', T = 16;
/* Wandflächen der 8.0-Häuser (drei Töne je Farbe) neu einfärben: fn(x, y, tiefe) liefert die Farbe; tiefe = Abstand zur Kante darüber (Schatten) */
function aufWand(c, farbe, fn) {
  const g = c.getContext('2d'), W = c.width, H = c.height, im = g.getImageData(0, 0, W, H), d = im.data, t = [farbe, sh(farbe, -14), sh(farbe, 10)].map(h => A.rgb(h).join(',')), tief = new Int16Array(W).fill(99);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (d[i + 3] < 200 || !t.includes(d[i] + ',' + d[i + 1] + ',' + d[i + 2])) { tief[x] = 0; continue; } tief[x]++; const k = A.rgb(fn(x, y, tief[x])); d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; }
  g.putImageData(im, 0, 0);
}
const putzTon = (f, seed) => { const a = sh(f, 8), b = sh(f, -11), s1 = sh(f, -30), s2 = sh(f, -20); return (x, y, t) => { if (t < 3) return s1; if (t === 3 && (x & 1)) return s2; const n = vnoise(x, y, 7, seed) + dith(x, y) * 0.18; return n > 0.76 ? a : n < 0.2 ? b : f; }; };
const kante = (r, x, y0, y1, f) => { for (let y = y0; y < y1; y += 6) { r(x, y, 4, 5, sh(f, -16)); r(x, y, 4, 1, sh(f, 6)); } };
const kasten = (g, r, p, x, y, w, f) => { r(x, y, w, 4, '#b5552f'); r(x, y, w, 1, '#d0734a'); r(x, y + 3, w, 1, '#8a3a1e'); for (let k = 0; k < w; k++) { p(x + k, y - 1, k % 2 ? '#4f9a3c' : '#3f8333'); if (k % 3 === 1) { p(x + k, y - 2, f[(k / 3 | 0) % f.length]); p(x + k, y - 3, sh(f[(k / 3 | 0) % f.length], 40)); } } };
const laden2 = (r, x, y, h, f) => { r(x, y, 5, h, f); for (let k = y + 1; k < y + h; k += 2) r(x, k, 5, 1, sh(f, -26)); r(x, y, 1, h, sh(f, 26)); };
const efeu = (g, x, y, w, h, seed) => { const { p } = pen(g); for (let k = 0; k < w * h / 3; k++) { const a = hash(k, 1, seed), b = hash(k, 2, seed), yy = Math.floor(b * b * h), xx = Math.floor(a * w * (1 - yy / h * 0.6)); const c = hash(k, 3, seed); p(x + xx, y + yy, c < 0.4 ? '#2f7a34' : c < 0.8 ? '#4f9a3c' : '#7cc35a'); if (c > 0.6) p(x + xx + 1, y + yy, '#3f8f3c'); } };
const laterne = (r, x, y) => { r(x, y, 1, 3, '#2b2a30'); r(x - 2, y + 3, 5, 6, '#2b2a30'); r(x - 1, y + 4, 3, 4, '#ffe39a'); r(x, y + 5, 1, 2, '#fff6d0'); };
const kamin = (r, x, y, f) => { r(x, y, 10, 13, f); r(x + 7, y, 3, 13, sh(f, -24)); r(x - 1, y, 12, 3, '#9a3e28'); r(x - 1, y, 12, 1, '#c8603a'); r(x + 2, y + 1, 6, 1, '#3a2a22'); };
/* ---------- Unidad 4: Schulgebäude ---------- */
function colegio81(c) {
  const g = c.getContext('2d'), { r, p } = pen(g), W = c.width, wand = '#f7ecd6';
  const fahnen = cv(24, 15), flg = [[110, 0], [188, 0]].map(([x]) => { const q = cv(16, 15); q.g.drawImage(c, x, 0, 16, 9, 0, 0, 16, 9); return [q.c, x]; }); void fahnen;
  aufWand(c, wand, putzTon(wand, 811));
  dach(g, 0, 33, 99, 12, 821); dach(g, 205, 33, W - 205, 12, 822); dach(g, 97, 5, 110, 11, 823); r(0, 45, 99, 2, '#7a2e1c'); r(205, 45, W - 205, 2, '#7a2e1c'); r(97, 16, 110, 2, '#7a2e1c'); dach(g, 113, 78, 78, 9, 824); r(113, 87, 78, 1, '#7a2e1c'); flg.forEach(([q, x]) => { r(x + 2, 0, 1, 12, '#c9ccd2'); g.drawImage(q, x, 0); });
  kante(r, 6, 52, 136, wand); kante(r, W - 10, 52, 136, wand); r(W - 12, 50, 2, 88, sh(wand, -14));
  r(10, 88, 92, 2, '#e0cfa8'); r(10, 90, 92, 1, '#b7a27a'); r(202, 88, 92, 2, '#e0cfa8'); r(202, 90, 92, 1, '#b7a27a');   // Gesims zwischen den Etagen
  [[18, 54], [46, 54], [74, 54], [212, 54], [240, 54], [268, 54]].forEach(([x, y], i) => kasten(g, r, p, x, y + 25, 20, [['#e8424a', '#ff8fb1'], ['#ffd23f', '#ffffff'], ['#a86ae0', '#ff8fb1']][i % 3]));
  efeu(g, 6, 96, 13, 42, 831); efeu(g, W - 24, 47, 15, 34, 832); r(14, 141, 1, 0, OUT);
  for (let y = 140; y < 152; y += 4) for (let x = 6 + ((y >> 2) % 2) * 6; x < W - 8; x += 12) if (x < 92 || x > 201) { r(x, y, 11, 3, hash(x, y, 833) < 0.4 ? '#bfa983' : '#cdb890'); r(x, y, 11, 1, '#dccba6'); }
  laterne(r, 111, 100); laterne(r, 193, 100); r(26, 118, 0, 0, OUT); outline(g, 0, 0, W, c.height, '#4a3028');
}
/* ---------- Unidad 5 ---------- */
function cine81(c) {   // Ziegelfassade mit hellen Pfeilern, Sims und Goldkante (beide Bilder)
  const f = '#d85a6a', n = 160; aufWand(c, f, (X, y, t) => { const x = X % n; if (t < 3) return '#8a2f40'; const pf = (x > 5 && x < 11) || (x > 148 && x < 154) || (x > 47 && x < 52) || (x > 107 && x < 112); if (pf) return x % 5 === 1 ? '#f0a89a' : '#e58a86'; const z = Math.floor(y / 4), a = (x + (z & 1) * 4) % 8; if (y % 4 === 3 || a === 0) return '#b04456'; return hash(Math.floor((x + (z & 1) * 4) / 8), z, 841) < 0.25 ? '#cf5264' : hash(Math.floor((x + (z & 1) * 4) / 8), z, 842) > 0.8 ? '#e26c7a' : '#d85a6a'; });
  const g = c.getContext('2d'); for (let i = 0; i < 2; i++) { const { r, p } = pen(g, i * n, 0); r(0, 34, 62, 2, '#f0c040'); r(98, 34, 62, 2, '#f0c040'); for (let x = 2; x < 160; x += 6) if (x < 60 || x > 98) { r(x, 30, 3, 3, '#a83048'); p(x, 30, '#d8708a'); } [[4, 3], [148, 3]].forEach(([x]) => { r(x, 24, 8, 5, '#8a2438'); r(x + 1, 22, 6, 2, '#f0c040'); }); r(56, 86, 48, 4, '#8a2438'); r(56, 86, 48, 1, '#f0c040'); r(52, 132, 56, 3, '#d8c8a8'); r(48, 135, 64, 3, '#b8a888'); r(62, 126, 14, 6, '#c8323e'); r(85, 126, 14, 6, '#c8323e'); }
}
function centro81(c) {   // Fassadenplatten, Dachgarten, Neonkante
  const f = '#e8eef2', g = c.getContext('2d'), { r, p } = pen(g), W = c.width; aufWand(c, f, (x, y, t) => { if (t < 3) return '#b4c2cc'; if ((x - 8) % 31 === 0 || (y - 38) % 38 === 0) return '#cbd6dd'; if ((x - 9) % 31 === 0) return '#ffffff'; const n = vnoise(x, y, 9, 843) + dith(x, y) * 0.14; return n > 0.78 ? '#f6fafc' : n < 0.22 ? '#dde6ec' : '#e8eef2'; });
  for (let x = 8; x < W - 8; x += 15) { if ([20, 48, 156, 184].some(q => x > q - 12 && x < q + 14)) continue; ell(g, x + 5, 10, 6, 3.6, '#2f7a34'); ell(g, x + 3, 8, 4, 2.8, '#4f9a3c'); p(x + 2, 7, '#8fd46d'); p(x + 7, 9, '#ff8fb1'); } r(0, 12, W, 7, '#2f7f8a'); r(0, 12, W, 2, '#6fc0c8'); r(0, 18, W, 1, '#1c525a');
  for (let k = 0; k < 7; k++) { r(70 + k * 9, 80, 9, 6, k % 2 ? '#fff8e4' : '#e8782a'); r(70 + k * 9, 86, 9, 2, k % 2 ? '#d8ccb0' : '#b8541a'); } r(133, 80, 1, 8, '#b8541a'); [[66, 118], [138, 118]].forEach(([x, y]) => { r(x - 4, y + 5, 9, 9, '#5a6a74'); r(x - 4, y + 5, 9, 1, '#8a9aa4'); ell(g, x, y, 5, 7, '#3f8f3c'); ell(g, x - 1, y - 2, 3, 4, '#5fae4c'); });
  [[24, '#e8443a'], [55, '#8a4fc0'], [148, '#3f8ae0'], [179, '#ffd23f']].forEach(([x, k]) => { r(x - 5, 95, 10, 8, '#e8b890'); r(x - 6, 100, 12, 9, k); r(x - 4, 91, 8, 4, '#5a3a22'); r(x - 5, 94, 2, 5, '#5a3a22'); }); outline(g, 0, 0, W, c.height, '#2f4450');
}
function laden81(c, wand, lad, seed) {
  const g = c.getContext('2d'), { r, p } = pen(g), W = c.width; aufWand(c, wand, putzTon(wand, seed)); g.clearRect(0, 0, W, 6); kamin(r, seed % 2 ? 12 : 68, 0, '#f0e2c6'); dach(g, 0, 7, W, 20, seed); r(0, 27, W, 2, '#7a2e1c'); kante(r, 4, 32, 56, wand); kante(r, W - 8, 32, 56, wand);
  [12, 62].forEach(x => { laden2(r, x - 6, 33, 20, lad); laden2(r, x + 19, 33, 20, lad); kasten(g, r, p, x - 1, 53, 20, ['#e8424a', '#ffd23f', '#ff8fb1']); }); r(43, 34, 6, 12, '#2f4f68'); ell(g, 46, 34, 3, 2, '#2f4f68'); r(42, 46, 8, 2, '#d8ccb4'); p(44, 36, '#bfe6f8');
  for (let x = 4; x < W - 4; x += 8) { r(x, 98, 7, 5, x % 16 < 8 ? '#bfa983' : '#cdb890'); r(x, 98, 7, 1, '#dccba6'); } r(36, 98, 20, 7, OUT); r(37, 79, 18, 0, OUT); laterne(r, 58, 79); outline(g, 0, 0, W, c.height, '#4a3028');
}
function poli81(c) {
  const f = '#f4ead2', g = c.getContext('2d'), { r, p } = pen(g), W = c.width; aufWand(c, f, (x, y, t) => { if (t < 3) return sh(f, -32); if (y > 98) return (Math.floor(x / 8) + Math.floor((y - 99) / 7)) % 2 ? '#3c9a68' : '#dff0e2'; const n = vnoise(x, y, 7, 851) + dith(x, y) * 0.18; return n > 0.78 ? sh(f, 8) : n < 0.2 ? sh(f, -11) : f; });
  for (let x = 6; x < W - 6; x += 9) for (let k = 0; k < 3; k++) { const h = Math.round(Math.sin(x / (W - 1) * Math.PI) * 24), y = 38 - h + k * 9; if (y < 42) p(x + 4, y, '#1f6a48'); } r(0, 41, W, 3, '#2a7a54'); r(0, 41, W, 1, '#8fe0b0'); kante(r, 4, 50, 98, f); kante(r, W - 8, 50, 98, f);
  [[86, 40]].forEach(([x]) => { r(x - 1, 2, 2, 12, '#c9ccd2'); r(x + 1, 2, 12, 7, '#3c9a68'); r(x + 4, 4, 5, 3, '#ffffff'); }); r(58, 118, 56, 4, '#d9cdb2'); r(58, 118, 56, 1, '#f4ead6'); [[56, 106], [114, 106]].forEach(([x, y]) => { r(x - 4, y + 5, 9, 8, '#c4603a'); r(x - 4, y + 5, 9, 1, '#e08050'); ell(g, x, y, 5, 7, '#3f8f3c'); ell(g, x - 1, y - 2, 3, 4, '#6fbf55'); }); outline(g, 0, 0, W, c.height, '#243a30');
}
/* ---------- Stadthaus: schmal, mit Ziegeldach, Läden, Balkon, Blumen (Häuserzeile und Kulisse) ---------- */
const FARBEN = [['#fbe0a0', '#2f7f8a'], ['#f4b8a0', '#8a3a2a'], ['#bfe0d0', '#2d63b3'], ['#f7ecd6', '#3c7a48'], ['#c8d4f0', '#a86a1a'], ['#f6cfd4', '#7a3a6a'], ['#f2d48c', '#3f8a5a'], ['#e8dcc8', '#a5452f']];
function stadthaus(g, x, H, w, h, k, seed) {
  const { r, p } = pen(g), [f, l] = FARBEN[k % 8], y0 = H - h, s = seed * 17 + k; if (hash(s, 1, 861) < 0.6) kamin(r, x + (hash(s, 2, 861) < 0.5 ? 6 : w - 18), y0 - 5, f);
  putz(g, x + 1, y0 + 12, w - 2, h - 12, f, sh(f, -14), 860 + s); dach(g, x, y0, w, 14, 870 + s); r(x, y0 + 14, w, 1, '#7a2e1c'); r(x + 1, y0 + 15, w - 2, 3, sh(f, -30)); r(x + w - 3, y0 + 18, 2, h - 18, sh(f, -18));
  const et = Math.max(1, Math.floor((h - 58) / 26) + 1), bx = [Math.round(w * 0.27), Math.round(w * 0.73)];
  for (let e = 0; e < et; e++) { const y = y0 + 23 + e * 26; const bal = hash(s, e, 862) < 0.45; bx.forEach((b, i) => { const X = x + b - 5; fenster(r, p, X, y, 9, 12, { laden: null, rahmen: '#efe6d2' }); laden2(r, X - 5, y - 1, 14, l); laden2(r, X + 9, y - 1, 14, l); if (!bal) kasten(g, r, p, X - 1, y + 14, 11, i ? ['#e8424a', '#ff8fb1'] : ['#ffd23f', '#ffffff']); }); if (bal) { r(x + 4, y + 14, w - 9, 2, '#c9bb9f'); r(x + 4, y + 16, w - 9, 1, '#8f8068'); for (let a = x + 4; a < x + w - 5; a += 2) r(a, y + 7, 1, 7, '#2b2a30'); r(x + 4, y + 6, w - 9, 1, '#2b2a30'); r(x + 4, y + 10, w - 9, 1, '#4a4a54'); [x + 6, x + w - 11].forEach(a => { r(a, y + 11, 4, 3, '#b5552f'); p(a, y + 9, '#e8424a'); p(a + 2, y + 8, '#ff8fb1'); p(a + 1, y + 10, '#4f9a3c'); p(a + 3, y + 10, '#e8424a'); }); } }
  tuer(r, p, g, 0, 0, x + 6, H - 33, 13, 28, l, sh(l, -24), sh(l, 24)); fenster(r, p, x + w - 18, H - 28, 11, 13, { rahmen: '#efe6d2', gitter: hash(s, 5, 861) < 0.5, kasten: '#e8424a' }); r(x + 1, H - 5, w - 2, 5, sh(f, -34)); r(x + 1, H - 5, w - 2, 1, sh(f, -16)); r(x + 4, H - 2, 18, 2, '#d9cdb2'); laterne(r, x + 23, H - 34); if (hash(s, 6, 861) < 0.4) bougainvillea(g, 0, 0, x + w - 16, y0 + 18, 14, 20, 880 + s); r(x + w - 1, y0 + 10, 1, h - 10, 'rgba(60,30,10,.35)');
}
function zeile81() { const W = 240, H = 122, { c, g } = cv(W, H); [[0, 100], [1, 112], [2, 104], [3, 116], [4, 107]].forEach(([k, h]) => stadthaus(g, k * 48, H - 1, 48, h, k, 3)); outline(g, 0, 0, W, H, '#4a3028'); return c; }
A.stadt81 = function (scene, W) {   // Häuserreihe hinter der Hauptstraße, leicht im Dunst
  const k = 'b81-stadt-' + W; if (scene.textures.exists(k)) return k; const H = 136, { c, g } = cv(W, H); let x = 0, i = 0; while (x < W) { let w = 40 + Math.floor(hash(i, 1, 891) * 5) * 4; if (W - x - w < 40) w = W - x; stadthaus(g, x, H - 1, w, 106 + Math.floor(hash(i, 2, 891) * 24), Math.floor(hash(i, 3, 891) * 8), i + 11); x += w; i++; } outline(g, 0, 0, W, H, '#4a3028'); const im = g.getImageData(0, 0, W, H), d = im.data; for (let q = 0; q < d.length; q += 4) if (d[q + 3]) { const y = (q / 4 / W) | 0, t = 0.30 - y / H * 0.14; d[q] += (150 - d[q]) * t; d[q + 1] += (176 - d[q + 1]) * t; d[q + 2] += (190 - d[q + 2]) * t; } g.putImageData(im, 0, 0); scene.textures.addCanvas(k, c); return k;
};
/* ---------- Kleinteile ---------- */
const Z4 = A.Z80, Z5 = A.Z805 || {}, brett = (g, r, t, mx, y, f, tx) => { const w = A.textWidth(t); r(mx - (w >> 1) - 4, y, w + 8, 11, OUT); r(mx - (w >> 1) - 3, y + 1, w + 6, 9, f); r(mx - (w >> 1) - 3, y + 1, w + 6, 1, sh(f, 30)); A.drawText(g, t, mx - (w >> 1), y + 3, tx); };
// Tor von der Seite: Pfosten hinten und vorn, Latte läuft in die Tiefe, Netz fällt nach außen ab
const tor = re => [30, 62, (g) => { const X = x => re ? 29 - x : x, P = pen(g), r = (x, y, w, h, c) => P.r(re ? 30 - x - w : x, y, w, h, c), p = (x, y, c) => P.p(X(x), y, c);
  for (let y = 0; y < 34; y++) for (let x = 0; x < 20; x++) { const yy = 6 + y + Math.round((20 - x) * 0.75); if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) p(x + 3, yy, 'rgba(240,246,250,.92)'); else p(x + 3, yy, 'rgba(230,240,246,.22)'); }
  for (let x = 0; x < 21; x++) { const yy = 40 + Math.round((20 - x) * 0.75); for (let y = yy; y < 58 - (x < 2 ? 1 : 0); y++) if ((x + y) % 4 === 0 || (x - y + 60) % 4 === 0) p(x + 3, y, 'rgba(240,246,250,.95)'); p(x + 3, yy, '#ffffff'); }
  r(2, 21, 2, 36, '#c9d2da'); r(2, 56, 22, 2, '#c9d2da'); r(22, 4, 3, 20, '#ffffff'); r(24, 4, 1, 20, '#b8c0c8'); r(21, 4, 4, 38, '#ffffff'); r(24, 5, 1, 37, '#b8c0c8'); r(21, 40, 4, 19, '#ffffff'); r(24, 40, 1, 19, '#a8b2bc'); r(21, 40, 4, 1, '#dfe6ec'); }];
Z4.torl = tor(false); Z4.torr = tor(true);
Z4.padelwand = [194, 40, (g, { r, p }) => { for (let y = 5; y < 34; y++) for (let x = 2; x < 192; x++) { const s = (x + y) % 32; p(x, y, s < 3 || s === 6 ? 'rgba(255,255,255,.6)' : 'rgba(176,220,236,.34)'); } for (let k = 0; k <= 8; k++) { r(k * 24, 2, 2, 36, '#1f4a8a'); r(k * 24, 2, 1, 36, '#5f8fd0'); } r(0, 2, 194, 2, '#2d63b3'); r(0, 2, 194, 1, '#7fb0e8'); r(0, 33, 194, 4, '#1f4a8a'); r(0, 33, 194, 1, '#4f7fc0'); }];
Z4.padelseite = [6, 96, (g, { r, p }) => { for (let y = 4; y < 92; y++) for (let x = 1; x < 5; x++) p(x, y, (x + y) % 9 < 2 ? 'rgba(255,255,255,.6)' : 'rgba(176,220,236,.4)'); for (let y = 0; y < 92; y += 18) { r(1, y, 4, 3, '#2d63b3'); r(1, y, 4, 1, '#7fb0e8'); } r(0, 0, 1, 94, '#1f4a8a'); r(5, 0, 1, 94, '#1f4a8a'); }];
Z4.padelnetz = [14, 100, (g, { r, p }) => { for (let y = 8; y < 88; y++) for (let x = 3; x < 11; x++) if ((x + y) % 3 === 0 || y % 4 === 0) p(x, y + Math.round((10 - x) * 0.4), 'rgba(28,24,44,.8)'); r(9, 5, 3, 82, '#ffffff'); r(11, 5, 1, 82, '#c9d2da'); r(2, 9, 1, 84, 'rgba(20,16,40,.45)'); [[8, 0], [8, 84]].forEach(([x, y]) => { r(x, y, 5, 13, '#5a6074'); r(x, y, 5, 2, '#aab2c4'); r(x + 3, y, 2, 13, '#3f4454'); }); r(9, 44, 3, 4, '#ffd23f'); }];
if (Z5.helado) { const [w, h, f] = Z5.helado; Z5.helado = [w, h, (g, P) => { f(g, P); P.r(5, 21, 36, 12, '#fff0f4'); P.r(5, 21, 36, 2, 'rgba(160,40,80,.25)'); brett(g, P.r, 'HELADOS', 23, 21, '#ffffff', '#c81c5a'); }]; }
if (Z5.bar) { const [w, h, f] = Z5.bar; Z5.bar = [w, h, (g, P) => { f(g, P); P.r(7, 21, 54, 7, '#3a2620'); brett(g, P.r, 'CHIRINGUITO', 34, 17, '#fff4dc', '#b8402e'); }]; }
Z5.burg = [44, 38, (g, { r, p }) => {   // Sandburg: runde Türme mit Körnung, Zinnen, Graben
  const S = ['#fbe6b4', '#eccb8c', '#d8b070', '#b88c4e'], turm = (cx, y0, y1, b) => { for (let y = y0; y < y1; y++) { const bb = b + (y - y0) * 0.06; for (let x = Math.ceil(cx - bb); x < cx + bb; x++) { const t = (x - cx) / bb + (hash(x, y, 895) - 0.5) * 0.35; p(x, y, t < -0.45 ? S[0] : t < 0.25 ? S[1] : t < 0.7 ? S[2] : S[3]); } } for (let q = -b; q < b; q += 3) { r(Math.round(cx + q), y0 - 3, 2, 3, S[0]); p(Math.round(cx + q) + 1, y0 - 2, S[1]); } r(Math.round(cx) - 1, y0 + 5, 2, 4, '#7a5628'); };
  ell(g, 22, 33, 21, 4.4, '#c89c58'); ell(g, 22, 32, 20, 3.6, '#e2bc7c'); turm(22, 9, 26, 7); for (let y = 19; y < 33; y++) for (let x = 7; x < 37; x++) { const n = hash(x, y, 896); p(x, y, y < 21 ? S[0] : n < 0.16 ? S[2] : n > 0.86 ? S[0] : S[1]); } for (let x = 8; x < 36; x += 5) r(x, 17, 3, 3, S[0]); turm(8, 15, 34, 5); turm(36, 15, 34, 5); ell(g, 22, 27, 3.4, 4, '#7a5628'); r(19, 27, 7, 6, '#7a5628'); r(20, 26, 1, 7, '#5a3c18'); r(22, -1, 1, 8, '#8a5a34'); r(23, -1, 7, 4, '#e8443a'); r(23, 2, 5, 1, '#b82a22'); [[13, 25], [30, 24]].forEach(([x, y]) => { r(x, y, 3, 2, '#ffb0a0'); p(x + 1, y - 1, '#ffe0d8'); }); p(4, 34, '#fff8ea'); p(39, 35, '#ff9a7a'); }];
Object.assign(LX.TYPES_EXTRA, {
  u4torl: Object.assign({}, LX.TYPES_EXTRA.u4tor, { frame: 'torl', coll: [-12, -56, 22, 54], sw: 0 }), u4torr: Object.assign({}, LX.TYPES_EXTRA.u4tor, { frame: 'torr', coll: [-10, -56, 22, 54], sw: 0 }),
  u4padelwand: Object.assign({}, LX.TYPES_EXTRA.u4padelwand, { coll: [-97, -5, 194, 4] }), u4padelseite: { tex: 'u4obj', frame: 'padelseite', coll: [-3, -94, 6, 92] }, u4padelnetz: Object.assign({}, LX.TYPES_EXTRA.u4padelnetz, { coll: [-1, -92, 6, 90] })
});
/* ---------- Einhängen ---------- */
const einmal = (scene, k, f) => { const tx = scene.textures; if (!tx.exists(k)) return; const t = tx.get(k), c = t.getSourceImage(); if (!c || c._81) return; LX.V81.sicher('Zeichnung ' + k, () => f(c)); c._81 = true; if (t.refresh) t.refresh(); };
const a4 = A.u4Texturen, a5 = A.u5Texturen;
A.u4Texturen = function (scene) { a4.call(A, scene); einmal(scene, 'u4-colegio', colegio81); };
A.u5Texturen = function (scene) { if (!scene.textures.exists('u5-zeile')) scene.textures.addCanvas('u5-zeile', zeile81()); a5.call(A, scene); einmal(scene, 'u5-cine', cine81); einmal(scene, 'u5-centro', centro81); einmal(scene, 'u5-poli', poli81); einmal(scene, 'u5-tienda', c => laden81(c, '#fbe0a0', '#6a4a9a', 861)); einmal(scene, 'u5-regalos', c => laden81(c, '#bfe0d0', '#b8402e', 862)); A.stadt81(scene, 928); };
})();
