/* =====================================================================
   lexiGÓ 4.1 · Granja und Campolindo: neue Außenobjekte (Atlas „u3gr“), Bahnhof Campolindo, Kirche, Marktstände, Bodendetails
   Nur Zeichnungen und Objekttypen (LX.TYPES_EXTRA). Gezeichnet wird erst beim ersten Betreten von Unidad 3 (A.u3Texturen).
   Leben und Tiere: js/granja-41c.js. Räume: js/granja-41b.js.
   ===================================================================== */
(function () {
if (!window.LX || !LX.Art || !LX.Art.cv) return;
const A = LX.Art, { cv, pen, outline, ell, hash } = A, sh = (h, a) => A.shade(h, a), OUT = '#3a2620';
const AUS = (LX.U2 && LX.U2.ausAdresse) || /aus-u3/.test((location.hash || '') + (location.search || ''));
const Gr = LX.Gr = LX.Gr || {};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- kleine Zeichenhilfen ---------- */
const lin = (r, x0, y0, x1, y1, col) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) r(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1, col); };
const holz = (r, x, y, w, h, b) => { r(x, y, w, h, b); r(x, y, w, 1, sh(b, 26)); if (h > 2) r(x, y + h - 1, w, 1, sh(b, -30)); };
const streu = (p, x0, y0, w, h, n, seed, cols) => { for (let k = 0; k < n; k++) p(x0 + Math.floor(hash(k, seed, 301) * w), y0 + Math.floor(hash(k, seed, 302) * h), cols[Math.floor(hash(k, seed, 303) * cols.length)]); };
const laub = (E, p, cx, cy, rx, ry, seed, cols) => { cols = cols || ['#2f6a2c', '#4f9a44', '#7ac85e', '#9ad870']; E(cx, cy, rx, ry, cols[0]); E(cx - 1, cy - 1, rx * 0.85, ry * 0.8, cols[1]); for (let k = 0; k < rx * ry * 0.5; k++) { const a = hash(k, seed, 311) * 6.28, d = Math.sqrt(hash(k, seed, 312)); p(Math.round(cx + Math.cos(a) * rx * d * 0.9 - rx * 0.15), Math.round(cy + Math.sin(a) * ry * d * 0.9 - ry * 0.2), hash(k, seed, 313) < 0.55 ? cols[2] : cols[3]); } };

/* ---------- Objekttypen ---------- */
const MG = (frame, coll, extra) => Object.assign({ tex: 'u3gr', frame, coll }, extra || {});
const MGA = (names, every, coll, extra) => Object.assign({ tex: 'u3gr', frame: names[0], frames: names.length, names, every, coll }, extra || {});
LX.TYPES_EXTRA = LX.TYPES_EXTRA || {};
Object.assign(LX.TYPES_EXTRA, {
  u3laube: MG('laube', [[-33, -4, 5, 4], [28, -4, 5, 4], [-14, -8, 28, 7]], { sw: 40 }), u3holzstapel: MG('holzstapel', [-16, -9, 32, 8], { sw: 17 }), u3schubkarre: MG('schubkarre', [-12, -6, 24, 5], { sw: 13 }),
  u3milchstand: MG('milchstand', [-20, -9, 40, 8], { sw: 22 }), u3silo: MG('silo', [-11, -8, 22, 7], { sw: 14 }), u3taubenschlag: MG('taubenschlag', [-3, -3, 6, 2], { sw: 8 }),
  u3bohnen: MG('bohnen', [-12, -4, 24, 3], { sw: 15 }), u3tomaten2: MG('tomaten2', [-14, -4, 28, 3], { sw: 16 }), u3kohl: MG('kohl', null, { sw: 0 }), u3kuerbisse: MG('kuerbisse', [-10, -5, 20, 4], { sw: 12 }),
  u3apfelbaum: MG('apfelbaum', [-5, -4, 10, 3], { sw: 22 }), u3steg: MG('steg', null, { flach: true }), u3entenhaus: MG('entenhaus', [-9, -6, 18, 5], { sw: 10 }),
  u3zwerg: MG('zwerg', [-3, -3, 6, 2], { sw: 5 }), u3heuwagen: MG('heuwagen', [-22, -10, 44, 9], { sw: 26 }), u3pflug: MG('pflug', [-13, -6, 26, 5], { sw: 14 }),
  u3topfreihe: MG('topfreihe', [-17, -5, 34, 4], { sw: 18 }), u3mauer1: MG('mauer1', [-24, -8, 48, 7], { sw: 0 }), u3mauer2: MG('mauer2', [-48, -8, 96, 7], { sw: 0 }),
  u3heuhaufen: MG('heuhaufen', [-13, -8, 26, 7], { sw: 16 }), u3ziegenhaus: MG('ziegenhaus', [-18, -9, 36, 8], { sw: 20 }), u3kapelle: MGA(['kap0', 'kap1'], 260, [-9, -6, 18, 5], { sw: 11 }),
  u3sb2: MGA(['sb2_0', 'sb2_1'], 1300, [-2, -2, 4, 2], { sw: 5 }), u3weizen: MGA(['we0', 'we1'], 900, null, { sw: 0 }), u3futtertrog: MG('futtertrog', [-17, -6, 34, 5], { sw: 18 }),
  u3stand0: MG('stand0', [-18, -9, 36, 8], { sw: 22 }), u3stand1: MG('stand1', [-18, -9, 36, 8], { sw: 22 }), u3stand2: MG('stand2', [-18, -9, 36, 8], { sw: 22 }),
  u3kirche: MG('kirche', [-44, -26, 88, 25], { sw: 60 }), u3domino: MGA(['dom0', 'dom1', 'dom0', 'dom2'], 700, [-12, -8, 24, 7], { sw: 14 }),
  u3tafel: MG('tafel', [-5, -3, 10, 2], { sw: 6 }), u3kuebel: MG('kuebel', [-7, -5, 14, 4], { sw: 8 }), u3gartenbank: MG('gartenbank', [-13, -5, 26, 4], { sw: 14 }),
  u3hahnschild: MGA(['hahn0', 'hahn1', 'hahn2', 'hahn1'], 800, null, { sw: 0 })
});

