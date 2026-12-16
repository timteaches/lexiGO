/* =====================================================================
   lexiGÓ 4.5 · Eingänge statt Portale
   Überschreibt die Zeichnungen von LX.Art.gate / gateOpen (Tore in Villapalabra und im Park), tuerLeuchtend (Tür im Zwischenraum)
   und durchgang (Pforte am Parkeingang). Gleiche Bildmaße und Bildnummern wie vorher, deshalb ändert sich an Kollision, Logik
   und Animation nichts. Schalter: #aus-eingaenge (dann bleiben die alten Zeichnungen).
     UNIDAD 1  Torhaus mit Holztür (führt ins Haus ¡Acércate!)       UNIDAD 2  Dorftor mit Holztor, dahinter der Weg
     PARQUE    Parktor mit Eisengitter und Hecke                      Tür      normale Holztür, offen mit Tageslicht dahinter
     Pforte    Steinbogen in der Hecke mit Holztor, offen: Blick in die Stube
   ===================================================================== */
(function () {
if (!window.LX || !LX.Art || !LX.Art.gate) return;
if (/aus-eingaenge/.test((location.hash || '') + (location.search || ''))) return;
const A = LX.Art, { cv, pen, outline, ell, hash } = A, sh = (h, a) => A.shade(h, a), rng = A.rng || (seed => { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); });
const KONT = '#4a3a2c';

const lin = (p, x0, y0, x1, y1, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) p(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), col); };
// Putzwand mit leichtem Rauschen
function putz(g, o, x, y, w, h, base, seed) { const { p } = pen(g, o, 0); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = hash(x + i, y + j, seed || 4); p(x + i, y + j, n < 0.08 ? sh(base, -9) : n > 0.94 ? sh(base, 7) : base); } }
// Steinlagen
function steine(g, o, x, y, w, h, base) { const { r } = pen(g, o, 0); r(x, y, w, h, base); for (let j = 0; j < h; j += 4) { r(x, y + j, w, 1, sh(base, -22)); for (let i = ((j >> 2) & 1) * 4; i < w; i += 8) r(x + i, y + j, 1, 4, sh(base, -18)); } r(x, y, w, 1, sh(base, 14)); }
function ziegel(g, o, x0, x1, ytop, ybot, steil, col) { const { r } = pen(g, o, 0), H = ybot - ytop;   // Walmdach: unten breit, oben schmal
  for (let i = 0; i < H; i++) { const y = ybot - i, ins = Math.floor(i * steil), row = i >> 1, c = row % 2 ? col : sh(col, -10);
    r(x0 + ins, y, Math.max(2, x1 - x0 - ins * 2), 1, c); for (let k = x0 + ins + ((row & 1) ? 2 : 0); k < x1 - ins; k += 4) r(k, y, 1, 1, sh(col, 18)); }
  r(x0 + Math.floor(H * steil), ytop, Math.max(2, x1 - x0 - Math.floor(H * steil) * 2), 1, sh(col, -34)); }

