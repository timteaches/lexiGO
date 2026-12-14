/* =====================================================================
   LX.ArenaBild (neu in 2.6, Teil 1) – die Kampfarena als Pixelbild, rein berechnet (kein Phaser nötig)
   Alles wird in der Pixelgröße der Monster gemalt (1 Bildpunkt = LX.Arena.p Bildschirmpixel), damit Arena und Monster
   dieselbe Körnung haben. Das Bild besteht aus Schichten, die LX.Arena (arena.js) übereinanderlegt:
     himmel   Verlauf hinter allem (nur draußen)
     statisch Kulisse (Häuser, Wand, Bäume), Boden in Perspektive, Seitenkulissen, Kampfplatz, Lichtstimmung – alles in einem Bild
     wolke    kleine Wolken, die langsam ziehen
     fahnen   Wimpelkette (3 Bilder, wiegt sich)
   Themen: klasse, park, dorf, schulhof (Namen wie in lernlogik.darstellung.kampfLayout.hintergrund).
   geo = { cw, ch, yH (Horizont), pcx, pcy, prx, pry (Kampfplatz: Mitte und Halbachsen in Bildpunkten) }
   ===================================================================== */
(function () {
const OUT = '#1c1530';
function cv(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return { c, g }; }
function hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + (s || 0) * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const rect = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function ell(g, cx, cy, rx, ry, col) { g.fillStyle = col; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry || 1)))); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); } }
const rgb = h => { const n = parseInt(String(h).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dith = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;

/* ---------- Boden in Perspektive ----------
   Ab dem Horizont yH nach unten; Reihen werden zum Betrachter hin höher (Zeilenhöhe nahe = nearH).
   o = { cx, nearH, nearW, versatz (0 | 0.5), pal: [Farben], fuge, hell, dunst (Farbe am Horizont), modus: 'stein' | 'diele' | 'gras' | 'platte' } */
function bodenMalen(g, cw, ch, yH, o) {
  const id = g.getImageData(0, 0, cw, ch), d = id.data, uN = ch - yH + 6, K = uN * uN / o.nearH, pal = o.pal.map(rgb), fuge = rgb(o.fuge), hell = rgb(o.hell), dunst = rgb(o.dunst);
  for (let y = yH; y < ch; y++) {
    const u = y - yH + 6, Z = K / u, r = Math.floor(Z), fz = Z - r, h = u * u / K, sc = u / uN, wT = Math.max(2, o.nearW * sc), fern = Math.max(0, 1 - sc) * 0.45;
    for (let x = 0; x < cw; x++) {
      const X = (x - o.cx) / wT + (o.versatz ? (r & 1) * o.versatz : 0), c = Math.floor(X), fx = X - c, i = (y * cw + x) * 4;
      let col = pal[Math.floor(hash(c, r, 5) * pal.length) % pal.length];
      if (o.modus === 'gras') { const streifen = (r >> 1) & 1 ? 0.07 : -0.04, n = hash(x, y, 9); col = col.map(v => v * (1 + streifen)); if (n < 0.04) col = hell.slice(); else if (n > 0.965) col = fuge.slice(); }
      else if (h >= 2.4) {
        if (fz * h < 1) col = hell; else if (fz * h > h - 1.05) col = fuge;
        if (o.modus !== 'diele' || true) { const vj = wT >= 5 && fx * wT < 1; if (vj) col = fuge; }
        if (o.modus === 'diele') { const maser = hash(Math.floor(x / 3), r, 11); if (maser < 0.12) col = col.map(v => v * 0.93); }
        else { const n = hash(x, y, 13); if (n < 0.05) col = col.map(v => v * 0.92); else if (n > 0.97) col = col.map(v => Math.min(255, v * 1.06)); }
      } else if (hash(x, y, 7) < 0.08) col = col.map(v => v * 0.94);
      const f = fern; d[i] = col[0] + (dunst[0] - col[0]) * f; d[i + 1] = col[1] + (dunst[1] - col[1]) * f; d[i + 2] = col[2] + (dunst[2] - col[2]) * f; d[i + 3] = 255;
    }
  }
  g.putImageData(id, 0, 0);
}

/* ---------- Kampfplatz: Ellipse (Mitte, Halbachsen) mit Rand und Muster je Thema ---------- */
function platzMalen(g, cw, ch, geo, muster) {
  const { pcx, pcy, prx, pry } = geo, id = g.getImageData(0, 0, cw, ch), d = id.data;
  const dick = Math.max(2, Math.round(pry * (muster.dick == null ? 0.13 : muster.dick)));   // Dicke der Kante (sichtbar vorn)
  const put = (x, y, c, a) => { if (x < 0 || y < 0 || x >= cw || y >= ch) return; const i = (y * cw + x) * 4, k = a == null ? 1 : a; d[i] = d[i] + (c[0] - d[i]) * k; d[i + 1] = d[i + 1] + (c[1] - d[i + 1]) * k; d[i + 2] = d[i + 2] + (c[2] - d[i + 2]) * k; d[i + 3] = 255; };
  // Schlagschatten unter der Kante (leicht nach unten)
  for (let y = Math.floor(pcy - pry); y <= Math.ceil(pcy + pry + dick + 3); y++) for (let x = Math.floor(pcx - prx - 3); x <= Math.ceil(pcx + prx + 3); x++) {
    const nx = (x - pcx) / (prx + 1.5), ny = (y - (pcy + dick + 1)) / (pry + 1.5); if (nx * nx + ny * ny <= 1 && !(((x - pcx) / prx) ** 2 + ((y - pcy) / pry) ** 2 <= 1)) put(x, y, [20, 14, 30], 0.38);
  }
  // Kante (Seitenwand) – Ellipse, um dick nach unten verschoben, dann die Oberfläche darüber
  for (let y = Math.floor(pcy - pry); y <= Math.ceil(pcy + pry + dick); y++) for (let x = Math.floor(pcx - prx); x <= Math.ceil(pcx + prx); x++) {
    const nx = (x - pcx) / prx, ny = (y - dick - pcy) / pry; if (nx * nx + ny * ny <= 1 && !(((x - pcx) / prx) ** 2 + ((y - pcy) / pry) ** 2 <= 1)) { const t = (y - pcy - pry * Math.sqrt(Math.max(0, 1 - nx * nx))) / dick; put(x, y, muster.kante(t, x, y)); }
  }
  for (let y = Math.floor(pcy - pry) - 1; y <= Math.ceil(pcy + pry) + 1; y++) for (let x = Math.floor(pcx - prx) - 1; x <= Math.ceil(pcx + prx) + 1; x++) {
    const nx = (x - pcx) / prx, ny = (y - pcy) / pry, r2 = nx * nx + ny * ny; if (r2 > 1) continue;
    const r = Math.sqrt(r2), a = Math.atan2(ny, nx), c = muster.flaeche(r, a, x, y, nx, ny); if (c) put(x, y, c);
  }
  g.putImageData(id, 0, 0);
}

/* ---------- Lichtstimmung: gerasterte Abdunklung zum Rand, Aufhellung auf dem Kampfplatz (Pixelraster statt weicher Verläufe) ---------- */
function lichtMalen(g, cw, ch, geo, o) {
  const id = g.getImageData(0, 0, cw, ch), d = id.data, tint = rgb(o.tint || '#1c1530'), warm = rgb(o.warm || '#fff2c4');
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const i = (y * cw + x) * 4; if (d[i + 3] < 8) continue;
    const dx = (x - cw / 2) / (cw / 2), dy = (y - ch * 0.55) / (ch / 2), v = Math.max(0, Math.sqrt(dx * dx * 0.85 + dy * dy * 0.7) - 0.62) * (o.rand || 1.1);   // 0 in der Mitte, steigt zum Rand
    const stufe = Math.floor(Math.min(3, v * 4) + (dith(x, y) - 0.5)), dunkel = stufe <= 0 ? 0 : stufe === 1 ? 0.12 : stufe === 2 ? 0.22 : 0.32;
    if (dunkel) { d[i] += (tint[0] - d[i]) * dunkel; d[i + 1] += (tint[1] - d[i + 1]) * dunkel; d[i + 2] += (tint[2] - d[i + 2]) * dunkel; }
    // Licht auf dem Kampfplatz
    const px = (x - geo.pcx) / (geo.prx * 1.15), py = (y - geo.pcy) / (geo.pry * 1.25), l = 1 - Math.sqrt(px * px + py * py);
    if (l > 0) { const st = Math.floor(l * 3 + (dith(x, y) - 0.5)), hl = st <= 0 ? 0 : st === 1 ? 0.07 : st === 2 ? 0.13 : 0.18; if (hl) { d[i] += (warm[0] - d[i]) * hl; d[i + 1] += (warm[1] - d[i + 1]) * hl; d[i + 2] += (warm[2] - d[i + 2]) * hl; } }
  }
  g.putImageData(id, 0, 0);
}

/* ---------- Himmel (Verlauf in 4er-Bändern), Wolken, Wimpel ---------- */
function himmel(cw, yH, oben, unten) { const { c, g } = cv(cw, Math.max(8, yH + 4)); const n = Math.ceil(c.height / 4); for (let i = 0; i < n; i++) rect(g, 0, i * 4, cw, 4, mix(oben, unten, Math.min(1, i / Math.max(1, n - 1)))); return c; }
function wolke(variante) {
  const w = 40 + (variante % 3) * 14, h = 14, { c, g } = cv(w, h);
  ell(g, w * 0.3, h * 0.62, w * 0.26, 4, '#e6f2f8'); ell(g, w * 0.55, h * 0.5, w * 0.3, 5, '#ffffff'); ell(g, w * 0.78, h * 0.65, w * 0.2, 3, '#ffffff'); ell(g, w * 0.45, h * 0.3, w * 0.16, 3, '#ffffff');
  rect(g, w * 0.12, h * 0.8, w * 0.7, 2, '#d3e6f1'); return c;
}
// Wimpelkette: 3 Bilder (Phasen), Schnur hängt durch, Wimpel flattern leicht
function fahnen(cw, cols) {
  const h = 16, { c, g } = cv(cw * 3, h);
  for (let f = 0; f < 3; f++) {
    const ox = f * cw; for (let x = 0; x < cw; x++) { const y = Math.round(3 + 4 * Math.sin((x / cw) * Math.PI) ); rect(g, ox + x, y, 1, 1, '#4a3a2c'); }
    for (let x = 6, k = 0; x < cw - 4; x += 9, k++) { const y = Math.round(3 + 4 * Math.sin((x / cw) * Math.PI)) + 1, col = cols[k % cols.length], sw = (f + k) % 3 === 0 ? 1 : (f + k) % 3 === 1 ? 0 : -1;
      for (let i = 0; i < 6; i++) { const w2 = Math.max(0, 5 - i - (i > 3 ? 0 : 0)), xo = ox + x - 2 + (i > 2 ? sw : 0); rect(g, xo, y + i, w2, 1, col); } rect(g, ox + x - 2, y, 5, 1, mix(col, '#ffffff', 0.35)); }
  }
  return c;
}

/* ---------- Themen ---------- */
const MUSTER = {};

// Häuserzeile mit Terrakotta-Dach, Fensterläden und Blumenkästen (Dorf)
function haeuser(g, cw, yH, o) {
  let x = -6, i = 0;
  while (x < cw + 4) {
    const w = 34 + Math.floor(hash(i, 1, 31) * 26), top = yH - 34 - Math.floor(hash(i, 2, 31) * 22), tint = i % 2 ? '#f6efe0' : '#fbf6ea';
    rect(g, x, top, w, yH - top, tint); rect(g, x, top, w, 1, '#ffffff'); rect(g, x + w - 2, top, 2, yH - top, '#e4d8c0'); rect(g, x, top + 4, 1, yH - top - 4, '#efe4cc');
    // Dach: Ziegelreihen
    rect(g, x - 2, top - 7, w + 4, 7, '#c4552f'); for (let k = x - 2; k < x + w + 2; k += 4) { rect(g, k, top - 7, 3, 3, '#d4673a'); rect(g, k + 1, top - 4, 3, 3, '#b04a28'); } rect(g, x - 2, top - 1, w + 4, 1, '#8e3b22');
    if (hash(i, 3, 31) < 0.45) { const sx = x + 6 + Math.floor(hash(i, 4, 31) * (w - 16)); rect(g, sx, top - 13, 4, 7, '#c4a47c'); rect(g, sx - 1, top - 14, 6, 2, '#8e3b22'); }   // Schornstein
    // Fenster mit Läden
    for (let k = x + 6; k + 9 < x + w - 3; k += 15) { const fy = top + 8; rect(g, k - 3, fy, 3, 11, '#2a8f86'); rect(g, k + 9, fy, 3, 11, '#2a8f86'); rect(g, k, fy - 1, 9, 12, '#6e4425'); rect(g, k + 1, fy, 7, 10, hash(k, i, 3) < 0.5 ? '#3a5a78' : '#46709a'); rect(g, k + 4, fy, 1, 10, '#6e4425'); rect(g, k + 1, fy + 1, 2, 3, 'rgba(255,255,255,0.35)');
      rect(g, k - 1, fy + 11, 11, 3, '#9e6a3a'); if (hash(k, i, 6) < 0.7) { rect(g, k - 1, fy + 9, 11, 3, '#2e7d3a'); rect(g, k, fy + 8, 2, 2, '#e86a8a'); rect(g, k + 4, fy + 8, 2, 2, '#f0b53c'); rect(g, k + 7, fy + 8, 2, 2, '#c8432e'); } }
    if (hash(i, 5, 31) < 0.4 && w > 40) { const dx = x + Math.round(w / 2) - 6; rect(g, dx - 1, yH - 24, 14, 24, '#7a4b2a'); rect(g, dx, yH - 23, 12, 23, '#9a6438'); rect(g, dx + 5, yH - 23, 2, 23, '#7a4b2a'); rect(g, dx + 9, yH - 11, 2, 2, '#ffd23f'); }
    x += w; i++;
  }
}
function azulejoBand(g, cw, y, h) { for (let x = 0; x < cw; x += 6) { rect(g, x, y, 6, h, (x / 6) % 2 ? '#2d63b3' : '#e8f6ff'); rect(g, x + 2, y + Math.floor(h / 2) - 1, 2, 2, '#ffd23f'); } rect(g, 0, y - 1, cw, 1, '#f4ecd8'); rect(g, 0, y + h, cw, 2, '#8a7a5e'); rect(g, 0, y + h + 2, cw, 1, 'rgba(0,0,0,0.18)'); }
function topf(g, x, y, baum, w) {   // Terrakotta-Topf mit Pflanze; (x, y) = Fuß
  const pw = w || 10;
  rect(g, x - pw / 2 - 1, y - 9, pw + 2, 3, '#b8532c'); rect(g, x - pw / 2, y - 6, pw, 6, '#c4663a'); rect(g, x - pw / 2, y - 6, 2, 6, '#e08a54'); rect(g, x - pw / 2, y - 1, pw, 1, '#8e3b22');
  rect(g, x - pw / 2 - 1, y - 10, pw + 2, 1, OUT);
  if (baum) { rect(g, x - 1, y - 24, 2, 14, '#6e4425'); ell(g, x, y - 30, 9, 8, '#2e7d3a'); ell(g, x - 3, y - 33, 5, 4, '#4aa04a'); ell(g, x + 4, y - 28, 4, 3, '#25692f'); [[-5, -30], [3, -35], [5, -27]].forEach(([dx, dy]) => rect(g, x + dx, y + dy, 2, 2, '#f08a2a')); }
  else { ell(g, x, y - 14, 6, 5, '#3f9a44'); ell(g, x - 2, y - 16, 3, 3, '#5cba5c'); rect(g, x + 2, y - 15, 2, 2, '#e86a8a'); rect(g, x - 3, y - 13, 2, 2, '#f0b53c'); }
}
function bank(g, x, y, w) {   // Holzbank von vorn; (x, y) = Fuß, Mitte
  rect(g, x - w / 2, y - 9, w, 3, '#9a6a3a'); rect(g, x - w / 2, y - 9, w, 1, '#c28a52'); rect(g, x - w / 2, y - 16, w, 2, '#8a5a30'); rect(g, x - w / 2, y - 13, w, 2, '#8a5a30');
  rect(g, x - w / 2 + 2, y - 6, 2, 6, '#4a3020'); rect(g, x + w / 2 - 4, y - 6, 2, 6, '#4a3020'); rect(g, x - w / 2 + 2, y - 18, 2, 12, '#4a3020'); rect(g, x + w / 2 - 4, y - 18, 2, 12, '#4a3020');
}

MUSTER.dorf = {
  himmel: ['#a9dcf2', '#d4edf5'], wolken: true, fahnen: ['#c8432e', '#f0b53c', '#2d63b3', '#e8f6ff'], horizont: 0.35,
  boden: { nearH: 13, nearW: 26, versatz: 0.5, pal: ['#d8c39a', '#cfb88c', '#dcc8a2', '#d2bd92'], fuge: '#a98f64', hell: '#e8d8b6', dunst: '#ead9b4', modus: 'stein' },
  licht: { tint: '#2a1a3a', warm: '#fff0c0' },
  kulisse(g, cw, yH) { haeuser(g, cw, yH, {}); azulejoBand(g, cw, yH - 6, 6); },
  seiten(g, cw, ch, yH, geo) { topf(g, Math.round(cw * 0.07), yH + 14, true, 11); topf(g, Math.round(cw * 0.93), yH + 12, true, 11); bank(g, Math.round(cw * 0.2), yH + 12, 28); topf(g, Math.round(cw * 0.8), yH + 9, false, 9); },
  platz: (geo) => {
    const blau = '#6f95cf', blauD = '#4f78b8', weiss = '#f4f1e6', gold = '#f2c24a', creme = '#efe3c4', stein = '#cdbb92', steinD = '#a08c64';
    return {
      kante: (t) => rgb(t < 0.15 ? '#e8dcb8' : t < 0.7 ? stein : steinD),
      flaeche(r, a, x, y) {
        if (r > 0.94) return rgb(r > 0.975 ? '#f0e6c8' : '#e2d3aa');
        if (r > 0.84) { const k = Math.floor((a + Math.PI) / (Math.PI / 20)); return rgb(k % 2 ? blau : blauD); }
        if (r > 0.815) return rgb(gold);
        if (r > 0.3) { const seg = Math.floor((a + Math.PI) / (Math.PI / 12)), ring = Math.floor((r - 0.3) / 0.13); const chk = (seg + ring) % 2; return rgb(chk ? '#f0ead8' : '#e3dcc6'); }
        if (r > 0.27) return rgb(gold);
        const sr = r / 0.27, ray = Math.cos(a * 8) > 0.35 && sr > 0.6; return rgb(ray ? '#f0a838' : sr < 0.5 ? '#ffe9a0' : '#f6cd58');
      }
    };
  }
};

MUSTER.schulhof = {
  himmel: ['#9fd8f0', '#bde6f3'], wolken: true, fahnen: ['#1f8a86', '#f4ecd8', '#c8432e', '#f0b53c'], horizont: 0.34,
  boden: { nearH: 22, nearW: 40, versatz: 0.5, pal: ['#cbc3b2', '#c4bba8', '#c9bfae'], fuge: '#a69c88', hell: '#ddd6c6', dunst: '#d9d2c2', modus: 'platte' },
  licht: { tint: '#2a2a40', warm: '#fff4d0' },
  kulisse(g, cw, yH) {
    rect(g, 0, yH - 44, cw, 44, '#f1e2bf'); rect(g, 0, yH - 44, cw, 2, '#fff3d6');
    rect(g, 0, yH - 54, cw, 10, '#c4552f'); for (let k = 0; k < cw; k += 4) { rect(g, k, yH - 54, 3, 3, '#d4673a'); rect(g, k + 1, yH - 51, 3, 3, '#b04a28'); } rect(g, 0, yH - 45, cw, 1, '#8e3b22');
    for (let x = 6; x < cw; x += 40) { rect(g, x - 1, yH - 40, 15, 12, '#6e4425'); rect(g, x, yH - 39, 13, 10, '#4a6f8e'); rect(g, x + 6, yH - 39, 1, 10, '#6e4425'); rect(g, x - 2, yH - 28, 17, 2, '#b98c58'); }
    // Arkaden
    for (let x = 0; x < cw + 40; x += 40) { rect(g, x + 4, yH - 22, 30, 22, '#4a3a2e');
      for (let yy = 0; yy < 10; yy++) { const w = Math.round(15 * Math.sqrt(1 - Math.pow((10 - yy) / 10, 2))); rect(g, x + 19 - w, yH - 32 + yy, w * 2, 1, '#4a3a2e'); }
      rect(g, x + 4, yH - 21, 30, 1, '#5e4c3e'); rect(g, x - 1, yH - 30, 5, 30, '#e6d3a8'); rect(g, x - 1, yH - 30, 1, 30, '#fff0cc'); rect(g, x + 3, yH - 30, 1, 30, '#c9b083'); rect(g, x - 3, yH - 3, 9, 3, '#c9b083'); }
    // Uhr
    const ux = Math.round(cw * 0.5); ell(g, ux, yH - 40, 7, 7, OUT); ell(g, ux, yH - 40, 6, 6, '#fff7e8'); rect(g, ux, yH - 44, 1, 4, OUT); rect(g, ux, yH - 41, 3, 1, OUT);
    azulejoBand(g, cw, yH - 3, 3);
  },
  seiten(g, cw, ch, yH) { bank(g, Math.round(cw * 0.09), yH + 14, 30); topf(g, Math.round(cw * 0.93), yH + 12, true, 11); topf(g, Math.round(cw * 0.78), yH + 8, false, 9);
    // Fahnenmast links hinten ist Teil der Wimpelkette; hier: Papierkorb
    const x = Math.round(cw * 0.3), y = yH + 9; rect(g, x - 4, y - 10, 9, 10, '#4f6f6a'); rect(g, x - 5, y - 11, 11, 2, '#6f908a'); rect(g, x - 3, y - 8, 1, 7, '#3a5450'); rect(g, x, y - 8, 1, 7, '#3a5450'); rect(g, x + 3, y - 8, 1, 7, '#3a5450'); },
  platz: (geo) => ({
    kante: (t) => rgb(t < 0.15 ? '#d9d2c2' : t < 0.7 ? '#b4ab98' : '#8f8672'),
    flaeche(r, a, x, y) {
      const kreide = '#f6f2e6', grund = (Math.floor(x / 5) + Math.floor(y / 3)) % 2 ? '#d3cbbb' : '#d9d2c2';
      if (r > 0.94) return rgb('#e8e1d0'); if (r > 0.88) return rgb('#1f8a86'); if (r > 0.865) return rgb(kreide);
      if (Math.abs(r - 0.55) < 0.018 || Math.abs(r - 0.22) < 0.022) return rgb(kreide);
      const k = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 8 + 0.5); const spoke = Math.abs(((a + Math.PI) / (Math.PI / 4)) - Math.round((a + Math.PI) / (Math.PI / 4))) * r * 6; if (spoke < 0.22 && r > 0.22 && r < 0.865) return rgb(kreide);
      if (r < 0.22) return rgb(r < 0.1 ? '#ffd23f' : '#f0b53c');
      return rgb(grund);
    }
  })
};