/* ---------- Atlas ---------- */
function atlas() {
  const W = 512, { c, g } = cv(W, 600), frames = []; let cx = 0, cy = 0, rowH = 0;
  const F = (n, w, h, fn, ol = OUT) => { if (cx + w > W) { cx = 0; cy += rowH + 1; rowH = 0; } const x = cx, y = cy, P = pen(g, x, y), E = (ex, ey, rx, ry, col) => ell(g, ex, ey, rx, ry, col, x, y);
    fn(P.r, P.p, E, x, y); if (ol) outline(g, x, y, w, h, ol); frames.push([n, x, y, w, h]); cx += w + 1; rowH = Math.max(rowH, h); };

  /* Weinlaube mit Tisch, Karotuch und Stühlen */
  F('laube', 78, 58, (r, p, E) => {
    for (let i = 0; i < 78; i++) for (let j = 40; j < 58; j++) if (hash(i, j, 321) < 0.18) p(i, j, 'rgba(60,40,20,0.15)');
    [[3, 2], [71, 2]].forEach(([x]) => { holz(r, x, 9, 4, 47, '#8a5a34'); r(x, 9, 1, 47, '#b8803f'); r(x + 3, 9, 1, 47, '#5e3a20'); r(x - 1, 53, 6, 3, '#6e4425'); });
    holz(r, 0, 6, 78, 4, '#7a4b29'); for (let x = 3; x < 76; x += 9) { holz(r, x, 2, 3, 7, '#9a6438'); } r(0, 10, 78, 1, '#4a2e18');
    for (let k = 0; k < 24; k++) laub(E, p, 4 + k * 3.1, 7 + (k % 3), 5, 4, k, ['#2f6a2c', '#437a3f', '#6aa04c', '#9ac45e']);
    for (let k = 0; k < 7; k++) { const x = 9 + k * 10 + (k % 2) * 3, y = 12 + (k % 3) * 2; E(x, y, 2, 2.6, '#5a2a78'); E(x - 1, y + 3, 2, 2.4, '#7a3a98'); E(x, y + 5, 1.6, 2, '#5a2a78'); p(x - 1, y - 1, '#b080d0'); p(x - 2, y + 2, '#c090e0'); }
    r(38, 10, 1, 6, '#2a2a30'); r(35, 16, 7, 2, '#2a2a30'); r(36, 18, 5, 6, '#ffe9a0'); r(36, 18, 2, 6, '#fff7d0'); r(35, 24, 7, 1, '#2a2a30');
    // Tisch: runde Platte mit rot-weißem Tuch, Krug, Brot, Gläser
    r(37, 44, 4, 11, '#6e4425'); r(33, 54, 12, 2, '#5e3a20'); E(39, 42, 17, 6, '#a8392c'); E(39, 41, 16, 5, '#e8e0cc');
    for (let i = -14; i < 15; i += 4) for (let j = -4; j < 5; j += 2) if ((((i + 14) / 4 | 0) + (j + 4) / 2) % 2 === 0) { const dx = i / 15, dy = j / 5; if (dx * dx + dy * dy < 0.8) r(39 + i, 41 + j, 4, 2, '#c8432e'); }
    r(29, 36, 5, 7, '#2d63b3'); r(29, 36, 2, 7, '#5a86d8'); r(30, 34, 3, 2, '#2d63b3'); r(34, 37, 2, 3, '#2d63b3'); E(44, 40, 4, 2.4, '#e0b060'); E(44, 39, 3, 1.6, '#f0cc84'); r(47, 36, 3, 5, '#cfe8ef'); r(47, 36, 1, 5, '#ffffff'); r(51, 38, 3, 4, '#cfe8ef');
    p(41, 37, '#c8243a'); p(42, 37, '#c8243a'); p(41, 36, '#3f8a3a');
    // Stühle mit Binsensitz
    [[8, 1], [58, 0]].forEach(([x, f]) => { holz(r, x + 2, 24, 3, 22, '#9a6438'); holz(r, x + 13, 24, 3, 22, '#9a6438'); holz(r, x + 2, 26, 14, 3, '#b8803f'); r(x + 4, 31, 10, 1, '#b8803f'); holz(r, x, 42, 18, 4, '#e0c070'); for (let i = 1; i < 18; i += 2) p(x + i, 44, '#b89a50'); r(x + 2, 46, 3, 9, '#7a4b29'); r(x + 13, 46, 3, 9, '#7a4b29'); r(x + 3, 46, 1, 9, '#9a6438'); });
  });
  /* Holzstapel mit Hackklotz und Beil */
  F('holzstapel', 38, 26, (r, p, E) => {
    r(0, 23, 28, 2, '#5e3a20'); for (let row = 0; row < 4; row++) { const n = 6 - (row > 2 ? 1 : 0), y = 20 - row * 6; for (let i = 0; i < n; i++) { const x = 3 + i * 4.4 + (row % 2) * 2.2; E(x, y, 2.6, 2.7, '#8a5a34'); E(x, y, 2.6, 2.7, i % 2 ? '#a8703c' : '#9a6438'); E(x, y, 1.4, 1.5, '#d4a468'); p(x, y, '#7a4b29'); } }
    E(31, 20, 5, 3, '#6e4425'); r(26, 12, 10, 9, '#8a5a34'); E(31, 12, 5, 3, '#c89860'); E(31, 12, 3, 1.6, '#e0b878'); E(31, 12, 1.4, 0.8, '#a8783c'); r(26, 12, 1, 9, '#b8803f'); r(35, 12, 1, 9, '#5e3a20');
    r(30, 3, 2, 9, '#8a5a34'); r(30, 3, 1, 9, '#b8803f'); r(27, 2, 7, 3, '#9aa0ac'); r(27, 2, 7, 1, '#d8dde6'); r(33, 3, 2, 2, '#6a6e7a');
  });
  /* Schubkarre mit Heu und Tomaten */
  F('schubkarre', 30, 20, (r, p, E) => {
    r(10, 4, 14, 2, '#d8b860'); for (let i = 0; i < 12; i++) { p(10 + i, 2 + (i % 3), '#e8cc7a'); p(11 + i, 3 + (i % 2), '#c8a850'); } E(14, 3, 2, 2, '#d4302a'); E(19, 4, 2, 2, '#c8243a'); p(13, 2, '#ff8a7a'); p(18, 3, '#ff8a7a');
    r(6, 6, 20, 6, '#3f6a4a'); r(6, 6, 20, 1, '#6a9a74'); r(8, 12, 15, 2, '#2a4a34'); r(5, 7, 1, 4, '#2a4a34'); r(26, 7, 1, 3, '#2a4a34'); lin(r, 24, 12, 29, 7, '#9a6438'); lin(r, 24, 13, 29, 8, '#6e4425'); r(26, 14, 1, 5, '#6e4425'); r(11, 14, 1, 5, '#6e4425');
    E(5, 15, 4.5, 4.5, '#2a2a30'); E(5, 15, 2.6, 2.6, '#8a8f9c'); p(5, 15, '#2a2a30'); r(5, 13, 1, 4, '#c8ccd6'); r(3, 15, 5, 1, '#c8ccd6'); lin(r, 5, 15, 9, 11, '#6e4425');
  });
  /* Milchstand am Weg: Kannen, Eierkisten, Honig, Schild */
  F('milchstand', 48, 40, (r, p, E, ox, oy) => {
    holz(r, 1, 9, 3, 30, '#8a5a34'); holz(r, 44, 9, 3, 30, '#8a5a34'); for (let i = 0; i < 48; i++) { const col = (Math.floor(i / 4) % 2) ? '#f6f0e0' : '#2d9a8a'; r(i, 2 + (i % 4 < 2 ? 0 : 0), 1, 8, col); } r(0, 2, 48, 1, '#6aa8a0'); r(0, 9, 48, 2, '#1f6a5e'); for (let i = 0; i < 48; i += 4) { r(i, 11, 4, 1, (Math.floor(i / 4) % 2) ? '#c8c0aa' : '#1f6a5e'); }
    r(8, 12, 32, 9, '#2d63b3'); r(8, 12, 32, 1, '#5a86d8'); A.drawText(g, 'LECHE', ox + 18, oy + 15, '#fff7e8');
    holz(r, 3, 26, 42, 4, '#b8803f'); r(3, 30, 42, 2, '#5e3a20'); holz(r, 5, 32, 38, 3, '#8a5a34');
    [[6, 0], [14, 1], [22, 2]].forEach(([x], i) => { r(x, 14 + 0, 7, 12, '#aab0bd'); r(x, 14, 2, 12, '#d8dde6'); r(x + 5, 14, 2, 12, '#7a8090'); r(x - 1, 14, 9, 2, '#6a7080'); r(x + 1, 12, 5, 3, '#8a90a0'); r(x + 2, 11, 3, 1, '#5a6070'); r(x - 2, 18, 2, 4, '#6a7080'); r(x + 7, 18, 2, 4, '#6a7080'); });
    r(32, 20, 12, 6, '#b8803f'); r(32, 20, 12, 1, '#d4a468'); for (let i = 0; i < 4; i++) { E(34 + i * 3, 19, 1.8, 2.2, '#f0e0c0'); p(33 + i * 3, 18, '#fffaf0'); } E(35, 18, 1.8, 2.2, '#c8884a'); E(41, 18, 1.8, 2.2, '#c8884a');
    [[30, 0], [36, 1], [42, 0]].forEach(([x]) => { r(x - 2, 22, 5, 4, '#e2a02a'); r(x - 2, 22, 5, 1, '#ffd060'); r(x - 2, 21, 5, 1, '#6a4a14'); });
  });
  /* Silo */
  F('silo', 28, 74, (r, p, E) => {
    for (let y = 18; y < 72; y++) for (let x = 2; x < 26; x++) { const t = (x - 2) / 24, ridge = (x % 3 === 0), c = t < 0.2 ? '#c8d0dc' : t < 0.55 ? '#aab4c4' : t < 0.8 ? '#8a94a8' : '#6a7488'; p(x, y, ridge ? sh(c, 16) : c); }
    for (let y of [30, 44, 58]) { r(2, y, 24, 2, '#6a7488'); r(2, y, 24, 1, '#c8d0dc'); for (let x = 4; x < 26; x += 4) p(x, y + 1, '#4a5468'); }
    for (let i = 0; i < 20; i++) { const w = 24 - i * 1.0, y = 18 - i * 0.8; r(14 - w / 2, y, w, 1, i < 3 ? '#8a94a8' : '#c04a3a'); } for (let i = 0; i < 17; i++) { const w = Math.round(26 - i * 1.5), y = 17 - i; r(14 - w / 2, y, w, 1, i % 3 === 0 ? sh('#a8392c', -20) : '#c8432e'); if (w > 4) r(14 - w / 2, y, 2, 1, '#e8604a'); } r(13, 0, 2, 3, '#4a5468');
    r(22, 22, 2, 48, '#4a3a2c'); for (let y = 24; y < 70; y += 4) r(20, y, 6, 1, '#6e5a44'); r(6, 62, 8, 9, '#4a5468'); r(7, 63, 6, 7, '#2a3040'); p(12, 66, '#c8a050');
    r(2, 71, 24, 2, '#6a6a72');
  });
  /* Taubenschlag auf Pfahl */
  F('taubenschlag', 22, 50, (r, p, E) => {
    r(10, 18, 3, 32, '#7a4b29'); r(10, 18, 1, 32, '#a8703c'); r(7, 47, 9, 3, '#5e3a20'); holz(r, 2, 12, 18, 14, '#f0e8d4'); r(2, 24, 18, 2, '#c8bca0'); for (let i = 0; i < 3; i++) { E(6 + i * 5, 18, 1.8, 2.4, '#3a2a22'); } r(4, 25, 14, 1, '#7a4b29'); for (let k = 0; k < 4; k++) { r(1 + k, 10 - k, 20 - k * 2, 1, k % 2 ? '#c8432e' : '#d4603a'); } r(5, 6, 12, 1, '#c8432e'); r(7, 4, 8, 2, '#d4603a'); r(10, 2, 2, 2, '#9a3a22'); r(0, 11, 22, 2, '#a8392c');
    E(5, 9, 2.4, 1.8, '#f6f6fa'); r(3, 8, 1, 1, '#d8d8e0'); p(2, 8, '#e8902a'); p(4, 8, '#1a1a22'); E(17, 27, 2.4, 1.8, '#dfe0e8'); p(19, 26, '#e8902a');
  });
  /* Bohnenstangen, Tomaten, Kohl, Kürbisse */
  F('bohnen', 34, 38, (r, p, E) => {
    E(17, 36, 15, 2, '#5a3a24'); [[6, 0], [17, 1], [28, 0]].forEach(([x], i) => { lin(r, x - 4, 36, x + 1, 4, '#8a5a34'); lin(r, x + 6, 36, x + 1, 4, '#7a4b29'); r(x, 2, 2, 4, '#6a4426'); for (let k = 0; k < 14; k++) { const t = k / 14, yy = 34 - k * 2.2, xx = x + 1 + Math.sin(k * 1.4 + i) * (3.5 - t * 2.5); E(xx, yy, 2.6, 1.8, k % 3 ? '#4f9a44' : '#6aa04c'); if (k % 5 === 1) { p(xx + 1, yy - 1, '#e8424a'); p(xx + 2, yy - 1, '#ff7a6a'); } if (k % 4 === 2) r(xx - 2, yy + 1, 1, 4, '#8ac85e'); } });
  });
  F('tomaten2', 36, 28, (r, p, E) => {
    E(18, 26, 16, 2, '#5a3a24'); [[10, 0], [26, 1]].forEach(([x], i) => { r(x, 4, 1, 22, '#9a6438'); for (let k = 0; k < 9; k++) { const yy = 24 - k * 2.4, xx = x + (k % 2 ? 3 : -3); E(xx, yy, 4, 2.4, '#3f8a3a'); E(xx - 1, yy - 1, 2.8, 1.4, '#62b052'); if (k % 3 !== 2) { E(xx + (k % 2 ? 2 : -2), yy + 3, 2.2, 2.2, '#d4302a'); p(xx + (k % 2 ? 1 : -3), yy + 2, '#ff8a7a'); p(xx + (k % 2 ? 2 : -2), yy + 1, '#3f8a3a'); } } r(x - 2, 14, 5, 1, '#c8a870'); });
  });
  F('kohl', 40, 16, (r, p, E) => { [[8, 10, 7], [21, 10, 6], [33, 10, 6]].forEach(([x, y, rr], i) => { E(x, y + 1, rr, rr * 0.62, '#2a5a3a'); E(x, y, rr - 0.6, rr * 0.6, i === 1 ? '#7ab868' : '#5a9a6a'); E(x - 1, y - 1, rr * 0.55, rr * 0.35, '#a8d89a'); p(x - 2, y - 2, '#d8f0c0'); r(x - rr + 1, y, 1, 1, '#2a5a3a'); lin(r, x - 3, y + 2, x + 2, y - 2, '#3f7a4a'); }); [[3, 14], [15, 14], [28, 14]].forEach(([x, y]) => { E(x, y, 3, 1.6, '#62b052'); p(x - 1, y - 1, '#9ad870'); }); });
  F('kuerbisse', 30, 16, (r, p, E) => { [[8, 10, 7, 5, '#e07a22'], [20, 11, 6, 4.4, '#e8902a'], [14, 7, 4, 3, '#d86a1a']].forEach(([x, y, rx, ry, col]) => { E(x, y, rx, ry, sh(col, -26)); E(x - 0.5, y - 0.5, rx - 0.6, ry - 0.5, col); for (let k = -2; k <= 2; k++) r(x + k * rx * 0.35, y - ry + 1, 1, ry * 2 - 2, sh(col, -18)); E(x - rx * 0.4, y - ry * 0.4, rx * 0.3, ry * 0.25, sh(col, 40)); r(x - 1, y - ry - 1, 2, 2, '#5a8a3a'); }); lin(r, 2, 14, 12, 12, '#4f9a44'); E(26, 13, 2.4, 1.6, '#6aa04c'); });
  /* Apfelbaum mit Leiter, Korb und Fallobst */
  F('apfelbaum', 54, 62, (r, p, E) => {
    r(21, 34, 8, 24, '#6a4426'); r(21, 34, 2, 24, '#9a6438'); r(26, 34, 3, 24, '#4a2e1a'); lin(r, 25, 38, 14, 26, '#6a4426'); lin(r, 25, 38, 38, 24, '#6a4426'); r(19, 56, 12, 3, '#6a4426');
    [[22, 22, 20, 15], [11, 28, 11, 9], [38, 27, 12, 10], [26, 10, 14, 9]].forEach(([x, y, rx, ry], i) => laub(E, p, x, y, rx, ry, i + 40, ['#2e5a34', '#437a3f', '#6aa04c', '#9ac45e']));
    for (let k = 0; k < 18; k++) { const x = 9 + Math.floor(hash(k, 7, 331) * 36), y = 14 + Math.floor(hash(k, 8, 331) * 26); E(x, y, 2, 2, '#c8243a'); p(x - 1, y - 1, '#ff8a7a'); p(x + 1, y + 1, '#8a1428'); }
    lin(r, 44, 58, 36, 26, '#9a6438'); lin(r, 47, 58, 39, 26, '#7a4b29'); for (let i = 0; i < 8; i++) { const t = i / 8, x0 = 44 - 8 * t * 0.9, y0 = 58 - 32 * t; r(x0 - 1, y0 - 2, 5, 1, '#b8803f'); }
    E(8, 58, 6, 2.6, '#2a2018'); E(8, 56, 6, 3.4, '#b8783f'); r(2, 52, 12, 5, '#b8783f'); r(2, 52, 12, 1, '#d4a468'); for (let i = 0; i < 4; i++) { E(4 + i * 3, 52, 2, 2, '#d4302a'); } p(5, 51, '#ff8a7a'); lin(r, 2, 52, 6, 47, '#8a5a34'); lin(r, 14, 52, 10, 47, '#8a5a34'); lin(r, 6, 47, 10, 47, '#8a5a34');
    [[17, 60], [33, 59], [28, 61]].forEach(([x, y]) => { E(x, y, 2, 1.6, '#c8243a'); p(x - 1, y - 1, '#ff8a7a'); });
  });
  /* Steg (flach, senkrecht in den Teich) */
  F('steg', 20, 56, (r, p) => { for (let i = 0; i < 14; i++) { const y = 2 + i * 4, c = i % 2 ? '#b8803f' : '#a8703c'; r(3, y, 14, 3, c); r(3, y, 14, 1, sh(c, 26)); r(3, y + 3, 14, 1, '#5e3a20'); for (let k = 0; k < 2; k++) p(4 + k * 11, y + 1, '#3a2418'); } holz(r, 0, 4, 3, 7, '#6e4425'); holz(r, 17, 4, 3, 7, '#6e4425'); holz(r, 0, 28, 3, 7, '#6e4425'); holz(r, 17, 28, 3, 7, '#6e4425'); holz(r, 0, 50, 3, 6, '#6e4425'); holz(r, 17, 50, 3, 6, '#6e4425'); lin(r, 1, 6, 1, 52, '#c8a870'); lin(r, 18, 6, 18, 52, '#c8a870'); }, null);
  /* Entenhaus */
  F('entenhaus', 26, 22, (r, p, E) => { r(4, 14, 3, 8, '#6e4425'); r(19, 14, 3, 8, '#6e4425'); holz(r, 3, 7, 20, 8, '#b8803f'); for (let i = 0; i < 20; i += 4) r(3 + i, 8, 1, 7, '#8a5a34'); E(13, 12, 3, 3.4, '#2a1a14'); for (let k = 0; k < 7; k++) r(1 + k, 6 - k, 24 - k * 2, 1, k % 2 ? '#a8392c' : '#c8432e'); r(11, 0, 4, 1, '#e8604a'); lin(r, 4, 21, 0, 21, '#8a5a34'); lin(r, 3, 15, 0, 21, '#9a6438'); });
  /* Gartenzwerg */
  F('zwerg', 12, 18, (r, p, E) => { r(3, 12, 6, 5, '#2d63b3'); r(3, 12, 2, 5, '#5a86d8'); r(2, 16, 3, 2, '#3a2a22'); r(7, 16, 3, 2, '#3a2a22'); E(6, 9, 3.4, 3, '#f0c8a0'); r(3, 10, 6, 5, '#f6f6fa'); r(4, 11, 4, 4, '#e0e0ea'); p(5, 9, '#2a1a14'); p(7, 9, '#2a1a14'); p(6, 10, '#d88a7a'); for (let i = 0; i < 6; i++) r(5 - i * 0 , 8 - i, 4 - Math.floor(i / 2), 1, i < 5 ? '#d4302a' : '#e8604a'); r(3, 7, 7, 1, '#a8202a'); r(10, 12, 1, 4, '#8a5a34'); r(9, 11, 3, 1, '#b8803f'); });
  /* Heuwagen */
  F('heuwagen', 56, 44, (r, p, E) => {
    E(26, 14, 24, 13, '#c8a040'); E(26, 13, 22, 11, '#e0bc58'); E(22, 8, 14, 7, '#f0d278'); for (let k = 0; k < 90; k++) { const x = 6 + Math.floor(hash(k, 1, 341) * 42), y = 3 + Math.floor(hash(k, 2, 341) * 22), a = hash(k, 3, 341) < 0.5 ? 1 : -1; r(x, y, 3, 1, hash(k, 4, 341) < 0.5 ? '#f6e08a' : '#b89030'); p(x + 3 * a, y + 1, '#a88028'); }
    holz(r, 2, 26, 46, 5, '#8a5a34'); r(2, 31, 46, 1, '#4a2e18'); for (let i = 4; i < 46; i += 6) r(i, 27, 1, 4, '#5e3a20'); holz(r, 3, 22, 3, 5, '#6e4425'); holz(r, 44, 22, 3, 5, '#6e4425');
    [[12], [38]].forEach(([x]) => { E(x, 36, 8, 8, '#4a2e18'); E(x, 36, 7, 7, '#9a6438'); E(x, 36, 2.4, 2.4, '#3a2418'); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; lin(r, x, 36, x + Math.cos(a) * 6.4, 36 + Math.sin(a) * 6.4, '#7a4b29'); } r(x - 7, 36, 15, 1, '#6e4425'); });
    lin(r, 6, 33, 0, 38, '#6e4425'); lin(r, 7, 34, 1, 39, '#8a5a34'); lin(r, 40, 2, 52, 22, '#6a6e7a'); r(52, 22, 1, 12, '#8a5a34'); lin(r, 51, 2, 54, 6, '#6a6e7a');
  });
  /* alter Pflug */
  F('pflug', 34, 22, (r, p, E) => { E(7, 16, 5.4, 5.4, '#4a2e1a'); E(7, 16, 4.4, 4.4, '#8a5a34'); E(7, 16, 1.4, 1.4, '#3a2418'); lin(r, 7, 16, 7, 11, '#6e4425'); lin(r, 7, 16, 12, 18, '#6e4425'); lin(r, 7, 16, 2, 18, '#6e4425'); lin(r, 7, 11, 28, 4, '#8a5a34'); lin(r, 7, 12, 28, 5, '#6e4425'); lin(r, 12, 12, 17, 18, '#9a6438'); r(14, 18, 12, 2, '#8a5a34'); for (let k = 0; k < 7; k++) { r(14 + k * 2, 17 - (k >> 1) * 0, 2, 3, k % 2 ? '#8a5a34' : '#a8703c'); } r(14, 18, 14, 2, '#7a4a2a'); r(22, 19, 8, 3, '#6a5040'); r(22, 19, 8, 1, '#a86a40'); lin(r, 26, 6, 31, 10, '#9a6438'); p(30, 9, '#a86a40'); });
  /* Topfreihe mit Geranien */
  F('topfreihe', 40, 18, (r, p, E) => { [[4, '#d4302a', 7], [12, '#ff8fb1', 9], [20, '#f6f0f0', 7], [28, '#d4302a', 8], [36, '#ff8fb1', 6]].forEach(([x, col, h], i) => { r(x - 3, 11, 7, 6, '#c4603a'); r(x - 4, 10, 9, 2, '#d4784a'); r(x - 3, 11, 1, 6, '#e0905a'); r(x + 2, 11, 2, 6, '#8a3a1a'); for (let k = 0; k < 9; k++) E(x - 3 + (k % 5) * 1.6, 8 - (k % 3) * 1.4, 1.6, 1.6, k % 2 ? '#3f8a3a' : '#5aa84e'); for (let k = 0; k < 4; k++) { E(x - 2 + k * 1.6, 4 - (k % 2) * 1.5 + (9 - h) * 0.2, 1.8, 1.8, col); p(x - 3 + k * 1.6, 3 - (k % 2) * 1.5 + (9 - h) * 0.2, sh(col, 40)); } }); r(35, 14, 4, 3, '#4a6a8a'); r(38, 12, 2, 2, '#4a6a8a'); });
  /* Trockenmauern */
  const mauer = (name, w) => F(name, w, 18, (r, p, E) => { for (let row = 0; row < 3; row++) { let x = (row % 2) * 4; const y = 3 + row * 5; while (x < w) { const ww = 7 + Math.floor(hash(x, row, 351 + w) * 7), c = ['#b8aa8a', '#c9bc9c', '#a89a7a', '#d8ccae'][Math.floor(hash(x + 1, row, 352 + w) * 4)]; r(x, y, Math.min(ww, w - x), 5, c); r(x, y, Math.min(ww, w - x), 1, sh(c, 20)); r(x, y + 4, Math.min(ww, w - x), 1, sh(c, -34)); r(x + ww - 1, y, 1, 5, sh(c, -28)); x += ww; } }
    for (let k = 0; k < w / 3; k++) { const x = Math.floor(hash(k, 3, 353 + w) * w); p(x, 2 + Math.floor(hash(k, 4, 354) * 3), '#5a8a3a'); if (k % 3 === 0) { p(x, 1, '#7ab04a'); p(x + 1, 0, k % 2 ? '#ffd23f' : '#ff8fb1'); } } for (let x = 0; x < w; x++) { p(x, 1, hash(x, 5, 355) < 0.35 ? '#5a8a3a' : 'rgba(0,0,0,0)'); } });
  mauer('mauer1', 48); mauer('mauer2', 96);
  /* Heuhaufen */
  F('heuhaufen', 34, 36, (r, p, E) => { for (let y = 0; y < 32; y++) { const w = Math.round(6 + y * 0.82), x0 = 17 - w / 2; for (let x = 0; x < w; x++) { const t = x / w, c = t < 0.25 ? '#f6e08a' : t < 0.7 ? '#e0bc58' : '#b89030'; r(x0 + x, 2 + y, 1, 1, ((x + y) % 5 === 0) ? sh(c, -22) : c); } } for (let k = 0; k < 40; k++) { const y = 4 + Math.floor(hash(k, 1, 361) * 26), w = 6 + y * 0.8, x = 17 - w / 2 + hash(k, 2, 361) * w; r(x, y, 3, 1, hash(k, 3, 361) < 0.5 ? '#fff0a0' : '#a88028'); } r(16, 0, 2, 4, '#e0bc58'); lin(r, 28, 34, 32, 14, '#8a5a34'); r(30, 12, 5, 1, '#9aa0ac'); r(30, 12, 1, 4, '#9aa0ac'); r(32, 12, 1, 4, '#9aa0ac'); r(34, 12, 1, 4, '#9aa0ac'); });
  /* Ziegenhaus mit Felsen */
  F('ziegenhaus', 44, 34, (r, p, E) => {
    E(34, 26, 8, 6, '#8a8f9c'); E(33, 24, 7, 4, '#b4bac4'); E(31, 22, 3, 2, '#d8dde6'); p(36, 26, '#6a707c'); p(38, 27, '#6a707c');
    r(2, 10, 26, 22, '#c8a870'); r(2, 10, 26, 1, '#e0c898'); for (let i = 0; i < 26; i += 5) r(2 + i, 10, 1, 22, '#9a7a4a'); r(4, 16, 22, 14, '#4a3626'); r(4, 24, 22, 7, '#c8a040'); for (let k = 0; k < 24; k++) r(5 + (k * 7) % 20, 25 + (k % 4), 3, 1, '#e8cc6a'); r(0, 31, 30, 2, '#6e4425');
    for (let k = 0; k < 10; k++) { r(0 + k, 9 - k, 32 - k * 2, 1, k % 3 === 0 ? '#7a4b29' : '#9a6438'); } r(12, 0, 4, 1, '#c89860'); for (let i = 1; i < 31; i += 4) p(i, 9, '#5e3a20');
    r(22, 22, 4, 3, '#f6f0f0'); r(22, 22, 4, 1, '#ffffff'); r(23, 21, 2, 1, '#d4302a');
  });
  /* Wegkapelle mit Kerze (2 Bilder) */
  [0, 1].forEach(f => F('kap' + f, 26, 38, (r, p, E) => {
    r(3, 16, 20, 20, '#f0e8d8'); r(3, 16, 4, 20, '#fffaf0'); r(19, 16, 4, 20, '#c8bca0'); r(1, 33, 24, 4, '#9a8c74'); r(0, 36, 26, 2, '#7a6c56'); for (let k = 0; k < 14; k++) r(1 + k, 15 - k * 0.5, 24 - k * 2, 1, k % 2 ? '#c8432e' : '#d4603a'); r(11, 5, 4, 3, '#c8432e'); r(12, 1, 2, 6, '#3a2a22'); r(10, 3, 6, 2, '#3a2a22');
    r(8, 20, 10, 14, '#1f2a3a'); E(13, 20, 5, 3, '#1f2a3a'); r(9, 21, 8, 12, '#2d4a6a'); r(12, 22, 2, 6, '#e8dcb8'); r(10, 25, 6, 2, '#e8dcb8'); E(13, 21, 1.6, 1.6, '#c9a03a'); r(7, 33, 12, 1, '#b8aa8a');
    r(12, 29 + (f ? 0 : 0), 2, 4, '#fff7e8'); r(12, 28, 2, 1, '#e8dcb8'); r(12, 26 - f, 2, 2 + f, f ? '#ffe070' : '#ffc030'); p(12, 25 - f, '#ffffff'); r(9, 30, 1, 4, '#ff8fb1'); r(10, 31, 2, 3, '#d4302a'); r(15, 31, 2, 3, '#ffd23f'); r(17, 32, 2, 2, '#ff8fb1'); p(10, 30, '#5aa84e');
  }));
  /* Sonnenblume hoch + Weizenbüschel */
  [0, 1].forEach(f => F('sb2_' + f, 18, 40, (r, p, E) => {
    const sx = f ? 1 : 0; r(8, 14, 2, 26, '#3f8a3a'); r(8, 14, 1, 26, '#5aa84e'); E(4, 28, 4, 2, '#4f9a44'); E(14, 22, 4, 2, '#4f9a44'); p(3, 27, '#7ac85e'); p(13, 21, '#7ac85e');
    E(9 + sx, 9, 8, 8, '#d49018'); for (let k = 0; k < 14; k++) { const a = k * 6.28 / 14; E(9 + sx + Math.cos(a) * 6.4, 9 + Math.sin(a) * 6.4, 2.6, 2, k % 2 ? '#ffc93c' : '#ffd860'); } E(9 + sx, 9, 4.6, 4.6, '#5a3a1a'); E(9 + sx, 9, 3.4, 3.4, '#6e4425'); for (let k = 0; k < 8; k++) p(8 + sx + Math.floor(hash(k, 1, 371) * 4), 7 + Math.floor(hash(k, 2, 371) * 4), '#3a2418'); p(7 + sx, 7, '#8a5a34');
  }));
  [0, 1].forEach(f => F('we' + f, 16, 22, (r, p) => { for (let k = 0; k < 7; k++) { const x0 = 2 + k * 2, lean = Math.round(Math.sin(f * 3.1 + k) * 1.4), h = 12 + (k % 3) * 3; for (let j = 0; j < h; j++) { const x = x0 + Math.round(lean * (j / h) * (j / h)); p(x, 21 - j, j > h - 5 ? '#e0bc58' : '#9ab048'); } for (let j = 0; j < 4; j++) { p(x0 + lean + (j % 2), 21 - h + j, '#f0d278'); p(x0 + lean + ((j + 1) % 2), 21 - h + j, '#b89030'); } } }, null));
  /* Futtertrog */
  F('futtertrog', 40, 18, (r, p, E) => { r(2, 6, 36, 9, '#8a5a34'); r(2, 6, 36, 1, '#b8803f'); r(4, 8, 32, 5, '#5e3a20'); for (let k = 0; k < 20; k++) r(5 + (k * 7) % 30, 6 + (k % 3) - 2, 4, 1, '#e8cc6a'); r(5, 4, 30, 2, '#d8b860'); r(2, 14, 4, 4, '#6e4425'); r(34, 14, 4, 4, '#6e4425'); for (let i = 5; i < 36; i += 5) r(i, 7, 1, 7, '#6e4425'); });
  /* Marktstände */
  const stand = (n, farbe, ware, name) => F(n, 48, 46, (r, p, E, ox, oy) => {
    holz(r, 2, 10, 3, 34, '#8a5a34'); holz(r, 43, 10, 3, 34, '#8a5a34'); r(2, 10, 1, 34, '#b8803f');
    for (let i = 0; i < 48; i++) { const sc = Math.floor(i / 4) % 2, col = sc ? '#f6f0e0' : farbe; r(i, 3, 1, 8, col); r(i, 3, 1, 1, sh(col, 30)); r(i, 11 + (sc ? 2 : 0), 1, 2, col); r(i, 13, 1, 1, sc ? sh(col, -14) : sh(col, -26)); }
    r(0, 2, 48, 1, sh(farbe, -30)); r(0, 3, 48, 1, sh(farbe, 20)); for (let k = 0; k < 8; k++) { const w = 1 + (k % 2); p(2 + k * 6, 14, '#000000'); } r(10, 14, 28, 6, '#16365e'); r(10, 14, 28, 1, '#2d63b3');
    holz(r, 4, 30, 40, 4, '#b8803f'); r(4, 34, 40, 8, '#8a5a34'); r(4, 34, 40, 1, '#6e4425'); for (let i = 5; i < 44; i += 7) r(i, 35, 1, 7, '#6e4425');
    ware(r, p, E); const tw = A.textWidth(name, 1); A.drawText(g, name, ox + 24 - (tw >> 1), oy + 16, '#eef6ff');
  });
  const text = (g, s, x, y, c) => { };
  stand('stand0', '#c8432e', (r, p, E) => { [[8, 0, '#d4302a'], [18, 1, '#e8902a'], [28, 0, '#7ac84e'], [37, 1, '#d4302a']].forEach(([x, f, c], i) => { r(x - 4, 26, 9, 5, '#a8703c'); r(x - 4, 26, 9, 1, '#d4a468'); for (let k = 0; k < 5; k++) { E(x - 3 + k * 1.8, 25 - (k % 2), 2.4, 2.4, k % 2 ? sh(c, 14) : c); p(x - 4 + k * 1.8, 24 - (k % 2), sh(c, 50)); } }); r(22, 21, 6, 1, '#ffd23f'); [[14, 24], [24, 27]].forEach(([x, y]) => { E(x, y, 2, 1.6, '#e8cc2a'); }); }, 'FRUTA');
  stand('stand1', '#1f8a86', (r, p, E) => { for (let i = 0; i < 4; i++) { const x = 6 + i * 9; E(x + 3, 26, 5, 3.4, '#d89840'); E(x + 2, 25, 3.6, 2, '#f0b860'); r(x, 24, 1, 1, '#8a5a24'); p(x + 3, 24, '#8a5a24'); p(x + 5, 25, '#fff0b8'); } r(34, 14, 6, 17, '#b8803f'); for (let k = 0; k < 4; k++) { lin(r, 35 + k, 14, 36 + k, 28, '#e0b060'); } p(37, 14, '#f0d078'); r(5, 30, 20, 1, '#6e4425'); }, 'PAN');
  stand('stand2', '#e8b02a', (r, p, E) => { [[8, '#ff8fb1', '#d4302a'], [20, '#ffd23f', '#e8902a'], [32, '#ffffff', '#9a7ad0']].forEach(([x, a, b], i) => { r(x - 4, 26, 10, 7, '#7a8aa0'); r(x - 4, 26, 10, 1, '#b4bed0'); for (let k = 0; k < 9; k++) { E(x - 3 + (k % 5) * 1.7, 24 - (k % 3) * 1.6, 2, 2, k % 2 ? a : b); p(x - 4 + (k % 5) * 1.7, 23 - (k % 3) * 1.6, '#ffffff'); r(x - 3 + (k % 5) * 1.7, 25, 1, 2, '#3f8a3a'); } }); r(40, 26, 4, 5, '#c4603a'); E(42, 24, 2.4, 2, '#5aa84e'); }, 'FLORES');
  /* Kirche */
  F('kirche', 98, 118, (r, p, E, ox, oy) => {
    const putz = '#f2ead8', putzS = '#d2c4a6', dach = '#c4603a';
    for (let y = 28; y < 114; y++) for (let x = 14; x < 94; x++) { const n = hash(x, y, 381); p(x, y, x > 82 ? sh(putz, -26) : n < 0.1 ? sh(putz, -10) : n > 0.94 ? sh(putz, 8) : putz); }
    // Turm rechts
    for (let y = 8; y < 114; y++) for (let x = 66; x < 94; x++) { const n = hash(x, y, 382); p(x, y, x > 86 ? sh(putz, -34) : x < 70 ? sh(putz, 6) : n < 0.1 ? sh(putz, -10) : putz); }
    r(64, 34, 32, 2, putzS); r(64, 58, 32, 2, putzS);
    // Glockenstube mit Bogen und Glocke, Zifferblatt
    r(70, 14, 20, 20, '#4a3a30'); E(80, 14, 10, 7, '#4a3a30'); r(72, 16, 16, 18, '#2a2420'); E(80, 16, 8, 6, '#2a2420'); r(78, 17, 4, 2, '#c9a03a'); E(80, 24, 5, 5, '#c9a03a'); E(79, 23, 3, 3, '#e8c868'); r(74, 29, 12, 2, '#c9a03a'); p(80, 31, '#6a4a14');
    E(80, 46, 7, 7, '#3a2a22'); E(80, 46, 6, 6, '#fff7e8'); r(80, 41, 1, 5, '#2a2018'); r(80, 46, 4, 1, '#2a2018'); for (let k = 0; k < 12; k++) { const a = k * 0.5236; p(80 + Math.round(Math.cos(a) * 5), 46 + Math.round(Math.sin(a) * 5), '#6a4a3a'); }
    for (let i = 0; i < 12; i++) { const w = 26 - i * 2, y = 8 - i * 0.7 | 0; r(80 - w / 2 + 1, 12 - i, Math.max(2, w - 2), 1, i % 3 === 0 ? sh(dach, -24) : dach); if (w > 4) r(80 - w / 2 + 1, 12 - i, 2, 1, sh(dach, 26)); } r(79, -1, 2, 3, '#4a3a30'); r(77, 0, 6, 1, '#4a3a30');
    // Kirchenschiff: Giebel mit Rosette
    for (let i = 0; i < 18; i++) { const half = 3 + i * 1.8; r(40 - half, 24 + i, half * 2, 1, i % 3 === 0 ? sh(dach, -24) : dach); if (half > 6) { r(40 - half, 24 + i, 2, 1, sh(dach, 22)); } }   // 4.5: Giebel spitz oben, breit unten (war umgekehrt)
    r(8, 42, 64, 3, sh(dach, -34)); r(6, 41, 68, 1, sh(dach, 20)); for (let i = 7; i < 73; i += 2) p(i, 42, i % 4 ? dach : sh(dach, -20));
    r(26, 46, 28, 3, putzS); r(39, 17, 2, 8, '#4a3a30'); r(36, 19, 8, 2, '#4a3a30');
    E(40, 56, 10, 10, '#4a3a30'); E(40, 56, 8.4, 8.4, '#3f6a98'); for (let k = 0; k < 8; k++) { const a = k * 0.785; lin(r, 40, 56, 40 + Math.cos(a) * 8, 56 + Math.sin(a) * 8, '#e8dcc0'); } E(40, 56, 2.4, 2.4, '#e9b941'); E(37, 53, 1.4, 1.4, '#9ad0f0'); E(43, 59, 2, 2, '#c8432e');
    // Portal mit Bogen, Türflügeln, Stufen
    r(30, 80, 20, 32, '#d8c9a8'); E(40, 80, 10, 8, '#d8c9a8'); r(32, 82, 16, 30, '#5a3a24'); E(40, 82, 8, 7, '#5a3a24'); r(39, 76, 2, 36, '#2a1a10'); for (let k = 0; k < 4; k++) { r(33, 86 + k * 6, 6, 5, '#6e4425'); r(41, 86 + k * 6, 6, 5, '#6e4425'); r(33, 86 + k * 6, 6, 1, '#8a5a34'); r(41, 86 + k * 6, 6, 1, '#8a5a34'); } r(36, 98, 2, 2, '#c9a03a'); r(42, 98, 2, 2, '#c9a03a');
    for (let i = 0; i < 5; i++) r(26 - i, 112 + i, 28 + i * 2, 1, i % 2 ? '#b8aa8a' : '#d8ccae'); r(24, 117, 32, 1, '#7a6c56');
    // Seitenfenster, Strebepfeiler, Efeu, Laternen
    [[18, 66], [60, 66]].forEach(([x, y]) => { r(x, y, 8, 18, '#e8dcc0'); E(x + 4, y, 4, 4, '#e8dcc0'); r(x + 1, y + 1, 6, 16, '#2d4a6a'); E(x + 4, y + 1, 3, 3, '#2d4a6a'); r(x + 4, y, 1, 17, '#e8dcc0'); r(x + 1, y + 6, 6, 1, '#e8dcc0'); r(x + 1, y + 2, 2, 6, '#5a86aa'); });
    r(14, 56, 3, 56, putzS); r(14, 56, 1, 56, sh(putzS, 14)); for (let k = 0; k < 40; k++) { const x = 14 + Math.floor(hash(k, 1, 383) * 7), y = 58 + Math.floor(hash(k, 2, 383) * 52); p(x, y, hash(k, 3, 383) < 0.5 ? '#3f8a3a' : '#5aa84e'); } r(8, 112, 82, 2, '#9a8c74'); r(9, 113, 80, 1, '#7a6c56');
    [[28, 92], [52, 92]].forEach(([x, y]) => { r(x, y, 1, 7, '#2a2a30'); r(x - 1, y - 4, 3, 4, '#ffe9a0'); r(x - 1, y - 5, 3, 1, '#2a2a30'); });
  });
  /* Domino-Tisch (3 Bilder: Hand nach links, nach rechts, still) */
  [0, 1, 2].forEach(f => F('dom' + f, 34, 30, (r, p, E) => {
    r(15, 18, 3, 11, '#4a3a2e'); r(11, 28, 11, 2, '#3a2a22'); E(16, 17, 12, 4.6, '#6e4425'); E(16, 16, 11, 4, '#e0c070'); E(16, 16, 9, 3, '#f0d890');
    for (let i = 0; i < 5; i++) { r(10 + i * 3, 15 + (i % 2), 2, 3, '#fffaf0'); p(10 + i * 3, 16 + (i % 2), '#2a2018'); } r(21, 14, 4, 2, '#fffaf0'); p(22, 14, '#2a2018'); r(12, 13, 3, 2, '#cfe8ef'); p(13, 13, '#8a5a34');
    // Opa links: Strohhut, Weste; Opa rechts: Mütze
    [[3, '#e8d098', '#5a7a58'], [28, '#4a5a7a', '#8a3a2e']].forEach(([x, hut, jacke], i) => { const d = i ? -1 : 1; r(x - 3, 11, 7, 10, jacke); r(x - 3, 11, 2, 10, sh(jacke, 20)); E(x, 7, 3.4, 3.2, '#e8b890'); p(x + d, 7, '#2a1a14'); r(x - 2, 9, 5, 2, '#e8e8ee'); i ? r(x - 5, 3, 9, 2, hut) : r(x - 5, 4, 11, 1, hut); i ? r(x - 3, 1, 6, 3, hut) : r(x - 3, 1, 7, 4, hut); r(x - 4, 21, 3, 7, '#3a3b44'); r(x + 1, 21, 3, 7, '#3a3b44'); r(x - 4, 27, 3, 2, '#1a1a1e'); r(x + 1, 27, 3, 2, '#1a1a1e');
      const hx = f === 0 ? x + d * 6 : f === 1 ? x + d * 8 : x + d * 5; r(Math.min(x + d, hx), 14, Math.abs(hx - (x + d)) + 1, 2, '#e8b890'); r(hx, 13, 2, 3, '#e8b890'); });
    p(6, 5, '#d8d8e0');
  }));
  /* Kreidetafel, Kübel, Gartenbank */
  F('tafel', 16, 26, (r, p, E) => { lin(r, 3, 24, 7, 4, '#8a5a34'); lin(r, 12, 24, 8, 4, '#6e4425'); holz(r, 2, 6, 12, 14, '#8a5a34'); r(3, 7, 10, 12, '#2a3a34'); r(4, 8, 8, 1, '#f0f0e8'); for (let k = 0; k < 4; k++) r(4, 10 + k * 2, 3 + (k * 3) % 5, 1, '#e8e8dc'); r(11, 10, 1, 1, '#e8b840'); p(10, 17, '#e86a6a'); r(2, 20, 12, 1, '#5e3a20'); });
  F('kuebel', 18, 20, (r, p, E) => { r(2, 11, 14, 8, '#b8aa8a'); r(2, 11, 14, 2, '#d8ccae'); r(2, 18, 14, 1, '#7a6c56'); r(4, 13, 1, 5, '#9a8c74'); r(11, 13, 1, 5, '#9a8c74'); for (let k = 0; k < 10; k++) E(3 + (k % 5) * 3, 9 - (k % 3) * 2, 2.2, 2.2, k % 2 ? '#3f8a3a' : '#5aa84e'); [[4, 4, '#ff8fb1'], [9, 2, '#ffd23f'], [13, 5, '#d4302a'], [7, 6, '#ffffff']].forEach(([x, y, c]) => { E(x, y, 1.8, 1.8, c); p(x - 1, y - 1, sh(c, 40)); }); });
  F('gartenbank', 34, 22, (r, p, E) => { r(3, 12, 3, 9, '#2a2b32'); r(28, 12, 3, 9, '#2a2b32'); for (let k = 0; k < 3; k++) { r(1, 12 + k * 2, 32, 2, ['#c8a050', '#b8903f', '#c8a050'][k]); r(1, 12 + k * 2, 32, 1, '#e0c070'); } for (let k = 0; k < 3; k++) { r(2, 3 + k * 3, 30, 2, '#a8803a'); r(2, 3 + k * 3, 30, 1, '#d4a860'); } r(1, 3, 2, 12, '#2a2b32'); r(31, 3, 2, 12, '#2a2b32'); });
  /* Wetterhahn (3 Bilder: links, vorn, rechts) */
  [0, 1, 2].forEach(f => F('hahn' + f, 22, 28, (r, p, E) => { r(10, 12, 2, 16, '#3a3a44'); r(4, 16, 14, 1, '#3a3a44'); r(2, 14, 4, 5, '#3a3a44'); r(16, 14, 4, 5, '#3a3a44'); r(1, 13, 4, 2, '#e8b02a'); r(17, 13, 4, 2, '#e8b02a');
    if (f === 1) { E(11, 8, 3, 4, '#2a2a34'); r(10, 2, 2, 3, '#c8432e'); } else { const d = f ? 1 : -1, x0 = 11; E(x0, 9, 6, 3, '#2a2a34'); r(x0 + d * 5, 4, 3, 5, '#2a2a34'); r(x0 + d * 6, 3, 2, 2, '#c8432e'); r(x0 + d * 8, 5, 2, 1, '#e8902a'); r(x0 - d * 6, 4, 2, 5, '#2a2a34'); r(x0 - d * 7, 3, 2, 3, '#4a4a54'); } r(9, 11, 4, 2, '#4a4a54'); }, null));
  return { canvas: c, frames };
}

