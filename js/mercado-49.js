/* =====================================================================
   lexiGÓ 4.9 – Mercado von Villapalabra, neu gedacht (Schalter #aus-mercado)
   · Die drei Stände (A.stalls) sind neu gezeichnet: gestreifte Markisen mit Fransen und Nähten, Bretterwand mit Regal, Pfosten mit Knauf,
     Tischtuch mit Wellenkante, Waren mit Glanzlicht, Kreidetafel, Waage.
   · Atlas „m49“: Säcke, Gemüsekisten, Fischkiste, Blumeneimer, Käsetisch, Kreidetafel, Brotkorb, Handkarren, Olivenfass und
     Hänger (Knoblauch, Chili, Kräuter, Lavendel, Laterne, Schinken, Brezeln), die leise im Wind schaukeln.
   · Boden: Pflastergasse, Teppich, Markisenschatten, Stroh, Fruchtreste (Bodendetails „m49_…“).
   · Leben: drei Kunden laufen von Stand zu Stand, eine Katze döst, Tauben picken, die Laternen glimmen im Dämmerlicht.
   Gespeichert wird nichts. Die Händler fehlen weiter (Story): die Kunden sagen es auch.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Art || !LX.Content || !LX.V49 || !LX.V49.an('mercado')) return;
const A = LX.Art, { cv, pen, outline, ell, hash } = A, C = LX.Content, V49 = LX.V49, T = 16, sh = (h, a) => A.shade(h, a), OUT = '#3a2620';

/* ---------- Typen ---------- */
const F = (frame, coll, extra) => Object.assign({ tex: 'm49', frame, coll }, extra || {});
const TYPEN = {
  sack49: F('sack49', [-9, -7, 18, 6], { sw: 10 }), gemuese49: F('gemuese49', [-11, -8, 22, 7], { sw: 12 }), fisch49: F('fisch49', [-10, -6, 20, 5], { sw: 11 }),
  eimer49: F('eimer49', [-12, -7, 24, 6], { sw: 13 }), kaese49: F('kaese49', [-14, -9, 28, 8], { sw: 15 }), tafel49: F('tafel49', [-6, -4, 12, 3], { sw: 7 }),
  korb49: F('korb49', [-9, -6, 18, 5], { sw: 10 }), wagen49: F('wagen49', [-17, -9, 34, 8], { sw: 19 }), fass49: F('fass49', [-7, -7, 14, 6], { sw: 8 })
};
Object.assign(LX.TYPES_EXTRA = LX.TYPES_EXTRA || {}, TYPEN); if (LX.OBJ_TYPES) Object.assign(LX.OBJ_TYPES, TYPEN);