MUSTER.klasse = {
  dick: 0.03, himmel: null, wolken: false, fahnen: null, horizont: 0.33,
  boden: { nearH: 12, nearW: 60, versatz: 0.37, pal: ['#c98e55', '#c1844c', '#cf9660', '#bb7e48'], fuge: '#8a5a30', hell: '#dba670', dunst: '#d9a46c', modus: 'diele' },
  licht: { tint: '#2a1810', warm: '#ffe9b0', rand: 1.2 },
  kulisse(g, cw, yH) {
    rect(g, 0, 0, cw, yH, '#f0e2c0'); for (let y = 0; y < yH; y += 4) if ((y / 4) % 2 === 0) rect(g, 0, y, cw, 1, '#eadaB4');
    rect(g, 0, yH - 13, cw, 13, '#a77848'); rect(g, 0, yH - 13, cw, 2, '#c49560'); for (let x = 0; x < cw; x += 14) rect(g, x, yH - 11, 1, 11, '#8a5a30'); rect(g, 0, yH - 14, cw, 1, '#6e4425'); rect(g, 0, yH - 1, cw, 1, '#5a3a20');   // Holzpaneel
    azulejoBand(g, cw, yH - 20, 5);
    // Fenster mit Sonne (unterhalb der Namensschilder, damit nichts verdeckt wird)
    const wy = Math.max(30, yH - 82);
    [0.2, 0.8].forEach((f, k) => { const x = Math.round(cw * f) - 15; rect(g, x - 2, wy, 34, 42, '#6e4425'); rect(g, x, wy + 2, 30, 38, k ? '#8ec8ee' : '#ffd9a8'); rect(g, x + 14, wy + 2, 2, 38, '#6e4425'); rect(g, x, wy + 20, 30, 2, '#6e4425'); rect(g, x, wy + 30, 30, 10, '#6aa860');
      ell(g, x + (k ? 22 : 8), wy + 11, 4, 4, '#fff6c0'); rect(g, x - 4, wy + 41, 38, 3, '#b98c58'); rect(g, x - 4, wy + 44, 38, 1, 'rgba(0,0,0,0.2)'); });
    // Tafel in der Mitte
    const tx = Math.round(cw * 0.5) - 24, ty = wy + 4; rect(g, tx - 2, ty, 52, 30, '#6e4425'); rect(g, tx, ty + 2, 48, 26, '#2f5a4a'); rect(g, tx + 4, ty + 8, 20, 1, '#d8e8d8'); rect(g, tx + 4, ty + 13, 30, 1, '#d8e8d8'); rect(g, tx + 4, ty + 18, 14, 1, '#d8e8d8'); rect(g, tx + 30, ty + 6, 8, 8, '#e8d89a'); rect(g, tx + 31, ty + 7, 6, 6, '#f6ecc0'); rect(g, tx + 2, ty + 28, 44, 2, '#a98450');
    // Plakate
    [0.07, 0.36, 0.64, 0.93].forEach((f, k) => { const px = Math.round(cw * f) - 6, py = wy + 8 + (k % 2) * 6; rect(g, px, py, 12, 16, '#f6ecc0'); rect(g, px, py, 12, 1, '#d9c88a'); rect(g, px + 2, py + 3, 8, 3, ['#c8432e', '#2d63b3', '#2e7d3a', '#f0b53c'][k]); rect(g, px + 2, py + 8, 8, 1, '#b8a870'); rect(g, px + 2, py + 11, 6, 1, '#b8a870'); });
  },
  seiten(g, cw, ch, yH) {
    const pult = (x, y) => { rect(g, x - 12, y - 14, 24, 3, '#c49560'); rect(g, x - 12, y - 14, 24, 1, '#e2b87c'); rect(g, x - 10, y - 11, 2, 11, '#6e4425'); rect(g, x + 8, y - 11, 2, 11, '#6e4425'); rect(g, x - 12, y - 11, 24, 1, 'rgba(0,0,0,0.25)'); rect(g, x - 6, y - 18, 8, 4, '#d8d0c0'); rect(g, x + 2, y - 17, 5, 3, '#4aa0c8'); };
    pult(Math.round(cw * 0.1), yH + 14); pult(Math.round(cw * 0.1), yH + 6); topf(g, Math.round(cw * 0.92), yH + 14, false, 11);
    // Globus
    const gx = Math.round(cw * 0.82), gy = yH + 8; rect(g, gx - 1, gy - 6, 2, 6, '#6e4425'); rect(g, gx - 4, gy - 1, 8, 2, '#6e4425'); ell(g, gx, gy - 12, 6, 6, '#4a8ac0'); ell(g, gx - 2, gy - 13, 3, 3, '#6ab060'); rect(g, gx + 1, gy - 10, 3, 2, '#6ab060');
  },
  platz: (geo) => ({
    kante: (t, x) => rgb(t < 0.3 ? '#d9c08c' : (x % 3 === 0 ? '#8a3a34' : '#a24a40')),   // Fransen
    flaeche(r, a, x, y) {
      const rot = '#a8473f', rotD = '#8e3a34', blau = '#5f86bd', creme = '#efe0bc', gold = '#e8bc4a';
      if (r > 0.93) return rgb(rotD); if (r > 0.89) return rgb(gold);
      if (r > 0.80) { const k = Math.floor((a + Math.PI) / (Math.PI / 16)); return rgb(k % 2 ? blau : creme); }
      if (r > 0.76) return rgb(rotD);
      if (r > 0.3) { const dia = Math.abs((((r * 7) % 1) - 0.5)) + Math.abs(((((a + Math.PI) / (Math.PI / 6)) % 1) - 0.5)); return rgb(dia < 0.42 ? '#c25a4c' : rot); }
      if (r > 0.26) return rgb(gold); return rgb(r < 0.13 ? '#efe0bc' : rot);
    }
  })
};

