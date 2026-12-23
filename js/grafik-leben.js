/* =====================================================================
   LX.Art (Teil 7, neu in 1.7) – „Lebendige Welt“
   Grafik-Aufwertung nach Stilbrief §2–4 und den Vorbildern (dichte 16-Bit-Szenen):
   - Boden neu: Gras mit Flecken und Halmen, Erdwege mit Kieseln, Pflaster mit Moos, Azulejo-Plätze,
     Gartenerde, Waldboden am Rand, Höhenstufen (Kanten mit Treppen), Blumenbeete mit Steinrand.
   - Hohes Gras (Kacheln mit Wind und Rascheln, Halme über den Füßen), Blätter beim Durchlaufen.
   - Bäume neu (Laubbaum, Olive, Orange, Zitrone, Schirmpinie, Palme, Waldbaum), Büsche, Teich mit Steinufer.
   - Häuser neu (zweistöckig, Balkon, Bougainvillea, Rauch), Schule neu, Deko-Atlas mit vielen Requisiten,
     Tiere (Vögel, Frosch, Eidechse, Fisch), Innenräume neu (Böden, Wände, Wandschmuck, Möbel).
   Alles wird wie bisher pixelgenau auf Canvas gezeichnet. Ältere Funktionen aus Teil 1–6 werden hier ersetzt.
   ===================================================================== */
(function () {
const A = LX.Art, { cv, rgb, hash, rng, pen, outline, ell, shade } = A;
const T = 16;
// weiches Rauschen (bilinear) und geordnetes Dithering für den 16-Bit-Look
function vnoise(x, y, cell, seed) {
  const gx = Math.floor(x / cell), gy = Math.floor(y / cell), fx = x / cell - gx, fy = y / cell - gy;
  const s = t => t * t * (3 - 2 * t), a = hash(gx, gy, seed), b = hash(gx + 1, gy, seed), c = hash(gx, gy + 1, seed), d = hash(gx + 1, gy + 1, seed);
  const u = s(fx), v = s(fy); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.5);
const dith = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
A.vnoise = vnoise; A.dith = dith;

/* ---------- Paletten ---------- */
const GRAS = ['#a9d977', '#8fcb62', '#78ba51', '#64a646', '#4f8e3a', '#3d7431'];
const WALD = ['#7aa451', '#5f9043', '#4c7c39', '#3e6a31', '#305727', '#24451f'];
const WEG = { b: '#e3c690', d: '#cfac72', l: '#f0dcab', rim: '#b08752', peb: '#c4a070', pebL: '#f6e8c4', pebD: '#9f7e52' };
const STEIN = ['#e6d3ae', '#dcc59c', '#ecdcbc', '#d3b98e', '#e1cba3'];
A.PAL_GRAS = GRAS;

/* ---------- Boden: ein großes Bild aus den Flächen-Daten ---------- */
A.ground = function (C, shadows) {
  const M = C.map, MW = M.w, MH = M.h, W = MW * T, H = MH * T, grid = A.buildGrid(C);
  const { c, g } = cv(W, H), img = g.createImageData(W, H), d = img.data;
  const G = GRAS.map(rgb), WD = WALD.map(rgb), WG = { b: rgb(WEG.b), d: rgb(WEG.d), l: rgb(WEG.l) }, ST = STEIN.map(rgb);
  const mortar = rgb('#b39676'), mortarD = rgb('#9c7f60'), moss = rgb('#86a85a');
  const tA = rgb('#d98b5e'), tB = rgb('#cf7f52'), tL = rgb('#e8a174'), grout = rgb('#b5643c');
  const AZW = rgb('#f1ece0'), AZB = rgb('#4f7fbf'), AZL = rgb('#a9c3e3'), AZY = rgb('#e9c46a'), AZG = rgb('#c9bfa8');
  const ER = [rgb('#7a4f33'), rgb('#8d5e3d'), rgb('#a06d48'), rgb('#5f3c27')];
  // Gras unter dem hohen Gras etwas dunkler (keine Löcher zwischen den Halmen)
  const unterGras = new Uint8Array(MW * MH); (M.gras || []).forEach(z => { const [x0, y0, w, h] = z.r || z; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = x0 + i, y = y0 + j; if (x >= 0 && y >= 0 && x < MW && y < MH) unterGras[y * MW + x] = 1; } });
  // Pflaster-Reihen mit wechselnden Steinbreiten
  const plazaStone = (x, y) => { const row = Math.floor(y / 6), ly = y - row * 6; let sx = -(row * 5 % 9), k = 0, w = 0;
    while (true) { w = 6 + Math.floor(hash(k, row, 3) * 5); if (sx + w > x) break; sx += w; k++; if (k > 400) break; } return { lx: x - sx, ly, w, id: k * 977 + row }; };
  for (let y = 0; y < H; y++) { const ty = y >> 4; for (let x = 0; x < W; x++) {
    const t = grid[ty][x >> 4]; let col;
    if (t === 'path') { const n = vnoise(x, y, 6, 21) * 0.6 + vnoise(x, y, 23, 22) * 0.4 + dith(x, y) * 0.22, h = hash(x, y, 2); col = n < 0.3 ? WG.d : n > 0.78 ? WG.l : WG.b; if (h < 0.03) col = WG.d; else if (h > 0.985) col = WG.l; }
    else if (t === 'plaza') { const s = plazaStone(x, y);
      if (s.lx === 0 || s.ly === 0) col = hash(x, y, 77) < 0.12 ? moss : (hash(x >> 1, y, 78) < 0.5 ? mortar : mortarD);
      else { col = ST[Math.floor(hash(s.id, 1, 3) * ST.length)]; if (s.ly === 1 || s.lx === 1) col = col.map(v => Math.min(255, v + 14)); else if (s.ly === 5 || s.lx === s.w - 1) col = col.map(v => v - 22); else if (hash(x, y, 79) < 0.04) col = col.map(v => v - 10); } }
    else if (t === 'market') { const lx = x & 7, ly = y & 7; if (lx === 0 || ly === 0) col = grout; else { col = (((x >> 3) + (y >> 3)) & 1) ? tA : tB; if (ly === 1 && lx < 7) col = tL; else if (hash(x, y, 5) < 0.05) col = col.map(v => v - 14); } }
    else if (t === 'azul') { // Azulejo-Platz: weiße Fliesen mit blauem Stern und Kreisbögen an den Ecken
      const lx = x & 15, ly = y & 15, cx = Math.abs(lx - 7.5), cy = Math.abs(ly - 7.5), r = Math.hypot(lx < 8 ? lx : 15 - lx, ly < 8 ? ly : 15 - ly);
      if (lx === 0 || ly === 0) col = AZG; else if (r < 3.6 && r > 2.6) col = AZB; else if (r <= 2.6) col = AZL;
      else if (cx + cy < 1.6) col = AZY; else if ((cx < 0.6 && cy < 4) || (cy < 0.6 && cx < 4)) col = AZL; else if (Math.abs(cx - cy) < 0.6 && cx < 3 && cx > 1) col = AZB; else col = AZW; }
    else if (t === 'dirt') { const fur = (y % 5); col = fur === 0 ? ER[3] : fur === 1 ? ER[2] : (hash(x, y, 31) < 0.5 ? ER[1] : ER[0]); }
    else { // Gras: Flecken in drei Tönen, zum Rand hin Waldboden
      const edge = Math.max(0, 1 - Math.min(x, y, W - 1 - x, H - 1 - y) / 70), n = vnoise(x, y, 38, 11) * 0.62 + vnoise(x, y, 11, 12) * 0.38 + dith(x, y) * 0.18;
      const P = edge + (n - 0.5) * 0.5 > 0.42 ? WD : G; let k = n > 0.62 ? 1 : n > 0.4 ? 2 : 3; if (unterGras[ty * MW + (x >> 4)]) k = Math.min(5, k + 1);
      col = P[k]; }
    const i = (y * W + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
  } }
  g.putImageData(img, 0, 0);
  const { r, p } = pen(g);
  const isSoft = t => t === 'grass' || t === 'water';
  const soft = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || isSoft(grid[y][x]);
  const gcol = (x, y) => { const edge = Math.max(0, 1 - Math.min(x, y, W - 1 - x, H - 1 - y) / 70); return (edge > 0.35 ? WALD : GRAS)[2]; };
  // Ränder: Gras hängt unregelmäßig über, darunter eine dunkle Erdkante (Tiefe)
  for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
    const t = grid[ty][tx]; if (isSoft(t)) continue;
    const bx = tx * T, by = ty * T, stone = t !== 'path' && t !== 'dirt', rim = t === 'market' ? '#a85a35' : stone ? '#a88a64' : WEG.rim;
    const depth = i => { const h = hash(bx + i, by + i * 3, 11); return stone ? (h < 0.65 ? 1 : 2) : (h < 0.25 ? 1 : h < 0.75 ? 2 : 3); };
    if (soft(tx, ty - 1)) for (let i = 0; i < 16; i++) { const k = depth(i); r(bx + i, by, 1, k, gcol(bx + i, by)); p(bx + i, by + k, rim); if (hash(bx + i, by, 13) < 0.25) p(bx + i, by + k - 1, GRAS[0]); }
    if (soft(tx, ty + 1)) for (let i = 0; i < 16; i++) { const k = depth(i + 20); r(bx + i, by + 16 - k, 1, k, gcol(bx + i, by + 15)); p(bx + i, by + 15 - k, shade(rim, 25)); }
    if (soft(tx - 1, ty)) for (let i = 0; i < 16; i++) { const k = depth(i + 40); r(bx, by + i, k, 1, gcol(bx, by + i)); p(bx + k, by + i, rim); }
    if (soft(tx + 1, ty)) for (let i = 0; i < 16; i++) { const k = depth(i + 60); r(bx + 16 - k, by + i, k, 1, gcol(bx + 15, by + i)); p(bx + 15 - k, by + i, rim); }
  }
  // Halme, Klee, Wildblumen, Kiesel
  const R = rng(1234), FL = ['#ffffff', '#ffe066', '#ff9fc0', '#c3a2f2', '#ff7a5c', '#9ad8ff'];
  for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
    const t = grid[ty][tx], bx = tx * T, by = ty * T;
    if (t === 'grass') {
      const edge = Math.max(0, 1 - Math.min(bx, by, W - bx, H - by) / 70), P = edge > 0.35 ? WALD : GRAS;
      for (let k = 0; k < 5; k++) { if (R() > 0.62) continue; const x = bx + 1 + Math.floor(R() * 13), y = by + 2 + Math.floor(R() * 13), big = R() < 0.35;
        p(x, y, P[4]); p(x + 2, y, P[4]); p(x + 1, y - 1, P[4]); p(x + 1, y, P[0]); if (big) { p(x - 1, y - 1, P[4]); p(x + 3, y - 1, P[4]); p(x + 1, y - 2, P[5]); p(x, y - 1, P[1]); } }
      if (R() < 0.08) { const x = bx + 3 + Math.floor(R() * 10), y = by + 3 + Math.floor(R() * 10); [[0, 0], [2, 0], [1, -1], [1, 1]].forEach(([a, b]) => p(x + a, y + b, P[1])); p(x + 1, y, P[0]); }   // Klee
      if (R() < 0.11 && edge < 0.4) { const n = 1 + Math.floor(R() * 3), fc = FL[Math.floor(R() * FL.length)];
        for (let k = 0; k < n; k++) { const x = bx + 2 + Math.floor(R() * 12), y = by + 2 + Math.floor(R() * 12);
          p(x, y + 1, P[4]); p(x - 1, y, fc); p(x + 1, y, fc); p(x, y - 1, fc); p(x, y, fc === '#ffe066' ? '#f08a2b' : '#ffe27a'); } }
      if (edge > 0.3 && R() < 0.12) { const x = bx + 4 + Math.floor(R() * 8), y = by + 4 + Math.floor(R() * 8); p(x, y, '#c9a46c'); p(x + 1, y, '#a07850'); }   // Laub am Waldrand
    } else if (t === 'path') { for (let k = 0; k < 2; k++) if (R() < 0.45) { const x = bx + 2 + Math.floor(R() * 12), y = by + 2 + Math.floor(R() * 12); r(x, y, 2, 1, WEG.peb); p(x, y - 1, WEG.pebL); p(x + 1, y + 1, WEG.pebD); } }
    else if (t === 'dirt' && R() < 0.4) { const x = bx + 2 + Math.floor(R() * 12), y = by + 2 + Math.floor(R() * 3) * 5 + 1; p(x, y, '#5aa040'); p(x + 1, y - 1, '#7cc35a'); p(x - 1, y - 1, '#5aa040'); }
  }
  // Blumenbeete mit Steinrand
  for (const [x0, y0, w, h] of (M.beds || [])) A.beet81(g, x0 * T, y0 * T, w * T, h * T);   // 8.1: neu gezeichnet
  // Höhenstufen: Erd- und Felskante mit Grasüberhang, Treppen als Lücken
  (M.kanten || []).forEach(K => A.kante(g, K));
  // Schatten der Objekte (Licht von oben links)
  for (const s of shadows) { if (!s.sw) continue; const ry = Math.max(2.5, Math.min(7, s.sw * 0.16)); ell(g, s.x + 2, s.y - 1, s.sw, ry, 'rgba(24,46,30,0.24)'); }
  A.cache.grid = grid;
  return c;
};
// 8.1: Blumenbeet mit runden Randsteinen, Blattpolstern und erkennbaren Blüten (Farben stehen in Gruppen)
A.beet81 = function (g, bx, by, bw, bh) {
  const { r, p } = pen(g), RAND = ['#cfc4b0', '#b9ad98', '#a4977f'], FB = [['#e8424a', '#ff8a7a', '#ffe27a'], ['#ffd23f', '#fff0a0', '#d98a12'], ['#ff8fb1', '#ffd0e0', '#ffe27a'], ['#fff8ea', '#ffffff', '#ffc93c'], ['#a86ae0', '#d8b0ff', '#ffe27a'], ['#ff8a3c', '#ffc080', '#7a3a1a']];
  r(bx + 1, by + bh, bw, 1, 'rgba(24,46,30,0.28)'); r(bx + 1, by + 1, bw - 2, bh - 2, '#5a3a26');
  for (let y = by + 3; y < by + bh - 3; y++) for (let x = bx + 3; x < bx + bw - 3; x++) { const n = hash(x, y, 811); p(x, y, n < 0.14 ? '#4a2e1e' : n > 0.88 ? '#76503a' : '#63422c'); }
  const stein = (x, y, w, h, k) => { const c = RAND[Math.floor(hash(x, y, 812) * 3)]; r(x, y, w, h, c); r(x, y, w, 1, shade(c, 22)); r(x, y + h - 1, w, 1, shade(c, -38)); r(x + w - 1, y, 1, h, shade(c, -24)); void k; };
  for (let x = bx; x < bx + bw;) { const w = Math.min(bx + bw - x, 5 + Math.floor(hash(x, by, 813) * 3)); stein(x, by, w, 3); stein(x, by + bh - 4, w, 4); x += w; }
  for (let y = by + 3; y < by + bh - 4; y += 4) { stein(bx, y, 3, Math.min(4, by + bh - 4 - y)); stein(bx + bw - 3, y, 3, Math.min(4, by + bh - 4 - y)); }
  const zeilen = Math.max(1, Math.round((bh - 9) / 6));
  for (let j = 0; j < zeilen; j++) { const y = by + 6 + j * 6 + (zeilen === 1 ? 2 : 0);
    for (let x = bx + 5 + (j % 2) * 3; x < bx + bw - 5; x += 6) { const F = FB[Math.floor(hash(Math.floor((x - bx) / 20), j + by, 814) * 6)], h = Math.floor(hash(x, y, 815) * 2);
      r(x - 2, y + 1, 5, 2, '#2f7a34'); r(x - 3, y + 2, 7, 1, '#3f8f3c'); p(x - 2, y, '#5fae4c'); p(x + 2, y, '#4f9a3c'); p(x, y + 3, '#24602a');
      const by2 = y - 2 - h; r(x, by2 + 2, 1, 2 + h, '#3f8f3c'); r(x - 1, by2, 3, 1, F[0]); r(x, by2 - 1, 1, 3, F[0]); p(x - 1, by2 - 1, F[1]); p(x, by2, F[2]); p(x + 1, by2 + 1, shade(F[0], -30));
      if (hash(x, y, 816) < 0.45) { p(x + 3, y, F[0]); p(x + 3, y - 1, F[1]); } } }
};
// Kante { x, y, w, treppen: [x…] } in Kacheln: Fläche y gehört zur Felswand (unpassierbar außer Treppen)
A.kante = function (g, K) {
  const { r, p } = pen(g), x0 = K.x * T, y0 = K.y * T, w = K.w * T, tr = (K.treppen || []).map(v => v * T);
  const FACE = ['#b08a5c', '#9a7449', '#80603c', '#654a2f'], ROCK = ['#c2b29a', '#a39279', '#7f705a'];
  for (let x = x0; x < x0 + w; x++) {
    const stair = tr.some(s => x >= s && x < s + T); if (stair) continue;
    const top = 2 + Math.floor(hash(x >> 1, K.y, 41) * 2);
    for (let y = y0; y < y0 + 15; y++) { let col;
      if (y < y0 + top) col = y === y0 + top - 1 ? GRAS[4] : GRAS[2];
      else { const n = vnoise(x, y, 5, 42) + dith(x, y) * 0.3; col = n > 0.66 ? FACE[0] : n > 0.42 ? FACE[1] : n > 0.22 ? FACE[2] : FACE[3]; if (y === y0 + 14) col = FACE[3]; }
      p(x, y, col); }
    if (hash(x, K.y, 43) < 0.12) { p(x, y0 + top, GRAS[3]); p(x, y0 + top + 1, GRAS[4]); }   // hängende Halme
  }
  // Steine in der Wand
  for (let k = 0; k < K.w * 3; k++) { const sx = x0 + Math.floor(hash(k, K.y, 44) * (w - 6)), sy = y0 + 5 + Math.floor(hash(k, K.y, 45) * 6);
    if (tr.some(s => sx + 6 > s && sx < s + T)) continue; ell(g, sx + 3, sy + 2, 3, 2, ROCK[1]); p(sx + 2, sy + 1, ROCK[0]); p(sx + 3, sy + 1, ROCK[0]); r(sx + 1, sy + 3, 4, 1, ROCK[2]); }
  // Wurzeln
  for (let k = 0; k < K.w; k++) { const sx = x0 + Math.floor(hash(k, K.y, 46) * w); if (tr.some(s => sx + 2 > s && sx < s + T)) continue; p(sx, y0 + 3, '#5e3d27'); p(sx + 1, y0 + 4, '#5e3d27'); p(sx + 1, y0 + 5, '#5e3d27'); }
  // Schatten am Fuß
  for (let x = x0; x < x0 + w; x++) { if (tr.some(s => x >= s && x < s + T)) continue; g.fillStyle = 'rgba(30,40,20,0.28)'; g.fillRect(x, y0 + 15, 1, 2); }
  // Treppen
  tr.forEach(s => { for (let k = 0; k < 4; k++) { const y = y0 + k * 4 - 1; r(s, y, T, 4, k % 2 ? '#d8c7a6' : '#cbb893'); r(s, y, T, 1, '#efe2c4'); r(s, y + 3, T, 1, '#a99572'); }
    r(s - 1, y0 - 1, 1, 17, '#8f7a5a'); r(s + T, y0 - 1, 1, 17, '#8f7a5a'); });
  // runde Enden
  [x0, x0 + w - 1].forEach((ex, i) => { for (let y = y0 + 2; y < y0 + 15; y++) { p(ex, y, FACE[3]); } ell(g, i ? ex - 1 : ex + 1, y0 + 12, 3, 3, ROCK[1]); p(i ? ex - 2 : ex, y0 + 11, ROCK[0]); });
};

