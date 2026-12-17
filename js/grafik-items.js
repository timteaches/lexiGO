/* =====================================================================
   LX.Art (Teil 9, neu in 2.0) – Gegenstands-Symbole 16 × 16 für Inventar, Mercado, Fundkarte und HUD
   Jedes Symbol wird aus wenigen Formen gezeichnet und dann einheitlich nachbearbeitet:
   harte Kanten (keine Halbtransparenz), Licht oben, Schatten unten, 1 Pixel Umriss in Tinte.
   A.itemIcon(id) → Leinwand 16 × 16 · A.itemIconUrl(id, scale) → Bild-URL (vergrößert, scharf)
   ===================================================================== */
(function () {
const A = LX.Art, S = 16, INK = [23, 57, 63];
function leinwand() { const c = document.createElement('canvas'); c.width = S; c.height = S; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g }; }
// kleine Zeichenhilfen
const W = g => ({
  r(x, y, w, h, f) { g.fillStyle = f; g.fillRect(x, y, w, h); },
  p(x, y, f) { g.fillStyle = f; g.fillRect(x, y, 1, 1); },
  o(cx, cy, rx, ry, f) { g.fillStyle = f; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fill(); },
  poly(pts, f) { g.fillStyle = f; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); },
  l(x0, y0, x1, y1, f) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) this.p(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), f); }
});
// Nachbearbeitung: Alpha hart, Licht/Schatten an den Kanten, Umriss
function pixeln(c) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, S, S), d = im.data, a = (x, y) => x >= 0 && y >= 0 && x < S && y < S && d[(y * S + x) * 4 + 3] > 0;
  for (let i = 0; i < d.length; i += 4) d[i + 3] = d[i + 3] >= 110 ? 255 : 0;
  const kopie = new Uint8ClampedArray(d);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4; if (!d[i + 3]) continue;
    const istTinte = d[i] === INK[0] && d[i + 1] === INK[1] && d[i + 2] === INK[2]; if (istTinte) continue;
    let k = 1; if (!a(x, y + 1) || !a(x + 1, y)) k = 0.78; else if (!a(x, y - 1) || !a(x - 1, y)) k = 1.16;
    for (let j = 0; j < 3; j++) kopie[i + j] = Math.min(255, kopie[i + j] * k); }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4; if (d[i + 3]) continue;
    if (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1)) { kopie[i] = INK[0]; kopie[i + 1] = INK[1]; kopie[i + 2] = INK[2]; kopie[i + 3] = 255; } }
  im.data.set(kopie); g.putImageData(im, 0, 0); return c;
}
const ink = 'rgb(23,57,63)';
const ZEICHEN = {
  g_flor(w) { w.l(8, 8, 8, 14, '#3f9a4a'); w.o(5.5, 11.5, 2, 1.2, '#5cb565'); w.o(10.5, 12.5, 2, 1.2, '#5cb565');
    [[8, 3], [11, 6], [8, 9], [5, 6]].forEach(([x, y]) => w.o(x, y, 2.4, 2.4, '#ef6f9a')); w.o(8, 6, 1.8, 1.8, '#ffc93c'); w.p(7, 5, '#fff3b0'); },
  g_naranja(w) { w.o(8, 9.5, 5.4, 5.2, '#f28a1e'); w.p(6, 7, '#ffd08a'); w.p(7, 6, '#ffd08a'); w.r(8, 3, 1, 2, '#7a4a22'); w.poly([[9, 4], [13, 2], [12, 5]], '#3f9a4a'); },
  g_aceituna(w) { w.l(2, 3, 13, 6, '#8a6a3a'); w.o(6, 9, 2.6, 3.4, '#6f8f2f'); w.o(11, 10.5, 2.6, 3.4, '#4f6b22'); w.poly([[3, 2], [7, 1], [6, 4]], '#7fae55'); w.p(5, 7, '#b6cf6a'); w.p(10, 9, '#9cb85a'); },
  g_manzana(w) { w.o(6.2, 9.5, 4, 4.8, '#d8382e'); w.o(9.8, 9.5, 4, 4.8, '#d8382e'); w.r(7, 3, 2, 3, '#7a4a22'); w.poly([[9, 4], [13, 2], [12, 6]], '#3f9a4a'); w.p(4, 7, '#ff9a86'); w.p(4, 8, '#ff9a86'); },
  g_moneda(w) { w.o(8, 8, 6, 6, '#e8a91a'); w.o(8, 8, 4.2, 4.2, '#ffc93c'); w.r(7, 5, 2, 6, '#c98a12'); w.r(6, 6, 4, 1, '#c98a12'); w.r(6, 9, 4, 1, '#c98a12'); w.p(5, 4, '#fff0b0'); },
  g_miel(w) { w.r(3, 6, 10, 9, '#e3951c'); w.r(4, 5, 8, 1, '#e3951c'); w.r(3, 3, 10, 3, '#f2e2b8'); w.r(3, 5, 10, 1, '#c8432e'); w.r(5, 9, 6, 3, '#fff4dc'); w.p(6, 10, '#c98a12'); w.p(9, 10, '#c98a12'); w.r(4, 7, 1, 6, '#ffc35a'); },
  g_pluma(w) { w.poly([[12, 2], [14, 3], [9, 11], [5, 12], [7, 8]], '#cfe6f2'); w.poly([[12, 2], [9, 7], [6, 9], [8, 5]], '#ffffff'); w.l(13, 3, 3, 13, '#5d6f6b'); w.p(10, 7, '#7fb2cc'); w.p(9, 9, '#7fb2cc'); },
  g_pelota(w) { w.o(8, 8, 6, 6, '#ffffff'); w.poly([[2, 7], [14, 5], [14, 8], [2, 10]], '#d8382e'); w.o(8, 8, 1.6, 1.6, '#1f8a86'); w.p(5, 4, '#ffffff'); },
  g_pan(w) { w.o(8, 9.5, 6.5, 4, '#c98a3a'); w.o(8, 8.5, 6, 3.5, '#e0a95a'); [[5, 7], [8, 7], [11, 7]].forEach(([x, y]) => { w.p(x, y, '#9e6a2a'); w.p(x + 1, y + 1, '#9e6a2a'); }); w.r(4, 6, 3, 1, '#f7d08a'); },
  g_agua(w) { w.r(6, 1, 4, 2, '#1f8a86'); w.r(6, 3, 4, 1, '#bfe3ec'); w.r(4, 4, 8, 11, '#8fd0ea'); w.r(4, 9, 8, 6, '#3f9ad0'); w.r(5, 5, 1, 8, '#e8f8ff'); w.r(4, 7, 8, 1, '#ffffff'); },
  g_llave(w) { w.o(4.5, 8, 3.2, 3.2, '#e8a91a'); w.o(4.5, 8, 1.2, 1.2, ink); w.r(7, 7, 7, 2, '#e8a91a'); w.r(11, 9, 1, 2, '#e8a91a'); w.r(13, 9, 1, 3, '#e8a91a'); w.p(3, 6, '#fff0b0'); },
  g_lapiz(w) { w.poly([[2, 14], [3, 11], [11, 3], [13, 5], [5, 13]], '#ffc93c'); w.poly([[11, 3], [12, 2], [14, 4], [13, 5]], '#ef8fa6'); w.poly([[2, 14], [3, 11], [5, 13]], '#f2d6a2'); w.p(2, 14, ink); w.l(4, 11, 11, 4, '#e8a91a'); },
  g_libro(w) { w.r(3, 2, 10, 12, '#1f6f9a'); w.r(3, 2, 2, 12, '#14506f'); w.r(5, 12, 8, 2, '#fff4dc'); w.r(7, 5, 4, 1, '#ffc93c'); w.r(7, 7, 4, 1, '#ffc93c'); },
  g_goma(w) { w.poly([[2, 9], [9, 4], [14, 7], [7, 12]], '#ef8fa6'); w.poly([[7, 12], [14, 7], [14, 9], [7, 14]], '#3f7fc0'); w.poly([[2, 9], [7, 12], [7, 14], [2, 11]], '#2f5f9a'); },
  g_limon(w) { w.o(8, 8.5, 6, 4.5, '#f4d21a'); w.poly([[1, 8], [3, 6], [3, 11]], '#f4d21a'); w.poly([[15, 9], [13, 6], [13, 11]], '#f4d21a'); w.p(5, 6, '#fff8b0'); w.p(6, 6, '#fff8b0'); w.poly([[9, 4], [12, 1], [12, 4]], '#3f9a4a'); },
  kleidung_kopf(w, f, id) {
    if (/^k_sombrero/.test(id)) { w.o(8, 11, 7, 2.6, f); w.r(5, 4, 6, 7, f); w.r(5, 9, 6, 2, '#c8432e'); w.p(6, 5, '#fff8d8'); return; }
    if (id === 'k_boina') { w.o(8, 8, 6.6, 4, f); w.r(4, 11, 8, 2, '#741a20'); w.r(7, 3, 2, 2, '#741a20'); w.p(5, 6, '#e87a80'); return; }   // 4.6
    w.o(8, 9, 5.5, 5, f); g_clear(w, 2, 10, 12, 6); w.r(8, 9, 7, 2, f); w.r(7, 3, 2, 1, '#ffffff'); w.p(5, 6, '#ffffff');
  },
  k_gafas(w, f) { w.o(4.5, 8.5, 3, 2.6, f); w.o(11.5, 8.5, 3, 2.6, f); w.r(7, 7, 2, 1, f); w.r(0, 6, 2, 1, f); w.r(14, 6, 2, 1, f); w.p(3, 7, '#8fa9c0'); w.p(10, 7, '#8fa9c0'); },
  k_bufanda(w, f) { w.poly([[2, 4], [14, 4], [14, 8], [2, 8]], f); w.r(9, 8, 4, 6, f); [4, 8, 12].forEach(x => w.r(x, 4, 1, 4, '#fff4dc')); w.r(9, 11, 4, 1, '#fff4dc'); [9, 11].forEach(x => w.r(x, 14, 1, 2, f)); },
  kleidung_oberteil(w, f) { w.poly([[5, 2], [11, 2], [15, 5], [13, 8], [12, 7], [12, 14], [4, 14], [4, 7], [3, 8], [1, 5]], f); w.r(6, 2, 4, 1, '#fff4dc'); w.r(7, 3, 2, 1, '#fff4dc'); w.p(5, 5, 'rgba(255,255,255,.9)'); },
  t_pesa(w) { w.r(3, 7, 10, 2, '#9aa6a3'); w.r(1, 4, 3, 8, '#3d4a4f'); w.r(12, 4, 3, 8, '#3d4a4f'); w.r(4, 5, 1, 6, '#5d6f6b'); w.r(11, 5, 1, 6, '#5d6f6b'); },
  t_escudo(w) { w.poly([[2, 2], [14, 2], [14, 8], [8, 15], [2, 8]], '#1f8a86'); w.poly([[4, 4], [12, 4], [12, 8], [8, 12], [4, 8]], '#ffc93c'); w.r(7, 4, 2, 8, '#c8432e'); w.r(4, 6, 8, 2, '#c8432e'); },
  t_vitaminas(w) { w.r(4, 1, 8, 3, '#fff4dc'); w.r(3, 4, 10, 11, '#ef8a3a'); w.r(5, 7, 6, 5, '#fff4dc'); w.o(8, 9.5, 1.6, 1.6, '#3f9a4a'); w.r(4, 5, 1, 9, '#ffb47a'); },
  b_cuaderno(w) { w.r(4, 2, 10, 13, '#d4603a'); w.r(6, 5, 6, 3, '#fff4dc'); [3, 6, 9, 12].forEach(y => { w.r(2, y, 3, 1, '#9aa6a3'); }); w.r(6, 6, 4, 1, '#9aa6a3'); },
  b_medalla(w) { w.poly([[3, 1], [7, 1], [9, 7], [7, 8]], '#1f6f9a'); w.poly([[13, 1], [9, 1], [7, 7], [9, 8]], '#c8432e'); w.o(8, 11, 4, 4, '#e8a91a'); w.o(8, 11, 2.4, 2.4, '#ffc93c'); w.p(7, 9, '#fff0b0'); },
  b_brujula(w) { w.o(8, 8.5, 6.2, 6.2, '#c98a12'); w.o(8, 8.5, 4.8, 4.8, '#fff4dc'); w.poly([[8, 4], [9.5, 8.5], [6.5, 8.5]], '#c8432e'); w.poly([[8, 13], [9.5, 8.5], [6.5, 8.5]], '#5d6f6b'); w.p(8, 8, '#ffc93c'); w.r(7, 1, 2, 2, '#c98a12'); },
  b_mapa(w) { w.poly([[1, 4], [5, 2], [10, 4], [15, 2], [15, 12], [10, 14], [5, 12], [1, 14]], '#f2e2b8'); w.poly([[5, 2], [10, 4], [10, 14], [5, 12]], '#e3cf9a'); w.l(3, 11, 7, 7, '#3f9a4a'); w.l(8, 9, 12, 6, '#1f8a86');
    w.p(11, 9, '#c8432e'); w.p(13, 9, '#c8432e'); w.p(12, 10, '#c8432e'); w.p(11, 11, '#c8432e'); w.p(13, 11, '#c8432e'); },
  // 2.5: vorläufiger Passierschein der grauen Herren (Stempel rot, Siegel schwarz mit goldenen Hörnern)
  b_permiso(w) { w.poly([[3, 1], [12, 1], [13, 2], [13, 15], [3, 15]], '#f2e8d2'); w.r(5, 3, 6, 1, '#8a8f98'); w.r(5, 5, 6, 1, '#8a8f98'); w.r(5, 7, 4, 1, '#8a8f98');
    w.r(4, 10, 5, 3, '#c8432e'); w.r(5, 11, 3, 1, '#f2e8d2'); w.o(10.5, 12, 2.2, 2.2, '#1b1c20'); w.p(9, 9, '#e8a91a'); w.p(12, 9, '#e8a91a'); },
  // 2.9.1: Kampf-Items
  i_tirita(w) { w.poly([[2, 10], [10, 2], [14, 6], [6, 14]], '#e9b07a'); w.poly([[5, 9], [9, 5], [11, 7], [7, 11]], '#fff4dc'); w.p(7, 8, '#d9a26a'); w.p(9, 7, '#d9a26a'); w.p(8, 9, '#d9a26a'); w.p(4, 10, '#d9a26a'); w.p(11, 5, '#d9a26a'); },
  i_zumo(w) { w.r(4, 4, 8, 11, '#fff4dc'); w.r(5, 7, 6, 7, '#f39a2a'); w.r(5, 7, 6, 1, '#ffc93c'); w.r(9, 1, 1, 6, '#e8424a'); w.r(10, 1, 3, 1, '#e8424a'); w.o(4, 5, 2.4, 2.4, '#f39a2a'); w.p(3, 4, '#ffc93c'); w.r(6, 9, 1, 4, '#ffc56a'); },
  i_cafe(w) { w.r(3, 6, 9, 7, '#fff4dc'); w.r(4, 6, 7, 2, '#7a4b29'); w.r(12, 8, 2, 3, '#fff4dc'); w.p(13, 9, '#e9e3d6'); w.r(2, 13, 12, 2, '#d8dbe0'); w.p(5, 3, '#c9c4bb'); w.p(6, 2, '#c9c4bb'); w.p(8, 4, '#c9c4bb'); w.p(9, 3, '#c9c4bb'); w.r(4, 9, 1, 3, '#e9e3d6'); },
  i_casco(w) { w.o(8, 9, 6.5, 5.5, '#d4603a'); w.r(1, 9, 14, 6, 'rgba(0,0,0,0)'); w.g.clearRect(0, 10, 16, 6); w.r(1, 9, 14, 2, '#9e412a'); w.r(6, 4, 4, 5, '#ffc93c'); w.r(3, 6, 2, 2, '#fff4dc'); w.r(4, 11, 2, 3, '#3d4a4f'); w.r(10, 11, 2, 3, '#3d4a4f'); },
  i_red(w) { w.r(7, 11, 2, 5, '#8a5a34'); w.o(8, 6, 6, 5, '#e9e3d6'); w.o(8, 6, 4.6, 3.8, 'rgba(0,0,0,0)'); w.g.save(); w.g.globalCompositeOperation = 'destination-out'; w.o(8, 6, 4.6, 3.8, '#000'); w.g.restore();
    for (let x = 4; x <= 12; x += 2) w.l(x, 3, x, 9, '#9aa6a3'); for (let y = 3; y <= 9; y += 2) w.l(3, y, 13, y, '#9aa6a3'); w.o(8, 6, 6, 5, 'rgba(0,0,0,0)'); },
  // Fortuna: Münze mit Sonne (HUD)
  fortuna(w) { w.o(8, 8, 6.4, 6.4, '#e8a91a'); w.o(8, 8, 4.6, 4.6, '#ffc93c'); w.o(8, 8, 2.2, 2.2, '#d4603a');
    [[8, 3.2], [8, 12.8], [3.2, 8], [12.8, 8]].forEach(([x, y]) => w.p(Math.round(x - .5), Math.round(y - .5), '#d4603a')); w.p(5, 4, '#fff6c8'); w.p(4, 5, '#fff6c8'); },
  k_gafas_rojas(w, f) { ZEICHEN.k_gafas(w, f); w.r(3, 7, 3, 2, '#dff3ff'); w.r(10, 7, 3, 2, '#dff3ff'); },   // 4.6
  beutel(w) { w.o(8, 10, 5.5, 4.8, '#b07a4a'); w.r(6, 3, 4, 3, '#b07a4a'); w.r(5, 5, 6, 1, '#7a4a22'); w.p(6, 8, '#d9a877'); }
};
function g_clear(w, x, y, ww, hh) { w.g.clearRect(x, y, ww, hh); }
const cache = {};
A.itemIcon = function (id) {
  if (cache[id]) return cache[id];
  const { c, g } = leinwand(), w = Object.assign(W(g), { g }), it = LX.Gegenstaende && LX.Gegenstaende.get ? LX.Gegenstaende.get(id) : null;
  const f = (it && it.farbe) || '#1f8a86';
  if (ZEICHEN[id]) ZEICHEN[id](w, f, id);
  else if (it && it.art === 'kleidung' && ZEICHEN['kleidung_' + it.slot]) ZEICHEN['kleidung_' + it.slot](w, f, id);
  else ZEICHEN.beutel(w);
  return cache[id] = pixeln(c);
};
const urls = {};
A.itemIconUrl = function (id, k) {
  k = k || 3; const key = id + '@' + k; if (urls[key]) return urls[key];
  const src = A.itemIcon(id), c = document.createElement('canvas'); c.width = S * k; c.height = S * k; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, S * k, S * k);
  return urls[key] = c.toDataURL();
};
})();