MUSTER.park = {
  himmel: ['#9fd8f0', '#d4edf5'], wolken: true, fahnen: null, horizont: 0.30,
  boden: { nearH: 15, nearW: 30, versatz: 0, pal: ['#77c15a', '#6fb853', '#7cc95d', '#6cb450'], fuge: '#4f9a3c', hell: '#9bdc7a', dunst: '#a7d98a', modus: 'gras' },
  licht: { tint: '#14281e', warm: '#fffbc8' },
  kulisse(g, cw, yH) {
    // Baumreihe in zwei Tiefen
    for (let pass = 0; pass < 2; pass++) for (let x = -8, i = 0; x < cw + 10; x += 22 + Math.floor(hash(i, pass, 41) * 14), i++) { const r = 11 + Math.floor(hash(i, 2 + pass, 41) * 6), cy = yH - 2 - (pass ? 8 : 0) - r * 0.4, c1 = pass ? '#3f8a44' : '#2e7a3c', c2 = pass ? '#58a85a' : '#4a9a4e';
      rect(g, x - 1, cy + r * 0.5, 3, yH - cy - r * 0.5, '#5a3a22'); ell(g, x, cy, r, Math.round(r * 0.9), c1); ell(g, x - 3, cy - 3, Math.round(r * 0.6), Math.round(r * 0.5), c2); if (hash(i, 6, 41) < 0.4) rect(g, x + 3, cy + 2, 2, 2, '#e86a8a'); }
    // Hecke vorn
    rect(g, 0, yH - 6, cw, 8, '#2f7a3a'); for (let x = 0; x < cw; x += 4) { rect(g, x, yH - 8 + Math.floor(hash(x, 1, 43) * 3), 3, 3, '#3d9246'); rect(g, x + 1, yH - 5, 1, 1, '#5cba5c'); } rect(g, 0, yH + 1, cw, 1, '#235f2c');
  },
  seiten(g, cw, ch, yH) {
    const busch = (x, y, w, col) => { ell(g, x, y - 7, w, 7, col); ell(g, x - 3, y - 9, Math.round(w * 0.55), 4, mix(col, '#9bdc7a', 0.35)); for (let i = 0; i < 5; i++) rect(g, x - w + 2 + Math.floor(hash(i, x, 47) * (w * 2 - 4)), y - 12 + Math.floor(hash(i, y, 47) * 9), 2, 2, ['#e86a8a', '#f0b53c', '#ffffff'][i % 3]); };
    busch(Math.round(cw * 0.08), yH + 16, 13, '#2e7d3a'); busch(Math.round(cw * 0.93), yH + 14, 12, '#2e7d3a'); bank(g, Math.round(cw * 0.8), yH + 10, 26);
    const sx = Math.round(cw * 0.2), sy = yH + 9; rect(g, sx, sy - 18, 2, 18, '#5a3a22'); rect(g, sx - 8, sy - 20, 20, 8, '#a77848'); rect(g, sx - 8, sy - 20, 20, 1, '#d4a46a'); rect(g, sx - 6, sy - 17, 14, 1, '#4a3020'); rect(g, sx - 6, sy - 15, 10, 1, '#4a3020');
  },
  platz: (geo) => ({
    kante: (t, x, y) => rgb(t < 0.2 ? '#cfc9b8' : (hash(x >> 2, y, 3) < 0.3 ? '#9a9482' : '#b0aa98')),
    flaeche(r, a, x, y) {
      if (r > 0.9) { const st = hash(Math.floor(a * 6), 3, 51); return rgb(r > 0.95 ? (st < 0.5 ? '#d6d0c0' : '#c6c0ae') : (st < 0.5 ? '#b4ae9c' : '#a39d8b')); }
      if (r > 0.78) return rgb(hash(x, y, 53) < 0.12 ? '#b4905c' : '#c9a470');   // festgetretener Pfad
      const n = hash(x, y, 55); const mow = Math.floor(r * 7) % 2; let c = mow ? '#86cf68' : '#7cc95d'; if (n < 0.05) c = '#b6e890'; else if (n > 0.97) c = '#5aa845'; if (hash(Math.floor(x / 4), Math.floor(y / 3), 57) > 0.985) return rgb(['#ffffff', '#f0b53c', '#e86a8a'][Math.floor(hash(x, y, 59) * 3)]); return rgb(c);
    }
  })
};
MUSTER.dorf.platzDefault = true;