/* ---------- Stände: A.stalls (3 Varianten × [Rückseite, Theke], je 64×56) ---------- */
const AW = [['#e0483a', '#fff4e6'], ['#f6c23e', '#ef8a2f'], ['#3f86d8', '#fff4e6']];
A.stalls = function () {
  const { c, g } = cv(192, 112);
  for (let v = 0; v < 3; v++) {
    const o = v * 64, B = pen(g, o, 0), Fr = pen(g, o, 56), E = (x, y, rx, ry, col, oy) => ell(g, x, y, rx, ry, col, o, oy || 0), EF = (x, y, rx, ry, col) => E(x, y, rx, ry, col, 56), [a1, a2] = AW[v];
    /* ----- Rückseite: Bretterwand mit Regal, Pfosten, Markise ----- */
    B.r(7, 13, 50, 26, '#c9a77b'); for (let x = 7; x < 57; x += 5) { B.r(x, 13, 1, 26, '#b08d62'); B.r(x + 1, 13, 1, 26, '#d6b88c'); }
    [[12, 30], [24, 22], [38, 33], [49, 19]].forEach(([x, y]) => { B.r(x, y, 2, 2, '#9a7a52'); B.p(x, y, '#7a5a38'); });
    B.r(7, 13, 50, 5, 'rgba(40,22,10,.34)'); B.r(7, 18, 50, 2, 'rgba(40,22,10,.18)');            // Schatten unter der Markise
    B.r(7, 27, 50, 2, '#8a5a34'); B.r(7, 27, 50, 1, '#b07a4c'); B.r(7, 29, 50, 1, 'rgba(40,22,10,.3)');   // Regalbrett
    if (v === 0) { [[9, '#e8424a'], [16, '#f6a23a'], [23, '#62c370'], [41, '#f6a23a'], [48, '#e8424a']].forEach(([x, col]) => { B.r(x, 21, 6, 6, '#b88450'); B.r(x, 21, 6, 1, '#d9a56e'); B.r(x + 1, 22, 4, 2, col); }); [[30, '#fff4dc'], [34, '#e9c46a']].forEach(([x, col]) => { B.r(x, 21, 3, 6, '#cfe8ef'); B.r(x, 23, 3, 4, col); B.r(x, 20, 3, 1, '#6e4425'); }); }
    else if (v === 1) { [[10, '#d98a6a'], [24, '#8a5a34'], [37, '#c8d8e8'], [49, '#d98a6a']].forEach(([x, col]) => { B.r(x, 21, 7, 6, col); B.r(x, 21, 7, 1, sh(col, 30)); B.r(x + 1, 19, 5, 2, '#4f9a3c'); B.p(x + 3, 18, '#e8424a'); B.p(x + 1, 19, '#ffd23f'); }); }
    else { [[9, 6], [17, 6], [26, 6], [44, 6]].forEach(([x, w], k) => { B.r(x, 21, w, 6, ['#e0a85f', '#d99a52', '#c98a3f', '#e8b870'][k]); B.r(x, 21, w, 1, '#f6d39a'); B.r(x + 1, 24, w - 2, 1, '#a86a32'); }); [[34, '#e8d2a8'], [39, '#fff4dc']].forEach(([x, col]) => { B.r(x, 20, 4, 7, col); B.r(x, 20, 4, 1, '#c9b48f'); }); }
    for (const px of [4, 57]) { B.r(px, 11, 3, 33, '#9a6438'); B.r(px, 11, 1, 33, '#bb8150'); B.r(px + 2, 11, 1, 33, '#6e4425'); B.r(px - 1, 9, 5, 3, '#7a4b29'); B.r(px - 1, 9, 5, 1, '#a86b3c'); B.r(px, 8, 3, 1, '#7a4b29'); B.r(px, 41, 3, 3, '#6e4425'); B.r(px - 1, 43, 5, 1, '#4a2c1e'); }
    for (let k = 0; k < 6; k++) { const x = 2 + k * 10, col = k % 2 ? a2 : a1; B.r(x, 1, 10, 10, col); B.r(x, 1, 10, 2, k % 2 ? '#ffffff' : sh(col, 40)); B.r(x, 9, 10, 1, sh(col, -26)); B.r(x + 4, 3, 1, 6, sh(col, -14));
      B.r(x + 1, 11, 8, 1, col); B.r(x + 2, 12, 6, 1, col); B.r(x + 3, 13, 4, 1, col); B.r(x + 1, 11, 8, 1, sh(col, -16)); B.p(x + 4, 13, sh(col, -30)); B.p(x + 5, 13, sh(col, -30)); }
    B.r(2, 1, 60, 1, '#fff7e0'); B.r(1, 9, 1, 3, '#8a5a34'); B.r(62, 9, 1, 3, '#8a5a34');
    outline(g, o, 0, 64, 56, '#4a2c1e');
    /* ----- Theke: Tischtuch, Holzfront, Tafel, Waren ----- */
    const ware = [
      () => { [[5, '#f6a23a', '#ffd27a', 'O'], [24, '#e5433a', '#ff8a7a', 'T'], [43, '#4fa63c', '#8fd46d', 'A']].forEach(([x, cA, cL, t]) => { Fr.r(x, 29, 16, 8, '#b88450'); Fr.r(x, 29, 16, 1, '#d9a56e'); Fr.r(x, 36, 16, 1, '#7c552f'); Fr.r(x + 1, 31, 14, 1, '#94683c');
        for (let i = 0; i < 6; i++) { const px = x + 2.5 + i * 2.3, py = 27 - (i % 2) * 2 + (i === 5 || i === 0 ? 1 : 0); EF(px, py, 2.4, 2.2, cA); Fr.p(Math.round(px - 1), Math.round(py - 1), cL); }
        for (let i = 0; i < 4; i++) { const px = x + 4 + i * 2.6, py = 24.6 - (i % 2); EF(px, py, 2.4, 2.2, i % 2 ? sh(cA, -14) : cA); Fr.p(Math.round(px - 1), Math.round(py - 1), cL); } EF(x + 8, 22, 2.2, 2, cA); Fr.p(x + 7, 21, cL);
        if (t === 'A') { Fr.r(x + 8, 19, 1, 3, '#5a3a2a'); Fr.r(x + 9, 19, 2, 1, '#4f9a3c'); }
        Fr.r(x + 5, 33, 6, 3, '#fff6df'); Fr.r(x + 6, 34, 4, 1, '#c9b48f'); }); Fr.r(58, 22, 1, 14, '#8a8f99'); Fr.r(55, 22, 7, 1, '#b4bac4'); Fr.r(54, 23, 3, 1, '#8a8f99'); Fr.r(60, 23, 3, 1, '#8a8f99'); Fr.r(57, 36, 3, 1, '#6b707a'); },
      () => { [[3, '#e8424a', '#ff9a9a'], [24, '#ffd23f', '#fff0a0'], [45, '#ff8fb8', '#ffd0e4']].forEach(([x, col, cl]) => { Fr.r(x, 28, 15, 9, '#8b98a5'); Fr.r(x, 28, 15, 1, '#c4ced8'); Fr.r(x + 1, 29, 2, 7, '#b4bfca'); Fr.r(x, 36, 15, 1, '#5f6b78'); Fr.r(x + 3, 30, 9, 1, '#6f7c89');
        for (let i = 0; i < 6; i++) { const px = x + 2 + i * 2.2, py = 22 - (i % 3) * 1.6; Fr.r(Math.round(px), Math.round(py) + 2, 1, 6, '#4f9a3c'); EF(px + .5, py + .5, 1.9, 1.9, col); Fr.p(Math.round(px - 1), Math.round(py - 1), cl); if (col === '#ffd23f') Fr.p(Math.round(px), Math.round(py), '#7a4b2a'); }
        for (let i = 0; i < 4; i++) { const px = x + 3 + i * 3, py = 18 + (i % 2) * 1.4; Fr.r(Math.round(px), Math.round(py) + 2, 1, 6, '#3f8a34'); EF(px + .5, py + .5, 1.7, 1.7, sh(col, 18)); } }); Fr.r(41, 31, 1, 4, '#4f7a9a'); Fr.r(40, 31, 2, 1, '#6f9ab8'); },
      () => { [[5, 29], [41, 28]].forEach(([x, y]) => { EF(x + 7, y + 6, 8, 3.4, '#a8823a'); Fr.r(x, y + 1, 15, 6, '#b8923f'); for (let i = 0; i < 8; i += 2) Fr.r(x + i * 2, y + 1, 1, 6, '#8a6a28'); Fr.r(x, y + 1, 15, 1, '#d9b868'); EF(x + 7, y + 1, 7.5, 2.4, '#c8a248');
        [[3, -3], [7, -4], [11, -2]].forEach(([dx, dy], k) => { EF(x + dx + 1, y + dy + 1, 4, 2.2, k % 2 ? '#e0a85f' : '#d99a52'); EF(x + dx, y + dy, 2.6, 1.2, '#f6d39a'); Fr.p(x + dx - 1, y + dy + 1, '#a86a32'); Fr.p(x + dx + 2, y + dy + 1, '#a86a32'); }); });
        for (let i = 0; i < 4; i++) { Fr.r(27 + i * 2, 26 + i % 2 * 2, 2, 11, i % 2 ? '#d99a52' : '#e0a85f'); Fr.p(27 + i * 2, 26 + i % 2 * 2, '#f6d39a'); Fr.r(27 + i * 2, 29 + i % 2 * 2, 2, 1, '#a86a32'); }
        EF(22, 33, 3, 2.2, '#c98a3f'); Fr.p(21, 32, '#f6d39a'); Fr.r(19, 36, 7, 1, '#7c552f'); }
    ];
    ware[v]();
    Fr.r(2, 36, 60, 4, '#c48a55'); Fr.r(2, 36, 60, 1, '#dba675');
    for (let x = 2; x < 62; x += 6) { Fr.r(x, 36, 3, 4, x % 12 ? a2 : a1); if (v !== 2 || true) Fr.r(x + 3, 36, 3, 4, '#fffaf0'); }
    for (let x = 2; x < 62; x += 6) { Fr.r(x + 1, 40, 4, 1, x % 12 ? sh(a2, -20) : sh(a1, -20)); Fr.r(x + 2, 41, 2, 1, x % 12 ? sh(a2, -30) : sh(a1, -30)); }
    Fr.r(2, 42, 60, 12, '#9a6438'); for (let x = 2; x < 62; x += 10) Fr.r(x, 42, 1, 12, '#7a4b29'); Fr.r(2, 42, 60, 1, '#7a4b29'); Fr.r(2, 53, 60, 1, '#6e4425'); Fr.r(2, 43, 60, 1, 'rgba(255,220,160,.18)');
    for (let y = 44; y < 53; y += 4) Fr.r(3, y, 58, 1, 'rgba(60,32,16,.22)');
    Fr.r(21, 44, 22, 9, '#2c4a3c'); Fr.r(21, 44, 22, 1, '#8a5a34'); Fr.r(21, 52, 22, 1, '#8a5a34'); Fr.r(21, 44, 1, 9, '#8a5a34'); Fr.r(42, 44, 1, 9, '#8a5a34');
    Fr.r(24, 46, 7, 1, '#f3ead2'); Fr.r(24, 48, 12, 1, '#c9d8c8'); Fr.r(24, 50, 9, 1, '#f3ead2'); Fr.r(37, 46, 3, 3, a1); Fr.p(38, 47, '#fff4e6'); Fr.r(36, 50, 4, 1, '#ffd23f');
    outline(g, o, 56, 64, 56, '#4a2c1e');
  }
  return c;
};