/* ---------- Teich mit Steinufer, Seerosen und Lichtreflexen (3 Frames) ---------- */
A.pond = function (C) {
  const reg = C.map.ground.find(q => q.t === 'water'), [x0, y0, w, h] = reg.r;
  const PW = w * T, PH = h * T, rr = 18, { c, g } = cv(PW * 3, PH);
  const lily = rng(31), pads = []; for (let k = 0; k < 7; k++) pads.push([22 + lily() * (PW - 44), 20 + lily() * (PH - 36), lily() < 0.4]);
  const rip = rng(32), rips = []; for (let k = 0; k < 16; k++) rips.push([10 + rip() * (PW - 24), 14 + rip() * (PH - 24)]);
  const edgeOf = (x, y) => { const wob = (hash(Math.floor(x / 5), Math.floor(y / 5), 33) - 0.5) * 3;
    const qx = Math.max(rr - x, 0, x - (PW - 1 - rr)), qy = Math.max(rr - y, 0, y - (PH - 1 - rr));
    if (qx > 0 && qy > 0) { const cd = Math.hypot(qx, qy); return rr - cd + wob; } return Math.min(x, y, PW - 1 - x, PH - 1 - y) + wob; };
  for (let f = 0; f < 3; f++) {
    const o = f * PW, { r, p } = pen(g, o, 0);
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      const e = edgeOf(x, y); if (e < 0) continue; let col;
      if (e < 3) { const st = hash(x >> 2, y >> 2, 34); col = st < 0.5 ? '#a89a84' : st < 0.8 ? '#c4b8a2' : '#8a7c66'; if (((x + y) & 3) === 0) col = '#6f6352'; }
      else if (e < 4.2) col = '#5fb9c4';
      else if (e < 8) col = y < PH * 0.35 ? '#3f9fb5' : '#4cb0c2';
      else { const n = vnoise(x, y, 14, 35 + f) + dith(x, y) * 0.2; col = n > 0.6 ? '#3a93b0' : n > 0.35 ? '#2f84a6' : '#28769a'; if (y < 12) col = '#2b7ba0'; }
      p(x, y, col);
    }
    // Spiegelung des Ufers oben (dunkler Streifen) und Lichtreflexe
    for (let x = 6; x < PW - 6; x++) if (edgeOf(x, 5) > 4) { p(x, 5, '#2a6f8e'); if (hash(x, 1, 36) < 0.5) p(x, 6, '#2a6f8e'); }
    rips.forEach(([x, y], k) => { const sx = Math.round(x + ((f + k) % 3) * 2); if (edgeOf(sx, y) < 8) return; r(sx, Math.round(y), 3, 1, '#9fe2ee'); if ((k + f) % 3 === 0) p(sx + 1, Math.round(y) - 1, '#ffffff'); });
    pads.forEach(([x, y, bl], k) => { if (edgeOf(x, y) < 9) return; ell(g, x, y, 4.5, 2.8, '#3f8f3c', o); ell(g, x - 0.5, y - 0.5, 3.6, 2, '#5fae4c', o); ell(g, x - 1, y - 1, 1.6, 0.9, '#8fd46d', o); p(Math.round(x) + 2, Math.round(y) - 1, '#2f84a6');
      if (bl) { p(Math.round(x), Math.round(y) - 2, '#ff8fb8'); p(Math.round(x) + 1, Math.round(y) - 2, '#ffc2d8'); p(Math.round(x) - 1, Math.round(y) - 1, '#ff8fb8'); p(Math.round(x), Math.round(y) - 1, '#ffe27a'); } });
  }
  return { canvas: c, x: x0 * T, y: y0 * T, w: PW, h: PH };
};

/* ---------- Hohes Gras: 2 Varianten × 4 Frames (Ruhe A, Wind, rascheln links, rascheln rechts), 16×20 ---------- */
A.hohesGras = function () {
  const { c, g } = cv(16 * 8, 20), P = ['#c2e67e', '#9fd364', '#7fbf50', '#64a842', '#4c8d36', '#36702b'];
  // Büschel: gezackte Spitzen, unten dunkel, oben hell; lean = Neigung der Spitzen
  const tuft = (o, bx, by, w, hgt, lean, seed) => {
    for (let dx = -w; dx <= w; dx++) {
      const spike = ((dx + seed) & 1) ? 0 : 2 + (hash(dx, seed, 54) < 0.5 ? 1 : 0), top = Math.round(hgt - Math.abs(dx) * 0.7 + spike);
      for (let i = 0; i < top; i++) { const t = i / Math.max(1, top), x = bx + dx + Math.round(lean * t * t * (Math.abs(dx) < 2 ? 1.2 : 0.8)), y = by - i; if (x < 0 || x > 15 || y < 0) continue;
        let k = t > 0.8 ? 0 : t > 0.55 ? 1 : t > 0.3 ? 2 : t > 0.12 ? 3 : 4; if (dx > w * 0.4 && k < 4) k++; if (dx < -w * 0.4 && k > 0 && t > 0.3) k--;
        g.fillStyle = P[k]; g.fillRect(o + x, y, 1, 1); }
      // dunkle Kante am Fuß
      const x = bx + dx; if (x >= 0 && x <= 15) { g.fillStyle = P[5]; g.fillRect(o + x, by + 1, 1, 1); }
    }
  };
  for (let v = 0; v < 2; v++) for (let f = 0; f < 4; f++) {
    const o = (v * 4 + f) * 16, lean = f === 0 ? 0 : f === 1 ? 1 : f === 2 ? -2 : 2;
    g.fillStyle = P[5]; g.fillRect(o, 17, 16, 2); g.fillStyle = P[4]; g.fillRect(o, 12, 16, 5);
    // hintere Reihe (oben), vordere Reihe (unten), versetzt je Variante
    const back = v ? [[3, 10, 4, 9], [12, 10, 4, 10]] : [[0, 10, 3, 8], [8, 10, 4, 10], [16, 10, 3, 8]];
    const front = v ? [[-1, 17, 4, 9], [7, 17, 5, 10], [15, 17, 4, 9]] : [[4, 17, 5, 10], [13, 17, 4, 9]];
    back.forEach(([x, y, w, h], i) => tuft(o, x, y, w, h, lean * 0.7, v * 7 + i));
    front.forEach(([x, y, w, h], i) => tuft(o, x, y, w, h, lean, v * 13 + i + 3));
    // Samenrispen und Blüten
    const sx = (v ? 7 : 4) + (lean > 0 ? 1 : lean < 0 ? -1 : 0); g.fillStyle = '#efe0a0'; g.fillRect(o + sx, 3 + v, 1, 2); g.fillStyle = '#d8c070'; g.fillRect(o + sx, 5 + v, 1, 1);
    if (v === 1) { g.fillStyle = '#ffffff'; g.fillRect(o + 12 + (lean > 0 ? 1 : 0), 6, 1, 1); }
  }
  return c;
};
// Halme über den Füßen der Figur (16×9, 2 Frames)
A.grasFuss = function () {
  const { c, g } = cv(32, 9), P = ['#c2e67e', '#9fd364', '#7fbf50', '#64a842', '#4c8d36', '#36702b'];
  for (let f = 0; f < 2; f++) { const o = f * 16;
    for (let x = 1; x < 15; x++) { const spike = (x & 1) ? 0 : 2, hgt = 4 + spike - Math.abs(x - 7.5) * 0.25;
      for (let i = 0; i < hgt; i++) { const t = i / hgt, xx = x + (f && t > 0.5 ? 1 : 0); if (xx > 15) continue; g.fillStyle = P[t > 0.75 ? 0 : t > 0.45 ? 1 : t > 0.2 ? 2 : 3]; g.fillRect(o + xx, 8 - i, 1, 1); } }
    g.fillStyle = P[5]; g.fillRect(o + 2, 8, 12, 1); }
  return c;
};
// Blatt (Partikel beim Rascheln), 2 Frames 3×3
A.blatt = function () { const { c, g } = cv(6, 3); [[0, ['#7dbf55', '#4d9039']], [3, ['#9ed06a', '#62a845']]].forEach(([o, [a, b]], f) => { g.fillStyle = a; g.fillRect(o + (f ? 0 : 1), 0, 2, 1); g.fillRect(o + 1, 1, 1, 1); g.fillStyle = b; g.fillRect(o + (f ? 2 : 0), 1, 1, 1); g.fillRect(o + 1, 2, 1, 1); }); return c; };

/* ---------- Bäume mit fünf Tönen, Dithering und Blatt-Glanzlichtern ---------- */
function canopy(g, ox, oy, blobs, pal, seed, cw, ch) {
  for (let y = 1; y < ch - 1; y++) for (let x = 1; x < cw - 1; x++) {
    let best = -1, bn = null;
    for (const b of blobs) { const dx = (x + 0.5 - b[0]) / b[2], dy = (y + 0.5 - b[1]) / (b[3] || b[2]), dd = dx * dx + dy * dy; if (dd <= 1 && 1 - dd > best) { best = 1 - dd; bn = [dx, dy, dd]; } }
    if (!bn) continue;
    // Blattbüschel: kleine Kreise im Rauschen
    const cl = vnoise(x, y, 3.2, seed) - 0.5;
    let s = -0.6 * bn[0] - 0.8 * bn[1] + cl * 0.9 + dith(x, y) * 0.28; if (bn[2] > 0.7) s -= 0.3;
    g.fillStyle = pal[s > 0.62 ? 0 : s > 0.22 ? 1 : s > -0.18 ? 2 : s > -0.55 ? 3 : 4]; g.fillRect(ox + x, oy + y, 1, 1);
  }
}
function trunk(r, p, x, y, w, h, cA, cB, cL) { r(x, y, w, h, cA); r(x + w - Math.ceil(w / 2), y, Math.ceil(w / 2), h, cB); p(x + 1, y + 2, cL); p(x, y + h - 1, cB); r(x - 2, y + h - 2, 2, 2, cB); r(x + w, y + h - 2, 2, 2, cB); }
const TREES = {
  round: { w: 32, h: 42, pal: ['#a9db78', '#82c45b', '#5fa346', '#447f37', '#2f5f2a'], blobs: s => [[16 + s, 13, 12], [9, 21, 8], [23 + s, 21, 8], [16, 25, 9]], tr: [14, 28, 4, 11], trc: ['#7b5236', '#5e3d27', '#9a6a44'] },
  wald: { w: 40, h: 50, pal: ['#7fb85a', '#5d9a45', '#457e38', '#33652e', '#234a22'], blobs: s => [[20 + s, 15, 14], [10, 25, 10], [30 + s, 24, 10], [20, 30, 12]], tr: [18, 36, 4, 12], trc: ['#6a4a30', '#4e3422', '#86603e'] },
  olive: { w: 32, h: 42, pal: ['#c3d38e', '#a1b86a', '#7f9a4c', '#5f7a39', '#45592b'], blobs: s => [[16 + s, 13, 11, 9], [8, 20, 7.5, 6], [24 + s, 19, 7, 6], [16, 22, 8, 6]], tr: [14, 25, 4, 15], trc: ['#857463', '#6a5b4c', '#a39380'], olive: true },
  orange: { w: 32, h: 42, pal: ['#8fd16a', '#62b04e', '#3f8f3e', '#2c7034', '#1f5228'], blobs: s => [[16 + s, 14, 12], [8.5, 21, 7.5], [23 + s, 21, 7.5]], tr: [14, 28, 4, 11], trc: ['#7b5236', '#5e3d27', '#9a6a44'], fruit: ['#f6a23a', '#ffd27a'] },
  lemon: { w: 32, h: 42, pal: ['#9ad870', '#6cb954', '#489a42', '#337a37', '#24592a'], blobs: s => [[16 + s, 14, 11.5], [9, 21, 7.5], [23 + s, 21, 7.5]], tr: [14, 28, 4, 11], trc: ['#7b5236', '#5e3d27', '#9a6a44'], fruit: ['#f2d43a', '#fff3a0'] }
};
A.tree = function (kind) {
  const K = TREES[kind] || TREES.round, { c, g } = cv(K.w * 2, K.h);
  for (let f = 0; f < 2; f++) {
    const o = f * K.w, { r, p } = pen(g, o, 0), [tx, ty, tw, th] = K.tr;
    if (K.olive) { r(tx, ty, tw, th, K.trc[0]); r(tx - 1, ty + 5, 2, 5, K.trc[0]); r(tx + 2, ty, 2, th, K.trc[1]); r(tx - 2, ty + th - 3, tw + 4, 3, K.trc[1]); p(tx, ty + 3, K.trc[2]); p(tx + 1, ty + 8, K.trc[2]); r(tx + 3, ty + 4, 3, 1, K.trc[0]); }
    else trunk(r, p, tx, ty, tw, th, K.trc[0], K.trc[1], K.trc[2]);
    canopy(g, o, 0, K.blobs(f), K.pal, 7 + kind.length, K.w, K.h);
    if (K.olive) [[9, 15], [20, 10], [24, 20], [13, 22], [17, 16]].forEach(([x, y]) => p(x + (y < 14 ? f : 0), y, '#4a3a5a'));
    if (K.fruit) { const R = rng(9 + kind.length); for (let k = 0; k < 11; k++) { const fx = Math.round(6 + R() * 19), fy = Math.round(7 + R() * 18); r(fx + (fy < 14 ? f : 0), fy, 2, 2, K.fruit[0]); p(fx + (fy < 14 ? f : 0), fy, K.fruit[1]); } }
    // Grasbüschel am Stamm
    [[tx - 3, ty + th], [tx + tw + 1, ty + th]].forEach(([x, y]) => { p(x, y - 1, GRAS[4]); p(x + 1, y - 2, GRAS[3]); p(x + 2, y - 1, GRAS[4]); });
    outline(g, o, 0, K.w, K.h, kind === 'wald' ? '#1a3418' : '#2c3a22');
  }
  return c;
};
A.TREE_SIZE = k => { const K = TREES[k] || TREES.round; return [K.w, K.h]; };
// Schirmpinie (48×52): hoher, gebogener Stamm, flache breite Krone
A.pinie = function () {
  const W = 48, H = 52, { c, g } = cv(W * 2, H), pal = ['#93c46a', '#6aa24e', '#4c8640', '#376a34', '#264d27'];
  for (let f = 0; f < 2; f++) { const o = f * W, { r, p } = pen(g, o, 0);
    for (let y = 14; y < 50; y++) { const x = Math.round(22 + Math.sin((y - 14) / 36 * 2.4) * 3); r(x, y, 4, 1, '#8a5a3a'); p(x + 3, y, '#64402a'); if (y % 5 === 0) p(x + 1, y, '#b07a52'); }
    r(18, 48, 12, 2, '#64402a'); r(14, 15, 10, 2, '#8a5a3a'); r(28, 13, 9, 2, '#8a5a3a');
    canopy(g, o, 0, [[24 + f, 10, 21, 8], [12, 13, 11, 6], [36 + f, 12, 11, 6]], pal, 71, W, 26);
    outline(g, o, 0, W, H, '#20361c'); }
  return c;
};
// Palme (32×56), 2 Frames Wind
A.palme = function () {
  const W = 32, H = 56, { c, g } = cv(W * 2, H);
  for (let f = 0; f < 2; f++) { const o = f * W, { r, p } = pen(g, o, 0);
    for (let y = 16; y < 54; y++) { const x = Math.round(15 + Math.sin((y - 16) / 38 * 1.8) * 3); r(x, y, 3, 1, (y >> 1) % 2 ? '#a07a50' : '#86643f'); p(x + 2, y, '#6a4c30'); }
    r(12, 53, 9, 2, '#6a4c30');
    const leaf = (ang, len) => { for (let i = 0; i < len; i++) { const t = i / len, x = 16 + Math.cos(ang) * i, y = 15 + Math.sin(ang) * i * 0.7 + t * t * 9;
      g.fillStyle = '#2f7a3a'; g.fillRect(o + Math.round(x), Math.round(y) + 1, 1, 1); g.fillStyle = t < 0.8 ? '#4fa24a' : '#7cc35a'; g.fillRect(o + Math.round(x), Math.round(y), 1, 1);
      if (i % 2 && t > 0.2) { g.fillStyle = '#3f8f40'; g.fillRect(o + Math.round(x), Math.round(y) + 2, 1, 1); } } };
    [-2.9, -2.3, -1.6, -0.9, -0.3, 0.2 + f * 0.08, 2.95 - f * 0.08].forEach((a, i) => leaf(a, 13 + (i % 2) * 2));
    ell(g, 16, 16, 3, 2, '#6a4c30', o, 0); p(15, 17, '#c9893a'); p(17, 17, '#c9893a');
    outline(g, o, 0, W, H, '#1f3a1e'); }
  return c;
};
A.cypress = function () {
  const { c, g } = cv(32, 48), pal = ['#6fae55', '#4c8f40', '#357437', '#255a2c', '#1a4122'];
  for (let f = 0; f < 2; f++) {
    const o = f * 16; pen(g, o, 0).r(7, 40, 2, 6, '#6a4a30');
    for (let y = 2; y < 43; y++) { const t = (y - 1) / 42, hw = 6 * Math.pow(Math.sin(Math.PI * Math.min(t * 1.15, 1)), 0.7), sh = f && y < 16 ? 1 : 0;
      for (let x = 1; x < 15; x++) { const dx = (x + 0.5 - 8 - sh) / Math.max(hw, 0.5); if (Math.abs(dx) > 1) continue;
        const s = -0.7 * dx - 0.4 * (t - 0.4) + (vnoise(x, y, 2.5, 21 + f) - 0.5) * 1.0 + dith(x, y) * 0.25; g.fillStyle = pal[s > 0.5 ? 0 : s > 0.1 ? 1 : s > -0.3 ? 2 : s > -0.65 ? 3 : 4]; g.fillRect(o + x, y, 1, 1); } }
    outline(g, o, 0, 16, 48, '#16301a');
  }
  return c;
};
// Büsche: 0 grün, 1 blühend, 2 Beerenstrauch, 3 Lavendel (16×14)
A.bushes = function () {
  const { c, g } = cv(64, 14);
  const PALS = [['#a2d873', '#76bd55', '#55a043', '#3d8037', '#2b5f2c'], ['#a2d873', '#76bd55', '#55a043', '#3d8037', '#2b5f2c'], ['#8fcb62', '#62a846', '#478c3a', '#336e31', '#244f26'], ['#b9a6e8', '#9a84d8', '#7a66bd', '#5c4d99', '#3f3770']];
  for (let v = 0; v < 4; v++) {
    const o = v * 16;
    if (v === 3) { for (let k = 0; k < 9; k++) { const x = 2 + k * 1.5, hh = 6 + (k % 3); g.fillStyle = '#4f8a3c'; g.fillRect(o + Math.round(x), 13 - hh + 3, 1, hh - 3); g.fillStyle = PALS[3][k % 3]; g.fillRect(o + Math.round(x), 13 - hh, 1, 3); } ell(g, 8, 12, 6, 1.6, '#3d6f30', o, 0); }
    else canopy(g, o, 0, [[5, 8, 4.5], [11, 8, 4.5], [8, 6, 4.8]], PALS[v], 11 + v, 16, 14);
    const P = pen(g, o, 0);
    if (v === 1) [[4, 6], [8, 4], [11, 7], [6, 9], [10, 10], [12, 4]].forEach(([x, y], k) => { P.p(x, y, k % 2 ? '#ffffff' : '#ff8fb8'); if (k % 3 === 0) P.p(x + 1, y, '#ffe27a'); });
    if (v === 2) [[4, 7], [7, 4], [11, 6], [6, 10], [10, 9], [9, 7]].forEach(([x, y]) => { P.p(x, y, '#c8324a'); P.p(x, y - 1, '#ff7a8a'); });
    outline(g, o, 0, 16, 14, v === 3 ? '#2b3a28' : '#22482a');
  }
  return c;
};
})();