/* ---------- Gesamtbild ---------- */
// geo: { cw, ch, yH, pcx, pcy, prx, pry }  →  { himmel, statisch, wolken: [Canvas], fahnen: Canvas | null }
function bau(thema, geo) {
  const T = MUSTER[thema] || MUSTER.klasse, { cw, ch, yH } = geo;
  const { c, g } = cv(cw, ch);
  // Boden zuerst (alles unterhalb des Horizonts), dann Kulisse darüber
  const B0 = Object.assign({ cx: cw / 2 }, T.boden); bodenMalen(g, cw, ch, yH, B0);
  T.kulisse(g, cw, yH);
  T.seiten(g, cw, ch, yH, geo);
  platzMalen(g, cw, ch, geo, T.platz(geo));
  lichtMalen(g, cw, ch, geo, T.licht || {});
  // Himmel: im statischen Bild oberhalb der Kulisse durchsichtig lassen – bei Himmelthemen wurde nichts gemalt, also frei
  const out = { statisch: c, himmel: T.himmel ? himmel(cw, yH, T.himmel[0], T.himmel[1]) : null, wolken: T.wolken ? [wolke(0), wolke(1), wolke(2)] : [], fahnen: T.fahnen ? fahnen(Math.min(cw, 220), T.fahnen.map(h => h)) : null, thema };
  return out;
}
const THEMEN = Object.keys(MUSTER);
LX.ArenaBild = { bau, MUSTER, THEMEN, hash, mix, cv, ell, rect, dith, OUT };
})();