/* ---------- Torhaus (Unidad 1) ---------- */
function haus(g, o, f, label, offen) {
  const { r, p } = pen(g, o, 0);
  putz(g, o, 0, 15, 64, 49, '#f0e6cf', 4); r(50, 15, 14, 49, '#e0d4b8'); r(0, 15, 64, 1, '#c8ba98');
  steine(g, o, 0, 55, 64, 9, '#b6a78c');
  ziegel(g, o, 0, 63, 0, 15, 1.45, '#c4603a'); r(0, 16, 64, 2, '#8a4a30'); r(0, 18, 64, 1, 'rgba(0,0,0,0)');
  // Schild
  r(10, 19, 44, 9, '#9c6a40'); r(10, 19, 44, 1, '#c08a58'); r(10, 27, 44, 1, '#5e3b22'); r(10, 19, 1, 9, '#7a4b29'); r(53, 19, 1, 9, '#7a4b29'); p(13, 18, '#3a2a22'); p(50, 18, '#3a2a22');
  A.drawText(g, label, o + 10 + Math.floor((44 - A.textWidth(label)) / 2), 21, '#fff1cf');
  // Fenster links und rechts (blaue Läden, Blumenkasten)
  [[3, '#4a7fb8'], [52, '#4a7fb8']].forEach(([x, lad]) => { r(x, 34, 10, 14, '#5e3b22'); r(x + 1, 35, 8, 12, '#8fd0f0'); r(x + 1, 35, 3, 12, '#c8ecfa'); r(x + 4, 35, 1, 12, '#5e3b22'); r(x + 1, 40, 8, 1, '#5e3b22'); r(x - 3, 34, 3, 14, lad); r(x + 10, 34, 3, 14, lad); r(x - 3, 34, 1, 14, sh(lad, 20));
    r(x - 1, 48, 12, 3, '#9e6a3a'); [[0, '#e8424a'], [2, '#f0b53c'], [4, '#ff8fb1'], [6, '#e8424a'], [8, '#f0b53c']].forEach(([dx, c], i) => { r(x + dx, 46 - (i % 2), 2, 2, c); r(x + dx, 48, 2, 1, '#3f9a44'); }); });
  // Türrahmen
  r(15, 29, 34, 3, '#6e4425'); r(15, 29, 34, 1, '#a07040'); r(15, 32, 3, 30, '#6e4425'); r(46, 32, 3, 30, '#5e3b22'); r(15, 32, 1, 30, '#a07040');
  if (offen) {
    // Stube: dunkel, warm, Licht fällt auf den Boden
    for (let y = 32; y < 62; y++) { const t = (y - 32) / 30; r(18, y, 28, 1, t < 0.55 ? '#3a2820' : t < 0.8 ? '#5a3a28' : '#8a5a34'); }
    r(18, 56, 28, 6, '#a8743c'); for (let x = 19; x < 46; x += 5) r(x, 56, 1, 6, '#7a4b29');
    const w = 8 + Math.round(Math.sin(f * 1.6) * 2); for (let y = 52; y < 62; y++) { const k = (y - 52) / 10, ww = w + Math.round(k * 10); r(32 - ww, y, ww * 2, 1, k < 0.4 ? '#ffe9a8' : '#ffd070'); }
    r(30, 34, 5, 7, '#fff3c0'); r(31, 35, 3, 5, '#ffe08a'); r(29, 33, 7, 1, '#3a2a22'); r(32, 41, 1, 4, '#3a2a22');                      // Lampe an der Decke
    ell(g, 32, 46, 13, 11, f % 2 ? '#ffcf70' : '#ffd890', o, 0); ell(g, 32, 46, 8, 8, '#2a1c16', o, 0); r(18, 32, 28, 12, '#3a2820'); r(18, 44, 28, 12, '#4a3224');
    for (let y = 32; y < 62; y++) { const t = (y - 32) / 30; for (let x = 18; x < 46; x++) { const d = Math.abs(x - 32) / 14; if (t > 0.35 && d < 1 - t * 0.2) p(x, y, hash(x, y + f, 5) < 0.1 ? '#ffe9a8' : (t < 0.7 ? '#6a4630' : '#a8743c')); } }
    r(18, 56, 28, 6, '#a8743c'); for (let x = 19; x < 46; x += 5) r(x, 56, 1, 6, '#7a4b29'); for (let y = 52; y < 62; y++) { const k = (y - 52) / 10, ww = w + Math.round(k * 10); r(32 - Math.min(ww, 13), y, Math.min(ww, 13) * 2, 1, k < 0.4 ? '#ffe9a8' : '#ffd070'); }
    // offener Türflügel links (nach innen aufgeschwungen)
    r(18, 32, 6, 30, '#8a5a34'); r(18, 32, 1, 30, '#b07a4c'); r(23, 33, 1, 29, '#5e3b22'); r(19, 38, 4, 6, '#6e4425'); r(19, 48, 4, 6, '#6e4425'); r(18, 36, 2, 1, '#2a2a30'); r(18, 56, 2, 1, '#2a2a30'); p(22, 47, '#e8c46a');
  } else {
    r(18, 32, 28, 30, '#8a5a34'); for (let x = 18; x < 46; x += 5) { r(x, 32, 1, 30, '#5e3b22'); r(x + 1, 32, 1, 30, '#a07040'); } r(18, 38, 28, 2, '#2a2a30'); r(18, 54, 28, 2, '#2a2a30'); ell(g, 41, 47, 2, 2, '#e8c46a', o, 0); r(30, 32, 2, 30, '#3a2418');
  }
  r(15, 62, 34, 2, '#cfc3a6'); r(15, 62, 34, 1, '#e4dac0');
  // Laterne am Türrahmen
  r(49, 34, 1, 5, '#3a2a22'); r(50, 34, 3, 1, '#3a2a22'); r(49, 38, 4, 6, f % 2 ? '#ffe39a' : '#ffd070'); r(50, 39, 2, 4, '#fff6d0'); r(49, 38, 4, 1, '#3a2a22'); r(49, 44, 4, 1, '#3a2a22');
  // Töpfe mit Pflanzen am Fuß
  [[1, 56, 1], [56, 56, 0]].forEach(([x, y, k]) => { r(x, y + 2, 7, 6, '#c4603a'); r(x - 1, y + 1, 9, 2, '#d9774e'); r(x, y + 7, 7, 1, '#a8452a'); ell(g, x + 3, y - 1, 4, 3, '#4f9a3c', o, 0); [[0, -2], [3, -3], [5, -1]].forEach(([dx, dy], i) => p(x + dx + 1, y + dy, k ? '#ff8fb1' : '#f0b53c')); });
}