/* =====================================================================
   Teil 7b – Häuser, Schule, Requisiten, Tiere, Hecken und Mauern
   ===================================================================== */
(function () {
const A = LX.Art, { cv, hash, rng, pen, outline, ell, shade, vnoise, dith } = A;
const T = 16;

/* ---------- Bausteine für Häuser ---------- */
// Terrakotta-Dach aus Mönch-und-Nonne-Ziegeln, Licht von links
function dach(g, ox, oy, w, h, seed, col) {
  const C = col || ['#f09a6c', '#d9693f', '#b9502f', '#8f3a22', '#6e2a19'], { r, p } = pen(g, ox, oy);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const row = Math.floor(y / 6), ly = y % 6, cx = (x + (row & 1) * 3) % 6;
    let k = cx === 0 ? 3 : cx === 1 ? 1 : cx === 5 ? 3 : cx === 4 ? 2 : 1; if (cx === 1 && ly < 2) k = 0; if (ly === 5) k = 4; if (ly === 0 && cx > 1) k = Math.max(k, 2);
    if (hash(x >> 2, y >> 1, seed) < 0.06 && k < 3) k++;
    p(x, y, C[k]);
  }
  r(0, 0, w, 2, C[3]); r(0, 0, w, 1, C[1]);                    // First
  for (let x = 0; x < w; x += 6) { r(x + 1, h - 1, 3, 1, C[4]); }   // Traufe
}
function putz(g, ox, oy, w, h, base, sh, seed) {
  const { p } = pen(g, ox, oy), L = shade(base, 8);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = vnoise(x, y, 7, seed) + dith(x, y) * 0.18; p(x, y, n > 0.74 ? L : n < 0.2 ? sh : base); }
}
function fenster(r, p, x, y, w, h, o) {
  // o: { laden, ladenS, rahmen, gitter, kasten, vorhang }
  r(x - 1, y - 1, w + 2, h + 2, o.rahmen || '#e9dfc8'); r(x, y, w, h, '#2f4f68'); r(x, y, w, Math.ceil(h / 2), '#3f6f8e');
  r(x + 1, y + 1, 2, 2, '#bfe6f8'); p(x + 1, y + 3, '#8fc9e6'); p(x + w - 3, y + h - 3, '#5f9ec0');
  if (o.vorhang) { r(x, y, 2, h, o.vorhang); r(x + w - 2, y, 2, h, o.vorhang); }
  r(x + (w >> 1), y, 1, h, o.rahmen || '#e9dfc8'); r(x, y + (h >> 1), w, 1, o.rahmen || '#e9dfc8');
  if (o.gitter) { for (let k = x; k < x + w; k += 3) r(k, y - 1, 1, h + 2, '#2b2a30'); r(x - 1, y + 2, w + 2, 1, '#2b2a30'); r(x - 1, y + h - 2, w + 2, 1, '#2b2a30'); for (let k = x + 1; k < x + w; k += 3) p(k, y - 2, '#2b2a30'); }
  if (o.laden) { [x - 5, x + w + 1].forEach(sx => { r(sx, y - 1, 4, h + 2, o.laden); for (let k = y; k < y + h + 1; k += 2) r(sx, k, 4, 1, o.ladenS); r(sx + (sx < x ? 3 : 0), y - 1, 1, h + 2, o.ladenS); }); }
  r(x - 2, y + h + 1, w + 4, 2, '#d8ccb4'); r(x - 2, y + h + 2, w + 4, 1, '#b7a98e');
  if (o.kasten) { r(x - 1, y + h + 3, w + 2, 3, '#b5552f'); r(x - 1, y + h + 3, w + 2, 1, '#d0734a');
    for (let k = 0; k < w + 2; k++) { const c = k % 3 === 0 ? o.kasten : k % 3 === 1 ? '#4f9a3c' : shade(o.kasten, 40); p(x - 1 + k, y + h + 1 + (k % 2), c); p(x - 1 + k, y + h + 2, k % 2 ? '#3f8333' : c); } }
}
function tuer(r, p, g, ox, oy, x, y, w, h, col, colS, colL) {
  ell(g, x + w / 2, y + 3, w / 2 + 1, 4, '#c9bb9f', ox, oy); r(x - 1, y + 3, w + 2, h - 3, '#c9bb9f');
  ell(g, x + w / 2, y + 4, w / 2, 3.5, col, ox, oy); r(x, y + 4, w, h - 4, col);
  for (let k = x + 3; k < x + w - 1; k += 4) r(k, y + 3, 1, h - 3, colS); r(x, y + 4, 1, h - 4, colL);
  [y + 9, y + h - 8].forEach(yy => { for (let k = x + 2; k < x + w - 1; k += 3) p(k, yy, '#2b2124'); });
  p(x + w - 4, y + h / 2 + 2, '#f2c14e'); p(x + w - 4, y + h / 2 + 3, '#b8892a');
  r(x - 4, y + h, w + 8, 2, '#d9cdb2'); r(x - 4, y + h, w + 8, 1, '#efe5cf'); r(x - 6, y + h + 2, w + 12, 1, '#b8ab90');
}
function bougainvillea(g, ox, oy, x, y, w, h, seed) {
  const { p } = pen(g, ox, oy), R = rng(seed);
  for (let k = 0; k < w * h / 5; k++) { const dx = Math.floor(R() * w), dy = Math.floor(R() * h * (1 - dx / w * 0.5)); if (R() < 0.35) { p(x + dx, y + dy, '#3f8333'); continue; }
    const c = R() < 0.5 ? '#d6337f' : R() < 0.5 ? '#f05aa0' : '#a8245f'; p(x + dx, y + dy, c); if (R() < 0.3) p(x + dx + 1, y + dy, '#ff9cc8'); }
  for (let yy = y + h; yy < y + h + 22; yy++) p(x + 2 + ((yy >> 2) & 1), yy, '#6a4a30');
}

A.TL = { dach, putz, fenster, tuer, bougainvillea };   // 8.1: gemeinsame Bausteine für die neueren Häuser
/* ---------- Häuser (96×112, 4 Varianten) ---------- */
const HV = [
  { wall: '#f8f3e6', wallS: '#e2d6bc', base: '#3f7fc4', baseS: '#2f62a0', door: ['#2f6fb3', '#22548c', '#4f8ed0'], laden: ['#3b82c4', '#2b65a0'], kasten: '#e8424a', zwei: false, bougain: 'links', lampe: true },
  { wall: '#f2d48c', wallS: '#d6b56a', base: '#b9663f', baseS: '#944c2c', door: ['#3f8a5a', '#2c6842', '#5aab74'], laden: ['#4b9a66', '#367a4e'], kasten: '#ff7aa2', zwei: false, markise: ['#2f8a86', '#fff4e6'] },
  { wall: '#f6efe2', wallS: '#dccfb3', base: '#c06a3e', baseS: '#9a4f2c', door: ['#a5452f', '#7f3221', '#c4644a'], laden: ['#2f7fa6', '#226287'], kasten: '#e8424a', zwei: true, balkon: true, bougain: 'rechts' },
  { wall: '#f4d6c6', wallS: '#d9b6a2', base: '#5a7fb0', baseS: '#42628e', door: ['#2f6fb3', '#22548c', '#4f8ed0'], laden: ['#6a93c9', '#4f77aa'], kasten: '#ffd23f', zwei: true, azulejo: true, lampe: true }];
A.houses = function () {
  const FW = 96, FH = 112, { c, g } = cv(FW * HV.length, FH);
  HV.forEach((v, i) => {
    const o = i * FW, { r, p } = pen(g, o, 0), roofH = v.zwei ? 36 : 44, wy = roofH + 2, wh = FH - 3 - wy;
    // Wand
    putz(g, o + 4, wy, 88, wh, v.wall, v.wallS, 90 + i);
    r(4, wy, 88, 4, v.wallS); r(4, wy + 4, 88, 1, shade(v.wallS, 10));                     // Schatten unter der Traufe
    r(89, wy, 3, wh, v.wallS);                                                              // Schattenseite
    [[4, wy + 5], [86, wy + 5]].forEach(([x, y]) => { for (let k = y; k < wy + wh - 8; k += 6) { r(x, k, 3, 5, shade(v.wall, -12)); r(x, k, 3, 1, shade(v.wall, 6)); } });   // Eckquader
    if (hash(i, 1, 9) < 0.9) { const bx = 14 + i * 9, by = wy + wh - 22; r(bx, by, 7, 4, '#c9a27e'); r(bx + 1, by + 1, 2, 1, '#a8805c'); r(bx + 4, by + 2, 2, 1, '#a8805c'); }   // abgeplatzter Putz
    r(4, FH - 11, 88, 8, v.base); r(4, FH - 11, 88, 1, shade(v.base, 30)); for (let x = 4; x < 92; x += 8) r(x, FH - 10, 1, 7, v.baseS);
    if (v.azulejo) for (let x = 4; x < 92; x += 4) { r(x, FH - 11, 4, 4, (x >> 2) % 2 ? '#2d63b3' : '#eef6ff'); p(x + 1, FH - 10, '#ffd23f'); }
    // Dach mit Kamin
    dach(g, o + 1, 4, 94, roofH - 4, 20 + i); r(1, roofH - 1, 94, 3, '#7a2e1c'); r(3, roofH + 2, 90, 1, 'rgba(0,0,0,0)');
    const kx = i % 2 ? 16 : 70; r(kx, 0, 10, 12, v.wall); r(kx + 7, 0, 3, 12, v.wallS); r(kx - 1, 0, 12, 2, '#9a3e28'); r(kx + 2, 2, 6, 2, '#3a2a22');
    // Tür
    tuer(r, p, g, o, 0, 40, FH - 39, 16, 34, ...v.door);
    if (v.markise) { for (let k = 0; k < 6; k++) { r(34 + k * 5, FH - 46, 5, 7, k % 2 ? v.markise[1] : v.markise[0]); r(34 + k * 5, FH - 39, 5, 1, k % 2 ? '#d8cfc0' : shade(v.markise[0], -30)); p(36 + k * 5, FH - 38, k % 2 ? v.markise[1] : v.markise[0]); } r(33, FH - 47, 30, 1, '#6a4a30'); }
    // Azulejo-Hausnummer über der Tür
    r(45, FH - 45, 6, 5, '#eef6ff'); r(45, FH - 45, 6, 1, '#2d63b3'); r(45, FH - 41, 6, 1, '#2d63b3'); r(47, FH - 44, 2, 2, '#2d63b3');
    // Fenster Erdgeschoss
    const fy = FH - 36, fo = { laden: v.laden[0], ladenS: v.laden[1], kasten: v.kasten, gitter: i === 0 || i === 2, vorhang: i === 1 ? '#f6e3b0' : null };
    fenster(r, p, 15, fy, 12, 13, fo); fenster(r, p, 69, fy, 12, 13, fo);
    if (v.zwei) { // Obergeschoss
      const uy = wy + 8; fenster(r, p, 15, uy, 12, 13, { laden: v.laden[0], ladenS: v.laden[1], kasten: v.balkon ? null : v.kasten }); fenster(r, p, 69, uy, 12, 13, { laden: v.laden[0], ladenS: v.laden[1], kasten: v.balkon ? null : v.kasten });
      if (v.balkon) { r(41, uy - 2, 14, 17, '#2f4f68'); r(41, uy - 2, 14, 7, '#3f6f8e'); r(40, uy - 3, 16, 1, '#e9dfc8'); r(47, uy - 2, 1, 17, '#e9dfc8');
        r(36, uy + 15, 24, 3, '#c9bb9f'); r(36, uy + 18, 24, 1, '#8f8068');                                   // Balkonplatte
        r(36, uy + 7, 24, 1, '#2b2a30'); for (let x = 36; x < 60; x += 2) r(x, uy + 8, 1, 7, '#2b2a30'); r(36, uy + 11, 24, 1, '#2b2a30');   // Schmiedeeisen
        [[37, '#e8424a'], [56, '#ff7aa2']].forEach(([x, cc]) => { r(x, uy + 11, 4, 4, '#b5552f'); p(x, uy + 9, cc); p(x + 2, uy + 8, cc); p(x + 1, uy + 10, '#4f9a3c'); p(x + 3, uy + 10, cc); }); }
      else { r(44, uy, 8, 10, '#2f4f68'); ell(g, 48, uy, 4, 2, '#2f4f68', o, 0); r(43, uy + 10, 10, 2, '#d8ccb4'); p(45, uy + 2, '#bfe6f8'); }
    } else { // blaue Wandtöpfe im Patio-Stil
      [32, 60].forEach(x => { r(x, wy + 8, 5, 4, '#2f6fb3'); r(x, wy + 8, 5, 1, '#5b93d1'); r(x, wy + 7, 5, 1, '#4f9a3c'); p(x + 1, wy + 6, '#e8424a'); p(x + 3, wy + 6, '#ff7aa2'); p(x + 2, wy + 5, '#e8424a'); p(x, wy + 12, '#4f9a3c'); p(x + 4, wy + 13, '#4f9a3c'); });
    }
    if (v.lampe) { r(58, FH - 44, 1, 3, '#2b2a30'); r(57, FH - 41, 4, 5, '#2b2a30'); r(58, FH - 40, 2, 3, '#ffe39a'); }
    if (v.bougain === 'links') bougainvillea(g, o, 0, 4, wy + 2, 16, 26, 300 + i);
    if (v.bougain === 'rechts') bougainvillea(g, o, 0, 74, wy + 2, 18, 22, 300 + i);
    outline(g, o, 0, FW, FH, '#5b3a2c');
  });
  return c;
};