/* ---------- Atlas „m49“: Dekor und Hänger ---------- */
function atlas() {
  const W = 320, { c, g } = cv(W, 220), fr = []; let cx = 0, cy = 0, rowH = 0;
  const Fm = (n, w, h, fn, ol = OUT) => { if (cx + w > W) { cx = 0; cy += rowH + 1; rowH = 0; } const x = cx, y = cy, P = pen(g, x, y), E = (ex, ey, rx, ry, col) => ell(g, ex, ey, rx, ry, col, x, y); fn(P.r, P.p, E); if (ol) outline(g, x, y, w, h, ol); fr.push([n, x, y, w, h]); cx += w + 1; rowH = Math.max(rowH, h); };
  const holz = (r, x, y, w, h, b) => { r(x, y, w, h, b); r(x, y, w, 1, sh(b, 28)); r(x, y + h - 1, w, 1, sh(b, -32)); };
  Fm('sack49', 22, 18, (r, p, E) => { [[1, '#d9c08a', '#b89c62'], [11, '#cfb57c', '#a98d58']].forEach(([x, a, b], k) => { E(x + 5, 12, 6, 5.4, a); r(x + 1, 8, 9, 7, a); r(x + 1, 14, 9, 1, b); r(x + 2, k ? 3 : 4, 7, 5, a); r(x + 4, k ? 2 : 3, 3, 2, b); r(x + 3, 7, 5, 1, '#8a4a2a'); r(x + 4, 6, 1, 2, '#8a4a2a'); p(x + 2, 10, '#efdcae'); p(x + 3, 9, '#efdcae'); r(x + 4, 11, 1, 3, b); r(x + 7, 12, 1, 2, b); }); r(15, 1, 5, 3, '#e9c53a'); r(16, 0, 3, 1, '#f3d86a'); });
  Fm('gemuese49', 26, 22, (r, p, E) => { holz(r, 1, 13, 24, 8, '#b88450'); r(1, 16, 24, 1, '#7c552f'); r(12, 13, 1, 8, '#7c552f'); E(6, 11, 4.8, 4.2, '#6fb85a'); E(7, 10, 3.4, 2.8, '#8fd46d'); r(5, 9, 1, 3, '#4f9a3c'); E(17, 10.5, 5, 4.4, '#5aa84a'); E(18, 9.5, 3.4, 2.8, '#8fd46d'); r(16, 8, 1, 4, '#3f8a34');
    for (let i = 0; i < 4; i++) { r(11 + i * 3, 4 - (i % 2), 2, 5, '#4f9a3c'); r(11 + i * 3, 8 - (i % 2), 2, 3, '#f08a2a'); } r(21, 6, 4, 2, '#e8424a'); p(22, 6, '#ff9a9a'); });
  Fm('fisch49', 24, 16, (r, p, E) => { holz(r, 1, 6, 22, 9, '#a89070'); r(1, 10, 22, 1, '#7c6648'); E(12, 7, 10, 3, '#dff1f8'); E(8, 6, 3, 1.4, '#ffffff');
    [[3, 4, 1], [11, 3, 0], [17, 5, 1]].forEach(([x, y, f]) => { E(x + 3, y + 2, 3.6, 1.7, '#8fb0c4'); r(x, y + 1, 2, 2, '#6f90a4'); r(x - 1, y, 1, 4, '#6f90a4'); p(x + 5, y + 1, '#17393f'); r(x + 2, y + 2, 4, 1, '#d4e4ee'); }); p(2, 5, '#ffffff'); r(20, 1, 3, 4, '#ffd23f'); p(21, 2, '#ffffff'); });
  Fm('eimer49', 28, 24, (r, p, E) => { [[1, '#e8424a', '#ff9a9a', 'r'], [10, '#ffd23f', '#fff0a0', 's'], [19, '#a98ae0', '#d8c8ff', 'l']].forEach(([x, col, cl, t], k) => { r(x + 1, 14, 7, 8, '#8b98a5'); r(x + 1, 14, 7, 1, '#c4ced8'); r(x + 2, 15, 1, 6, '#b4bfca'); r(x + 1, 21, 7, 1, '#5f6b78');
      for (let i = 0; i < 5; i++) { const px = x + 1 + i * 1.6, py = 9 - (i % 3) * 2 - (k === 2 ? 4 : 0); r(Math.round(px) + 1, Math.round(py) + 2, 1, 12 - Math.round(py) + 2 > 0 ? 6 : 4, '#4f9a3c'); if (t === 'l') { r(Math.round(px), Math.round(py), 2, 5, col); p(Math.round(px), Math.round(py), cl); } else { E(px + 1, py + 1, 2, 2, col); p(Math.round(px), Math.round(py), cl); if (t === 's') p(Math.round(px + 1), Math.round(py + 1), '#7a4b2a'); } } }); });
  Fm('kaese49', 32, 26, (r, p, E) => { r(2, 9, 28, 3, '#c48a55'); r(2, 9, 28, 1, '#dba675'); for (let x = 2; x < 30; x += 4) { r(x, 12, 2, 2, '#c8432e'); r(x + 2, 12, 2, 2, '#fffaf0'); } r(3, 14, 26, 9, '#9a6438'); r(3, 14, 26, 1, '#7a4b29'); r(5, 23, 2, 2, '#6e4425'); r(25, 23, 2, 2, '#6e4425'); r(14, 16, 5, 5, '#e8d2a8'); r(15, 17, 3, 1, '#7a4b29');
    E(9, 6, 6, 3.2, '#e9b941'); r(3, 3, 12, 3, '#e9b941'); E(9, 3, 6, 2.2, '#f6d36b'); p(6, 4, '#c98a12'); p(11, 5, '#c98a12'); E(23, 7, 5, 2.6, '#f3d98a'); r(18, 4, 10, 3, '#f3d98a'); E(23, 4, 5, 2, '#fff0b0'); p(21, 5, '#c9a03a'); p(25, 4, '#c9a03a'); r(15, 6, 2, 1, '#d9a21a'); r(16, 5, 3, 2, '#e9b941'); });
  Fm('tafel49', 18, 28, (r, p, E) => { r(2, 26, 2, 2, '#6e4425'); r(14, 26, 2, 2, '#6e4425'); r(3, 10, 2, 17, '#8a5a34'); r(13, 10, 2, 17, '#8a5a34'); r(1, 2, 16, 16, '#8a5a34'); r(3, 4, 12, 12, '#2c3a34'); r(3, 4, 12, 1, '#3f5248'); E(9, 9, 2.8, 2.6, '#f6a23a'); r(9, 5, 1, 2, '#4f9a3c'); r(5, 13, 8, 1, '#f3ead2'); r(5, 15, 5, 1, '#c9d8c8'); r(4, 7, 1, 2, '#f3ead2'); r(13, 7, 1, 2, '#f3ead2'); r(2, 18, 14, 1, '#6e4425'); r(1, 18, 2, 8, '#7a4b29'); r(15, 18, 2, 8, '#7a4b29'); r(7, 19, 4, 7, '#8a5a34'); });
  Fm('korb49', 22, 16, (r, p, E) => { for (let i = 0; i < 4; i++) { r(4 + i * 4, 1 + (i % 2), 3, 10, i % 2 ? '#d99a52' : '#e0a85f'); p(4 + i * 4, 1 + (i % 2), '#f6d39a'); r(4 + i * 4, 4 + (i % 2), 3, 1, '#a86a32'); } r(2, 8, 18, 7, '#a8823a'); r(2, 8, 18, 1, '#d9b868'); for (let x = 2; x < 20; x += 3) { r(x, 9, 1, 5, '#7c5f22'); } r(2, 11, 18, 1, '#7c5f22'); r(3, 14, 16, 1, '#6e4f1c'); });
  Fm('wagen49', 40, 30, (r, p, E) => { r(4, 14, 30, 10, '#b88450'); r(4, 14, 30, 1, '#d9a56e'); for (let x = 4; x < 34; x += 6) r(x, 14, 1, 10, '#7c552f'); r(4, 23, 30, 1, '#6e4425'); r(32, 10, 6, 2, '#8a5a34'); r(34, 10, 2, 17, '#8a5a34'); r(37, 22, 2, 5, '#6e4425');
    E(10, 11, 5.4, 4.6, '#4f9a3c'); E(10, 10, 5.4, 4, '#3f8a34'); for (let i = 0; i < 4; i++) r(6 + i * 2, 7, 1, 7, '#8fd46d'); r(5, 5, 2, 1, '#b8e89a'); E(21, 11, 5, 4.4, '#f6c23e'); E(21, 10, 4, 3.4, '#ffe28a'); p(19, 8, '#ffffff'); E(28, 12, 3.6, 3.4, '#f08a2a'); p(27, 10, '#ffd27a');
    E(14, 25, 5, 5, '#6e4425'); E(14, 25, 4, 4, '#a86b3c'); E(14, 25, 1.4, 1.4, '#4a2c1e'); for (let a = 0; a < 6; a++) { const t = a * 1.0472; r(14 + Math.round(Math.cos(t) * 3), 25 + Math.round(Math.sin(t) * 3), 1, 1, '#6e4425'); } });
  Fm('fass49', 18, 20, (r, p, E) => { E(9, 6, 7, 3, '#4a5a2a'); E(9, 6, 5.6, 2.2, '#5a6a32'); for (let i = 0; i < 5; i++) E(5 + i * 2 + (i % 2), 5 + (i % 2), 1.4, 1.2, i % 2 ? '#2f3a1a' : '#7a8a3c'); r(2, 7, 14, 12, '#a86b3c'); r(2, 7, 14, 1, '#c98d55'); for (let x = 4; x < 16; x += 3) r(x, 8, 1, 11, '#7c552f'); r(2, 10, 14, 1, '#4a4a56'); r(2, 16, 14, 1, '#4a4a56'); r(2, 18, 14, 1, '#6e4425'); });
  /* Hänger: Ursprung oben in der Mitte, schaukeln leise */
  Fm('h_knoblauch', 10, 18, (r, p, E) => { r(4, 0, 2, 3, '#c9a03a'); r(5, 2, 1, 14, '#8a6a28'); [[3, 5], [6, 7], [3, 10], [6, 12], [4, 15]].forEach(([x, y]) => { E(x + 1, y, 2.6, 2.6, '#f3ead2'); r(x, y - 3, 2, 2, '#e6dcc0'); p(x - 1, y - 1, '#ffffff'); p(x + 1, y + 1, '#c9b48f'); }); });
  Fm('h_chili', 10, 20, (r, p, E) => { r(4, 0, 2, 2, '#4f9a3c'); r(5, 0, 1, 18, '#8a6a28'); [[2, 3, 7], [6, 5, 8], [2, 9, 8], [6, 11, 7]].forEach(([x, y, l], k) => { r(x, y, 2, l, k % 2 ? '#c8321e' : '#e03a2a'); r(x, y + l, 1, 1, k % 2 ? '#c8321e' : '#e03a2a'); r(x, y - 1, 2, 1, '#4f9a3c'); p(x, y + 1, '#ff8a7a'); }); });
  Fm('h_kraut', 10, 16, (r, p, E) => { r(4, 0, 2, 3, '#8a6a28'); r(3, 3, 4, 2, '#c9a03a'); E(5, 9, 3.4, 5, '#4f9a3c'); E(3, 10, 2, 4, '#62c370'); E(7, 10, 2, 4, '#3f8a34'); r(5, 6, 1, 8, '#8fd46d'); p(3, 11, '#a8e890'); });
  Fm('h_lavendel', 9, 16, (r, p, E) => { r(4, 0, 2, 3, '#8a6a28'); r(3, 3, 4, 1, '#c9a03a'); for (let i = 0; i < 4; i++) { r(1 + i * 2, 4, 1, 10 - (i % 2) * 2, '#a98ae0'); r(1 + i * 2, 4, 1, 3, '#c8b0f0'); r(1 + i * 2, 12 - (i % 2) * 2, 1, 2, '#4f7a9a'); } r(4, 5, 1, 9, '#7a5ab8'); });
  Fm('h_laterne', 12, 22, (r, p, E) => { r(5, 0, 2, 4, '#4a4a56'); r(4, 3, 4, 1, '#4a4a56'); r(2, 4, 8, 2, '#3a3a46'); r(3, 6, 6, 10, '#ffe28a'); r(4, 7, 4, 7, '#fff7c0'); r(3, 6, 1, 10, '#3a3a46'); r(8, 6, 1, 10, '#3a3a46'); r(5, 6, 1, 10, 'rgba(58,58,70,.55)'); r(2, 16, 8, 2, '#3a3a46'); r(4, 18, 4, 1, '#3a3a46'); p(5, 19, '#3a3a46'); }, '#2a2a34');
  Fm('h_schinken', 14, 24, (r, p, E) => { r(6, 0, 2, 4, '#8a6a28'); r(5, 3, 4, 2, '#e8e0d0'); E(7, 12, 5.6, 7, '#b84a3a'); E(7, 10, 4.2, 4.6, '#d9685a'); r(4, 6, 2, 8, '#e08070'); r(5, 18, 4, 4, '#8a3a2a'); r(6, 21, 2, 3, '#f3ead2'); r(3, 14, 8, 1, '#8a3a2a'); p(5, 9, '#f6a89a'); });
  Fm('h_brezel', 14, 16, (r, p, E) => { r(6, 0, 2, 4, '#8a6a28'); E(4, 9, 3, 3.4, '#c98a3f'); E(10, 9, 3, 3.4, '#c98a3f'); r(3, 11, 8, 3, '#c98a3f'); r(5, 7, 4, 2, '#d99a52'); r(3, 13, 8, 1, '#a86a32'); p(3, 7, '#fff4dc'); p(10, 7, '#fff4dc'); p(6, 12, '#fff4dc'); p(9, 12, '#fff4dc'); });
  return { canvas: c, frames: fr };
}
function registriere(scene) {
  const tx = scene && scene.textures; if (!tx || (tx.exists && tx.exists('m49'))) return;
  try { const a = atlas(), t = tx.addCanvas('m49', a.canvas); a.frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h)); } catch (e) { console.warn('m49', e); }
}
['register', 'registerRoomArt', 'u2Texturen'].forEach(n => { const alt = A[n]; if (alt) A[n] = function (scene) { const r = alt.apply(this, arguments); registriere(scene); return r; }; });