/* ---------- Dorftor / Parktor ---------- */
function tor(g, o, f, label, offen, eisen) {
  const { r, p } = pen(g, o, 0), R = rng(11 + f * 0), stein = eisen ? '#cfc9bb' : '#e8dfc8';
  // Hintergrund im Durchgang
  if (offen) {
    for (let y = 29; y < 63; y++) { const t = (y - 29) / 34; r(15, y, 34, 1, t < 0.25 ? '#3f7d3a' : t < 0.4 ? '#5aa84a' : '#7ac85e'); }
    for (let k = 0; k < 10; k++) { ell(g, 18 + k * 3.4, 33 + (k % 3), 3.4, 3.2, k % 2 ? '#4f9a44' : '#3f7d3a', o, 0); }
    for (let y = 40; y < 63; y++) { const t = (y - 40) / 23, half = 3 + t * 14; r(Math.round(32 - half), y, Math.round(half * 2), 1, y % 5 ? '#dcc08a' : '#cba96e'); r(Math.round(32 - half), y, 1, 1, '#b48e56'); r(Math.round(32 + half) - 1, y, 1, 1, '#b48e56'); }
    const Rf = rng(30); for (let k = 0; k < 8; k++) { const x = 17 + Math.floor(Rf() * 30), y = 34 + Math.floor(Rf() * 26); if (hash(k, f, 8) < 0.5) p(x, y, '#fff3b0'); }
    const bx = 20 + ((f * 7 + 3) % 26), by = 44 + Math.round(Math.sin(f * 1.4) * 3); p(bx, by, '#ffd23f'); p(bx + 1, by - 1, '#ffd23f'); p(bx - 1, by - 1, '#ffe98a');
  } else r(15, 29, 34, 34, '#4a3a2c');
  // Pfeiler
  [[0], [49]].forEach(([x]) => { steine(g, o, x, 14, 15, 49, stein); r(x + 11, 14, 4, 49, sh(stein, -14)); r(x - 0, 9, 15, 5, sh(stein, -10)); r(x, 9, 15, 1, sh(stein, 20)); r(x + 1, 13, 13, 1, sh(stein, -34)); ell(g, x + 7, 7, 3.4, 3.2, stein, o, 0); r(x + 5, 5, 2, 2, sh(stein, 24)); });
  // Efeu
  for (let k = 0; k < 14; k++) { const x = (k % 2 ? 1 : 52) + Math.floor(hash(k, 1, 33) * 9), y = 16 + Math.floor(hash(k, 2, 33) * 40); r(x, y, 2, 2, hash(k, 3, 33) < 0.5 ? '#3f8a3a' : '#5aaa4a'); }
  // Querbalken
  r(0, 14, 64, 5, '#6e4425'); r(0, 14, 64, 1, '#a87a48'); r(0, 18, 64, 1, '#3a2418'); for (let x = 3; x < 64; x += 9) r(x, 15, 5, 1, '#5e3b22');
  // Schild an Ketten
  p(16, 19, '#2a2a30'); p(16, 20, '#2a2a30'); p(47, 19, '#2a2a30'); p(47, 20, '#2a2a30');
  const sc = eisen ? '#3f7a52' : '#9c6a40'; r(11, 20, 42, 9, sc); r(11, 20, 42, 1, sh(sc, 26)); r(11, 28, 42, 1, sh(sc, -34)); r(11, 20, 1, 9, sh(sc, -20)); r(52, 20, 1, 9, sh(sc, -20));
  A.drawText(g, label, o + 11 + Math.floor((42 - A.textWidth(label)) / 2), 22, '#fff1cf');
  // Torflügel
  const flg = (x0, w, gespiegelt) => { if (eisen) { r(x0, 30, w, 32, 'rgba(0,0,0,0)'); for (let x = x0; x < x0 + w; x += 3) { r(x, 30, 1, 32, '#3b3d4a'); r(x, 28, 1, 3, '#6a6e7a'); } r(x0, 34, w, 1, '#3b3d4a'); r(x0, 58, w, 1, '#3b3d4a'); }
    else { r(x0, 30, w, 32, '#8a5a34'); for (let x = x0; x < x0 + w; x += 4) { r(x, 30, 1, 32, '#5e3b22'); r(x + 1, 30, 1, 32, '#a07040'); } r(x0, 36, w, 2, '#5e3b22'); r(x0, 55, w, 2, '#5e3b22'); lin(p, x0 + 1, 55, x0 + w - 2, 38, '#7a4b29'); } };
  if (offen) { flg(15, 4); flg(45, 4); r(15, 30, 4, 1, '#6e4425'); r(45, 30, 4, 1, '#6e4425'); }
  else { flg(15, 17); flg(32, 17); if (!eisen) { r(31, 30, 2, 32, '#3a2418'); } else { r(31, 30, 2, 32, '#2a2a30'); }
    ell(g, 28, 47, 2, 2, '#c9a03a', o, 0); ell(g, 36, 47, 2, 2, '#c9a03a', o, 0); r(30, 46, 4, 5, '#e8c46a'); r(30, 46, 4, 1, '#fff0a0'); r(31, 44, 2, 2, '#9aa0ac'); }
  r(15, 62, 34, 2, '#cfc3a6'); r(15, 62, 34, 1, '#e4dac0');
  // Töpfe am Fuß
  [[1, 0], [57, 1]].forEach(([x, k]) => { r(x, 58, 6, 5, '#c4603a'); r(x - 1, 57, 8, 2, '#d9774e'); ell(g, x + 3, 55, 4, 3, '#4f9a3c', o, 0); [[1, 54], [3, 52], [5, 55]].forEach(([dx, y], i) => p(x + dx - 1, y, k ? '#ff8fb1' : '#e8424a')); });
  if (eisen) { for (let k = 0; k < 6; k++) ell(g, 4 + k * 3, 60, 3.4, 3, k % 2 ? '#3f8a3a' : '#2f7a34', o, 0); for (let k = 0; k < 6; k++) ell(g, 52 + k * 2.6, 60, 3.2, 3, k % 2 ? '#3f8a3a' : '#2f7a34', o, 0); }
}