/* ---------- Schule (176×128): Glockengiebel (Espadaña), Arkaden, zwei Geschosse ---------- */
A.escuela = function () {
  const W = 176, H = 128, { c, g } = cv(W, H), { r, p } = pen(g);
  const wy = 44;
  putz(g, 6, wy, 164, 80, '#f2dfb6', '#dcc496', 81);
  r(6, wy, 164, 4, '#d7bd8a'); r(167, wy, 3, 80, '#dcc496');
  dach(g, 2, 26, 72, 18, 82); dach(g, 102, 26, 72, 18, 83); r(2, 43, 72, 2, '#7a2e1c'); r(102, 43, 72, 2, '#7a2e1c');
  // Espadaña (Glockengiebel) mit Uhr
  r(64, 6, 48, 40, '#f2dfb6'); r(64, 6, 48, 2, '#dcc496'); r(108, 6, 4, 40, '#dcc496');
  for (let x = 62; x < 114; x++) { const top = 6 - Math.round(Math.max(0, 6 - Math.abs(x - 88) * 0.25)); r(x, top, 1, 2, '#c8553a'); }
  ell(g, 88, 4, 6, 6, '#f2dfb6'); r(80, 2, 16, 6, '#f2dfb6'); r(86, -1, 4, 3, '#c8553a'); p(88, 0, '#e9b941');
  ell(g, 88, 15, 5, 6, '#3a2a22'); r(83, 15, 10, 8, '#3a2a22'); ell(g, 88, 18, 3, 3.4, '#e9b941'); r(87, 13, 2, 3, '#7a5a2a'); p(87, 17, '#fff0a8');
  ell(g, 88, 32, 7, 7, '#5e3a20'); ell(g, 88, 32, 6, 6, '#fff7e8'); r(88, 27, 1, 5, '#17393f'); r(88, 32, 4, 1, '#17393f'); [[88, 27], [93, 32], [88, 37], [83, 32]].forEach(([x, y]) => p(x, y, '#c8553a'));
  // Schild
  const t = 'ESCUELA', tw = A.textWidth(t, 2), sx = 88 - (tw >> 1) - 6; r(sx, 48, tw + 12, 16, '#5a2a1e'); r(sx, 48, tw + 12, 1, '#e9b941'); r(sx, 63, tw + 12, 1, '#e9b941'); A.drawText(g, t, sx + 6, 51, '#f4cc57', 2);
  // Fenster beider Geschosse
  const fo = { laden: '#2d63b3', ladenS: '#20508a', kasten: '#e8424a' };
  [16, 42, 124, 150].forEach(x => fenster(r, p, x, 52, 12, 14, fo));
  [16, 150].forEach(x => fenster(r, p, x, 84, 12, 14, { laden: '#2d63b3', ladenS: '#20508a', gitter: true }));
  // Arkaden (Soportales) vor dem Eingang
  r(56, 72, 64, 52, '#c9ad7a'); r(58, 74, 60, 50, '#5e3f2a');
  [58, 78, 98].forEach(x => { ell(g, x + 10, 82, 9, 7, '#e6d0a2'); r(x + 1, 82, 18, 42, '#e6d0a2'); ell(g, x + 10, 83, 8, 6, '#3d2a1e'); r(x + 2, 83, 16, 41, '#3d2a1e'); });
  [56, 76, 96, 116].forEach(x => { r(x, 76, 4, 48, '#f2e2c0'); r(x + 3, 76, 1, 48, '#cdb486'); r(x - 1, 76, 6, 2, '#d7bd8a'); r(x - 1, 120, 6, 4, '#cdb486'); });
  r(56, 72, 64, 4, '#e6d0a2'); r(56, 75, 64, 1, '#bfa476');
  // Doppeltür im mittleren Bogen
  r(81, 92, 14, 32, '#8a4a2a'); r(87, 92, 2, 32, '#5e3a20'); for (let y = 96; y < 122; y += 8) { r(82, y, 4, 5, '#9c5a36'); r(90, y, 4, 5, '#9c5a36'); } p(86, 108, '#e9b941'); p(89, 108, '#e9b941');
  // Laternen in den Seitenbögen und Bank
  [68, 108].forEach(x => { r(x, 86, 1, 3, '#2b2a30'); r(x - 1, 89, 3, 4, '#2b2a30'); p(x, 90, '#ffe39a'); p(x, 91, '#ffd15a'); });
  r(62, 116, 12, 2, '#a8703f'); r(62, 118, 1, 4, '#5e3a20'); r(73, 118, 1, 4, '#5e3a20');
  r(102, 112, 10, 10, '#c4603a'); r(102, 112, 10, 2, '#d9774e'); ell(g, 107, 108, 6, 6, '#4f9a3c'); ell(g, 106, 106, 3, 3, '#6fbf55');
  // Sockel und Stufen
  r(6, 118, 50, 6, '#c9a97a'); r(120, 118, 50, 6, '#c9a97a'); r(6, 118, 50, 1, '#b39268'); r(120, 118, 50, 1, '#b39268');
  r(54, 124, 68, 3, '#d9cdb2'); r(54, 124, 68, 1, '#efe5cf');
  // Sonnenfleck an der rechten Mauer (Holamanders Platz)
  g.fillStyle = 'rgba(255,236,160,0.35)'; for (let y = 82; y < 116; y++) g.fillRect(124 + Math.round((y - 82) * 0.4), y, 22, 1);
  // Efeu links, Bougainvillea rechts
  for (let k = 0; k < 40; k++) { const x = 7 + Math.floor(hash(k, 5, 82) * 8), y = 50 + Math.floor(hash(k, 6, 82) * 66); r(x, y, 2, 2, k % 3 ? '#4f9a44' : '#6fbd5a'); }
  bougainvillea(g, 0, 0, 152, 70, 16, 16, 88);
  outline(g, 0, 0, W, H, '#4a2e22');
  return c;
};

/* ---------- Hecken, Mauern, Zäune mit beliebiger Länge (w Kacheln) ---------- */
const STRIP_H = { hecke: 20, mauer: 18, zaunw: 14, zaunh: 16, eisen: 18 };
A.STRIP_H = STRIP_H;
A.strip = function (kind, w) {
  const W = w * T, H = STRIP_H[kind], { c, g } = cv(W, H), { r, p } = pen(g);
  if (kind === 'hecke') {
    const pal = ['#8fcb62', '#64a846', '#4a8c3a', '#367030', '#265426'];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const top = 3 + Math.round(Math.sin(x * 0.55) * 1.2 + hash(x >> 2, 0, 61) * 2); if (y < top) continue;
      const s = (1 - y / H) * 0.9 - 0.25 + (vnoise(x, y, 3, 62) - 0.5) * 0.9 + dith(x, y) * 0.25 - (y > H - 5 ? 0.5 : 0);
      g.fillStyle = pal[s > 0.5 ? 0 : s > 0.15 ? 1 : s > -0.2 ? 2 : s > -0.55 ? 3 : 4]; g.fillRect(x, y, 1, 1); }
    for (let k = 0; k < w * 2; k++) { const x = 3 + Math.floor(hash(k, 1, 63) * (W - 6)), y = 6 + Math.floor(hash(k, 2, 63) * 8); if (hash(k, 3, 63) < 0.4) { p(x, y, '#ffffff'); p(x + 1, y, '#ffe27a'); } }
    outline(g, 0, 0, W, H, '#1f4224');
  } else if (kind === 'mauer') {
    r(1, 4, W - 2, H - 5, '#f3ecdc'); for (let x = 1; x < W - 1; x++) for (let y = 6; y < H - 2; y++) if (vnoise(x, y, 5, 64) < 0.22) p(x, y, '#ded3bb');
    r(1, 4, W - 2, 2, '#e2d6bd'); r(W - 3, 4, 2, H - 5, '#ddd0b5');
    for (let x = 1; x < W - 1; x += 6) { r(x, 1, 6, 4, '#d4603a'); r(x, 1, 6, 1, '#ee8a5f'); r(x + 5, 1, 1, 4, '#9e412a'); } r(1, 4, W - 2, 1, '#9e412a');
    r(1, H - 3, W - 2, 2, '#c4b79c');
    for (let k = 0; k < w; k++) if (hash(k, 4, 65) < 0.35) { const x = k * 16 + 4; r(x, 7, 5, 4, '#2d63b3'); r(x + 1, 8, 3, 2, '#eef6ff'); p(x + 2, 8, '#ffd23f'); }   // eingelassene Kacheln
    outline(g, 0, 0, W, H, '#6b5a44');
  } else if (kind === 'zaunw') {
    for (let x = 2; x < W - 1; x += 4) { r(x, 3, 3, H - 4, '#f6f2ea'); r(x + 2, 3, 1, H - 4, '#cfc6b4'); p(x + 1, 2, '#f6f2ea'); }
    r(1, 6, W - 2, 2, '#e6dfd0'); r(1, H - 5, W - 2, 2, '#e6dfd0'); outline(g, 0, 0, W, H, '#6b6458');
  } else if (kind === 'zaunh') {
    r(1, 6, W - 2, 2, '#cfa06a'); r(1, 11, W - 2, 2, '#cfa06a'); r(1, 7, W - 2, 1, '#b5834f'); r(1, 12, W - 2, 1, '#b5834f');
    for (let x = 2; x < W - 2; x += 8) { r(x, 3, 3, 12, '#e0bd88'); r(x + 2, 3, 1, 12, '#b5834f'); p(x + 1, 2, '#e0bd88'); }
    outline(g, 0, 0, W, H, '#5a3a22');
  } else if (kind === 'eisen') {
    r(1, 14, W - 2, 3, '#c9bfae'); r(1, 14, W - 2, 1, '#e3dccd');
    for (let x = 2; x < W - 1; x += 3) { r(x, 3, 1, 11, '#2f2d36'); p(x, 2, '#55525e'); } r(1, 5, W - 2, 1, '#2f2d36'); r(1, 11, W - 2, 1, '#2f2d36');
    for (let x = 4; x < W - 3; x += 6) { p(x, 8, '#2f2d36'); p(x - 1, 7, '#2f2d36'); p(x + 1, 7, '#2f2d36'); p(x - 1, 9, '#2f2d36'); p(x + 1, 9, '#2f2d36'); }
    outline(g, 0, 0, W, H, '#1c1b20');
  }
  return c;
};