/* ---------- Bodendetails ---------- */
const BODEN = {
  m49_gasse(g, x, y, w, h) { for (let j = 0; j < h; j += 5) for (let i = 0; i < w; i += 6) { const k = hash(i, j, 4901), ox = Math.round(hash(i, j, 4902) * 2), oy = Math.round(hash(i, j, 4903) * 2), ww = 4 + Math.round(hash(i, j, 4904) * 2), col = k < .33 ? '#d9c7a3' : k < .66 ? '#cdb88f' : '#e4d5b4';
      if (i + ww >= w || j + 4 >= h) continue; const P = pen(g, x + i + ox, y + j + oy); P.r(0, 0, ww, 4, col); P.r(0, 3, ww, 1, 'rgba(70,45,20,.28)'); P.r(0, 0, ww, 1, 'rgba(255,255,255,.22)'); P.r(ww - 1, 0, 1, 4, 'rgba(70,45,20,.16)'); } },
  m49_teppich(g, x, y, w, h) { const P = pen(g, x, y); P.r(2, 2, w, h, 'rgba(50,25,10,.22)'); P.r(0, 0, w, h, '#7c2c22'); P.r(2, 2, w - 4, h - 4, '#e9d8b0'); P.r(4, 4, w - 8, h - 8, '#a8402a');
    for (let i = 8; i < w - 8; i += 8) for (let j = 8; j < h - 8; j += 8) { P.r(i, j + 2, 6, 2, '#e9b941'); P.r(i + 2, j, 2, 6, '#e9b941'); P.r(i + 2, j + 2, 2, 2, '#fff4dc'); } for (let i = 0; i < w; i += 4) { P.r(i, -2, 1, 2, '#e9d8b0'); P.r(i, h, 1, 2, '#e9d8b0'); } },
  m49_schatten(g, x, y, w, h) { const P = pen(g, x, y); P.r(0, 0, w, h, 'rgba(40,22,10,.13)'); P.r(0, 0, w, Math.round(h * .55), 'rgba(40,22,10,.12)'); for (let i = 0; i < w; i += 10) P.r(i, 0, 5, h, 'rgba(40,22,10,.07)'); P.r(0, h - 1, w, 1, 'rgba(40,22,10,.08)'); },
  m49_stroh(g, x, y, w, h) { for (let i = 0; i < w * h / 70; i++) { const px = Math.round(hash(i, 1, 4911) * (w - 6)), py = Math.round(hash(i, 2, 4912) * (h - 2)), l = 3 + Math.round(hash(i, 3, 4913) * 4), d = hash(i, 4, 4914) < .5; const P = pen(g, x + px, y + py); for (let k = 0; k < l; k++) P.p(k, d ? k % 2 : 0, hash(i, k, 4915) < .5 ? '#e0c068' : '#c8a448'); } },
  m49_frucht(g, x, y) { [[0, 1, '#f6a23a'], [9, 4, '#e8424a'], [4, 8, '#8fd46d']].forEach(([a, b, col]) => { ell(g, x + a + 2, y + b + 2, 2.4, 2.1, col); pen(g).p(x + a + 1, y + b + 1, '#ffffffaa'); ell(g, x + a + 2, y + b + 4.2, 2.6, 1, 'rgba(50,25,10,.25)'); }); pen(g, x, y).r(12, 1, 3, 1, '#4f9a3c'); }
};
const md = A.maleDetails; if (md) A.maleDetails = function (g, liste) { const eig = [], rest = []; (liste || []).forEach(d => (BODEN[d[0]] ? eig : rest).push(d)); const r = md.call(this, g, rest);
  eig.forEach(([k, x, y, w, h]) => { try { BODEN[k](g, Math.round(x * T), Math.round(y * T), Math.round((w || 1) * T), Math.round((h || 1) * T)); } catch (e) { console.warn('m49', k, e); } }); return r; };