const gate0 = A.gate, gateOpen0 = A.gateOpen;
const art = label => /1/.test(label) ? 'haus' : /PARQUE/i.test(label) ? 'park' : 'dorf';
function bauen(label, offen) {
  const { c, g } = cv(256, 64), a = art(label);
  for (let f = 0; f < 4; f++) { const o = f * 64; if (a === 'haus') haus(g, o, f, label, offen); else tor(g, o, f, label, offen, a === 'park'); outline(g, o, 0, 64, 64, KONT); }
  return c;
}
A.gate = function (label) { try { return bauen(label, false); } catch (e) { console.warn('Tor', e); return gate0(label); } };
A.gateOpen = function (label) { try { return bauen(label, true); } catch (e) { console.warn('Tor offen', e); return gateOpen0(label); } };

/* ---------- Tür im Zwischenraum (32×48; Bild 0 zu, 1–3 offen) ---------- */
const tuer0 = A.tuerLeuchtend, durch0 = A.durchgang;
A.tuerLeuchtend = function () {
  try {
    const { c, g } = cv(128, 48);
    for (let f = 0; f < 4; f++) {
      const o = f * 32, { r, p } = pen(g, o, 0), lit = f > 0;
      r(1, 6, 30, 42, '#5e3a20'); ell(g, 16, 10, 13, 7, '#5e3a20', o, 0);
      if (lit) {
        // Blick nach draußen: Himmel, Hecke, Weg – das Licht schwankt leicht
        for (let y = 6; y < 47; y++) for (let x = 5; x < 27; x++) { const dx = (x - 16) / 11, dy = Math.max(0, 11 - y) / 6; if (y < 11 && dx * dx + dy * dy > 1) continue;
          const t = (y - 6) / 41; p(x, y, t < 0.42 ? (t < 0.2 ? '#9fd8f4' : '#c4e8f8') : t < 0.62 ? (hash(x, y, 71) < 0.3 ? '#3f8a3a' : '#4f9a44') : (hash(x, y, 72) < 0.18 ? '#cfae74' : '#dcc08a')); }
        const R = rng(80 + f); ell(g, 21, 15 + (f === 2 ? 1 : 0), 4, 3, '#ffffff', o, 0); for (let k = 0; k < 5; k++) { const x = 7 + Math.floor(R() * 18), y = 28 + Math.floor(R() * 8); p(x, y, '#7ac85e'); }
        const sw = 10 + (f === 2 ? 2 : f === 3 ? 1 : 0); for (let y = 38; y < 47; y++) { const k = (y - 38) / 9; r(16 - Math.round((sw + k * 4) / 2), y, sw + Math.round(k * 4), 1, 'rgba(255,248,200,0.35)'); }
        // aufgeschwungener Türflügel links
        r(5, 8, 5, 39, '#8a5a34'); r(5, 8, 1, 39, '#b07a4c'); r(9, 9, 1, 38, '#5e3b22'); r(6, 14, 3, 9, '#6e4425'); r(6, 30, 3, 9, '#6e4425'); r(5, 15, 2, 1, '#2a2a30'); r(5, 40, 2, 1, '#2a2a30'); p(8, 28, '#e8c46a');
      } else {
        r(3, 8, 26, 40, '#8a5a34'); ell(g, 16, 11, 11, 6, '#8a5a34', o, 0);
        for (let x = 4; x < 28; x += 4) { r(x, 8, 1, 40, '#5e3b22'); r(x + 1, 8, 1, 40, '#a07040'); } r(3, 16, 26, 2, '#2a2a30'); r(3, 38, 26, 2, '#2a2a30'); ell(g, 24, 30, 2, 2, '#e8c46a', o, 0); r(15, 8, 2, 40, '#3a2418'); r(21, 28, 6, 1, '#2a2a30');
      }
      r(1, 46, 30, 2, '#2a1a10');
      [[0, 6], [28, 6]].forEach(([x, y]) => { r(x, y, 4, 40, '#8a5a34'); r(x, y, 1, 40, '#b07a4c'); for (let k = 0; k < 4; k++) { r(x, y + 6 + k * 9, 4, 4, k % 2 ? '#2d63b3' : '#e8f6ff'); p(x + 1, y + 7 + k * 9, '#ffd23f'); } });
      r(8, 0, 16, 4, '#8a5a34'); r(9, 1, 14, 2, '#6b6050'); r(10, 1, 12, 1, '#a89878');
      outline(g, o, 0, 32, 48, '#2b1d1f');
    }
    return c;
  } catch (e) { console.warn('Tür', e); return tuer0(); }
};