/* ---------- Requisiten-Atlas „deko“ ---------- */
A.deko = function () {
  const { c, g } = cv(256, 256), frames = []; let cx = 0, cy = 0, rowH = 0;
  const F = (n, w, h, fn, ol = '#2b1d1f') => { if (cx + w > 256) { cx = 0; cy += rowH + 1; rowH = 0; } const x = cx, y = cy; const P = pen(g, x, y); fn(P.r, P.p, x, y); if (ol) outline(g, x, y, w, h, ol); frames.push([n, x, y, w, h]); cx += w + 1; rowH = Math.max(rowH, h); };
  const E = (x0, y0) => (x, y, rx, ry, col) => ell(g, x, y, rx, ry, col, x0, y0);
  F('amphore', 12, 18, (r, p, x, y) => { const e = E(x, y); e(6, 10, 5, 6.5, '#c4603a'); e(5, 9, 3, 4.5, '#d9774e'); r(4, 1, 4, 3, '#b5552f'); r(3, 1, 6, 1, '#d9774e'); r(4, 15, 4, 2, '#a8452a'); p(4, 8, '#f0a07a'); r(2, 11, 8, 1, '#8e3422'); });
  F('blautopf', 14, 18, (r, p, x, y) => { const e = E(x, y); r(3, 10, 8, 7, '#2d63b3'); r(2, 9, 10, 2, '#5b93d1'); r(9, 11, 2, 6, '#20508a'); r(4, 13, 6, 1, '#eef6ff'); p(6, 14, '#ffd23f'); e(7, 6, 5, 4, '#4f9a3c'); e(6, 5, 3, 2, '#6fbf55'); [[4, 4], [8, 3], [10, 6], [6, 7]].forEach(([a, b], k) => p(a, b, k % 2 ? '#ffffff' : '#e8424a')); });
  F('agave', 18, 14, (r, p, x, y) => { [[-3, -1.0], [-2, -0.6], [-1, -0.25], [0, 0], [1, 0.25], [2, 0.6], [3, 1.0]].forEach(([k, a]) => { for (let i = 0; i < 9 - Math.abs(k); i++) { const xx = Math.round(9 + Math.sin(a) * i * 1.2), yy = Math.round(12 - Math.cos(a) * i); p(xx, yy, i > 5 ? '#b9d39a' : '#6f9e74'); p(xx + 1, yy, '#4f7e5a'); } }); r(5, 12, 9, 2, '#4f7e5a'); });
  F('brunnen', 26, 32, (r, p, x, y) => { const e = E(x, y); r(4, 3, 2, 18, '#7a4b29'); r(20, 3, 2, 18, '#7a4b29'); for (let k = 0; k < 4; k++) { r(1 + k * 3, 1 + (k < 2 ? 2 - k : k - 1), 24 - k * 6, 2, '#c8553a'); } r(2, 2, 22, 3, '#d4603a'); r(2, 2, 22, 1, '#ee8a5f');
    r(12, 5, 1, 9, '#5a4a3a'); r(10, 13, 5, 4, '#8a8f99'); r(10, 13, 5, 1, '#b4bfca');
    e(13, 24, 11, 5, '#9b9184'); r(2, 22, 22, 8, '#9b9184'); e(13, 21, 11, 4, '#b4aa9b'); e(13, 21, 8, 2.5, '#28769a'); for (let k = 3; k < 24; k += 5) { r(k, 24, 4, 3, '#b4aa9b'); r(k, 24, 4, 1, '#c9c0b2'); } r(2, 29, 22, 1, '#7d7466'); });
  F('waesche0', 48, 26, (r, p) => waesche(r, p, 0)); F('waesche1', 48, 26, (r, p) => waesche(r, p, 1));
  function waesche(r, p, f) { r(1, 2, 2, 23, '#7a4b29'); r(45, 2, 2, 23, '#7a4b29'); for (let x = 3; x < 45; x++) p(x, 4 + Math.round(Math.sin((x - 3) / 42 * Math.PI) * 3), '#ece6da');
    [[7, '#e8424a', 8, 10], [17, '#f6f2ea', 7, 12], [26, '#3f86d8', 9, 9], [37, '#ffd23f', 6, 8]].forEach(([x, col, w, h], k) => { const yy = 5 + Math.round(Math.sin((x - 3) / 42 * Math.PI) * 3), sw = f && k % 2 ? 1 : f ? -1 : 0;
      r(x, yy, w, h, col); r(x + (sw > 0 ? 1 : 0), yy + h, w - 1, 1, col); r(x + w - 1, yy, 1, h, shade(col, -40)); r(x, yy, w, 1, shade(col, 30)); p(x + 1, yy - 1, '#c9b08a'); p(x + w - 2, yy - 1, '#c9b08a'); }); }
  const ring = (p, a, b, rr, col) => { for (let t = 0; t < 6.29; t += 0.15) { p(Math.round(a + Math.cos(t) * rr), Math.round(b + Math.sin(t) * rr), col); p(Math.round(a + Math.cos(t) * (rr - 0.8)), Math.round(b + Math.sin(t) * (rr - 0.8)), col); } p(a, b, '#c9ced6'); };
  const bike = (r, p, bx, by, col) => { ring(p, bx, by, 3.5, '#2b2a30'); ring(p, bx + 11, by, 3.5, '#2b2a30'); for (let k = 0; k < 6; k++) p(bx + 1 + k, by - Math.floor(k / 2), col); r(bx + 3, by - 4, 6, 1, col); for (let k = 0; k < 4; k++) p(bx + 8 + Math.floor(k / 2), by - 4 + k, col); r(bx + 2, by - 5, 3, 1, '#2b2a30'); r(bx + 8, by - 6, 3, 1, '#8a8f99'); };
  F('rad', 18, 12, (r, p) => bike(r, p, 3, 7, '#d4603a'));
  F('radstaender', 40, 16, (r, p) => { r(1, 13, 38, 2, '#8a8f99'); for (let k = 3; k < 38; k += 6) { r(k, 7, 1, 7, '#8a8f99'); r(k + 3, 7, 1, 7, '#8a8f99'); r(k, 7, 4, 1, '#b4bfca'); } bike(r, p, 4, 10, '#3f86d8'); bike(r, p, 22, 10, '#e8424a'); });
  F('briefkasten', 10, 18, (r, p) => { r(4, 9, 2, 8, '#5b5b63'); r(1, 2, 8, 8, '#f2c23a'); r(1, 2, 8, 1, '#ffe08a'); r(7, 3, 2, 7, '#c99a1e'); r(2, 5, 5, 1, '#3a2a22'); p(4, 7, '#3f86d8'); });
  F('karren', 34, 24, (r, p, x, y) => { const e = E(x, y); r(2, 8, 28, 9, '#b07a4c'); r(2, 8, 28, 1, '#d29e68'); for (let k = 2; k < 30; k += 7) r(k, 9, 1, 8, '#8a5a34'); r(28, 14, 6, 2, '#8a5a34');
    for (let k = 0; k < 12; k++) { const fx = 4 + (k % 6) * 4, fy = 4 + Math.floor(k / 6) * 3; r(fx, fy, 3, 3, k % 4 === 3 ? '#4fa63c' : '#f6a23a'); p(fx, fy, k % 4 === 3 ? '#8fd46d' : '#ffd27a'); }
    e(9, 19, 4.5, 4.5, '#5e3a20'); e(9, 19, 2.5, 2.5, '#8a5a34'); p(9, 19, '#3a2418'); e(24, 19, 4.5, 4.5, '#5e3a20'); e(24, 19, 2.5, 2.5, '#8a5a34'); p(24, 19, '#3a2418'); });
  F('holz', 26, 14, (r, p, x, y) => { const e = E(x, y); [[5, 10], [12, 10], [19, 10], [8.5, 5], [15.5, 5]].forEach(([a, b]) => { e(a, b, 3.6, 3.6, '#8a5a34'); e(a, b, 2.4, 2.4, '#d9b878'); p(Math.round(a), Math.round(b), '#a8804c'); }); });
  F('pilze', 12, 8, (r, p) => { [[2, 4, '#e0483a'], [7, 2, '#c8a46c'], [9, 5, '#e0483a']].forEach(([a, b, col]) => { r(a, b + 2, 1, 2, '#f3e6cc'); r(a - 1, b, 3, 2, col); p(a - 1, b, shade(col, 40)); if (col === '#e0483a') p(a, b, '#ffffff'); }); });
  F('fels', 22, 16, (r, p, x, y) => { const e = E(x, y); e(11, 9, 10, 6.5, '#9d968a'); e(9, 7, 7.5, 4.5, '#b8b2a6'); e(7, 6, 4, 2.4, '#d6d1c6'); r(3, 13, 16, 1, '#7a7468'); p(14, 5, '#86a85a'); p(15, 6, '#86a85a'); p(16, 5, '#a3c46e'); }, '#4f4a42');
  F('steine', 14, 7, (r, p, x, y) => { const e = E(x, y); e(4, 4, 3, 2.2, '#a8a296'); e(10, 4.5, 3.4, 2.2, '#b8b2a6'); p(3, 3, '#d6d1c6'); p(9, 3, '#d6d1c6'); }, '#5a554c');
  F('steinlaterne', 12, 22, (r, p) => { r(4, 14, 4, 6, '#9b9184'); r(2, 19, 8, 2, '#8a8174'); r(1, 10, 10, 4, '#b4aa9b'); r(3, 11, 6, 2, '#ffd15a'); r(0, 6, 12, 4, '#9b9184'); r(0, 6, 12, 1, '#c9c0b2'); r(4, 3, 4, 3, '#9b9184'); p(5, 2, '#9b9184'); });
  F('sonne0', 16, 26, (r, p, x, y) => sonnenblume(r, p, 0, x, y)); F('sonne1', 16, 26, (r, p, x, y) => sonnenblume(r, p, 1, x, y));
  function sonnenblume(r, p, f, ox, oy) { [[3, 8], [9, 4], [13, 10]].forEach(([x, y], k) => { const s = f && k !== 1 ? 1 : 0; r(x, y + 4, 1, 22 - y - 4, '#4f8a3c'); p(x + 1, y + 9, '#62a846'); p(x - 1, y + 12, '#62a846');
      ell(g, x + s + 0.5, y + 2, 3, 3, '#f6c23e', ox, oy); ell(g, x + s + 0.5, y + 2, 1.6, 1.6, '#6e4425', ox, oy); p(x + s - 2, y + 1, '#ffe08a'); }); }
  F('tablon', 26, 26, (r, p) => { r(3, 14, 2, 11, '#7a4b29'); r(21, 14, 2, 11, '#7a4b29'); r(1, 1, 24, 15, '#8a5a34'); r(2, 2, 22, 13, '#c9995e'); r(1, 0, 24, 2, '#c8553a');
    [[3, 3, 7, 6, '#fff7e8'], [11, 4, 6, 8, '#ffe58a'], [18, 3, 5, 5, '#bdeee8'], [4, 10, 6, 4, '#ffd3e4']].forEach(([a, b, w, h, col]) => { r(a, b, w, h, col); p(a + (w >> 1), b, '#c8432e'); r(a + 1, b + 2, w - 2, 1, '#9a8f8f'); }); });
  F('muell', 10, 14, (r, p) => { r(1, 3, 8, 10, '#4f8a5a'); r(0, 2, 10, 2, '#3f7048'); r(1, 3, 1, 10, '#6aa874'); for (let k = 3; k < 8; k += 2) r(k, 5, 1, 7, '#3f7048'); r(3, 0, 4, 2, '#3f7048'); });
  F('trog', 26, 12, (r, p) => { r(1, 3, 24, 8, '#9b9184'); r(1, 3, 24, 1, '#c9c0b2'); r(3, 4, 20, 3, '#3f9cc8'); r(3, 4, 20, 1, '#8fd4ec'); r(1, 10, 24, 1, '#7d7466'); r(20, 0, 3, 4, '#8a8f99'); p(21, 4, '#bfeaf8'); });
  F('hornacina', 16, 26, (r, p, x, y) => { const e = E(x, y); r(1, 6, 14, 19, '#f3ecdc'); e(8, 6, 7, 5, '#f3ecdc'); r(13, 6, 2, 19, '#ddd0b5'); e(8, 8, 4.5, 3.5, '#2d63b3'); r(4, 8, 9, 9, '#2d63b3'); r(5, 9, 7, 7, '#eef6ff'); ell(g, 8.5, 12, 2.5, 3, '#f2c14e', x, y); p(8, 10, '#ffffff'); r(3, 17, 11, 2, '#c4b79c'); r(5, 19, 2, 2, '#e8424a'); r(10, 19, 2, 2, '#ff8fb1'); p(6, 18, '#4f9a3c'); p(11, 18, '#4f9a3c'); r(0, 24, 16, 2, '#c4b79c'); }, '#6b5a44');
  F('vogelbad', 14, 16, (r, p, x, y) => { const e = E(x, y); r(6, 7, 3, 7, '#c9c0b2'); r(3, 13, 9, 2, '#b4aa9b'); e(7, 5, 6.5, 2.5, '#d8d0c2'); e(7, 4.6, 5, 1.6, '#4fb3d9'); p(5, 4, '#bfeaf8'); });
  F('decke', 30, 20, (r, p) => { for (let y = 4; y < 19; y++) for (let x = 1; x < 29; x++) p(x, y, ((x >> 2) + (y >> 2)) % 2 ? '#e8424a' : '#fff4e6'); r(1, 18, 28, 1, '#b8323a');
    r(19, 1, 9, 7, '#b88450'); r(19, 1, 9, 1, '#d29e68'); r(20, 0, 7, 1, '#8a5a34'); r(21, 3, 2, 2, '#f6a23a'); r(24, 2, 2, 2, '#e8424a'); r(5, 8, 3, 4, '#3f86d8'); r(5, 8, 3, 1, '#8fc0f0'); });
  F('schirm', 28, 34, (r, p, x, y) => { const e = E(x, y); r(13, 8, 2, 24, '#6b6458'); for (let k = 0; k < 7; k++) { const col = k % 2 ? '#fff4e6' : '#2f8a86'; for (let yy = 0; yy < 8; yy++) { const half = 13 - yy * 1.3 + 0; } }
    for (let yy = 1; yy < 10; yy++) { const half = Math.round(4 + yy * 1.15); for (let xx = 14 - half; xx < 14 + half; xx++) p(xx, yy, Math.floor((xx - (14 - half)) / (half * 2 / 6)) % 2 ? '#fff4e6' : '#2f8a86'); } for (let xx = 2; xx < 26; xx += 4) { p(xx, 10, '#2f8a86'); p(xx + 2, 10, '#fff4e6'); }
    e(14, 26, 8, 3, '#e6dfd0'); e(14, 25.5, 7, 2, '#f6f2ea'); r(13, 28, 2, 5, '#6b6458'); r(4, 24, 4, 1, '#a8703f'); r(4, 25, 1, 6, '#6b4a2e'); r(20, 24, 4, 1, '#a8703f'); r(23, 25, 1, 6, '#6b4a2e'); r(11, 23, 2, 2, '#ffffff'); r(16, 23, 3, 2, '#c8553a'); });
  F('kisten', 18, 24, (r, p) => { const box = (x, y) => { r(x, y, 14, 10, '#b88450'); r(x, y, 14, 1, '#d29e68'); r(x, y + 5, 14, 1, '#94683c'); r(x, y + 9, 14, 1, '#7c552f'); r(x, y, 1, 10, '#94683c'); r(x + 13, y, 1, 10, '#94683c'); for (let k = 0; k < 13; k++) p(x + k, y + Math.floor(k * 9 / 13), '#9a6e42'); };
    box(3, 13); box(1, 3); r(3, 0, 3, 3, '#f6a23a'); r(8, 1, 3, 2, '#e8424a'); });
  F('pflanzkasten', 34, 16, (r, p) => { r(1, 7, 32, 8, '#b5552f'); r(1, 7, 32, 1, '#d0734a'); r(1, 14, 32, 1, '#8e3422'); for (let x = 3; x < 32; x += 8) { r(x, 9, 5, 4, '#eef6ff'); r(x + 1, 10, 3, 2, '#2d63b3'); }
    for (let x = 2; x < 32; x += 2) { const col = ['#e8424a', '#ffd84a', '#ffffff', '#ff8fb1'][(x >> 1) % 4]; p(x, 6, '#3f8333'); p(x + 1, 5, '#4f9a3c'); p(x, 4 - (x % 3 === 0 ? 1 : 0), col); } });
  F('kaktus', 12, 16, (r, p) => { r(5, 2, 3, 12, '#4f9a5a'); r(5, 2, 1, 12, '#7cc38a'); r(1, 6, 2, 4, '#4f9a5a'); r(1, 9, 4, 2, '#4f9a5a'); r(9, 4, 2, 5, '#4f9a5a'); r(8, 8, 2, 2, '#4f9a5a'); p(6, 1, '#ff8fb1'); r(3, 13, 7, 3, '#c4603a'); });
  F('baumstamm', 32, 12, (r, p, x, y) => { const e = E(x, y); r(5, 3, 23, 7, '#8a5a3a'); r(5, 3, 23, 1, '#b07a52'); r(5, 9, 23, 1, '#5e3d27'); for (let k = 7; k < 27; k += 5) p(k, 5 + (k % 3), '#6a4428'); e(5, 6.5, 3.5, 3.6, '#c9a46c'); e(5, 6.5, 2, 2, '#a8804c'); p(5, 6, '#8a5a34'); p(20, 2, '#62a846'); p(21, 1, '#86c062'); p(14, 2, '#86a85a'); });
  F('trinkbrunnen', 10, 18, (r, p) => { r(3, 5, 4, 12, '#c9c0b2'); r(6, 5, 1, 12, '#a39a8a'); r(1, 2, 8, 4, '#d8d0c2'); r(1, 2, 8, 1, '#efe9de'); r(4, 0, 2, 2, '#8a8f99'); p(4, 3, '#4fb3d9'); r(2, 16, 6, 2, '#a39a8a'); });
  F('korb', 12, 9, (r, p) => { r(1, 4, 10, 4, '#b88450'); for (let k = 1; k < 11; k += 2) p(k, 5, '#94683c'); r(2, 8, 8, 1, '#7c552f'); [[2, 2], [5, 1], [8, 2], [4, 3], [7, 3]].forEach(([a, b]) => { r(a, b, 2, 2, '#f6a23a'); p(a, b, '#ffd27a'); }); });
  F('kanne', 10, 8, (r, p) => { r(2, 3, 5, 4, '#3f86d8'); r(2, 3, 5, 1, '#8fc0f0'); r(7, 3, 2, 1, '#3f86d8'); p(9, 2, '#3f86d8'); r(3, 1, 3, 1, '#2b62a6'); });
  F('schild', 14, 16, (r, p) => { r(6, 7, 2, 8, '#7a4b29'); r(1, 1, 12, 7, '#d29a5f'); r(1, 1, 12, 1, '#e8b77c'); r(3, 3, 8, 1, '#8a5a34'); r(3, 5, 6, 1, '#8a5a34'); });
  F('boot', 32, 12, (r, p, x, y) => { const e = E(x, y); e(16, 6, 14, 4.5, '#8a5a34'); e(16, 5.5, 12, 3.2, '#c08a58'); r(6, 5, 20, 1, '#a8703f'); r(15, 3, 2, 5, '#8a5a34'); r(4, 9, 24, 1, '#5e3d27'); r(24, 4, 8, 1, '#7a4b29'); }, '#3a2418');
  F('heuballen', 18, 14, (r, p) => { r(1, 3, 16, 10, '#e6c26a'); r(1, 3, 16, 2, '#f6dc8a'); r(1, 11, 16, 2, '#c9a24a'); for (let k = 2; k < 17; k += 3) p(k, 6 + (k % 2) * 2, '#c9a24a'); r(5, 3, 1, 10, '#a8803a'); r(12, 3, 1, 10, '#a8803a'); });
  F('bienen', 14, 18, (r, p) => { r(4, 13, 6, 4, '#7a4b29'); r(2, 3, 10, 11, '#f6e3a0'); r(2, 3, 10, 2, '#d4603a'); r(2, 6, 10, 1, '#d9c27a'); r(2, 9, 10, 1, '#d9c27a'); r(6, 11, 2, 2, '#3a2a22'); p(12, 6, '#ffd23f'); p(13, 4, '#ffd23f'); });
  F('laterne2', 12, 34, (r, p) => { r(5, 10, 2, 22, '#2f2d36'); r(3, 31, 6, 3, '#2f2d36'); r(4, 18, 4, 1, '#2f2d36'); r(2, 2, 8, 2, '#2f2d36'); p(5, 0, '#2f2d36'); p(6, 0, '#2f2d36'); p(5, 1, '#2f2d36'); p(6, 1, '#2f2d36');
    r(3, 4, 6, 6, '#ffe39a'); r(5, 4, 2, 6, '#fff6d0'); r(3, 4, 1, 6, '#2f2d36'); r(8, 4, 1, 6, '#2f2d36'); r(2, 10, 8, 1, '#2f2d36'); r(1, 13, 10, 1, '#2f2d36'); p(1, 14, '#e8424a'); p(10, 14, '#2d63b3'); });
  return { canvas: c, frames };
};

/* ---------- Tiere: Vogel (Spatz, Taube), Frosch, Eidechse, Fisch, Huhn, Libelle ---------- */
// Vogel 10×8: Frames 0 stehen, 1 picken, 2 Flügel oben, 3 Flügel unten
A.vogel = function (art) {
  const P = art === 'taube' ? ['#9aa0ab', '#7c828d', '#c9ced6', '#5f9a8a'] : ['#a8794c', '#7a5232', '#e9d2a8', '#3a2a22'], { c, g } = cv(40, 8);
  for (let f = 0; f < 4; f++) { const o = f * 10, { r, p } = pen(g, o, 0);
    if (f < 2) { r(3, 3, 5, 3, P[0]); r(4, 5, 3, 1, P[2]); r(6, 3, 2, 2, P[1]); r(8, 4, 1, 1, P[1]); const hy = f ? 4 : 1; r(1, hy, 3, 3, P[0]); p(1, hy + 1, '#1c1418'); p(0, hy + 2, '#e8a03a'); p(4, 6, '#c9893a'); p(6, 6, '#c9893a'); if (art === 'taube') p(3, hy + 2, P[3]); }
    else { r(3, 3, 5, 2, P[0]); r(1, 2, 3, 2, P[0]); p(1, 2, '#1c1418'); p(0, 3, '#e8a03a'); r(8, 3, 1, 1, P[1]); if (f === 2) { r(4, 0, 3, 3, P[1]); p(5, 0, P[2]); } else { r(4, 5, 3, 2, P[1]); p(5, 6, P[2]); } }
    outline(g, o, 0, 10, 8, '#2a1e18'); }
  return c;
};
A.frosch = function () { const { c, g } = cv(20, 8); for (let f = 0; f < 2; f++) { const o = f * 10, { r, p } = pen(g, o, 0); r(2, 3 - f, 6, 4, '#5fae4c'); r(3, 3 - f, 4, 1, '#8fd46d'); p(3, 2 - f, '#5fae4c'); p(6, 2 - f, '#5fae4c'); p(3, 2 - f, '#1c1418'); p(6, 2 - f, '#1c1418'); r(1, 6, 2, 1, '#3f8f3c'); r(7, 6, 2, 1, '#3f8f3c'); if (f) r(4, 5, 2, 1, '#e9d7b0'); outline(g, o, 0, 10, 8, '#1f3a1e'); } return c; };
A.eidechse = function () { const { c, g } = cv(28, 7); for (let f = 0; f < 2; f++) { const o = f * 14, { r, p } = pen(g, o, 0); r(1, 3, 3, 2, '#3fae8a'); p(1, 3, '#1c1418'); r(4, 3, 5, 2, '#2f9a7a'); for (let k = 9; k < 13; k++) p(k, 3 + (k > 10 ? (f ? -1 : 1) * (k - 10) * 0 + (f ? 0 : 1) : 0), '#2f9a7a'); p(6, 3, '#f2c14e');
    p(4, f ? 2 : 5, '#2f9a7a'); p(8, f ? 5 : 2, '#2f9a7a'); outline(g, o, 0, 14, 7, '#16483a'); } return c; };
A.fisch = function () { const { c, g } = cv(36, 10); for (let f = 0; f < 3; f++) { const o = f * 12, { r, p } = pen(g, o, 0);
    if (f === 0) { r(4, 7, 4, 1, '#bfeaf8'); p(3, 6, '#ffffff'); p(8, 6, '#ffffff'); }
    if (f === 1) { r(4, 2, 4, 3, '#f6a23a'); r(8, 1, 2, 2, '#e07b39'); p(4, 3, '#1c1418'); r(2, 7, 8, 1, '#bfeaf8'); p(5, 1, '#ffd27a'); }
    if (f === 2) { r(1, 7, 10, 1, '#bfeaf8'); p(0, 6, '#ffffff'); p(11, 6, '#ffffff'); r(3, 5, 1, 1, '#ffffff'); r(8, 5, 1, 1, '#ffffff'); } } return c; };
A.huhn = function () { const { c, g } = cv(24, 12); for (let f = 0; f < 2; f++) { const o = f * 12, { r, p } = pen(g, o, 0); r(3, 4, 7, 5, '#f6f2ea'); r(8, 2, 3, 3, '#f6f2ea'); r(9, 1 + f, 2, 1, '#e0483a'); p(11, 3 + f, '#e8a03a'); p(9, 3 + f, '#1c1418'); r(2, 3, 2, 3, '#e6dfd0'); r(4, 6, 4, 2, '#d8cfc0'); p(5, 9, '#e8a03a'); p(7, 9, '#e8a03a'); p(5, 10, '#e8a03a'); p(7, 10, '#e8a03a'); outline(g, o, 0, 12, 12, '#5a4a3a'); } return c; };
A.libelle = function () { const { c, g } = cv(20, 6); for (let f = 0; f < 2; f++) { const o = f * 10, { r, p } = pen(g, o, 0); r(1, 3, 8, 1, '#2f8ab8'); p(1, 3, '#1c3a5a'); p(2, 2, '#1c3a5a'); const wy = f ? 1 : 4; r(2, wy, 3, 1, '#d8f2ff'); r(5, wy, 3, 1, '#d8f2ff'); r(2, 6 - wy - 1, 2, 1, '#bfe2f2'); } return c; };
A.rauch = function () { const { c, g } = cv(48, 16); for (let f = 0; f < 4; f++) { const o = f * 12; [[6, 13 - f * 3, 2.5 + f * 0.4], [4 + (f & 1) * 3, 8 - f * 2, 2 + f * 0.5]].forEach(([x, y, rr], k) => { if (y < 1) return; ell(g, x, y, rr, rr * 0.8, `rgba(235,235,235,${0.75 - f * 0.15 - k * 0.15})`, o, 0); }); } return c; };
})();

/* =====================================================================
   Teil 7c – Innenräume: Böden, Wände, Lichtflächen, Wandschmuck, Möbel
   Raumdaten (gebiete.js): floor 'wood' | 'tiles' | 'parkett' | 'schach'; wand (Farbe), azulejo, holzwand,
   windows, deko, tueren, sign, rug, teppiche [{ r, v }], wimpel, lampen [x…], patio, patioBeete, exit.
   ===================================================================== */