/* ---------- Kunden (Aussehen aus vorhandenen Looks) ---------- */
const L = A.LOOKS; if (L && L.carmen && L.tomas && L.pedro) {
  L.m49_pilar = Object.assign({}, L.carmen, { sc: '#e9b941', scS: '#c98a12', shirt: '#d4603a', shirtS: '#a8402a', shirtL: '#f29b78', pants: '#3c4660', pantsS: '#2a3146', hair: '#6b4226', hairL: '#8a5a3a' });
  L.m49_julian = Object.assign({}, L.tomas, { shirt: '#5a7fb0', shirtS: '#3f5f8a', shirtL: '#8aa8d0' });
  L.m49_nico = Object.assign({}, L.pedro, { hair: '#c47a3a', hairL: '#e8a060', shirt: '#62c370', shirtS: '#3f9a4c', shirtL: '#9ae0a0', shoe: '#f6f2ea', shoeS: '#bdb5a6' });
}

/* ---------- Daten: Objekte, Bodendetails, Leben, Kunden ---------- */
const M = C.map, O = (k, x, y, extra) => Object.assign({ k, x, y }, extra || {});
const sprich = (name, x, y, seiten) => ({ talk: { name, at: [x, y + .7], r: 18, bubble: [x, y - 2.8], pages: seiten } });
C.objects.push(
  O('wagen49', 49.2, 25.4, sprich('Handkarren', 49.2, 25.4, ['Melonen, Zitronen, Kohl. Auf dem Karren steht mit Kreide: [[Hoy: fresco!]] Heute frisch.'])),
  O('sack49', 40.2, 26.4, sprich('Säcke', 40.2, 26.4, ['Mehl, Mandeln, Bohnen. Ein Sack hat ein Loch, und eine Spur aus [[harina]] führt zum Brotstand.'])),
  O('gemuese49', 47.8, 22.4, sprich('Gemüsekiste', 47.8, 22.4, ['[[Las zanahorias]] sind die Möhren, [[la col]] ist der Kohl. Alles knackig.'])),
  O('eimer49', 36.9, 17.6, sprich('Blumeneimer', 36.9, 17.6, ['Rosen, Sonnenblumen, Lavendel. [[Las flores]] duften bis zur Dorfmitte.'])),
  O('korb49', 41.9, 28.7, sprich('Brotkorb', 41.9, 28.7, ['Ein Korb mit [[panes]]. Eines fehlt, und in der Nähe sind Krümel.'])),
  O('fass49', 50.1, 22.2, sprich('Olivenfass', 50.1, 22.2, ['[[Las aceitunas]] schwimmen in Lake. Ein Zettel: „Nicht naschen!“ – Zu spät, ein Kern liegt daneben.'])),
  O('kaese49', 38.6, 24.2, sprich('Käsetisch', 38.6, 24.2, ['[[El queso]] heißt Käse. Ein Zettel am Tisch: „Gleich zurück!“ Die Waage klappert im Wind.'])),
  O('fisch49', 50.6, 28.4, sprich('Fischkiste', 50.6, 28.4, ['[[El pescado]] liegt auf Eis. Der Händler ist bestimmt nur kurz weg.'])),
  O('tafel49', 44.9, 21.6, sprich('Kreidetafel', 44.9, 21.6, ['Auf der Tafel steht: [[Hoy]] heißt heute. Darunter: eine gemalte Orange, ein Brot, eine Rose.']))
);
M.decals29 = (M.decals29 || []).concat([
  ['m49_gasse', 39, 20.4, 11, 4.2], ['m49_gasse', 42, 23.6, 4, 2.6], ['m49_gasse', 45.4, 28.2, 5, 1.8],
  ['m49_schatten', 39, 18.3, 4, 1.2], ['m49_schatten', 44.5, 18.3, 4, 1.2], ['m49_schatten', 41.75, 26.3, 4, 1.2],
  ['m49_teppich', 40.4, 19.6, 2.6, 1.3], ['m49_stroh', 39.4, 25.6, 2.4, 1], ['m49_stroh', 48.2, 24.4, 2, .8], ['m49_frucht', 43.4, 20.2], ['m49_frucht', 46.2, 27.4], ['m49_frucht', 40.8, 29.2]
]);
M.leben = M.leben || {}; M.leben.voegel = (M.leben.voegel || []).concat([[42.4, 22.8, 'taube'], [47.2, 24.4, 'taube'], [44.6, 29.6, 'taube'], [39.4, 21.6, 'taube']]);
const kunde = (id, name, look, x, y, pfad, speed, pause, seiten) => ({ id, name, look, x, y, dir: 'down', speed, pause, path: pfad, talk: { at: [x, y + 1], r: 22 }, pages: seiten });
(C.npcs || []).push(
  kunde('m49_pilar', 'Señora Pilar', 'm49_pilar', 43.5, 22.6, [[43.5, 22.6], [47.2, 22.6], [47.2, 24.4], [41.2, 24.4], [41.2, 22.6]], 14, 3200, ['[[¡Hola!]] Ich suche [[tomates]] für die Suppe. Die roten sehen gut aus.', 'Sag auf dem Markt am besten gleich: [[Un kilo, por favor.]] Ein Kilo, bitte. Das hört man hier ständig.', 'Die meisten Händler kommen heute später. Wir warten gern.']),
  kunde('m49_julian', 'Don Julián', 'm49_julian', 49.6, 21, [[49.6, 21], [49.6, 23.4], [46, 23.4], [46, 21]], 11, 4600, ['[[Buenos días!]] Auf dem Mercado kauft man frisch und trödelt dabei.', 'Mein Lieblingsstand ist der mit dem [[pan]]. Aber die Bäckerin ist heute noch nicht da.']),
  kunde('m49_nico', 'Nico', 'm49_nico', 42.4, 28.6, [[42.4, 28.6], [48.6, 28.6], [48.6, 20.9], [42.4, 20.9]], 26, 1400, ['Hihi! Ich zähle die Stände: [[uno]], [[dos]], [[tres]]!', 'Schnell, bevor die [[naranjas]] ausgehen!'])
);