/* ---------- Bahnhof Campolindo: Haupthaus 146×98 (gelber Putz, grüne Läden, Uhrengiebel, Vordach) ---------- */
function bahnhofCampo() {
  const W = 150, H = 104, { c, g } = cv(W, H), P = pen(g, 0, 0), { r, p } = P, E = (x, y, rx, ry, col) => ell(g, x, y, rx, ry, col, 0, 0);
  const putz = '#f0d89a', putzS = '#d2b874', dach = '#c4603a', laden = '#3f7a52';
  for (let y = 22; y < 92; y++) for (let x = 6; x < 144; x++) { const n = hash(x, y, 391); p(x, y, x > 132 ? sh(putz, -22) : n < 0.1 ? sh(putz, -9) : n > 0.94 ? sh(putz, 9) : putz); }
  r(6, 80, 138, 12, '#b8aa8a'); for (let x = 6; x < 144; x += 9) r(x, 80, 1, 12, '#8a7c62'); r(6, 80, 138, 1, '#d8ccae'); r(4, 91, 142, 3, '#7a6c56');
  // Walmdach mit Mönch-und-Nonne-Ziegeln, unten breit
  for (let i = 0; i < 26; i++) { const ins = Math.round((25 - i) * 0.9) + 2; for (let x = ins; x < W - ins; x++) { const t = (x + (i % 2) * 3) % 6; let col = t < 1 ? sh(dach, -34) : t < 3 ? sh(dach, 12) : dach; if (i === 0) col = sh(dach, 26); if (i === 25) col = sh(dach, -28); if (x > W - 16) col = sh(col, -16); p(x, 18 + i, col); } }
  for (let x = 0; x < W; x++) { p(x, 44, 'rgba(0,0,0,0.3)'); p(x, 45, 'rgba(0,0,0,0.15)'); }
  r(112, 4, 9, 22, sh(putz, -18)); r(112, 4, 2, 22, sh(putz, -4)); r(111, 3, 11, 3, '#6a5a48'); r(114, 6, 2, 1, '#2a2a2a');
  // Uhrturm / Mittelrisalit
  r(55, 6, 40, 22, putz); r(86, 6, 9, 22, sh(putz, -22)); for (let i = 0; i < 12; i++) { const half = 6 + i * 2.1; r(75 - half, 0 + i * 0.8 | 0, half * 2, 1, i === 0 ? sh(dach, 24) : (i % 3 === 0 ? sh(dach, -22) : dach)); }
  E(75, 17, 9, 9, '#3a2620'); E(75, 17, 7.6, 7.6, '#fff7e8'); for (let k = 0; k < 12; k++) { const a = k * 0.5236; p(75 + Math.round(Math.cos(a) * 6.4), 17 + Math.round(Math.sin(a) * 6.4), '#5a4a3a'); } r(75, 11, 1, 6, '#2a2018'); r(75, 17, 4, 1, '#2a2018'); p(75, 17, '#c8432e');
  // Fenster (Bogen, weiße Rahmen, grüne Läden, Blumenkasten) und mittleres Portal
  const fenster = (x, y) => { r(x - 1, y - 1, 15, 28, '#fff7e8'); E(x + 6.5, y, 7.5, 6, '#fff7e8'); r(x, y, 13, 26, '#2d4a6a'); E(x + 6.5, y, 6.5, 5, '#2d4a6a'); r(x + 1, y + 2, 4, 20, '#5a86aa'); r(x + 6, y - 4, 1, 30, '#fff7e8'); r(x, y + 12, 13, 1, '#fff7e8'); r(x - 6, y - 1, 5, 27, laden); r(x - 6, y - 1, 1, 27, sh(laden, 26)); r(x + 14, y - 1, 5, 27, laden); r(x + 18, y - 1, 1, 27, sh(laden, -26)); for (let k = 2; k < 26; k += 3) { p(x - 5, y + k, sh(laden, -22)); p(x + 15, y + k, sh(laden, -22)); }
    r(x - 3, y + 26, 20, 4, '#7a4a2a'); r(x - 3, y + 26, 20, 1, '#a8703c'); for (let k = 0; k < 10; k++) { E(x - 2 + k * 2, y + 25, 1.6, 1.8, k % 3 ? '#e04a5c' : '#ff8a9c'); p(x - 3 + k * 2, y + 27, '#3f8a3a'); } };
  [[14], [38], [92], [116]].forEach(([x]) => fenster(x + 6 > 0 ? x : x, 44));
  r(61, 52, 28, 28, '#fff7e8'); E(75, 52, 14, 10, '#fff7e8'); r(63, 54, 24, 26, '#5a3a24'); E(75, 54, 12, 9, '#5a3a24'); r(74, 46, 2, 34, '#2a1a10'); for (let k = 0; k < 4; k++) { r(65, 58 + k * 6, 8, 5, '#6e4425'); r(77, 58 + k * 6, 8, 5, '#6e4425'); } E(75, 53, 8, 5, '#2d4a6a'); r(72, 74, 2, 2, '#c9a03a'); r(77, 74, 2, 2, '#c9a03a');
  // Vordach mit Pfosten, Namensschild mit „CAMPOLINDO“
  r(0, 66, W, 5, '#5a3a24'); r(0, 66, W, 1, '#a06a38'); r(0, 71, W, 2, '#2a1a12'); for (let x = 0; x < W; x += 5) r(x, 64, 4, 2, '#8a6a4a'); for (let x = 8; x < W; x += 44) { r(x, 72, 4, 20, '#3a3b44'); r(x, 72, 1, 20, '#7a7c8a'); lin(r, x + 4, 78, x + 12, 72, '#3a3b44'); lin(r, x, 78, x - 8, 72, '#3a3b44'); }
  const tw = A.textWidth('CAMPOLINDO', 1); r(75 - (tw >> 1) - 5, 58, tw + 10, 11, '#16365e'); r(75 - (tw >> 1) - 3, 60, tw + 6, 7, '#eef6ff'); A.drawText(g, 'CAMPOLINDO', 75 - (tw >> 1), 61, '#1f4a8a');
  // Bank, Koffer, Blumentöpfe vor dem Haus
  r(114, 84, 26, 3, '#a8803a'); r(114, 84, 26, 1, '#d4a860'); r(116, 87, 2, 5, '#2a2b32'); r(136, 87, 2, 5, '#2a2b32'); r(18, 83, 12, 9, '#8a5a34'); r(18, 83, 12, 2, '#b07a48'); r(22, 81, 4, 2, '#2a1a12'); r(19, 87, 10, 1, '#c9a03a'); E(48, 88, 4, 4, '#c4603a'); [[46, '#d4302a'], [49, '#ff8fb1'], [51, '#ffd23f']].forEach(([x, col]) => E(x, 83, 1.8, 1.8, col)); r(44, 85, 8, 1, '#3f8a3a');
  outline(g, 0, 0, W, H, OUT); return c;
}