/* ---------- Pforte am Parkeingang (64×48; Bild 0 zu, 1–2 offen) ---------- */
A.durchgang = function () {
  try {
    const { c, g } = cv(192, 48);
    for (let f = 0; f < 3; f++) {
      const o = f * 64, { r, p } = pen(g, o, 0), lit = f > 0;
      ell(g, 32, 30, 31, 20, '#3f7d3a', o, 0); ell(g, 30, 27, 27, 15, '#4f9a44', o, 0); for (let k = 0; k < 40; k++) p(4 + Math.floor(hash(k, f, 61) * 56), 12 + Math.floor(hash(k, 3, 61) * 30), '#6fbd5a');
      r(14, 12, 36, 36, '#9b9184'); ell(g, 32, 13, 18, 9, '#9b9184', o, 0);
      for (let y = 14; y < 48; y += 6) for (let x = 14 + ((y / 6) % 2) * 4; x < 50; x += 8) { r(x, y, 7, 5, '#b4aa9b'); r(x, y, 7, 1, '#c9c0b2'); }
      ell(g, 32, 18, 11, 8, '#2a1c16', o, 0); r(21, 18, 22, 30, '#2a1c16');
      if (lit) {
        for (let y = 12; y < 48; y++) for (let x = 22; x < 43; x++) { const dx = (x - 32) / 10, inArch = y > 18 || dx * dx + ((18 - y) / 7) ** 2 <= 1; if (!inArch) continue; const t = (y - 12) / 36;
          p(x, y, t < 0.55 ? (f === 2 ? '#4a3224' : '#3a2820') : t < 0.8 ? '#6a4630' : '#a8743c'); }
        r(22, 41, 21, 7, '#a8743c'); for (let x = 24; x < 43; x += 5) r(x, 41, 1, 7, '#7a4b29'); const w = 4 + (f === 2 ? 2 : 0); for (let y = 38; y < 48; y++) { const k = (y - 38) / 10; r(32 - w - Math.round(k * 4), y, (w + Math.round(k * 4)) * 2, 1, k < 0.4 ? '#ffe9a8' : '#ffd070'); }
        r(24, 20, 6, 20, '#8a5a34'); r(24, 20, 1, 20, '#b07a4c'); r(29, 21, 1, 19, '#5e3b22'); r(25, 25, 4, 5, '#6e4425'); r(24, 24, 2, 1, '#2a2a30'); r(24, 36, 2, 1, '#2a2a30'); r(31, 22, 4, 5, '#ffe39a'); p(30, 21, '#3a2a22');
      } else {
        for (let x = 22; x < 43; x += 4) { r(x, 18, 3, 30, '#8a5a34'); r(x + 3, 18, 1, 30, '#5e3b22'); r(x, 18, 1, 30, '#a07040'); } ell(g, 32, 18, 11, 8, '#8a5a34', o, 0); r(21, 28, 22, 2, '#2a2a30'); r(21, 40, 22, 2, '#2a2a30'); ell(g, 38, 35, 2, 2, '#e8c46a', o, 0); r(31, 12, 2, 36, '#3a2418');
      }
      outline(g, o, 0, 64, 48, '#2b2a2c');
    }
    return c;
  } catch (e) { console.warn('Pforte', e); return durch0(); }
};
})();