(function () {
const A = LX.Art, { cv, hash, rng, pen, outline, ell, shade, vnoise, dith } = A;
const T = 16;

function boden(g, R, W, H, WALL) {
  const { r, p } = pen(g), f = R.floor || 'wood';
  if (f === 'wood') { const TON = ['#c99257', '#c08a4f', '#d19c62', '#b9834a'];
    for (let y = WALL; y < H; y += 8) { const row = (y - WALL) >> 3; let x = -((row * 13) % 40);
      while (x < W) { const len = 28 + Math.floor(hash(x, row, 51) * 30), col = TON[Math.floor(hash(x, row, 52) * 4)];
        r(x, y, len, 8, col); r(x, y, len, 1, shade(col, 18)); r(x, y + 7, len, 1, '#8f5a32'); r(x, y, 1, 8, '#8f5a32');
        for (let k = 0; k < len; k += 3) if (hash(x + k, row, 53) < 0.35) p(x + k, y + 2 + Math.floor(hash(x + k, row, 54) * 4), shade(col, -14));
        p(x + 2, y + 2, '#7a4b29'); p(x + 2, y + 5, '#7a4b29'); x += len; } } }
  else if (f === 'parkett') { for (let y = WALL; y < H; y++) for (let x = 0; x < W; x++) { const u = (x + y) & 15, v = (x - y + 1024) & 15, a = ((Math.floor((x + y) / 16) + Math.floor((x - y + 1024) / 16)) & 1);
      let col = a ? (u < 1 ? '#9a6638' : '#c48a50') : (v < 1 ? '#9a6638' : '#b8804a'); if (hash(x >> 1, y >> 1, 55) < 0.05) col = shade(col, -10); p(x, y, col); } }
  else if (f === 'schach') { for (let y = WALL; y < H; y += 16) for (let x = 0; x < W; x += 16) { const a = ((x + y) >> 4) & 1; r(x, y, 16, 16, a ? '#f1ece0' : '#3f4a5a'); r(x, y, 16, 1, a ? '#ffffff' : '#56627a'); r(x, y + 15, 16, 1, a ? '#d6cfbf' : '#2c3442'); } }
  else { // Terrakotta-Fliesen mit kleinen Azulejo-Einsätzen
    for (let y = WALL; y < H; y += 16) for (let x = 0; x < W; x += 16) { const alt = hash(x, y, 56), col = alt < 0.33 ? '#d9946a' : alt < 0.66 ? '#cf8a5e' : '#d48f63';
      r(x, y, 16, 16, col); r(x, y, 16, 1, '#e8ad86'); r(x, y + 15, 16, 1, '#b2613a'); r(x + 15, y, 1, 16, '#b2613a'); r(x, y, 1, 16, '#e0a07a');
      for (let k = 0; k < 4; k++) p(x + 2 + Math.floor(hash(x, y + k, 57) * 12), y + 2 + Math.floor(hash(x + k, y, 58) * 12), shade(col, -12));
      // kleine Raute an jeder zweiten Fuge
      if ((x >> 4) % 2 === 0 && (y >> 4) % 2 === 0) { p(x, y - 1, '#ecc7a2'); p(x - 1, y, '#ecc7a2'); p(x + 1, y, '#ecc7a2'); p(x, y + 1, '#ecc7a2'); p(x, y, '#5f8cc8'); } }
  }
  // Schatten unter der Wand und an den Seiten
  for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(50,25,10,${0.26 - k * 0.04})`; g.fillRect(0, WALL + k, W, 1); g.fillRect(8 + k, WALL, 1, H - WALL); g.fillRect(W - 9 - k, WALL, 1, H - WALL); }
}
function teppich(g, rx, ry, rw, rh, v) {
  const { r, p } = pen(g);
  if (v === 1) { // Läufer blau mit Fransen
    r(rx, ry, rw, rh, '#2d4f8a'); r(rx + 2, ry + 2, rw - 4, rh - 4, '#3f6fb8'); r(rx + 4, ry + 4, rw - 8, rh - 8, '#e9dcc0');
    for (let y = ry + 6; y < ry + rh - 6; y += 6) for (let x = rx + 6; x < rx + rw - 6; x += 6) { p(x, y, '#3f6fb8'); p(x + 1, y + 1, '#c8553a'); p(x - 1, y + 1, '#c8553a'); p(x, y + 2, '#3f6fb8'); }
    for (let x = rx + 1; x < rx + rw - 1; x += 2) { p(x, ry - 1, '#f3ead2'); p(x, ry + rh, '#f3ead2'); }
  } else if (v === 2) { // runder Flickenteppich
    const cx = rx + rw / 2, cy = ry + rh / 2; [['#8a5a34', 1], ['#e9c46a', 0.86], ['#c8553a', 0.7], ['#2a7f7a', 0.54], ['#e9c46a', 0.36], ['#c8553a', 0.18]].forEach(([c, k]) => ell(g, cx, cy, rw / 2 * k, rh / 2 * k, c));
    for (let a = 0; a < 6.28; a += 0.35) p(Math.round(cx + Math.cos(a) * rw * 0.39), Math.round(cy + Math.sin(a) * rh * 0.39), '#fff4dc');
  } else { // rot-gold-petrol (wie 1.2)
    r(rx, ry, rw, rh, '#9e3424'); r(rx + 2, ry + 2, rw - 4, rh - 4, '#b8402e'); r(rx + 5, ry + 5, rw - 10, rh - 10, '#e9c46a'); r(rx + 8, ry + 8, rw - 16, rh - 16, '#2a7f7a');
    for (let x = rx + 10; x < rx + rw - 10; x += 8) for (let y = ry + 10; y < ry + rh - 10; y += 8) { p(x + 1, y, '#e9c46a'); p(x, y + 1, '#e9c46a'); p(x + 2, y + 1, '#e9c46a'); p(x + 1, y + 2, '#e9c46a'); p(x + 1, y + 1, '#c8553a'); }
    for (let x = rx + 3; x < rx + rw - 3; x += 4) { p(x, ry + 3, '#e9c46a'); p(x, ry + rh - 4, '#e9c46a'); }
    for (let x = rx + 2; x < rx + rw - 2; x += 3) { p(x, ry - 1, '#e9c46a'); p(x, ry + rh, '#e9c46a'); }
  }
  g.fillStyle = 'rgba(40,20,10,0.18)'; g.fillRect(rx + 1, ry + rh, rw, 2);
}
function fensterWand(g, x, y, v, rahmen) {
  const P = pen(g, x, y);
  P.r(-2, -2, 34, 30, '#6e4425'); P.r(0, 0, 30, 26, ['#ffd9b0', '#7fc7f0', '#1d2b55'][v]);
  if (v === 0) { P.r(0, 0, 30, 9, '#bfe3f5'); P.r(0, 9, 30, 6, '#ffe7c2'); ell(g, 15, 21, 6, 6, '#ffc93c', x, y); P.r(0, 20, 30, 6, '#62c370'); P.r(0, 20, 30, 1, '#8ed97e'); }
  if (v === 1) { ell(g, 21, 8, 5, 5, '#fff3b0', x, y); ell(g, 21, 8, 3.5, 3.5, '#ffe066', x, y); P.r(0, 19, 30, 7, '#62c370'); ell(g, 6, 19, 6, 4, '#4fa63c', x, y); P.r(3, 6, 8, 2, '#ffffff'); P.r(5, 5, 4, 1, '#ffffff'); P.r(20, 17, 2, 3, '#f3ead2'); P.r(19, 16, 4, 1, '#d4603a'); }
  if (v === 2) { ell(g, 19, 9, 5, 5, '#fff1b8', x, y); ell(g, 21, 7.5, 4.5, 4.5, '#1d2b55', x, y); [[5, 5], [10, 15], [25, 18], [6, 19], [26, 4], [13, 3]].forEach(([a, b]) => P.p(a, b, '#ffffff')); P.r(0, 22, 30, 4, '#2c3e6b'); }
  P.r(1, 1, 2, 2, 'rgba(255,255,255,0.5)');
  P.r(14, 0, 2, 26, '#8a5a34'); P.r(0, 12, 30, 2, '#8a5a34');
  const rc = rahmen || ['#d9603b', '#b04b2f'];
  // Vorhänge
  P.r(-5, -4, 7, 33, rc[0]); P.r(28, -4, 7, 33, rc[0]); for (let k = -4; k < 29; k += 3) { P.p(-3, k, rc[1]); P.p(31, k, rc[1]); } P.r(-5, -5, 40, 2, '#6e4425');
  P.r(-3, 28, 36, 3, '#c4a777'); P.r(-3, 28, 36, 1, '#e3cfa6');
}
// Lichtfläche am Boden unter einem Fenster (schräg, warm)
function lichtFleck(g, x, WALL, H, v) {
  if (v === 2) return; const col = v === 0 ? '255,214,160' : '255,244,190';
  for (let y = 0; y < Math.min(44, H - WALL - 8); y++) { const a = 0.32 * (1 - y / 48); g.fillStyle = `rgba(${col},${a.toFixed(3)})`; g.fillRect(x - 12 + Math.round(y * 0.45), WALL + y, 26, 1);
    if (y % 13 < 2) { g.fillStyle = `rgba(120,80,40,${(a * 0.5).toFixed(3)})`; g.fillRect(x - 12 + Math.round(y * 0.45), WALL + y, 26, 1); } }
  g.fillStyle = 'rgba(120,80,40,0.12)'; for (let y = 0; y < 40; y++) g.fillRect(x + 1 + Math.round(y * 0.45), WALL + y, 2, 1);
}
const DEKO = {
  tafel(g, x) { const P = pen(g, x - 38, 10); P.r(0, 0, 76, 34, '#7a4b29'); P.r(0, 0, 76, 1, '#a8703f'); P.r(2, 2, 72, 28, '#2f5d4a'); P.r(2, 2, 72, 1, '#3d7560');
    for (let k = 0; k < 40; k++) P.p(3 + Math.floor(hash(k, 1, 61) * 70), 3 + Math.floor(hash(k, 2, 61) * 26), '#3a6a55');
    A.drawText(g, 'HOLA', x - 38 + 8, 10 + 6, '#e9efe6');
    [[8, 14, 22], [8, 19, 16], [40, 8, 20], [40, 14, 12], [40, 20, 18]].forEach(([a, b, w]) => { for (let i = 0; i < w; i += 2) P.p(a + i, b + ((i >> 1) % 2), '#d9e4d4'); });
    ell(g, 64, 21, 4, 4, '#e9efe6', x - 38, 10); ell(g, 64, 21, 3, 3, '#2f5d4a', x - 38, 10); P.p(62, 20, '#e9efe6'); P.p(66, 20, '#e9efe6');
    P.r(4, 30, 68, 3, '#9a6438'); P.r(10, 29, 6, 2, '#ffffff'); P.r(50, 29, 4, 2, '#ffd23f'); P.r(30, 29, 5, 2, '#e8424a'); },
  pinnwand(g, x) { const P = pen(g, x - 16, 14); P.r(0, 0, 32, 24, '#8a5a34'); P.r(2, 2, 28, 20, '#c9995e'); for (let k = 0; k < 20; k++) P.p(3 + Math.floor(hash(k, 3, 62) * 26), 3 + Math.floor(hash(k, 4, 62) * 18), '#b8884f');
    [[4, 4, 9, 7, '#fff7e8'], [15, 3, 11, 8, '#ffe58a'], [5, 13, 8, 7, '#bdeee8'], [16, 13, 10, 7, '#ffd3e4']].forEach(([a, b, w, h, c]) => { P.r(a + 1, b + 1, w, h, 'rgba(0,0,0,0.15)'); P.r(a, b, w, h, c); P.p(a + (w >> 1), b, '#c8432e'); P.r(a + 1, b + 3, w - 2, 1, '#9a8f8f'); P.r(a + 1, b + 5, w - 4, 1, '#9a8f8f'); }); },
  karte(g, x) { const P = pen(g, x - 20, 12); P.r(0, 0, 40, 28, '#8a5a34'); P.r(2, 2, 36, 24, '#7fc7f0'); for (let k = 0; k < 12; k++) P.p(3 + Math.floor(hash(k, 5, 63) * 34), 3 + Math.floor(hash(k, 6, 63) * 22), '#a6dcf4');
    ell(g, 12, 11, 7, 5, '#c9b06a', x - 20, 12); ell(g, 12, 10, 5, 3, '#8ec96a', x - 20, 12); ell(g, 27, 17, 5, 7, '#8ec96a', x - 20, 12); ell(g, 27, 19, 3, 4, '#c9b06a', x - 20, 12); P.p(10, 10, '#c8432e'); P.p(28, 15, '#c8432e'); P.p(26, 21, '#c8432e'); P.p(14, 12, '#c8432e'); P.r(0, -2, 40, 2, '#6e4425'); P.p(20, -3, '#3a2a22'); },
  uhr(g, x) { ell(g, x, 24, 7, 7, '#5e3a20'); ell(g, x, 24, 6, 6, '#fff7e8'); const P = pen(g, x, 24); P.r(0, -4, 1, 4, '#17393f'); P.r(0, 0, 3, 1, '#17393f'); [[0, -5], [5, 0], [0, 5], [-5, 0]].forEach(([a, b]) => P.p(a, b, '#c8553a')); },
  glocke(g, x) { const P = pen(g, x - 8, 8); P.r(1, 0, 14, 3, '#6e4425'); P.r(7, 3, 2, 3, '#3b3d4a'); ell(g, 8, 13, 5, 6, '#c9a03a', x - 8, 8); ell(g, 7, 12, 3, 4, '#e9c46a', x - 8, 8); P.r(2, 17, 12, 2, '#a8802a'); P.r(7, 19, 2, 2, '#5e3a20');
    P.r(0, 24, 16, 8, '#fff7e8'); P.r(2, 26, 12, 1, '#9a8f8f'); P.r(2, 28, 9, 1, '#9a8f8f'); },
  fenster(g, x, R) { fensterWand(g, Math.round(x) - 15, 10, 1, R && R.vorhang); },
  bild(g, x) { const P = pen(g, x - 11, 14); P.r(0, 0, 22, 18, '#c9a03a'); P.r(0, 0, 22, 1, '#ecc861'); P.r(2, 2, 18, 14, '#bfe6f8'); P.r(2, 10, 18, 6, '#8ec96a'); ell(g, 14, 7, 2, 2, '#ffd23f', x - 11, 14); P.r(5, 8, 5, 4, '#ffffff'); P.r(5, 7, 5, 1, '#d4603a'); P.r(13, 11, 1, 4, '#5e3d27'); ell(g, 13.5, 10, 2.5, 2, '#3f8f3c', x - 11, 14); },
  teller(g, x) { [[-14, 20], [0, 16], [14, 20]].forEach(([dx, y], k) => { ell(g, x + dx, y, 6, 6, '#f3efe4'); ell(g, x + dx, y, 4.5, 4.5, k === 1 ? '#2d63b3' : '#d4603a'); ell(g, x + dx, y, 2.6, 2.6, '#f3efe4'); pen(g).p(x + dx, y, k === 1 ? '#f2c14e' : '#2d63b3'); }); },
  regal(g, x) { const P = pen(g, x - 18, 14); P.r(0, 12, 36, 3, '#8a5a34'); P.r(0, 12, 36, 1, '#b07a4c'); P.r(3, 15, 2, 4, '#6e4425'); P.r(31, 15, 2, 4, '#6e4425');
    let bx = 2; const cols = ['#c8432e', '#2d63b3', '#ffd23f', '#1f8a86', '#e98456', '#8b5cc8']; for (let k = 0; k < 6; k++) { const h = 7 + (k % 3), w = 2 + (k % 2); P.r(bx, 12 - h, w, h, cols[k]); P.p(bx, 12 - h, shade(cols[k], 40)); bx += w; }
    P.r(20, 6, 6, 6, '#c4603a'); ell(g, 23, 4, 4, 3, '#4f9a3c', x - 18, 14); P.r(29, 8, 5, 4, '#f3efe4'); P.r(30, 9, 3, 1, '#2d63b3'); },
  poster(g, x) { const P = pen(g, x - 12, 12); P.r(0, 0, 24, 30, '#fff4dc'); P.r(0, 0, 24, 1, '#e3d3b0'); A.drawText(g, 'ABC', x - 12 + 6, 12 + 3, '#c8432e'); ell(g, 12, 18, 6, 5, '#ffc93c', x - 12, 12); P.r(5, 25, 14, 1, '#9a8f8f'); P.r(7, 27, 10, 1, '#9a8f8f'); P.p(1, 1, '#c8432e'); P.p(22, 1, '#c8432e'); },
  spiegel(g, x) { ell(g, x, 24, 8, 11, '#c9a03a'); ell(g, x, 24, 6.5, 9.5, '#cfe8ef'); pen(g).r(x - 3, 18, 2, 6, '#ffffff'); pen(g).p(x + 2, 28, '#a6cdd8'); },
  lampe(g, x) { const P = pen(g, x - 4, 20); P.r(3, 6, 2, 4, '#3b3d4a'); P.r(0, 0, 8, 6, '#ffe39a'); P.r(1, 0, 2, 6, '#fff6d0'); P.r(0, 0, 8, 1, '#c9a03a'); P.r(0, 5, 8, 1, '#c9a03a');
    g.fillStyle = 'rgba(255,230,150,0.18)'; for (let y = 0; y < 16; y++) g.fillRect(x - 4 - y, 26 + y, 8 + y * 2, 1); },
  kalender(g, x) { const P = pen(g, x - 8, 16); P.r(0, 0, 16, 20, '#ffffff'); P.r(0, 0, 16, 5, '#c8432e'); for (let y = 7; y < 19; y += 3) for (let k = 2; k < 15; k += 3) P.p(k, y, '#9a8f8f'); P.r(8, 10, 2, 2, '#1f8a86'); P.p(4, -1, '#3a2a22'); P.p(11, -1, '#3a2a22'); },
  pflanze(g, x) { const P = pen(g, x - 6, 6); P.r(5, 0, 1, 10, '#6b6458'); P.r(1, 10, 10, 6, '#c4603a'); P.r(1, 10, 10, 1, '#d9774e'); for (let k = 0; k < 14; k++) { const a = hash(k, 1, 64) * 12, b = 14 + hash(k, 2, 64) * 16; P.p(Math.round(a), Math.round(b), k % 2 ? '#4f9a3c' : '#6fbf55'); } }
};
A.DEKO = DEKO;

// 8.1: Damasttapete für Theater und Kino (Rauten mit Lilie, dezente Streifen)
A.tapete81 = function (x, y, wc) {
  const u = x % 16, v = (y + ((x >> 4) % 2) * 8) % 16, a = Math.abs(u - 8), b = Math.abs(v - 8), h = shade(wc, 20), d = shade(wc, -10);
  if (a + b === 7) return shade(wc, 9); if ((a === 0 && b < 4) || (a === 1 && b < 2) || (a === 2 && (v === 6 || v === 7))) return h; if (a + b > 13) return d; return x % 32 < 16 ? wc : shade(wc, -4);
};
A.roomGround = function (R, LS) {
  const W = R.w * T, H = R.h * T, WALL = R.wall * T, { c, g } = cv(W, H), { r, p } = pen(g);
  boden(g, R, W, H, WALL);
  // Lichtfleck unter dem Nachmittagsfenster (Holamanders Sonnenplatz)
  if (R.sunpatch) { const [sx, sy, sw, sh] = R.sunpatch.map(v => v * T);
    g.fillStyle = 'rgba(255,236,160,0.45)'; for (let y = 0; y < sh; y++) g.fillRect(sx + Math.round(y * 0.35), sy + y, sw, 1);
    g.fillStyle = 'rgba(255,250,220,0.35)'; for (let y = 4; y < sh - 4; y++) g.fillRect(sx + 6 + Math.round(y * 0.35), sy + y, sw - 12, 1); }
  if (R.rug) teppich(g, ...R.rug.map(v => v * T), 0);
  (R.teppiche || []).forEach(t => teppich(g, ...t.r.map(v => Math.round(v * T)), t.v || 0));
  // offener Pausenhof: Pflaster mit Moos, Graskanten, Beete
  if (R.patio) { const [px, py, pw, ph] = R.patio.map(v => v * T), ST = ['#e6d3ae', '#dcc59c', '#ecdcbc', '#d3b98e'];
    for (let y = py; y < py + ph; y++) { const row = Math.floor((y - py) / 6), off = (row & 1) * 4, ly = (y - py) - row * 6;
      for (let x = px; x < px + pw; x++) { const lx = (x - px + off) & 7; let col;
        if (lx === 0 || ly === 0) col = hash(x, y, 66) < 0.15 ? '#86a85a' : '#b39676'; else { col = ST[Math.floor(hash((x - px + off) >> 3, row, 3) * 4)]; if (ly === 1 && lx < 7) col = shade(col, 14); else if (ly === 5) col = shade(col, -20); }
        p(x, y, col); } }
    for (let i = 0; i < pw; i++) { const k = 1 + Math.floor(hash(i, 3, 72) * 3); r(px + i, py + ph - k, 1, k, '#78ba51'); r(px + i, py, 1, 1 + Math.floor(hash(i, 4, 72) * 2), '#78ba51'); }
    g.fillStyle = 'rgba(60,30,10,0.2)'; g.fillRect(px, py, pw, 5);
    (R.patioBeete || []).forEach(([bx, by, bw, bh]) => A.beet81(g, bx * T, by * T, bw * T, bh * T)); }
  // Wand: Putz, Deckenbalken, Holzvertäfelung oder Azulejo-Band
  const wc = R.wand || '#f1e3c6', wcS = shade(wc, -16), wcM = R.u2stil ? wcS : shade(wc, -8);
  for (let y = 0; y < WALL; y++) for (let x = 0; x < W; x++) { const n = vnoise(x, y, 6, 67) + dith(x, y) * 0.16; p(x, y, R.tapete81 ? A.tapete81(x, y, wc) : n < 0.2 ? wcM : n > 0.84 ? shade(wc, 6) : wc); }
  r(0, 0, W, 7, '#7a4b2a'); r(0, 6, W, 1, '#5e3a20'); r(0, 1, W, 1, '#9a6438'); for (let x = 12; x < W; x += 48) { r(x, 0, 6, 9, '#6e4425'); r(x, 8, 6, 1, '#4a2e1a'); }
  if (!R.azulejo) { r(0, WALL - 20, W, 20, '#a8693a'); r(0, WALL - 20, W, 2, '#c4834f'); for (let x = 6; x < W; x += 24) { r(x, WALL - 16, 18, 10, '#9a5e31'); r(x, WALL - 16, 18, 1, '#b57444'); r(x + 17, WALL - 16, 1, 10, '#7a4b29'); } }
  else { for (let x = 0; x < W; x += 8) { const k = (x >> 3) % 2; r(x, WALL - 18, 8, 8, k ? '#2d63b3' : '#eef6ff'); r(x, WALL - 10, 8, 6, k ? '#eef6ff' : '#2d63b3'); p(x + 3, WALL - 15, '#ffd23f'); p(x + 4, WALL - 14, '#ffd23f'); p(x + 3, WALL - 8, k ? '#2d63b3' : '#ffd23f');
      p(x + 1, WALL - 17, k ? '#4f86d6' : '#ffffff'); }
    r(0, WALL - 20, W, 2, '#1f4a8a'); r(0, WALL - 19, W, 1, '#3f6fb8'); }
  r(0, WALL - 4, W, 4, '#6e4425'); r(0, WALL - 4, W, 1, '#8a5a34');
  if (R.wimpel) { const cols = ['#ff5f87', '#ffd23f', '#2ec4b6', '#ff8c42', '#9b5de5', '#62c370']; for (let x = 0; x < W; x++) p(x, 12 + Math.round(Math.sin(x / W * Math.PI * Math.max(1, Math.round(W / 140))) * -3 + 3), '#5a3a2a');
    for (let x = 4, k = 0; x < W - 6; x += 9, k++) { const y = 13 + Math.round(Math.sin(x / W * Math.PI * Math.max(1, Math.round(W / 140))) * -3 + 3); r(x, y, 6, 6, cols[k % 6]); g.clearRect(x + 2, y + 2, 2, 1); p(x + 1, y + 5, shade(cols[k % 6], -40)); } }
  // Fenster mit Lichtflächen
  (R.windows || []).forEach(({ x, v }) => { const wx = Math.round(x * T); fensterWand(g, wx - 15, 10, v, R.vorhang); lichtFleck(g, wx, WALL, H, v); });
  (R.deko || []).forEach(d => { if (d.k === 'fenster') lichtFleck(g, Math.round(d.x * T), WALL, H, 1); });
  (R.lampen || []).forEach(x => DEKO.lampe(g, Math.round(x * T)));
  // Türen der Abschnitte (alt, noch verschlossen)
  (R.doors || []).forEach(d => { const ab = LS.abschnitt(d.abschnitt), dx = Math.round(d.x * T) - 14, P = pen(g, dx, 0);
    P.r(-2, 14, 32, WALL - 14, '#6e4425'); P.r(0, 16, 28, WALL - 16, '#8a4a2a'); P.r(13, 16, 2, WALL - 16, '#6e3a20');
    P.r(6, 19, 16, 13, '#fff1cf'); A.drawText(g, ab ? ab.typ : '?', dx + 14 - Math.floor(A.textWidth(ab ? ab.typ : '?', 2) / 2), 21, '#b8402e', 2); });
  if (R.sign) { const tw = A.textWidth(R.sign.text), bw = tw + 12, sx = Math.round(R.sign.x * T) - (bw >> 1);
    r(sx, 12, bw, 15, '#5a2a1e'); r(sx, 12, bw, 1, '#e9b941'); r(sx, 26, bw, 1, '#e9b941'); r(sx + 1, 27, bw, 2, 'rgba(0,0,0,0.2)'); A.drawText(g, R.sign.text, sx + 6, 18, '#f4cc57'); }
  (R.deko || []).forEach(d => { const f = DEKO[d.k]; if (f) f(g, Math.round(d.x * T), R); });
  // Türen zu anderen Räumen, mit Schild
  (R.tueren || []).forEach(d => { const dx = Math.round(d.x * T) - 14, P = pen(g, dx, 0);
    P.r(-4, 11, 36, WALL - 11, '#5e3a20'); P.r(-3, 12, 34, WALL - 12, '#6e4425'); P.r(0, 15, 28, WALL - 15, '#8a4a2a'); P.r(13, 15, 2, WALL - 15, '#6e3a20'); P.r(0, 15, 1, WALL - 15, '#a85e3a');
    for (let y = 30; y < WALL - 4; y += 9) { P.r(3, y, 8, 6, '#9c5a36'); P.r(17, y, 8, 6, '#9c5a36'); P.r(3, y, 8, 1, '#b46e44'); P.r(17, y, 8, 1, '#b46e44'); }
    P.p(11, 44, '#e9b941'); P.p(16, 44, '#e9b941');
    const t = d.schild || '', tw = A.textWidth(t), bw = tw + 6; { const x0 = 14 - (bw >> 1); P.r(x0 - 1, 16, bw + 2, 12, '#5e3a20'); P.r(x0, 17, bw, 10, '#fff1cf'); P.r(x0, 17, bw, 1, '#ffffff'); P.r(x0, 26, bw, 1, '#c4a777'); P.r(x0, 28, bw + 1, 1, 'rgba(40,20,10,0.3)'); } A.drawText(g, t, dx + 14 - (tw >> 1), 19, '#b8402e');
    g.fillStyle = 'rgba(255,240,200,0.18)'; g.fillRect(dx - 2, WALL, 32, 6); });
  // Seitenwände und untere Wand mit Ausgang
  r(0, 0, 6, H, '#4a2e22'); r(6, WALL, 2, H - WALL, '#6e4425'); r(W - 6, 0, 6, H, '#4a2e22'); r(W - 8, WALL, 2, H - WALL, '#6e4425');
  const ex = Math.round(R.exit.x * T), gap = 18, toRoom = R.exit.ziel && R.exit.ziel.szene === 'room';
  r(0, H - 10, ex - gap, 10, '#4a2e22'); r(ex + gap, H - 10, W - ex - gap, 10, '#4a2e22'); r(0, H - 12, ex - gap, 2, '#6e4425'); r(ex + gap, H - 12, W - ex - gap, 2, '#6e4425');
  if (toRoom) { r(ex - gap, H - 8, gap * 2, 8, '#cf8a5e'); r(ex - gap, H - 8, gap * 2, 1, '#e6a983'); for (let x = ex - gap; x < ex + gap; x += 8) r(x, H - 8, 1, 8, '#b5643c'); }
  else { r(ex - gap, H - 6, gap * 2, 6, '#9ccf72'); r(ex - gap, H - 8, gap * 2, 2, '#d9cdb2'); }
  r(ex - gap - 2, H - 12, 2, 12, '#8a5a34'); r(ex + gap, H - 12, 2, 12, '#8a5a34');
  // Fußmatte am Ausgang
  r(ex - 12, H - 22, 24, 9, '#8a6a3a'); r(ex - 11, H - 21, 22, 7, '#a8804a'); for (let x = ex - 10; x < ex + 10; x += 2) p(x, H - 18, '#8a6a3a');
  return c;
};

/* ---------- Möbel-Atlas „moebel“ ---------- */
A.moebel = function () {
  const { c, g } = cv(256, 192), frames = []; let cx = 0, cy = 0, rowH = 0;
  const F = (n, w, h, fn, ol = '#3a2620') => { if (cx + w > 256) { cx = 0; cy += rowH + 1; rowH = 0; } const x = cx, y = cy, P = pen(g, x, y); fn(P.r, P.p, x, y); if (ol) outline(g, x, y, w, h, ol); frames.push([n, x, y, w, h]); cx += w + 1; rowH = Math.max(rowH, h); };
  const E = (x0, y0) => (x, y, rx, ry, col) => ell(g, x, y, rx, ry, col, x0, y0);
  const buecher = (r, p, x, y, w, h, seed) => { let bx = x; const cols = ['#c8432e', '#2d63b3', '#e9b941', '#1f8a86', '#e98456', '#8b5cc8', '#62c370', '#f3ead2']; let k = 0;
    while (bx < x + w - 1) { const bw = 2 + Math.floor(hash(bx, seed, 71) * 2), bh = h - Math.floor(hash(bx, seed, 72) * 3), col = cols[Math.floor(hash(bx, seed, 73) * cols.length)];
      if (bx + bw > x + w) break; r(bx, y + h - bh, bw, bh, col); p(bx, y + h - bh, shade(col, 40)); if (bw > 2) p(bx + 1, y + h - bh + 2, shade(col, -40)); bx += bw; if (++k % 7 === 0) bx += 2; } };
  F('regal2', 30, 36, (r, p) => { r(1, 1, 28, 34, '#6e4425'); r(1, 1, 28, 2, '#9a6438'); r(3, 4, 24, 30, '#4a2e1a'); [4, 14, 24].forEach((y, k) => { buecher(r, p, 4, y, 22, 8, k + 1); r(3, y + 8, 24, 2, '#8a5a34'); }); r(27, 3, 2, 32, '#5e3a20'); });
  F('schrank', 26, 36, (r, p) => { r(1, 2, 24, 33, '#8a5a34'); r(1, 2, 24, 2, '#b07a4c'); r(0, 0, 26, 3, '#6e4425'); r(13, 5, 1, 28, '#5e3a20'); [3, 15].forEach(x => { r(x, 6, 9, 12, '#9c6a40'); r(x, 20, 9, 12, '#9c6a40'); r(x, 6, 9, 1, '#b8844f'); r(x, 20, 9, 1, '#b8844f'); }); p(11, 18, '#e9b941'); p(15, 18, '#e9b941'); r(2, 34, 3, 2, '#5e3a20'); r(21, 34, 3, 2, '#5e3a20'); });
  F('kommode', 32, 24, (r, p, x, y) => { const e = E(x, y); r(1, 10, 30, 12, '#8a5a34'); r(1, 10, 30, 2, '#b07a4c'); [13, 17].forEach(yy => { r(3, yy, 12, 3, '#9c6a40'); r(17, yy, 12, 3, '#9c6a40'); p(9, yy + 1, '#e9b941'); p(23, yy + 1, '#e9b941'); }); r(2, 22, 2, 2, '#5e3a20'); r(28, 22, 2, 2, '#5e3a20');
    r(4, 4, 5, 6, '#2d63b3'); r(4, 4, 5, 1, '#5b93d1'); p(5, 2, '#e8424a'); p(7, 1, '#ffd23f'); p(6, 3, '#4f9a3c'); r(20, 6, 2, 4, '#c9a03a'); e(21, 4, 4, 3, '#ffe39a'); r(17, 4, 8, 1, '#e9c46a'); r(11, 7, 6, 3, '#f3ead2'); });
  F('sessel', 18, 20, (r, p) => { r(2, 2, 14, 8, '#2a7f7a'); r(2, 2, 14, 1, '#3a9b95'); r(0, 7, 4, 10, '#22706b'); r(14, 7, 4, 10, '#22706b'); r(4, 10, 10, 6, '#3a9b95'); r(4, 10, 10, 1, '#5ab8b0'); r(1, 17, 2, 2, '#5e3a20'); r(15, 17, 2, 2, '#5e3a20'); r(6, 4, 6, 4, '#e9c46a'); });
  F('stehlampe', 12, 32, (r, p, x, y) => { r(5, 9, 2, 20, '#3b3d4a'); r(2, 29, 8, 2, '#3b3d4a'); for (let k = 0; k < 8; k++) r(3 - Math.floor(k / 3), 1 + k, 6 + Math.floor(k / 3) * 2, 1, k < 7 ? '#f6e3a0' : '#c9a03a'); r(3, 1, 6, 1, '#c9a03a'); p(4, 3, '#fff6d0'); });
  F('kuebelpalme', 22, 32, (r, p) => { r(6, 22, 10, 9, '#c4603a'); r(5, 21, 12, 2, '#d9774e'); r(13, 23, 2, 8, '#a8452a'); r(10, 12, 2, 10, '#7a5a3a');
    [[-2.6, 8], [-2.0, 9], [-1.2, 8], [-0.5, 9], [0.1, 8], [-3.0, 7], [0.5, 7]].forEach(([a, l]) => { for (let i = 0; i < l; i++) { const t = i / l, xx = Math.round(11 + Math.cos(a) * i), yy = Math.round(12 + Math.sin(a) * i * 0.8 + t * t * 6); p(xx, yy, t < 0.7 ? '#4fa24a' : '#7cc35a'); p(xx, yy + 1, '#2f7a3a'); } }); });
  F('pflanze2', 16, 30, (r, p, x, y) => { const e = E(x, y); r(4, 22, 8, 7, '#e9e3d6'); r(3, 21, 10, 2, '#ffffff'); r(10, 23, 2, 6, '#c9c0b0'); r(5, 24, 6, 1, '#2d63b3');
    e(8, 12, 6.5, 9, '#3f8f3c'); e(6, 9, 3.5, 5, '#5fae4c'); e(11, 15, 3, 4, '#2f7a34'); e(9, 5, 2.5, 3, '#6fbf55'); p(5, 13, '#8fd46d'); p(10, 8, '#8fd46d'); });
  F('beistell', 14, 18, (r, p, x, y) => { const e = E(x, y); e(7, 9, 6, 2.5, '#b8783f'); e(7, 8.5, 5, 1.6, '#d29a5f'); r(6, 11, 2, 6, '#7a4b29'); r(3, 16, 8, 1, '#7a4b29'); r(5, 3, 4, 5, '#d4603a'); r(5, 3, 4, 1, '#e98456'); p(6, 1, '#ffd23f'); p(8, 0, '#ff8fb1'); p(7, 2, '#4f9a3c'); });
  F('truhe', 22, 16, (r, p) => { r(1, 4, 20, 11, '#8a5a34'); r(1, 2, 20, 4, '#9c6a40'); r(1, 2, 20, 1, '#b8844f'); r(1, 6, 20, 1, '#5e3a20'); [3, 18].forEach(x => r(x, 2, 1, 13, '#c9a03a')); r(9, 7, 4, 3, '#c9a03a'); p(10, 8, '#3a2a22'); });
  F('hocker', 12, 12, (r, p) => { r(1, 2, 10, 3, '#b8783f'); r(1, 2, 10, 1, '#d29a5f'); r(2, 5, 1, 6, '#7a4b29'); r(9, 5, 1, 6, '#7a4b29'); r(2, 8, 8, 1, '#7a4b29'); });
  F('klavier', 34, 30, (r, p) => { r(1, 1, 32, 18, '#2e2228'); r(1, 1, 32, 1, '#4a3a42'); r(3, 3, 28, 6, '#3c2e34'); r(1, 18, 32, 4, '#3c2e34'); r(2, 19, 30, 2, '#f6f2ea'); for (let k = 3; k < 32; k += 2) p(k, 19, '#2e2228');
    r(2, 22, 30, 6, '#2e2228'); r(3, 27, 2, 2, '#c9a03a'); r(29, 27, 2, 2, '#c9a03a'); r(12, 4, 10, 4, '#fff7e8'); r(13, 5, 8, 1, '#9a8f8f'); r(5, 4, 2, 3, '#ffe39a'); });
  F('standuhr', 14, 36, (r, p, x, y) => { const e = E(x, y); r(2, 6, 10, 28, '#7a4b29'); r(1, 2, 12, 6, '#8a5a34'); r(1, 2, 12, 1, '#b07a4c'); e(7, 6, 4, 4, '#fff7e8'); r(7, 3, 1, 3, '#17393f'); r(7, 6, 2, 1, '#17393f');
    r(4, 14, 6, 16, '#4a2e1a'); r(6, 15, 2, 9, '#c9a03a'); e(7, 25, 2, 2, '#e9c46a'); r(1, 33, 12, 2, '#5e3a20'); });
  F('schirmstaender', 10, 20, (r, p) => { r(2, 10, 6, 9, '#2d63b3'); r(2, 10, 6, 1, '#5b93d1'); r(3, 2, 1, 9, '#e8424a'); r(2, 1, 3, 2, '#e8424a'); r(6, 4, 1, 7, '#2b2a30'); p(6, 3, '#2b2a30'); p(7, 2, '#2b2a30'); });
  F('rucksack', 12, 12, (r, p) => { r(2, 2, 8, 9, '#e8424a'); r(2, 2, 8, 2, '#ff7a7a'); r(3, 6, 6, 4, '#b8323a'); r(5, 0, 2, 2, '#b8323a'); p(5, 7, '#ffd23f'); });
  F('papierkorb', 9, 11, (r, p) => { r(1, 2, 7, 8, '#8a8f99'); r(1, 2, 7, 1, '#b4bfca'); for (let k = 2; k < 8; k += 2) r(k, 3, 1, 7, '#6b707a'); r(2, 0, 3, 3, '#fff7e8'); });
  F('wasserspender', 12, 28, (r, p) => { r(3, 0, 6, 8, '#9fdcf4'); r(3, 0, 6, 1, '#d8f2ff'); r(4, 2, 1, 5, '#ffffff'); r(2, 8, 8, 19, '#e6e9ee'); r(2, 8, 8, 1, '#ffffff'); r(8, 9, 2, 18, '#c4c9d1'); p(4, 14, '#2d63b3'); p(6, 14, '#e8424a'); r(3, 18, 6, 2, '#8a8f99'); });
  F('kopierer', 26, 22, (r, p) => { r(1, 6, 24, 15, '#d8dbe0'); r(1, 6, 24, 1, '#f2f4f6'); r(1, 2, 24, 5, '#b4bac4'); r(3, 3, 14, 2, '#4a5260'); r(19, 3, 4, 2, '#62c370'); r(3, 10, 20, 2, '#9aa0aa'); r(3, 14, 20, 2, '#9aa0aa'); r(20, 8, 6, 3, '#fff7e8'); });
  F('aktenschrank', 16, 28, (r, p) => { r(1, 1, 14, 26, '#8a8f99'); r(1, 1, 14, 1, '#b4bfca'); [3, 11, 19].forEach(y => { r(2, y, 12, 7, '#9aa0aa'); r(6, y + 2, 4, 1, '#4a5260'); r(3, y + 4, 4, 2, '#fff7e8'); }); });
  F('garderobe', 32, 26, (r, p) => { r(1, 2, 30, 3, '#8a5a34'); r(1, 2, 30, 1, '#b07a4c'); for (let x = 4; x < 30; x += 6) { p(x, 5, '#c9a03a'); p(x, 6, '#c9a03a'); }
    [[3, '#e8424a', 9], [9, '#2d63b3', 11], [15, '#ffd23f', 8], [21, '#62c370', 10], [26, '#8b5cc8', 9]].forEach(([x, col, h]) => { r(x, 7, 5, h, col); r(x, 7, 5, 2, shade(col, 30)); r(x + 1, 10, 3, h - 5, shade(col, -30)); }); r(2, 22, 28, 3, '#9a6438'); r(2, 22, 28, 1, '#b8844f'); });
  F('tischrund', 26, 22, (r, p, x, y) => { const e = E(x, y); e(13, 10, 11, 5, '#9a6438'); e(13, 9, 11, 5, '#b8783f'); e(12, 8, 8, 3, '#d29a5f'); r(12, 14, 2, 6, '#7a4b29'); r(8, 19, 10, 2, '#7a4b29');
    e(13, 7, 4, 2, '#f3efe4'); r(11, 5, 2, 2, '#f6a23a'); r(14, 5, 2, 2, '#e8424a'); p(13, 4, '#f2d43a'); r(4, 7, 3, 2, '#ffffff'); p(5, 8, '#6e4425'); });
  F('buecher', 12, 10, (r, p) => { r(1, 6, 10, 3, '#2d63b3'); r(1, 6, 10, 1, '#5b93d1'); r(2, 3, 9, 3, '#c8432e'); r(2, 3, 9, 1, '#e8645a'); r(1, 1, 8, 2, '#e9b941'); r(10, 7, 1, 2, '#f3ead2'); });
  F('ballkorb', 18, 16, (r, p, x, y) => { const e = E(x, y); r(1, 6, 16, 9, '#8a8f99'); for (let k = 2; k < 17; k += 3) r(k, 6, 1, 9, '#6b707a'); r(1, 6, 16, 1, '#b4bfca');
    e(5, 5, 3.5, 3.5, '#e8424a'); e(11, 4, 3.5, 3.5, '#f6f2ea'); p(10, 3, '#2b2a30'); p(12, 5, '#2b2a30'); e(14, 6, 3, 3, '#f2c23a'); p(4, 4, '#ff9a9a'); });
  F('aquarium0', 26, 26, (r, p) => aquarium(r, p, 0)); F('aquarium1', 26, 26, (r, p) => aquarium(r, p, 1));
  function aquarium(r, p, f) { r(1, 14, 24, 11, '#6e4425'); r(1, 14, 24, 1, '#9a6438'); r(3, 17, 9, 6, '#8a5a34'); r(14, 17, 9, 6, '#8a5a34');
    r(2, 2, 22, 12, '#4fb3d9'); r(2, 2, 22, 2, '#8fd4ec'); r(2, 12, 22, 2, '#e3cd95'); r(1, 1, 24, 1, '#3b3d4a'); r(4, 6, 1, 6, '#3f8f3c'); r(5, 4, 1, 8, '#5fae4c'); r(20, 7, 1, 5, '#3f8f3c');
    const fx = f ? 13 : 9; r(fx, 6, 3, 2, '#f6a23a'); p(fx + (f ? -1 : 3), 6, '#e07b39'); r(f ? 7 : 16, 9, 2, 1, '#ffd23f'); p(f ? 18 : 15, f ? 4 : 5, '#ffffff'); p(f ? 18 : 15, f ? 3 : 3, '#d8f2ff'); }
  F('sofa2', 34, 20, (r, p) => { r(2, 2, 30, 8, '#4f8a5a'); r(2, 2, 30, 1, '#6aa874'); r(0, 6, 4, 11, '#3f7048'); r(30, 6, 4, 11, '#3f7048'); r(4, 9, 26, 7, '#5f9e6a'); r(4, 9, 26, 1, '#7cbf88'); r(16, 9, 1, 7, '#3f7048');
    r(6, 4, 6, 5, '#e9c46a'); r(23, 4, 6, 5, '#d4603a'); r(2, 17, 2, 2, '#5e3a20'); r(30, 17, 2, 2, '#5e3a20'); });
  F('kamin0', 36, 34, (r, p, x, y) => kamin(r, p, 0, x, y)); F('kamin1', 36, 34, (r, p, x, y) => kamin(r, p, 1, x, y));
  function kamin(r, p, f, ox, oy) { r(1, 4, 34, 29, '#c9b8a0'); r(1, 4, 34, 1, '#e6dccb'); r(0, 1, 36, 4, '#8a5a34'); r(0, 1, 36, 1, '#b07a4c');
    for (let y = 6; y < 33; y += 4) for (let x = 1 + ((y >> 2) & 1) * 3; x < 35; x += 6) r(x, y, 1, 4, '#b0a088');
    r(8, 12, 20, 21, '#2a1d1a'); ell(g, 18, 12, 10, 4, '#2a1d1a', ox, oy); r(9, 29, 18, 2, '#5e3a20'); r(12, 27, 12, 2, '#7a4b29');
    const fl = f ? [[13, 22, 3], [17, 19, 4], [22, 22, 3]] : [[12, 22, 3], [18, 18, 4], [21, 21, 3]];
    fl.forEach(([x, y, w]) => { r(x, y, w, 27 - y, '#f37a2a'); r(x + 1, y + 2, w - 2 > 0 ? w - 2 : 1, 25 - y, '#ffd23f'); p(x + 1, y - 1, '#f37a2a'); });
    r(4, 0, 6, 1, '#c9a03a'); r(26, -1 + 1, 4, 1, '#c9a03a'); r(14, -0, 8, 1, '#2d63b3'); }
  F('nachttisch', 14, 16, (r, p, x, y) => { const e = E(x, y); r(1, 6, 12, 9, '#8a5a34'); r(1, 6, 12, 1, '#b07a4c'); r(3, 9, 8, 3, '#9c6a40'); p(7, 10, '#e9b941'); r(5, 3, 3, 3, '#c9a03a'); e(6.5, 2, 3, 2, '#ffe39a'); r(10, 4, 2, 2, '#e8424a'); });
  F('staffelei', 18, 28, (r, p, x, y) => { r(3, 8, 1, 19, '#8a5a34'); r(14, 8, 1, 19, '#8a5a34'); r(8, 6, 1, 21, '#6e4425'); r(2, 3, 14, 13, '#fff7e8'); r(2, 3, 14, 1, '#e3d3b0'); r(3, 9, 12, 6, '#8ec96a'); ell(g, 11.5, 7, 2.4, 2.4, '#ffd23f', x, y); r(5, 9, 3, 3, '#d4603a'); r(1, 16, 16, 2, '#8a5a34'); });
  F('computer', 26, 22, (r, p) => { r(1, 10, 24, 4, '#b8783f'); r(1, 10, 24, 1, '#d29a5f'); r(3, 14, 2, 7, '#7a4b29'); r(21, 14, 2, 7, '#7a4b29'); r(5, 1, 14, 9, '#3b3d4a'); r(6, 2, 12, 6, '#5fb8e8'); r(7, 3, 5, 1, '#ffffff'); r(7, 5, 8, 1, '#bfe6f8'); r(11, 9, 2, 2, '#3b3d4a'); r(7, 11, 10, 2, '#d8dbe0'); p(21, 11, '#e8424a'); });
  F('tisch2', 30, 20, (r, p) => { r(1, 5, 28, 5, '#b8783f'); r(1, 5, 28, 1, '#d29a5f'); r(1, 10, 28, 2, '#8a5a34'); r(3, 12, 2, 7, '#6e4425'); r(25, 12, 2, 7, '#6e4425');
    r(3, 1, 7, 4, '#fff7e8'); r(4, 2, 5, 1, '#9a8f8f'); r(13, 2, 4, 3, '#ffffff'); r(14, 3, 2, 1, '#6e4425'); r(20, 1, 6, 4, '#2d63b3'); r(20, 1, 6, 1, '#5b93d1'); });
  F('kisten2', 18, 22, (r, p) => { const box = (x, y) => { r(x, y, 14, 9, '#b88450'); r(x, y, 14, 1, '#d29e68'); r(x, y + 8, 14, 1, '#7c552f'); r(x, y, 1, 9, '#94683c'); r(x + 13, y, 1, 9, '#94683c'); r(x + 4, y + 3, 6, 2, '#fff7e8'); }; box(3, 12); box(1, 3); });
  return { canvas: c, frames };
};
})();

/* =====================================================================
   Teil 7d – Übergabe aller Grafiken an Phaser (ersetzt A.register aus Teil 3)
   ===================================================================== */
(function () {
const A = LX.Art;
A.TREE_KINDS = ['round', 'wald', 'olive', 'orange', 'lemon'];
A.register = function (scene, shadows) {
  const C = LX.Content, tx = scene.textures;
  const add = (key, canvas, frames) => { if (tx.exists && tx.exists(key)) return tx.get(key); const t = tx.addCanvas(key, canvas); if (frames) frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h)); return t; };
  const grid = (key, canvas, fw, fh, count) => { const cols = Math.floor(canvas.width / fw), fr = []; for (let i = 0; i < count; i++) fr.push([i, (i % cols) * fw, Math.floor(i / cols) * fh, fw, fh]); return add(key, canvas, fr); };
  add('ground', A.ground(C, shadows));
  const pond = A.cache.pond = A.pond(C); grid('pond', pond.canvas, pond.w, pond.h, 3);
  Object.keys(A.LOOKS).forEach(k => grid('chr-' + k, A.getChar(k), 16, 24, 16));
  grid('chr-cat', A.catSheet(), 16, 14, 8);
  A.TREE_KINDS.forEach(k => { const [w, h] = A.TREE_SIZE(k); grid('tree-' + k, A.tree(k), w, h, 2); });
  grid('pinie', A.pinie(), 48, 52, 2); grid('palme', A.palme(), 32, 56, 2);
  grid('cypress', A.cypress(), 16, 48, 2); grid('bush', A.bushes(), 16, 14, 4);
  grid('house', A.houses(), 96, 112, 4); add('dojo', A.dojo()); grid('stall', A.stalls(), 64, 56, 6); grid('fountain', A.fountain(), 48, 48, 3);
  C.objects.filter(o => o.k === 'gate').forEach(o => grid('gate-' + o.v, o.open ? A.gateOpen(o.label) : A.gate(o.label), 64, 64, 4));
  if (A.registerRoomArt) A.registerRoomArt(scene);
  if (A.registerMonsterArt) A.registerMonsterArt(scene);
  if (A.register7) A.register7(scene);
  if (A.register4a) A.register4a(scene);
  const m = A.misc(); add('misc', m.canvas, m.frames);
  const d = A.deko(); add('deko', d.canvas, d.frames);
  const mb = A.moebel(); add('moebel', mb.canvas, mb.frames);
  grid('duck', A.duck(), 12, 10, 2); grid('fly', A.fly(), 8, 6, 2); add('cloud', A.cloud());
  // 1.7: hohes Gras, Tiere, Rauch
  grid('gras', A.hohesGras(), 16, 20, 8); grid('grasfuss', A.grasFuss(), 16, 9, 2); grid('blatt', A.blatt(), 3, 3, 2);
  grid('vogel-spatz', A.vogel('spatz'), 10, 8, 4); grid('vogel-taube', A.vogel('taube'), 10, 8, 4);
  grid('frosch', A.frosch(), 10, 8, 2); grid('eidechse', A.eidechse(), 14, 7, 2); grid('fisch', A.fisch(), 12, 10, 3);
  grid('huhn', A.huhn(), 12, 12, 2); grid('libelle', A.libelle(), 10, 6, 2); grid('rauch', A.rauch(), 12, 16, 4);
  // Animationen
  const an = scene.anims;
  Object.keys(A.LOOKS).forEach(k => ['down', 'left', 'right', 'up'].forEach((dd, ri) => {
    an.create({ key: `${k}-walk-${dd}`, frames: [1, 0, 2, 0].map(f => ({ key: 'chr-' + k, frame: ri * 4 + f })), frameRate: 8, repeat: -1 });
    an.create({ key: `${k}-idle-${dd}`, frames: [0, 3].map(f => ({ key: 'chr-' + k, frame: ri * 4 + f })), frameRate: 1.6, repeat: -1 });
  }));
  ['left', 'right'].forEach((dd, ri) => {
    an.create({ key: `cat-walk-${dd}`, frames: [1, 2].map(f => ({ key: 'chr-cat', frame: ri * 4 + f })), frameRate: 5, repeat: -1 });
    an.create({ key: `cat-idle-${dd}`, frames: [{ key: 'chr-cat', frame: ri * 4 + 3 }], frameRate: 1, repeat: -1 });
  });
  an.create({ key: 'fly', frames: [0, 1].map(f => ({ key: 'fly', frame: f })), frameRate: 9, repeat: -1 });
  an.create({ key: 'duck', frames: [0, 1].map(f => ({ key: 'duck', frame: f })), frameRate: 2, repeat: -1 });
  ['spatz', 'taube'].forEach(v => an.create({ key: 'vogel-' + v + '-flug', frames: [2, 3].map(f => ({ key: 'vogel-' + v, frame: f })), frameRate: 12, repeat: -1 }));
  an.create({ key: 'libelle', frames: [0, 1].map(f => ({ key: 'libelle', frame: f })), frameRate: 14, repeat: -1 });
  an.create({ key: 'huhn', frames: [0, 1, 0, 0].map(f => ({ key: 'huhn', frame: f })), frameRate: 3, repeat: -1 });
  an.create({ key: 'eidechse', frames: [0, 1].map(f => ({ key: 'eidechse', frame: f })), frameRate: 10, repeat: -1 });
  an.create({ key: 'grasfuss', frames: [0, 1].map(f => ({ key: 'grasfuss', frame: f })), frameRate: 6, repeat: -1 });
  an.create({ key: 'rauch', frames: [0, 1, 2, 3].map(f => ({ key: 'rauch', frame: f })), frameRate: 4, repeat: -1 });
};
// Möbel-Atlas zusätzlich zu den alten Raum-Atlanten
const regRoom = A.registerRoomArt;
A.registerRoomArt = function (scene) {
  regRoom(scene);
  const tx = scene.textures; if (tx.exists && tx.exists('moebel')) return;
  const mb = A.moebel(), t = tx.addCanvas('moebel', mb.canvas); mb.frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h));
};
// Hecken, Mauern, Zäune: Textur pro Länge, bei Bedarf erzeugt
A.stripKey = function (scene, kind, w) {
  const key = 'strip-' + kind + '-' + w, tx = scene.textures;
  if (!(tx.exists && tx.exists(key))) tx.addCanvas(key, A.strip(kind, w));
  return key;
};
})();