/* ---------- Bodendetails ---------- */
if (A.BODEN29) Object.assign(A.BODEN29, {
  pfuetze(g, x, y, w, h) { const P = pen(g, x, y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = (i - w / 2) / (w / 2), dy = (j - h / 2) / (h / 2), d = dx * dx + dy * dy + (hash(i, j, 401) - 0.5) * 0.18; if (d < 0.8) P.p(i, j, d < 0.45 ? (j < h / 2 ? '#a8d0e4' : '#7fb0cc') : '#6a8aa0'); else if (d < 0.95) P.p(i, j, '#9a8a6a'); } for (let k = 0; k < 3; k++) P.r(Math.round(w * 0.25 + k * w * 0.18), Math.round(h * 0.35 + k * 1.2), Math.max(2, w >> 3), 1, '#e8f6ff'); },
  radspur(g, x, y, w, h) { const P = pen(g, x, y); [Math.round(h * 0.28), Math.round(h * 0.72)].forEach((yy, i) => { for (let k = 0; k < w; k++) { const y2 = yy + Math.round(Math.sin(k * 0.09 + i) * 1.4); P.p(k, y2, '#a8884e'); P.p(k, y2 + 1, '#c8a870'); if (k % 7 === 0) P.p(k, y2 - 1, '#c8a870'); } }); },
  trittsteine(g, x, y, w, h) { const P = pen(g, x, y); const n = Math.max(2, Math.floor(w / 14)); for (let k = 0; k < n; k++) { const sx = 4 + k * Math.floor((w - 12) / Math.max(1, n - 1)), sy = Math.floor(h / 2) + (k % 2 ? 2 : -2), c = ['#b8aa8a', '#a89a7a', '#c9bc9c'][k % 3]; ell(g, x + sx + 5, y + sy + 3, 6, 3.6, '#5e5240', 0, 0); ell(g, x + sx + 5, y + sy + 2, 6, 3.6, c, 0, 0); ell(g, x + sx + 3, y + sy + 1, 3, 1.4, sh(c, 24), 0, 0); } },
  rayuela(g, x, y, w, h) { const P = pen(g, x, y), C = '#f6f0e0';
    const cells = [[0, 40, 1], [0, 30, 2], [0, 20, 3], [-5, 10, 4], [5, 10, 5], [0, 0, 6]]; cells.forEach(([dx, dy, n]) => { const cx = 10 + dx, cy = dy; P.r(cx, cy, 10, 1, C); P.r(cx, cy + 9, 10, 1, C); P.r(cx, cy, 1, 10, C); P.r(cx + 9, cy, 1, 10, C); if (A.drawText) A.drawText(g, String(n), x + cx + 4, y + cy + 3, C); }); },
  moos(g, x, y, w, h) { for (let k = 0; k < w * h / 14; k++) { const a = Math.floor(hash(k, x, 411) * w), b = Math.floor(hash(k, y, 412) * h), P = pen(g, x + a, y + b); P.p(0, 0, '#5a8a3a'); P.p(1, 0, '#7ab04a'); P.p(0, 1, '#4a7a2e'); } },
  scharrspur(g, x, y, w, h) { for (let k = 0; k < w * h / 70; k++) { const a = Math.floor(hash(k, x, 421) * w), b = Math.floor(hash(k, y, 422) * h), P = pen(g, x + a, y + b); P.r(0, 0, 4, 1, '#a8884e'); P.p(1, 1, '#a8884e'); P.p(3, 1, '#a8884e'); P.p(2, -1, '#c8a870'); } },
  bluetenwiese(g, x, y, w, h) { for (let k = 0; k < w * h / 20; k++) { const a = Math.floor(hash(k, x, 431) * w), b = Math.floor(hash(k, y, 432) * h), P = pen(g, x + a, y + b), n = hash(k, 3, 433); P.p(0, 1, '#4f9a44'); P.p(0, 0, n < 0.3 ? '#ffffff' : n < 0.55 ? '#ffd23f' : n < 0.8 ? '#ff8fb1' : '#b890e8'); } }
});

/* ---------- Registrierung ---------- */
Gr.atlasAussen = atlas; Gr.bahnhofCampo = bahnhofCampo;
const wrap = A.u3Texturen;
A.u3Texturen = function (scene) {
  const tx = scene.textures;
  if (!AUS) {
    sicher41('Atlas Granja', () => { if (!tx.exists('u3gr')) { const at = atlas(), t = tx.addCanvas('u3gr', at.canvas); at.frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h)); } });
    sicher41('Bahnhof Campolindo', () => { if (!tx.exists('u3-bahnhof-campo')) tx.addCanvas('u3-bahnhof-campo', bahnhofCampo()); });
  }
  return wrap ? wrap.apply(this, arguments) : undefined;
};
function sicher41(was, f) { try { f(); } catch (e) { console.warn('Granja 4.1 · ' + was, e); } }
})();