/* ---------- Szene: Hänger schaukeln, Katze, Laternenglimmen ---------- */
const HANG = [  // [Stand-x, Stand-y, Frame, Stand-Pixel x, y (im 64×56-Bild)]
  [41, 18, 'h_knoblauch', 12], [41, 18, 'h_chili', 26], [41, 18, 'h_kraut', 38], [41, 18, 'h_laterne', 66],
  [46.5, 18, 'h_lavendel', 12], [46.5, 18, 'h_kraut', 26], [46.5, 18, 'h_lavendel', 40], [46.5, 18, 'h_laterne', 66],
  [43.75, 26, 'h_brezel', 11], [43.75, 26, 'h_schinken', 25], [43.75, 26, 'h_brezel', 39], [43.75, 26, 'h_laterne', 54]
];
const SZ = LX.Szenen, WS = SZ && SZ.WorldScene && SZ.WorldScene.prototype;
if (WS) {
  const cr = WS.create, up = WS.update;
  WS.create = function () { const r = cr.apply(this, arguments); V49.sicher('Mercado-Szene', () => {
    if (!this.textures.exists('m49')) registriere(this); const ruhig = LX.V46 && LX.V46.ruhig && LX.V46.ruhig(), laternen = [];
    HANG.forEach(([sx, sy, f, px], i) => { const x = Math.round(sx * T) - 32 + px, y = Math.round(sy * T) - 56 + 12, s = this.add.image(x, y, 'm49', f).setOrigin(0.5, 0).setDepth(Math.round(sy * T) - 21);
      if (!ruhig) this.tweens.add({ targets: s, angle: { from: -3.2 - (i % 3) * 0.6, to: 3.2 + (i % 2) }, duration: 1500 + (i * 211) % 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: (i * 137) % 700 }); if (f === 'h_laterne') laternen.push(s); });
    this.m49Glanz = laternen.map(s => { const g = this.add.ellipse(s.x, s.y + 14, 26, 18, 0xffd36b, 0).setDepth(s.depth + .5); g.setBlendMode(Phaser.BlendModes.ADD); return g; });
    if (LX.Tiere && V49.an('mercado')) V49.sicher('Katze', () => { const alt = this.tiereU3; LX.Tiere.bauen(this, { tiere: { katzen: [[43.2, 24.6]] } }); this.m49Tiere = true; if (alt && alt.length) this.tiereU3 = alt.concat(this.tiereU3); }); });
    return r; };
  WS.update = function (time, dt) { const r = up.apply(this, arguments); if (this.m49Tiere && LX.Tiere) V49.sicher('Tiere', () => LX.Tiere.update(this, time, dt));
    if (this.m49Glanz) { const w = LX.V48 && LX.V48.tageszeit ? LX.V48.sicher('Zeit', () => LX.V48.tageszeit(), 'tag') : 'tag', nachts = (w === 'abend' || w === 'nacht') && (!LX.Welt48 || LX.Welt48.an()); this.m49Glanz.forEach((g, i) => g.setAlpha(nachts ? .26 + .05 * Math.sin(time / 380 + i * 2) : .0)); }
    return r; };
}
})();
