/* =====================================================================
   LX.Art (Teil 1) – Werkzeuge, Pixel-Schrift und Figuren.
   Alles wird pixelgenau auf Canvas gezeichnet und danach automatisch umrandet.
   ===================================================================== */
(function () {
const A = LX.Art = { cache: {}, chars: {} };

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return { c, g }; }
function rgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function hash(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function rng(seed) { let s = (Math.imul(seed | 0, 2654435761) >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function pen(g, ox = 0, oy = 0) { return { r: (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(ox + x, oy + y, w, h); }, p: (x, y, c) => { g.fillStyle = c; g.fillRect(ox + x, oy + y, 1, 1); } }; }
// Fügt einen 1-px-Umriss um alle deckenden Pixel eines Bereichs hinzu
function outline(g, x0, y0, w, h, col) {
  const img = g.getImageData(x0, y0, w, h), d = img.data, mark = new Uint8Array(w * h);
  const a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 40;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) mark[y * w + x] = 1;
  const [r, gg, b] = rgb(col);
  for (let i = 0; i < mark.length; i++) if (mark[i]) { d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; }
  g.putImageData(img, x0, y0);
}
// Gefüllte Pixel-Ellipse
function ell(g, cx, cy, rx, ry, col, ox = 0, oy = 0) {
  g.fillStyle = col;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    const dy = (y + 0.5 - cy) / ry; if (Math.abs(dy) > 1) continue;
    const half = rx * Math.sqrt(1 - dy * dy), x0 = Math.round(cx - half), x1 = Math.round(cx + half);
    if (x1 > x0) g.fillRect(ox + x0, oy + y, x1 - x0, 1);
  }
}
Object.assign(A, { cv, rgb, hash, rng, pen, outline, ell });

/* ---------- Pixel-Schrift (3x5) für Schilder ---------- */
const FONT = { A: ['010','101','111','101','101'], C: ['011','100','100','100','011'], D: ['110','101','101','101','110'],
  E: ['111','100','110','100','111'], I: ['111','010','010','010','111'], J: ['001','001','001','101','010'],
  L: ['100','100','100','100','111'], M: ['10001','11011','10101','10001','10001'], N: ['1001','1101','1011','1001','1001'],
  O: ['010','101','101','101','010'], R: ['110','101','110','101','101'], U: ['101','101','101','101','111'],
  1: ['010','110','010','010','111'], 2: ['110','001','010','100','111'], ' ': ['00','00','00','00','00'],
  T: ['111','010','010','010','010'], S: ['011','100','010','001','110'], B: ['110','101','110','101','110'],
  '!': ['1','1','1','0','1'], '¡': ['1','0','1','1','1'], '?': ['110','001','010','000','010'], '¿': ['010','000','010','100','011'],
  P: ['110','101','110','100','100'], Q: ['010','101','101','110','011'], F: ['111','100','110','100','100'], G: ['011','100','101','101','011'],
  H: ['101','101','111','101','101'], K: ['101','110','100','110','101'], V: ['101','101','101','101','010'], Y: ['101','101','010','010','010'] };
const gk = ch => ch === 'Ó' ? 'O' : ch === 'Ñ' ? 'N' : ch === 'É' ? 'E' : ch;
A.textWidth = (s, sc = 1) => { let w = 0; for (const ch of s) w += (FONT[gk(ch)] || FONT[' '])[0].length + 1; return (w - 1) * sc; };
A.drawText = (g, s, x, y, col, sc = 1) => {
  g.fillStyle = col; let cx = x;
  for (const ch of s) {
    const gl = FONT[gk(ch)] || FONT[' '];
    gl.forEach((row, ry) => { for (let rx = 0; rx < row.length; rx++) if (row[rx] === '1') g.fillRect(cx + rx * sc, y + ry * sc, sc, sc); });
    if (ch === 'Ó' || ch === 'É') g.fillRect(cx + 2 * sc, y - 2 * sc, sc, sc);
    if (ch === 'Ñ') { g.fillRect(cx, y - 2 * sc, sc, sc); g.fillRect(cx + sc, y - 3 * sc, sc, sc); g.fillRect(cx + 2 * sc, y - 2 * sc, sc, sc); g.fillRect(cx + 3 * sc, y - 3 * sc, sc, sc); }
    cx += (gl[0].length + 1) * sc;
  }
};

/* ---------- Figuren: Aussehen als Daten ---------- */
const OUT = '#2b1d1f', EYE = '#2b1d1f', BLUSH = '#f0907a';
const SK1 = { skin: '#eab78f', skinS: '#cf9270' }, SK2 = { skin: '#dca47b', skinS: '#bd8460' }, SK3 = { skin: '#c98d63', skinS: '#a8714c' }, SK4 = { skin: '#f0c6a2', skinS: '#d6a27e' };
const BOOT = { shoe: '#3a2a22', shoeS: '#271c17' };
const LOOKS = A.LOOKS = {
  pedro: { ...SK1, style: 'curlyShort', hair: '#3b2419', hairL: '#6a4430', shirt: '#3f86d8', shirtS: '#2b62a6', shirtL: '#76b0ef', pants: '#3c4660', pantsS: '#2a3146', shoe: '#e9483f', shoeS: '#a9332e',
    chest: (r, p, y) => { r(6, y + 2, 4, 1, '#eaf4ff'); p(7, y + 3, '#eaf4ff'); } },
  sofia: { ...SK2, style: 'curlyLong', hair: '#34201a', hairL: '#62402e', shirt: '#f27a4f', shirtS: '#c9583a', shirtL: '#ffab84', pants: '#3e70aa', pantsS: '#2c5285', shoe: '#f6f2ea', shoeS: '#bdb5a6',
    chest: (r, p, y) => { r(6, y + 2, 4, 1, '#ffd34d'); } },
  carmen: { ...SK3, ...BOOT, style: 'scarf', hair: '#2b1b16', hairL: '#4a3024', sc: '#d64545', scS: '#a53232', shirt: '#3b9b8f', shirtS: '#2b7a70', shirtL: '#62bfb2', pants: '#5b3f6e', pantsS: '#43304f',
    chest: (r, p, y) => { r(5, y + 1, 6, 5, '#fff4e3'); r(5, y + 5, 6, 1, '#e6d6bd'); } },
  lucia: { ...SK4, ...BOOT, style: 'bun', hair: '#1f1715', hairL: '#4a3a32', shirt: '#f6f1e6', shirtS: '#d8cebb', shirtL: '#ffffff', pants: '#f0e9dc', pantsS: '#d3c9b6', belt: '#c0392b',
    chest: (r, p, y) => { p(7, y + 1, '#d8cebb'); p(8, y + 2, '#d8cebb'); } },
  tomas: { ...SK1, ...BOOT, style: 'bald', hair: '#e3e0da', hairL: '#ffffff', shirt: '#8b6a48', shirtS: '#6c5036', shirtL: '#a8865f', pants: '#4c5a4a', pantsS: '#394436',
    chest: (r, p, y) => { r(7, y, 2, 4, '#f1ead8'); } },
  lola: { ...SK2, style: 'pigtails', hair: '#5c3420', hairL: '#8a5636', rib: '#ff5f87', shirt: '#f6c840', shirtS: '#d7a41f', shirtL: '#ffe38a', pants: '#7d4a8c', pantsS: '#5f376b', skirt: '#ff7aa0', shoe: '#e9483f', shoeS: '#a9332e' },
  elena: { ...SK4, ...BOOT, style: 'cap', hair: '#3d2a20', hairL: '#5e4231', cap: '#2f6fb3', capS: '#20508a', shirt: '#f5c242', shirtS: '#d29e22', shirtL: '#ffe08a', pants: '#2f5f9e', pantsS: '#22467a',
    chest: (r, p, y) => { for (let i = 0; i < 5; i++) p(5 + i, y + i, '#7a5232'); } },
  paco: { ...SK3, ...BOOT, style: 'hat', hair: '#4a3a30', hairL: '#6b584a', hat: '#ecd391', hatS: '#c9ad62', hatL: '#fff0bd', band: '#b8402e', shirt: '#5a9150', shirtS: '#41713a', shirtL: '#7db571', pants: '#6b5844', pantsS: '#514231' },
  rosa: { ...SK1, style: 'bob', hair: '#8a3a22', hairL: '#b8603e', shirt: '#c86aa6', shirtS: '#a14f85', shirtL: '#e595c6', pants: '#4b4f7a', pantsS: '#383b5e', shoe: '#f6f2ea', shoeS: '#bdb5a6' },
  diego: { ...SK2, ...BOOT, style: 'short', hair: '#1f1512', hairL: '#3d2b24', shirt: '#56743f', shirtS: '#3f5a2d', shirtL: '#7a9a5e', pants: '#3a3a30', pantsS: '#2a2a22', belt: '#6b4a2e' }
};

// Figuren im Lernraum ¡Acércate! (Farben werden aus wenigen Grundwerten abgeleitet)
function shade(hex, amt) { return '#' + rgb(hex).map(v => Math.max(0, Math.min(255, v + amt)).toString(16).padStart(2, '0')).join(''); }
A.shade = shade;
function look(sk, style, hair, shirt, pants, extra) {
  return Object.assign({ ...sk, style, hair, hairL: shade(hair, 40), shirt, shirtS: shade(shirt, -40), shirtL: shade(shirt, 45),
    pants, pantsS: shade(pants, -30), shoe: '#3a2a22', shoeS: '#271c17' }, extra || {});
}
Object.assign(LOOKS, {
  r_manana:  look(SK4, 'bob', '#5a3a2a', '#f2b33d', '#4b6a8a'),
  r_tarde:   look(SK3, 'short', '#2b1b16', '#e07b39', '#3e4a5e'),
  r_noche:   look(SK1, 'cap', '#7a4a2a', '#9cc3ea', '#9cc3ea', { cap: '#5f86c8', capS: '#4a6aa6', shoe: '#e8d6b0', shoeS: '#c4b08a', chest: (r, p, y) => { for (let i = 0; i < 3; i++) r(4, y + 1 + i * 2, 8, 1, '#c6defa'); } }),
  r_hola:    look(SK2, 'pigtails', '#3b2419', '#2ec4b6', '#3c4660', { rib: '#ffd23f' }),
  r_adios:   look(SK1, 'short', '#c8873e', '#8b5cc8', '#3c4660', { chest: (r, p, y) => { r(4, y + 1, 1, 4, '#6b4a2e'); r(11, y + 1, 1, 4, '#6b4a2e'); } }),
  r_luego:   look(SK3, 'bob', '#1f1512', '#e8424a', '#2f5f9e'),
  r_quetal:  look(SK2, 'curlyShort', '#1f1512', '#1f8a86', '#3a3a30'),
  r_muybien: look(SK4, 'curlyLong', '#a0522d', '#62c370', '#4b4f7a'),
  r_bien:    look(SK1, 'short', '#3b2419', '#5aa0e0', '#b59a72'),
  r_regular: look(SK3, 'bun', '#2b1b16', '#b8a07a', '#5b4a3a'),
  r_mal:     look(SK2, 'short', '#4a3024', '#6b7a8a', '#3a3a44')
});
// Neu in 1.5: Figuren vor der Schule, in der Schule und im Park; Trainer mit Stirnband
Object.assign(LOOKS, {
  sara:   look(SK3, 'pigtails', '#2b1b16', '#e8a33d', '#3c4660', { rib: '#e8424a' }),
  hugo:   look(SK1, 'curlyShort', '#c8873e', '#4f8fd0', '#3a3a30'),
  pablo:  look(SK2, 'short', '#1f1512', '#8a8f99', '#3a3a44'),
  ramon:  look(SK3, 'cap', '#bdb6aa', '#3e6fa0', '#3e6fa0', { cap: '#2f4f6f', capS: '#22384f', belt: '#6b4a2e' }),
  ana:    look(SK4, 'bob', '#2b1b16', '#e05a7a', '#3e70aa'),
  julia:  look(SK2, 'curlyLong', '#1f1512', '#f2b33d', '#4b4f7a', { skirt: '#2a7f7a' }),
  vega:   look(SK1, 'bun', '#6b3a22', '#7a4fb0', '#3b3350', { chest: (r, p, y) => { r(7, y, 2, 4, '#f3ead2'); } }),
  mateo:  look(SK3, 'curlyShort', '#1f1512', '#d4603a', '#3c4660'),
  lena:   look(SK4, 'pigtails', '#e8c46a', '#62c370', '#3e70aa', { rib: '#1f8a86' }),
  iker:   look(SK1, 'short', '#5a3a2a', '#3b9b8f', '#5b4a3a'),
  ruiz:   look(SK2, 'bald', '#3a2a22', '#c9b48a', '#4c5a4a', { chest: (r, p, y) => { r(7, y, 2, 1, '#ffffff'); r(7, y + 1, 2, 4, '#8e3422'); } }),
  weber:  look(SK4, 'bob', '#c89b5a', '#5f86c8', '#3a3a44'),
  paula:  look(SK3, 'bun', '#2b1b16', '#f6f1e6', '#2f5f9e', { chest: (r, p, y) => { p(7, y + 1, '#d8cebb'); p(8, y + 2, '#d8cebb'); } }),
  felix:  look(SK1, 'hat', '#e3e0da', '#9a5e31', '#4c5a4a', { hat: '#6b584a', hatS: '#514231', hatL: '#8a7464', band: '#2f4f6f' }),
  carla:  look(SK2, 'pigtails', '#3b2419', '#9cc3ea', '#7d4a8c', { rib: '#ffd23f' }),
  dani:   look(SK3, 'cap', '#1f1512', '#f6f2ea', '#3c4660', { cap: '#e8424a', capS: '#b8323a' }),
  pau:    look(SK1, 'curlyShort', '#7a4a2a', '#56743f', '#3a3a30'),
  blas:   look(SK2, 'bald', '#2b1b16', '#f6f1e6', '#3a3a44', { chest: (r, p, y) => { r(5, y + 1, 6, 5, '#d4603a'); r(5, y + 1, 6, 1, '#e98456'); } }),
  iria:   look(SK4, 'pigtails', '#a0522d', '#2ec4b6', '#3c4660', { rib: '#ffd23f' }),
  noa:    look(SK4, 'pigtails', '#a0522d', '#f27a4f', '#3c4660', { rib: '#2ec4b6' }),
  elvira: look(SK1, 'scarf', '#e3e0da', '#5b4a3a', '#4b4f7a', { sc: '#8b5cc8', scS: '#6b44a0', skirt: '#5b4a3a' }),
  trainer1: look(SK2, 'band', '#1f1512', '#e8424a', '#2a3146', { band: '#ffffff', chest: (r, p, y) => { r(4, y + 2, 8, 1, '#ffffff'); } }),
  trainer2: look(SK3, 'band', '#2b1b16', '#1f8a86', '#1f8a86', { band: '#ffd23f', chest: (r, p, y) => { p(7, y + 1, '#ffd23f'); p(7, y + 2, '#c9c9d2'); } }),
  trainer3: look(SK1, 'band', '#c8873e', '#2d63b3', '#2a3146', { band: '#1f8a86', chest: (r, p, y) => { r(7, y, 2, 6, '#ffd23f'); } })
});

/* ---------- Frisuren ---------- */
const each = (p, list, c, y) => list.forEach(([a, b]) => p(a, b + y, c));
function topCap(r, h, y) { r(5, 1 + y, 6, 1, h); r(4, 2 + y, 8, 1, h); r(3, 3 + y, 10, 2, h); }
const HAIR = {
  curlyShort(r, p, L, d, y) { const h = L.hair, l = L.hairL;
    if (d === 'down') { [5, 6, 9, 10].forEach(x => p(x, 1 + y, h)); r(4, 2 + y, 8, 1, h); r(3, 3 + y, 10, 2, h); [3, 4, 5, 7, 8, 10, 11, 12].forEach(x => p(x, 5 + y, h));
      p(3, 6 + y, h); p(12, 6 + y, h); p(2, 4 + y, h); p(13, 4 + y, h); each(p, [[5, 2], [9, 2], [4, 3], [7, 3], [11, 3], [6, 4], [9, 4]], l, y); }
    else if (d === 'up') { [5, 6, 9, 10].forEach(x => p(x, 1 + y, h)); r(4, 2 + y, 8, 1, h); r(3, 3 + y, 10, 7, h); r(4, 10 + y, 8, 1, h);
      [4, 7].forEach(v => { p(2, v + y, h); p(13, v + y, h); }); each(p, [[5, 2], [9, 2], [4, 4], [8, 4], [11, 5], [6, 6], [10, 7], [4, 8], [8, 9]], l, y); }
    else { [6, 7, 10, 11].forEach(x => p(x, 1 + y, h)); r(4, 2 + y, 9, 1, h); r(3, 3 + y, 11, 2, h); p(3, 5 + y, h); p(4, 5 + y, h); r(7, 5 + y, 7, 1, h); r(9, 6 + y, 5, 4, h); r(9, 10 + y, 3, 1, h);
      p(14, 5 + y, h); p(8, 6 + y, h); each(p, [[6, 2], [10, 2], [5, 3], [9, 3], [12, 4], [11, 6], [10, 8], [12, 9]], l, y); p(8, 7 + y, L.skinS); p(8, 8 + y, L.skinS); }
  },
  curlyLong(r, p, L, d, y) { const h = L.hair, l = L.hairL;
    if (d === 'down') { topCap(r, h, y); [3, 4, 5, 8, 9, 10, 11, 12].forEach(x => p(x, 5 + y, h)); p(3, 6 + y, h); p(4, 6 + y, h); p(11, 6 + y, h); p(12, 6 + y, h);
      r(2, 4 + y, 2, 8, h); r(12, 4 + y, 2, 8, h); [6, 9].forEach(v => p(1, v + y, h)); [7, 10].forEach(v => p(14, v + y, h));
      r(1, 12 + y, 2, 4, h); r(13, 12 + y, 2, 4, h); p(2, 16 + y, h); p(13, 16 + y, h);
      each(p, [[6, 2], [9, 2], [4, 3], [11, 3], [2, 6], [13, 8], [3, 9], [12, 11], [1, 13], [14, 14]], l, y); }
    else if (d === 'up') { topCap(r, h, y); r(3, 5 + y, 10, 7, h); r(2, 4 + y, 1, 8, h); r(13, 4 + y, 1, 8, h); r(2, 12 + y, 12, 4, h); r(3, 16 + y, 4, 1, h); r(9, 16 + y, 4, 1, h);
      each(p, [[6, 2], [9, 3], [4, 5], [11, 6], [6, 8], [9, 10], [4, 12], [11, 13], [7, 14]], l, y); }
    else { topCap(r, h, y); p(3, 5 + y, h); p(4, 5 + y, h); p(5, 5 + y, h); r(7, 5 + y, 7, 1, h); r(8, 6 + y, 6, 6, h); r(9, 12 + y, 5, 4, h); p(10, 16 + y, h); p(12, 16 + y, h);
      p(14, 7 + y, h); p(14, 11 + y, h); each(p, [[6, 2], [10, 3], [12, 5], [10, 7], [12, 9], [10, 12], [12, 14]], l, y); }
  },
  short(r, p, L, d, y, bun) { const h = L.hair, l = L.hairL;
    if (d === 'down') { topCap(r, h, y); p(3, 5 + y, h); p(4, 5 + y, h); p(11, 5 + y, h); p(12, 5 + y, h); p(3, 6 + y, h); p(12, 6 + y, h); each(p, [[6, 2], [9, 3], [4, 4]], l, y); if (bun) { r(6, 0 + y, 4, 1, h); p(7, 0 + y, l); } }
    else if (d === 'up') { topCap(r, h, y); r(3, 5 + y, 10, 5, h); r(4, 10 + y, 8, 1, h); each(p, [[6, 3], [9, 5], [5, 7]], l, y); if (bun) { r(6, 0 + y, 4, 1, h); p(7, 0 + y, l); } }
    else { topCap(r, h, y); p(3, 5 + y, h); p(4, 5 + y, h); r(8, 5 + y, 5, 1, h); r(9, 6 + y, 4, 4, h); p(8, 7 + y, L.skinS); p(8, 8 + y, L.skinS); each(p, [[6, 2], [10, 4]], l, y); if (bun) { r(9, 0 + y, 3, 1, h); p(10, 0 + y, l); } }
  },
  bun(r, p, L, d, y) { HAIR.short(r, p, L, d, y, true); },
  // Stirnband der Trainer (1.5)
  band(r, p, L, d, y) { HAIR.short(r, p, L, d, y); if (d === 'left') { r(3, 3 + y, 11, 1, L.band); p(13, 4 + y, L.band); p(14, 5 + y, L.band); } else r(3, 3 + y, 10, 1, L.band); },
  bald(r, p, L, d, y) { const h = L.hair;
    if (d === 'down') { r(3, 5 + y, 1, 4, h); r(12, 5 + y, 1, 4, h); p(5, 6 + y, h); p(10, 6 + y, h); r(6, 10 + y, 4, 1, h); p(6, 3 + y, '#fde7cf'); p(7, 3 + y, '#fde7cf'); }
    else if (d === 'up') { r(3, 6 + y, 10, 3, h); }
    else { r(9, 5 + y, 4, 4, h); p(4, 6 + y, h); p(3, 10 + y, h); p(4, 10 + y, h); p(6, 3 + y, '#fde7cf'); }
  },
  cap(r, p, L, d, y) { const h = L.hair;
    r(4, 1 + y, 8, 1, L.cap); r(3, 2 + y, 10, 3, L.cap);
    if (d === 'down') { r(2, 5 + y, 12, 1, L.capS); p(7, 3 + y, '#ffd84a'); p(8, 3 + y, '#ffd84a'); p(3, 6 + y, h); p(12, 6 + y, h); p(3, 7 + y, h); p(12, 7 + y, h); }
    else if (d === 'up') { r(4, 5 + y, 8, 1, L.capS); r(3, 6 + y, 10, 4, h); r(7, 10 + y, 2, 3, h); }
    else { r(1, 5 + y, 6, 1, L.capS); r(8, 5 + y, 5, 4, h); r(12, 8 + y, 2, 3, h); p(8, 3 + y, '#ffd84a'); }
  },
  hat(r, p, L, d, y) { const h = L.hair;
    r(5, 1 + y, 6, 1, L.hat); r(4, 2 + y, 8, 2, L.hat); r(4, 3 + y, 8, 1, L.band); r(1, 4 + y, 14, 2, L.hatS); r(2, 4 + y, 12, 1, L.hat); p(6, 2 + y, L.hatL);
    if (d === 'down') { p(3, 6 + y, h); p(12, 6 + y, h); } else if (d === 'up') r(3, 6 + y, 10, 4, h); else r(9, 6 + y, 4, 3, h);
  },
  scarf(r, p, L, d, y) { const s = L.sc, w = '#fff4e6';
    r(5, 1 + y, 6, 1, s); r(4, 2 + y, 8, 1, s); r(3, 3 + y, 10, 3, s);
    if (d === 'down') { r(3, 6 + y, 1, 4, s); r(12, 6 + y, 1, 4, s); [4, 5, 10, 11].forEach(x => p(x, 6 + y, L.hair)); each(p, [[5, 3], [8, 4], [10, 2], [6, 5], [11, 4]], w, y); }
    else if (d === 'up') { r(3, 6 + y, 10, 4, s); r(7, 10 + y, 2, 2, L.scS); each(p, [[5, 3], [9, 5], [6, 7], [10, 8]], w, y); }
    else { r(8, 6 + y, 5, 4, s); p(13, 9 + y, L.scS); p(4, 6 + y, L.hair); each(p, [[5, 3], [9, 4], [11, 7]], w, y); }
  },
  pigtails(r, p, L, d, y) { const h = L.hair;
    HAIR.short(r, p, L, d, y);
    if (d === 'left') { r(12, 6 + y, 2, 4, h); p(12, 5 + y, L.rib); }
    else { r(1, 6 + y, 2, 4, h); r(13, 6 + y, 2, 4, h); p(2, 5 + y, L.rib); p(13, 5 + y, L.rib); }
  },
  bob(r, p, L, d, y) { const h = L.hair, l = L.hairL;
    r(5, 1 + y, 6, 1, h); r(4, 2 + y, 8, 1, h); r(3, 3 + y, 10, 3, h);
    if (d === 'down') { r(2, 5 + y, 2, 6, h); r(12, 5 + y, 2, 6, h); each(p, [[6, 2], [9, 3], [2, 7], [13, 8]], l, y); }
    else if (d === 'up') { r(3, 6 + y, 10, 5, h); r(2, 5 + y, 1, 6, h); r(13, 5 + y, 1, 6, h); each(p, [[6, 3], [10, 6], [5, 8]], l, y); }
    else { r(8, 6 + y, 6, 5, h); each(p, [[6, 2], [11, 7]], l, y); }
  }
};

/* ---------- Eine Figur in einen 16x24-Rahmen zeichnen ---------- */
// dir: down | left | up ; pose: 0 Stand, 1 Schritt A, 2 Schritt B, 3 Atmen
function drawChar(g, L, dir, pose) {
  const { r, p } = pen(g);
  const b = pose === 0 ? 0 : 1, side = dir === 'left', up = dir === 'up';
  // Beine
  if (!side) {
    const leg = (x, lift, inner) => { r(x, 18, 2, 3 - lift, L.pants); r(inner, 18, 1, 3 - lift, L.pantsS); r(x, 21 - lift, 2, 2, L.shoe); r(x, 22 - lift, 2, 1, L.shoeS); };
    leg(5, pose === 2 ? 1 : 0, 6); leg(9, pose === 1 ? 1 : 0, 9); r(5, 18, 6, 1, L.pants);
  } else if (pose === 1 || pose === 2) {
    r(9, 18, 2, 3, L.pantsS); r(9, 21, 3, 2, L.shoeS); r(5, 18, 2, 3, L.pants); r(4, 21, 3, 1, L.shoe); r(4, 22, 3, 1, L.shoeS); r(6, 18, 4, 1, L.pants);
  } else { r(6, 18, 4, 3, L.pants); r(9, 18, 1, 3, L.pantsS); r(5, 21, 5, 1, L.shoe); r(5, 22, 5, 1, L.shoeS); }
  if (L.skirt) { if (side) r(5, 17 + b, 6, 3, L.skirt); else r(4, 17 + b, 8, 3, L.skirt); }
  // Oberkörper und Arme
  const ty = 12 + b;
  if (!side) {
    r(4, ty, 8, 6, L.shirt); r(4, ty + 5, 8, 1, L.shirtS); r(11, ty, 1, 5, L.shirtS); r(5, ty, 6, 1, L.shirtL);
    if (!up) { p(7, ty, L.skinS); p(8, ty, L.skinS); if (L.chest) L.chest(r, p, ty); }
    if (L.belt) r(4, ty + 4, 8, 1, L.belt);
    const arm = (x, len) => { r(x, ty, 1, 2, L.shirtS); r(x, ty + 2, 1, len - 2, L.skin); };
    arm(3, pose === 1 ? 5 : pose === 2 ? 3 : 4); arm(12, pose === 2 ? 5 : pose === 1 ? 3 : 4);
  } else {
    r(5, ty, 6, 6, L.shirt); r(10, ty, 1, 6, L.shirtS); r(5, ty + 5, 6, 1, L.shirtS); r(5, ty, 5, 1, L.shirtL);
    if (L.belt) r(5, ty + 4, 6, 1, L.belt);
    const ax = pose === 1 ? 5 : pose === 2 ? 9 : 7;
    r(ax, ty + 1, 2, 2, L.shirtS); r(ax, ty + 3, 2, 2, L.skin); if (pose === 1) p(4, ty + 4, L.skin);
  }
  // Kopf
  const hy = b;
  [[2, 5, 10], [3, 4, 11], [4, 3, 12], [5, 3, 12], [6, 3, 12], [7, 3, 12], [8, 3, 12], [9, 3, 12], [10, 4, 11], [11, 5, 10]]
    .forEach(([y, a, c]) => r(a, y + hy, c - a + 1, 1, L.skin));
  if (dir === 'down') {
    r(12, 5 + hy, 1, 5, L.skinS); r(5, 11 + hy, 6, 1, L.skinS);
    p(5, 7 + hy, EYE); p(5, 8 + hy, EYE); p(10, 7 + hy, EYE); p(10, 8 + hy, EYE);
    p(4, 9 + hy, BLUSH); p(11, 9 + hy, BLUSH); p(7, 10 + hy, L.skinS); p(8, 10 + hy, L.skinS);
  } else if (side) {
    r(5, 11 + hy, 5, 1, L.skinS); p(4, 7 + hy, EYE); p(4, 8 + hy, EYE); p(5, 9 + hy, BLUSH); p(2, 8 + hy, L.skin); p(3, 10 + hy, L.skinS);
  } else r(5, 11 + hy, 6, 1, L.skinS);
  HAIR[L.style](r, p, L, dir, hy);
}

// Spritesheet 64x96: Zeilen unten/links/rechts/oben, Spalten Pose 0–3
A.charSheet = function (L) {
  const { c, g } = cv(64, 96);
  ['down', 'left', 'right', 'up'].forEach((d, ri) => {
    for (let f = 0; f < 4; f++) {
      const t = cv(16, 24); drawChar(t.g, L, d === 'right' ? 'left' : d, f); outline(t.g, 0, 0, 16, 24, OUT);
      if (d === 'right') { g.save(); g.translate(f * 16 + 16, ri * 24); g.scale(-1, 1); g.drawImage(t.c, 0, 0); g.restore(); }
      else g.drawImage(t.c, f * 16, ri * 24);
    }
  });
  return c;
};
A.getChar = k => A.chars[k] || (A.chars[k] = A.charSheet(LOOKS[k]));

/* ---------- Kater (16x14, Zeile 0 links, Zeile 1 rechts) ---------- */
function drawCat(g, f) {
  const { r, p } = pen(g), O = '#ec9a4e', D = '#bc6a2f', L = '#f8cf96', W = '#fff3e2';
  if (f < 3) {
    r(5, 6, 8, 4, O); r(6, 5, 6, 1, O); p(7, 6, D); p(9, 6, D); p(11, 6, D); r(6, 9, 6, 1, L);
    r(1, 3, 5, 5, O); p(1, 2, O); p(4, 2, O); p(2, 3, D); p(2, 5, EYE); p(1, 6, W); p(2, 7, W); p(1, 5, '#e87c8a');
    r(13, 3, 1, 4, O); p(14, 2, O); p(13, 2, D);
    (f === 0 ? [5, 7, 10, 12] : f === 1 ? [4, 7, 11, 12] : [5, 6, 10, 13]).forEach(x => r(x, 10, 1, 2, x % 2 ? O : D));
  } else {
    r(6, 5, 6, 6, O); r(5, 8, 8, 3, O); r(6, 8, 3, 3, L); r(2, 2, 5, 5, O); p(2, 1, O); p(5, 1, O); p(3, 4, EYE); p(2, 6, W); p(2, 5, '#e87c8a');
    r(12, 10, 3, 1, O); p(14, 9, O); p(8, 5, D); p(10, 6, D);
  }
}
A.catSheet = function () {
  const { c, g } = cv(64, 28);
  for (let f = 0; f < 4; f++) {
    const t = cv(16, 14); drawCat(t.g, f); outline(t.g, 0, 0, 16, 14, '#3a2418');
    g.drawImage(t.c, f * 16, 0); g.save(); g.translate(f * 16 + 16, 14); g.scale(-1, 1); g.drawImage(t.c, 0, 0); g.restore();
  }
  return c;
};
})();

/* =====================================================================
   LX.Art (Teil 2) – Boden, Wasser, Pflanzen
   ===================================================================== */
(function () {
const A = LX.Art, { cv, rgb, hash, rng, pen, outline, ell } = A;

/* ---------- Boden: ein großes Bild aus den Flächen-Daten ---------- */
A.buildGrid = function (C) {
  const MW = C.map.w, MH = C.map.h, grid = [];
  for (let y = 0; y < MH; y++) grid.push(new Array(MW).fill('grass'));
  for (const reg of C.map.ground) {
    const [x0, y0, w, h] = reg.r, n = reg.round || 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = Math.min(i, w - 1 - i), dy = Math.min(j, h - 1 - j);
      if (dx + dy < n) continue;
      const x = x0 + i, y = y0 + j; if (x >= 0 && y >= 0 && x < MW && y < MH) grid[y][x] = reg.t;
    }
  }
  return grid;
};

A.ground = function (C, shadows) {
  const T = C.map.tile, MW = C.map.w, MH = C.map.h, W = MW * T, H = MH * T, grid = A.buildGrid(C);
  const { c, g } = cv(W, H), img = g.createImageData(W, H), d = img.data;
  const P = { gA: rgb('#7cc35a'), gB: rgb('#79bf57'), gD: rgb('#5ea646'), gL: rgb('#98d46c'), pa: rgb('#e7cd93'), paD: rgb('#d5b77b'), paL: rgb('#f3e2b4'),
    mortar: rgb('#c2a17a'), stones: ['#ecd8b4', '#e3caa2', '#f1e1c2', '#dbc199'].map(rgb), stL: rgb('#f8ecd4'), stD: rgb('#cfb48c'),
    grout: rgb('#b5643c'), tA: rgb('#d98b5e'), tB: rgb('#cf7f52'), tL: rgb('#e7a072') };
  for (let y = 0; y < H; y++) { const ty = y >> 4; for (let x = 0; x < W; x++) {
    const t = grid[ty][x >> 4]; let col;
    if (t === 'path') { const h = hash(x, y, 2); col = h < 0.07 ? P.paD : h > 0.94 ? P.paL : P.pa; }
    else if (t === 'plaza') { const row = Math.floor(y / 6), off = (row & 1) * 4, lx = (x + off) & 7, ly = y - row * 6;
      if (lx === 0 || ly === 0) col = P.mortar; else { col = P.stones[Math.floor(hash((x + off) >> 3, row, 3) * 4)]; if (ly === 1 && lx < 7) col = P.stL; else if (ly === 5) col = P.stD; } }
    else if (t === 'market') { const lx = x & 7, ly = y & 7; if (lx === 0 || ly === 0) col = P.grout; else { col = (((x >> 3) + (y >> 3)) & 1) ? P.tA : P.tB; if (ly === 1 && lx < 7) col = P.tL; } }
    else { const h = hash(x, y, 1); col = h < 0.05 ? P.gD : h > 0.965 ? P.gL : (hash(x >> 3, y >> 3, 7) < 0.5 ? P.gA : P.gB); }
    const i = (y * W + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
  } }
  g.putImageData(img, 0, 0);
  const { r, p } = pen(g);
  const soft = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || grid[y][x] === 'grass' || grid[y][x] === 'water';
  // weiche Grasränder an Wegen und Plätzen
  for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
    const t = grid[ty][tx]; if (t === 'grass' || t === 'water') continue;
    const bx = tx * T, by = ty * T, stone = t !== 'path', curb = t === 'market' ? '#a85a35' : '#b39268';
    const depth = i => { const h = hash(bx + i, by + i * 3, 11); return stone ? (h < 0.6 ? 1 : 2) : (h < 0.3 ? 1 : h < 0.8 ? 2 : 3); };
    if (soft(tx, ty - 1)) for (let i = 0; i < 16; i++) { const k = depth(i); if (stone) p(bx + i, by + k, curb); r(bx + i, by, 1, k, '#78bd56'); p(bx + i, by + k - 1, '#5ea646'); }
    if (soft(tx, ty + 1)) for (let i = 0; i < 16; i++) { const k = depth(i + 20); if (stone) p(bx + i, by + 15 - k, curb); r(bx + i, by + 16 - k, 1, k, '#78bd56'); }
    if (soft(tx - 1, ty)) for (let i = 0; i < 16; i++) { const k = depth(i + 40); if (stone) p(bx + k, by + i, curb); r(bx, by + i, k, 1, '#78bd56'); p(bx + k - 1, by + i, '#5ea646'); }
    if (soft(tx + 1, ty)) for (let i = 0; i < 16; i++) { const k = depth(i + 60); if (stone) p(bx + 15 - k, by + i, curb); r(bx + 16 - k, by + i, k, 1, '#78bd56'); p(bx + 16 - k, by + i, '#5ea646'); }
  }
  // Grasbüschel, Wildblumen, Kiesel
  const R = rng(1234), FL = ['#ffffff', '#ffd84a', '#ff8fb1', '#b98ef0', '#ff6b5a'];
  for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
    const t = grid[ty][tx], bx = tx * T, by = ty * T;
    if (t === 'grass') {
      if (R() < 0.5) { const x = bx + 2 + Math.floor(R() * 11), y = by + 3 + Math.floor(R() * 11); p(x, y, '#57a042'); p(x + 1, y - 1, '#57a042'); p(x + 2, y, '#57a042'); p(x + 1, y, '#a6dc7c'); }
      if (R() < 0.1) { const n = 1 + Math.floor(R() * 3), fc = FL[Math.floor(R() * FL.length)];
        for (let k = 0; k < n; k++) { const x = bx + 2 + Math.floor(R() * 12), y = by + 2 + Math.floor(R() * 12);
          p(x - 1, y, fc); p(x + 1, y, fc); p(x, y - 1, fc); p(x, y + 1, '#4f9a3c'); p(x, y, fc === '#ffd84a' ? '#f08a2b' : '#ffe27a'); } }
    } else if (t === 'path' && R() < 0.2) { const x = bx + 2 + Math.floor(R() * 12), y = by + 2 + Math.floor(R() * 12); r(x, y, 2, 1, '#c9a46c'); p(x, y - 1, '#f5e7c2'); }
  }
  // Blumenbeete
  const BED = ['#e8424a', '#ffd84a', '#ff8fb1', '#ffffff', '#b98ef0'];
  for (const [x0, y0, w, h] of C.map.beds) {
    const bx = x0 * T, by = y0 * T, bw = w * T, bh = h * T;
    r(bx + 1, by + 1, bw - 2, bh - 2, '#8d5f3e'); r(bx + 1, by + 1, bw - 2, 1, '#6f4a30');
    for (let y = by + 3; y < by + bh - 2; y += 3) for (let x = bx + 2 + ((y >> 1) & 1); x < bx + bw - 2; x += 3) {
      p(x, y + 1, '#4f9a3c'); p(x + 1, y + 1, '#3f8333'); p(x, y, BED[Math.floor(hash(x, y, 13) * BED.length)]);
    }
  }
  // Schatten der Objekte (Licht von oben links)
  g.fillStyle = 'rgba(32,58,26,0.22)';
  for (const s of shadows) { if (!s.sw) continue; const ry = Math.max(2.5, Math.min(7, s.sw * 0.16)); ell(g, s.x + 2, s.y - 1, s.sw, ry, 'rgba(32,58,26,0.22)'); }
  A.cache.grid = grid;
  return c;
};

/* ---------- Teich mit drei Wasser-Frames ---------- */
A.pond = function (C) {
  const T = C.map.tile, reg = C.map.ground.find(q => q.t === 'water'), [x0, y0, w, h] = reg.r;
  const PW = w * T, PH = h * T, rr = 14, { c, g } = cv(PW * 3, PH);
  const lily = rng(31), pads = []; for (let k = 0; k < 5; k++) pads.push([20 + lily() * (PW - 40), 18 + lily() * (PH - 32)]);
  const rip = rng(32), rips = []; for (let k = 0; k < 12; k++) rips.push([8 + rip() * (PW - 20), 12 + rip() * (PH - 20)]);
  for (let f = 0; f < 3; f++) {
    const o = f * PW, { r, p } = pen(g, o, 0);
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      const qx = Math.max(rr - x, 0, x - (PW - 1 - rr)), qy = Math.max(rr - y, 0, y - (PH - 1 - rr));
      let e; if (qx > 0 && qy > 0) { const cd = Math.hypot(qx, qy); if (cd > rr) continue; e = rr - cd; } else e = Math.min(x, y, PW - 1 - x, PH - 1 - y);
      let col = e < 2 ? '#e3cd95' : e < 3 ? '#b99d66' : e < 4 ? '#dff4f8' : (y < 9 ? '#3487b8' : e < 9 ? '#57b6de' : '#3f9cc8');
      if (e >= 9 && hash(x >> 2, y >> 1, 40) < 0.06) col = '#4aa8d4';
      p(x, y, col);
    }
    rips.forEach(([x, y], k) => { const sx = Math.round(x + ((f + k) % 3) * 2); r(sx, Math.round(y), 3, 1, '#a8e4f5'); if ((k + f) % 3 === 0) p(sx + 1, Math.round(y) - 1, '#ffffff'); });
    pads.forEach(([x, y], k) => { ell(g, x, y, 4, 2.6, '#5fae4c', o); ell(g, x - 1, y - 0.5, 2, 1.2, '#8fd46d', o); p(Math.round(x) + 2, Math.round(y) - 1, '#3f9cc8'); if (k === 1) { p(Math.round(x), Math.round(y) - 2, '#ff8fb8'); p(Math.round(x) + 1, Math.round(y) - 2, '#ffc2d8'); } });
  }
  return { canvas: c, x: x0 * T, y: y0 * T, w: PW, h: PH };
};

/* ---------- Baumkronen mit Lichtseite oben links ---------- */
function canopy(g, ox, blobs, pal, seed, cw, ch) {
  for (let y = 1; y < ch - 1; y++) for (let x = 1; x < cw - 1; x++) {
    let best = -1, bn = null;
    for (const b of blobs) { const dx = (x + 0.5 - b[0]) / b[2], dy = (y + 0.5 - b[1]) / b[2], dd = dx * dx + dy * dy; if (dd <= 1 && 1 - dd > best) { best = 1 - dd; bn = [dx, dy, dd]; } }
    if (!bn) continue;
    let s = -0.62 * bn[0] - 0.78 * bn[1] + (hash((x + (y & 1)) >> 1, y >> 1, seed) - 0.5) * 0.75; if (bn[2] > 0.72) s -= 0.25;
    g.fillStyle = pal[s > 0.42 ? 0 : s > -0.05 ? 1 : s > -0.5 ? 2 : 3]; g.fillRect(ox + x, y, 1, 1);
  }
}
A.tree = function (kind) {
  const { c, g } = cv(64, 40);
  for (let f = 0; f < 2; f++) {
    const o = f * 32, { r, p } = pen(g, o, 0), s = f;
    if (kind === 'olive') {
      r(14, 24, 4, 13, '#857463'); r(13, 30, 2, 5, '#857463'); r(16, 24, 2, 13, '#6a5b4c'); r(12, 35, 8, 3, '#6a5b4c'); p(14, 27, '#a39380'); p(15, 32, '#a39380');
      canopy(g, o, [[16 + s, 13, 11], [8, 19, 7.5], [23.5 + s, 18, 7], [16, 21, 8]], ['#b6cb7d', '#8ea957', '#66843e', '#4b6830'], 3, 32, 40);
      [[9, 15], [20, 10], [24, 20], [13, 22]].forEach(([x, y]) => p(x + (y < 14 ? s : 0), y, '#4a3a5a'));
    } else {
      r(14, 26, 4, 11, '#7b5236'); r(16, 26, 2, 11, '#5e3d27'); r(12, 35, 8, 3, '#5e3d27');
      if (kind === 'orange') {
        canopy(g, o, [[16 + s, 14, 12], [8.5, 20, 7.5], [23 + s, 20, 7.5]], ['#74c45a', '#4c9e43', '#337d36', '#245e2b'], 5, 32, 40);
        const R = rng(9); for (let k = 0; k < 10; k++) { const fx = Math.round(7 + R() * 17), fy = Math.round(6 + R() * 18); r(fx + (fy < 14 ? s : 0), fy, 2, 2, '#f6a23a'); p(fx + (fy < 14 ? s : 0), fy, '#ffd27a'); }
        [[11, 9], [21, 13], [17, 22]].forEach(([x, y]) => p(x + (y < 14 ? s : 0), y, '#ffffff'));
      } else canopy(g, o, [[16 + s, 13, 12], [9, 20, 7.5], [23 + s, 20, 7.5], [16, 23, 8.5]], ['#82c25a', '#5e9f45', '#447f37', '#305f2a'], 7, 32, 40);
    }
    outline(g, o, 0, 32, 40, '#2c3a22');
  }
  return c;
};
A.cypress = function () {
  const { c, g } = cv(32, 48), pal = ['#5fa04a', '#3f8139', '#2d6431', '#1f4925'];
  for (let f = 0; f < 2; f++) {
    const o = f * 16; pen(g, o, 0).r(7, 40, 2, 6, '#6a4a30');
    for (let y = 2; y < 43; y++) { const t = (y - 1) / 42, hw = 6 * Math.pow(Math.sin(Math.PI * Math.min(t * 1.15, 1)), 0.7), sh = f && y < 16 ? 1 : 0;
      for (let x = 1; x < 15; x++) { const dx = (x + 0.5 - 8 - sh) / Math.max(hw, 0.5); if (Math.abs(dx) > 1) continue;
        const s = -0.7 * dx - 0.4 * (t - 0.4) + (hash(x >> 1, y >> 1, 21 + f) - 0.5) * 0.7; g.fillStyle = pal[s > 0.4 ? 0 : s > -0.1 ? 1 : s > -0.55 ? 2 : 3]; g.fillRect(o + x, y, 1, 1); } }
    outline(g, o, 0, 16, 48, '#1c3a1c');
  }
  return c;
};
A.bushes = function () {
  const { c, g } = cv(32, 14);
  for (let v = 0; v < 2; v++) {
    const o = v * 16; canopy(g, o, [[5, 8, 4.5], [11, 8, 4.5], [8, 6, 4.5]], ['#8fd165', '#64ae48', '#468d3a', '#316c2e'], 11 + v, 16, 14);
    if (v) [[4, 6], [8, 4], [11, 7], [6, 9], [10, 10]].forEach(([x, y], k) => pen(g, o, 0).p(x, y, k % 2 ? '#ffffff' : '#ff8fb8'));
    outline(g, o, 0, 16, 14, '#24502a');
  }
  return c;
};
})();

/* =====================================================================
   LX.Art (Teil 3) – Gebäude, Marktstände, Brunnen, Tore, Kleinkram
   und Übergabe aller Grafiken an Phaser (register).
   ===================================================================== */
(function () {
const A = LX.Art, { cv, hash, rng, pen, outline, ell } = A;

/* ---------- Häuser: weiße Wände, Terrakotta-Dach, blaue Akzente ---------- */
const HV = [
  { wall: '#f8f2e4', wallS: '#e1d4b8', base: '#3f7fc4', baseS: '#2f62a0', baseL: '#6aa0dc', door: '#2f6fb3', doorS: '#22548c', doorL: '#4f8ed0', shut: '#3b82c4', shutS: '#2b65a0' },
  { wall: '#f4da92', wallS: '#d8bb6c', base: '#b9663f', baseS: '#944c2c', baseL: '#d4875e', door: '#3f8a5a', doorS: '#2c6842', doorL: '#5aab74', shut: '#4b9a66', shutS: '#367a4e' },
  { wall: '#f6efe2', wallS: '#dccfb3', base: '#c06a3e', baseS: '#9a4f2c', baseL: '#d88a60', door: '#a5452f', doorS: '#7f3221', doorL: '#c4644a', shut: '#2f7fa6', shutS: '#226287' },
  { wall: '#f6d8ca', wallS: '#dcb8a6', base: '#5a7fb0', baseS: '#42628e', baseL: '#7c9ecc', door: '#2f6fb3', doorS: '#22548c', doorL: '#4f8ed0', shut: '#6a93c9', shutS: '#4f77aa' }];
A.houses = function () {
  const { c, g } = cv(384, 96);
  HV.forEach((v, i) => {
    const o = i * 96, { r, p } = pen(g, o, 0);
    for (let row = 0, y = 6; y < 42; y += 6, row++) { r(1, y, 94, 6, '#d4613b'); r(1, y + 4, 94, 2, '#b04b2f');
      for (let x = 1 + (row & 1) * 4; x < 95; x += 8) { r(x, y, 1, 5, '#9e412a'); r(x + 1, y, 2, 1, '#ea8a5f'); } }
    r(3, 2, 90, 4, '#e98456'); r(3, 2, 90, 1, '#f4a57c'); r(1, 41, 94, 3, '#963c27');
    r(70, 1, 10, 10, v.wall); r(77, 1, 3, 10, v.wallS); r(69, 1, 12, 2, '#a8432a');
    r(4, 44, 88, 50, v.wall); r(4, 44, 88, 4, v.wallS); r(89, 44, 3, 50, v.wallS);
    for (let k = 0; k < 70; k++) p(4 + Math.floor(hash(k, i, 4) * 86), 49 + Math.floor(hash(k, i, 5) * 35), v.wallS);
    for (let x = 1; x < 95; x += 8) { r(x + 1, 44, 6, 1, '#963c27'); r(x + 2, 45, 4, 1, '#963c27'); }
    r(4, 86, 88, 8, v.base); r(4, 86, 88, 1, v.baseL); for (let x = 4; x < 92; x += 8) r(x, 87, 1, 7, v.baseS);
    // Tür mit Rundbogen
    r(42, 61, 12, 1, v.door); r(41, 62, 14, 1, v.door); r(40, 63, 16, 31, v.door);
    [44, 48, 52].forEach(x => r(x, 64, 1, 30, v.doorS)); r(41, 63, 1, 30, v.doorL); p(52, 78, '#f2c14e'); p(52, 79, '#c99a2e');
    r(39, 62, 1, 32, v.wallS); r(56, 62, 1, 32, v.wallS); r(36, 94, 24, 2, '#d9cdb2');
    // Fenster mit Läden und Blumenkasten
    [14, 66].forEach(wx => {
      r(wx + 3, 55, 10, 14, '#a9d8ec'); r(wx + 3, 55, 10, 3, '#7fbfdc'); r(wx + 7, 55, 2, 14, v.wall); r(wx + 3, 61, 10, 1, v.wall);
      p(wx + 4, 58, '#e8f7fd'); p(wx + 5, 59, '#e8f7fd'); p(wx + 10, 63, '#e8f7fd');
      r(wx, 54, 3, 16, v.shut); r(wx + 13, 54, 3, 16, v.shut); for (let y = 56; y < 70; y += 2) { r(wx, y, 3, 1, v.shutS); r(wx + 13, y, 3, 1, v.shutS); }
      r(wx - 1, 69, 18, 2, '#dccfb4'); r(wx, 71, 16, 4, '#b5552f'); r(wx, 71, 16, 1, '#d0734a');
      for (let k = 0; k < 16; k++) { const col = k % 3 === 0 ? '#e8424a' : k % 3 === 1 ? '#4f9a3c' : '#ff7aa2'; p(wx + k, 68 + (k % 2), col); p(wx + k, 70, k % 2 ? '#4f9a3c' : col); }
    });
    // blaue Wandtöpfe wie in andalusischen Innenhöfen
    [33, 59].forEach(x => { r(x, 52, 5, 4, '#2f6fb3'); r(x, 52, 5, 1, '#5b93d1'); r(x, 51, 5, 1, '#4f9a3c'); p(x + 1, 50, '#e8424a'); p(x + 3, 50, '#ff7aa2'); p(x + 2, 49, '#e8424a'); p(x, 56, '#4f9a3c'); p(x + 4, 57, '#4f9a3c'); });
    outline(g, o, 0, 96, 96, '#5b3a2c');
  });
  return c;
};

/* ---------- Dojo ---------- */
A.dojo = function () {
  const { c, g } = cv(160, 112), { r, p } = pen(g);
  const SL = '#4a7480', SD = '#335660', SLL = '#6f9ea6', GOLD = '#e9b941', RED = '#b8402e', WOOD = '#8a3b2a', WOODL = '#a8513b', PL = '#f3e6cc';
  const roof = (x, y, w, h) => { r(x, y, w, h, SL); for (let yy = y + 4; yy < y + h; yy += 5) r(x, yy, w, 1, SD); for (let xx = x + 2; xx < x + w; xx += 6) { r(xx, y, 1, h, SLL); r(xx + 1, y, 1, h, SD); } };
  roof(2, 34, 156, 23); r(2, 31, 3, 3, SL); p(2, 30, GOLD); r(155, 31, 3, 3, SL); p(157, 30, GOLD); r(2, 56, 156, 3, RED);
  roof(22, 8, 116, 25); r(20, 32, 120, 2, RED); r(18, 5, 124, 4, SD); r(18, 5, 124, 1, SLL);
  r(14, 3, 6, 4, GOLD); r(140, 3, 6, 4, GOLD); p(13, 2, GOLD); p(146, 2, GOLD);
  r(6, 59, 148, 45, PL); r(6, 59, 148, 5, WOOD);
  [6, 42, 110, 146].forEach(x => { r(x, 59, 8, 45, WOOD); r(x, 59, 2, 45, WOODL); });
  [[16, 70], [120, 70]].forEach(([x, y]) => { r(x, y, 24, 22, '#e9d7b0'); for (let k = 0; k <= 24; k += 6) r(x + k, y, 1, 22, '#9a6a45'); for (let k = 0; k <= 21; k += 5) r(x, y + k, 24, 1, '#9a6a45'); });
  r(58, 66, 44, 38, WOOD); r(61, 69, 38, 35, '#f0e2c4');
  for (let k = 61; k < 99; k += 6) r(k, 69, 1, 35, '#a0603c'); for (let k = 69; k < 104; k += 7) r(61, k, 38, 1, '#a0603c');
  r(76, 70, 8, 34, '#3d2620'); r(79, 69, 2, 35, WOOD);
  // Schild mit „DOJO“ und Ñ-Emblemen
  r(50, 37, 60, 19, '#5a2a1e'); r(50, 37, 60, 1, GOLD); r(50, 55, 60, 1, GOLD); r(50, 37, 1, 19, GOLD); r(109, 37, 1, 19, GOLD);
  A.drawText(g, 'DOJO', 50 + Math.floor((60 - A.textWidth('DOJO', 2)) / 2), 41, '#f4cc57', 2);
  [32, 128].forEach(cx => { ell(g, cx, 46, 7, 7, GOLD); ell(g, cx, 46, 5.5, 5.5, '#f4d57a'); A.drawText(g, 'Ñ', cx - 2, 44, '#5a2a1e'); });
  [26, 134].forEach(x => { p(x, 59, '#2b1d1f'); r(x - 2, 60, 5, 1, GOLD); ell(g, x + 0.5, 66, 3.5, 5, '#e0483a'); r(x - 1, 63, 3, 1, '#f37a6a'); r(x - 2, 71, 5, 1, GOLD); p(x, 72, GOLD); });
  r(56, 104, 48, 4, '#cfc6b4'); r(56, 104, 48, 1, '#e6dfd0'); r(52, 108, 56, 3, '#b8ae9b');
  outline(g, 0, 0, 160, 112, '#3a2620');
  return c;
};

/* ---------- Marktstände: Zeile 0 Rückteil, Zeile 1 Theke (Verkäuferin steht dazwischen) ---------- */
A.stalls = function () {
  const { c, g } = cv(192, 112), AW = [['#e0483a', '#fff4e6'], ['#f6c23e', '#ef8a2f'], ['#3f86d8', '#fff4e6']];
  for (let v = 0; v < 3; v++) {
    const o = v * 64, B = pen(g, o, 0), F = pen(g, o, 56), [a1, a2] = AW[v];
    B.r(7, 13, 50, 25, '#c9a77b'); for (let y = 17; y < 38; y += 4) B.r(7, y, 50, 1, '#b08d62'); B.r(7, 14, 50, 2, '#a9865c');
    B.r(4, 11, 3, 33, '#9a6438'); B.r(57, 11, 3, 33, '#9a6438'); B.r(4, 11, 1, 33, '#bb8150'); B.r(57, 11, 1, 33, '#bb8150');
    for (let k = 0; k < 6; k++) { const x = 2 + k * 10, col = k % 2 ? a2 : a1; B.r(x, 1, 10, 10, col); B.r(x, 1, 10, 2, k % 2 ? '#ffffff' : '#ff7a62'); B.r(x + 1, 11, 8, 1, col); B.r(x + 2, 12, 6, 1, col); B.r(x + 3, 13, 4, 1, col); }
    if (v === 0) {
      [[6, '#f6a23a', '#ffd27a'], [24, '#e5433a', '#ff8a7a'], [42, '#4fa63c', '#8fd46d']].forEach(([x, cA, cL], k) => {
        F.r(x, 30, 16, 6, '#b88450'); F.r(x, 33, 16, 1, '#94683c');
        for (let i = 0; i < 5; i++) { F.r(x + 1 + i * 3, 28 + (i % 2), 2, 2, k === 2 && i % 2 ? '#f2c23a' : cA); F.p(x + 1 + i * 3, 28 + (i % 2), cL); } });
    } else if (v === 1) {
      [[8, '#e8424a'], [27, '#ffd23f'], [46, '#ff8fb8']].forEach(([x, col]) => {
        F.r(x, 30, 10, 6, '#8b98a5'); F.r(x, 30, 10, 1, '#b4bfca');
        for (let i = 0; i < 4; i++) { F.r(x + 1 + i * 2, 26, 1, 4, '#4f9a3c'); F.r(x + i * 2 + (i % 2), 23 + (i % 2), 2, 2, col); if (col === '#ffd23f') F.p(x + i * 2 + (i % 2), 23 + (i % 2), '#7a4b2a'); } });
    } else {
      [[10, 31], [22, 30], [46, 31]].forEach(([x, y]) => { ell(g, x + 4, y + 2.5, 5, 2.8, '#d99a52', o, 56); ell(g, x + 3, y + 1.5, 3, 1.2, '#f0c27e', o, 56); F.p(x + 2, y + 2, '#a86a32'); F.p(x + 5, y + 2, '#a86a32'); });
      for (let i = 0; i < 9; i++) { F.r(32 + i, 33 - Math.floor(i / 2), 2, 2, '#e0a85f'); } F.p(35, 31, '#f6d39a');
    }
    F.r(2, 36, 60, 4, '#c48a55'); F.r(2, 36, 60, 1, '#dba675'); F.r(2, 40, 60, 14, '#9a6438'); for (let x = 2; x < 62; x += 10) F.r(x, 40, 1, 14, '#7a4b29');
    F.r(2, 53, 60, 1, '#6e4425'); F.r(2, 40, 60, 1, '#7a4b29'); F.r(26, 43, 12, 6, '#fff6df'); F.r(28, 45, 3, 1, a1); F.r(32, 45, 4, 1, '#5a3a2a'); F.r(28, 47, 8, 1, '#c9b48f');
    outline(g, o, 0, 64, 56, '#4a2c1e'); outline(g, o, 56, 64, 56, '#4a2c1e');
  }
  return c;
};

/* ---------- Brunnen (3 Frames) ---------- */
A.fountain = function () {
  const { c, g } = cv(144, 48);
  for (let f = 0; f < 3; f++) {
    const o = f * 48, { r, p } = pen(g, o, 0);
    ell(g, 24, 38, 22, 8, '#c3ad86', o); ell(g, 24, 32, 22, 9, '#e8dbbd', o); ell(g, 24, 31.4, 21, 8, '#f4ecd8', o); ell(g, 24, 32, 18, 6.2, '#4fb3d9', o); ell(g, 24, 33, 16, 4.5, '#3f9cc8', o);
    for (let x = 4; x < 45; x += 6) r(x, 40, 1, 5, '#ad9772'); r(3, 42, 42, 1, '#b39d78');
    for (let a = 0; a < 360; a += 24) { const t = a * Math.PI / 180; p(Math.round(24 + Math.cos(t) * (6 + f * 3.5)), Math.round(32 + Math.sin(t) * (2 + f * 1.2)), '#9fe0f4'); }
    r(21, 14, 6, 18, '#e0d0ae'); r(25, 14, 2, 18, '#c3ad86'); r(21, 14, 1, 18, '#f4ead2');
    ell(g, 24, 14, 9, 3.5, '#e8dbbd', o); ell(g, 24, 13.5, 6.5, 2, '#4fb3d9', o);
    outline(g, o, 0, 48, 48, '#6b5a44');
    for (let y = 2; y < 12; y++) if ((y + f) % 3) p(24, y, '#c8f0fb');
    p(23, 3 + f * 2, '#ffffff'); p(25, 4 + ((f + 1) % 3) * 2, '#ffffff');
    [-1, 1].forEach(sd => { for (let k = 0; k < 5; k++) { const t = (k * 0.2 + f / 3) % 1; p(Math.round(24 + sd * (7 + t * 9)), Math.round(14 + t * t * 15), '#d8f5fc'); } });
  }
  return c;
};

/* ---------- Tore zu Lernbereichen mit Buchstaben-Schleier (4 Frames) ---------- */
A.gate = function (label) {
  const { c, g } = cv(256, 64), LET = 'AEIOUÑ';
  for (let f = 0; f < 4; f++) {
    const o = f * 64, { r, p } = pen(g, o, 0);
    for (let y = 20; y < 60; y++) for (let x = 15; x < 49; x++) { const h = hash(x, y + f * 7, 9); g.fillStyle = h < 0.07 ? '#e4dcff' : ((((x + y + f) >> 1) & 1) ? '#a796ea' : '#9584e0'); g.fillRect(o + x, y, 1, 1); }
    const R = rng(5); for (let k = 0; k < 5; k++) { const lx = 17 + Math.floor(R() * 27), ly = 22 + ((Math.floor(R() * 34) - f * 3 + 68) % 32); A.drawText(g, LET[k % LET.length], o + lx, ly, '#f6f2ff'); }
    r(15, 60, 34, 2, '#d4b479');
    [2, 49].forEach(x => { r(x, 14, 13, 48, '#e6cd9d'); r(x + 10, 14, 3, 48, '#c9ad7a'); r(x, 14, 1, 48, '#f6e6c4');
      for (let y = 22; y < 60; y += 8) { r(x, y, 13, 1, '#c4a777'); r(x + ((y >> 3) & 1 ? 6 : 3), y - 7, 1, 7, '#d1b685'); } r(x - 1, 58, 15, 4, '#c9ad7a'); });
    r(15, 14, 34, 6, '#e6cd9d'); r(15, 19, 34, 1, '#c9ad7a'); r(15, 20, 3, 2, '#e6cd9d'); r(46, 20, 3, 2, '#e6cd9d');
    [0, 47].forEach(x => { r(x, 10, 17, 4, '#d4603a'); r(x, 10, 17, 1, '#e98456'); r(x, 13, 17, 1, '#a8432a'); });
    p(20, 12, '#3a2a22'); p(20, 13, '#3a2a22'); p(43, 12, '#3a2a22'); p(43, 13, '#3a2a22');
    r(10, 1, 44, 11, '#8a5a34'); r(10, 1, 44, 1, '#b07a4c'); r(10, 11, 44, 1, '#5e3b22'); r(11, 2, 42, 9, '#9c6a40');
    A.drawText(g, label, o + 10 + Math.floor((44 - A.textWidth(label)) / 2), 4, '#fff1cf');
    outline(g, o, 0, 64, 64, '#4a3a2c');
  }
  return c;
};

/* ---------- Kleine Objekte in einem Atlas ---------- */
A.misc = function () {
  const { c, g } = cv(128, 64), frames = [];
  const F = (n, x, y, w, h, fn, ol = '#2b1d1f') => { const P = pen(g, x, y); fn(P.r, P.p, x, y); if (ol) outline(g, x, y, w, h, ol); frames.push([n, x, y, w, h]); };
  F('benchB', 0, 0, 32, 16, r => { r(3, 1, 2, 9, '#4a4a52'); r(27, 1, 2, 9, '#4a4a52'); r(2, 2, 28, 2, '#c08048'); r(2, 2, 28, 1, '#d79a62'); r(2, 5, 28, 2, '#b0703c'); });
  F('benchF', 0, 16, 32, 16, r => { r(1, 8, 30, 3, '#c88a50'); r(1, 8, 30, 1, '#e0a66e'); r(1, 10, 30, 1, '#a8703f'); r(3, 11, 2, 4, '#4a4a52'); r(27, 11, 2, 4, '#4a4a52'); });
  F('lantern', 32, 0, 12, 32, (r, p) => { r(5, 10, 2, 19, '#3b3d4a'); r(3, 28, 6, 3, '#3b3d4a'); r(2, 2, 8, 2, '#3b3d4a'); p(5, 1, '#3b3d4a'); p(6, 1, '#3b3d4a');
    r(3, 4, 6, 6, '#ffe39a'); r(5, 4, 2, 6, '#fff6d0'); r(3, 4, 1, 6, '#3b3d4a'); r(8, 4, 1, 6, '#3b3d4a'); r(2, 10, 8, 1, '#3b3d4a'); r(4, 11, 4, 1, '#3b3d4a'); });
  F('pot', 44, 0, 16, 16, (r, p) => { r(4, 9, 8, 6, '#c4603a'); r(3, 8, 10, 2, '#d9774e'); r(10, 10, 2, 5, '#a8452a'); ell(g, 8, 6, 5, 3, '#4f9a3c', 44, 0); ell(g, 7, 5, 3, 1.6, '#6fbf55', 44, 0);
    [[4, 5], [7, 3], [10, 5], [6, 6], [11, 3], [9, 2]].forEach(([x, y], k) => p(x, y, k % 2 ? '#ff8a8a' : '#e8424a')); });
  F('fence', 60, 0, 16, 16, (r, p) => { r(0, 6, 16, 2, '#cfa06a'); r(0, 11, 16, 2, '#cfa06a'); r(0, 7, 16, 1, '#b5834f'); r(0, 12, 16, 1, '#b5834f');
    r(2, 4, 2, 11, '#e0bd88'); r(12, 4, 2, 11, '#e0bd88'); r(3, 4, 1, 11, '#c9995e'); r(13, 4, 1, 11, '#c9995e'); p(2, 3, '#e0bd88'); p(12, 3, '#e0bd88'); });
  F('crate', 76, 0, 16, 14, (r, p) => { r(1, 4, 14, 9, '#b88450'); r(1, 4, 14, 1, '#d29e68'); r(1, 8, 14, 1, '#94683c'); r(1, 12, 14, 1, '#7c552f'); r(1, 4, 1, 9, '#94683c'); r(14, 4, 1, 9, '#94683c');
    [[2, 2], [5, 1], [8, 2], [11, 1]].forEach(([x, y]) => { r(x, y, 3, 3, '#f6a23a'); p(x, y, '#ffd27a'); }); });
  F('barrel', 92, 0, 14, 16, (r) => { r(2, 2, 10, 13, '#9a6438'); r(1, 4, 12, 9, '#9a6438'); r(3, 2, 8, 2, '#c08a58'); r(1, 5, 12, 1, '#5b5b63'); r(1, 11, 12, 1, '#5b5b63');
    r(5, 4, 1, 11, '#7a4b29'); r(9, 4, 1, 11, '#7a4b29'); r(3, 4, 1, 10, '#b47a48'); });
  F('signpost', 106, 0, 18, 24, (r) => { r(8, 6, 2, 17, '#8a5a34'); r(8, 6, 1, 17, '#a8744a'); r(2, 3, 13, 5, '#d29a5f'); r(2, 3, 13, 1, '#e8b77c'); r(1, 4, 1, 3, '#d29a5f');
    r(4, 10, 12, 4, '#c48a55'); r(16, 11, 1, 2, '#c48a55'); r(4, 5, 8, 1, '#8a5a34'); r(6, 12, 8, 1, '#7a4b29'); });
  F('marketsign', 0, 32, 36, 26, (r) => { r(4, 12, 2, 13, '#8a5a34'); r(30, 12, 2, 13, '#8a5a34'); r(1, 2, 34, 11, '#fbefd2'); r(1, 2, 34, 1, '#d4603a'); r(1, 12, 34, 1, '#b04b2f'); r(1, 2, 1, 11, '#d4603a'); r(34, 2, 1, 11, '#d4603a');
    A.drawText(g, 'MERCADO', 0 + 1 + Math.floor((34 - A.textWidth('MERCADO')) / 2), 32 + 5, '#b8402e'); });
  F('reeds', 36, 32, 16, 14, (r) => { [[2, 6], [4, 3], [6, 5], [9, 2], [11, 4], [13, 6]].forEach(([x, t], k) => { r(x, t, 1, 13 - t, '#5f9e45'); r(x + 1, t + 2, 1, 11 - t, '#86c062'); if (k % 2) r(x, t, 1, 3, '#7a4b2a'); }); }, '#2f5a26');
  F('rock', 52, 32, 14, 10, (r) => { ell(g, 7, 5.5, 6, 4, '#b8b2a6', 52, 32); ell(g, 6, 4.5, 4, 2.5, '#d6d1c6', 52, 32); r(3, 8, 9, 1, '#8f897e'); }, '#5a554c');
  F('bubble', 66, 32, 15, 15, (r, p) => { r(2, 1, 11, 1, '#ffffff'); r(1, 2, 13, 8, '#ffffff'); r(2, 10, 11, 1, '#ffffff'); r(6, 11, 3, 1, '#ffffff'); p(7, 12, '#ffffff'); A.drawText(g, 'E', 66 + 6, 32 + 3, '#d4603a'); });
  F('shadow', 81, 32, 14, 6, () => { ell(g, 7, 3, 6.5, 2.6, 'rgba(28,40,22,0.32)', 81, 32); }, null);
  return { canvas: c, frames };
};

/* ---------- Papierfähnchen (Papel picado), 2 Frames ---------- */
A.garland = function (w) {
  const { c, g } = cv(w, 32), cols = ['#ff5f87', '#ffd23f', '#2ec4b6', '#ff8c42', '#9b5de5', '#62c370'];
  for (let f = 0; f < 2; f++) {
    const oy = f * 16, yAt = x => 1 + Math.round(6 * 4 * (x / w) * (1 - x / w));
    for (let x = 0; x < w; x++) { g.fillStyle = '#5a3a2a'; g.fillRect(x, oy + yAt(x), 1, 1); }
    for (let x = 4, k = 0; x < w - 8; x += 9, k++) {
      const fy = yAt(x + 2) + 1 + (f && k % 2 ? 1 : 0); g.fillStyle = cols[k % cols.length]; g.fillRect(x, oy + fy, 6, 6);
      g.clearRect(x + 2, oy + fy + 2, 2, 1); g.clearRect(x + 1, oy + fy + 5, 1, 1); g.clearRect(x + 4, oy + fy + 5, 1, 1);
    }
  }
  return c;
};
A.cloud = function () { const { c, g } = cv(120, 60); for (let y = 0; y < 60; y++) for (let x = 0; x < 120; x++) { const d = ((x - 60) / 56) ** 2 + ((y - 30) / 26) ** 2; if (d < 0.7 || (d < 1 && (x + y) % 2 === 0)) { g.fillStyle = '#1d2b33'; g.fillRect(x, y, 1, 1); } } return c; };
A.duck = function () {
  const { c, g } = cv(24, 10);
  for (let f = 0; f < 2; f++) { const o = f * 12, { r, p } = pen(g, o, 0);
    ell(g, 6.5, 6 - f * 0.4, 4.5, 2.6, '#fbfbf7', o); r(3, 7, 7, 1, '#d9dde0'); r(1, 2, 3, 3, '#fbfbf7'); p(2, 3, '#222222'); p(0, 4, '#f29a2e'); p(0, 3, '#f29a2e'); p(10, 4, '#fbfbf7'); p(7, 5, '#d9dde0');
    outline(g, o, 0, 12, 10, '#4a5560'); r(2 + f, 9, 8, 1, '#bfeaf8'); }
  return c;
};
A.fly = function () { const { c, g } = cv(16, 6), { p } = pen(g), W = '#ffffff', B = '#3a2a2a';
  [[1, 1], [2, 1], [1, 2], [2, 2], [5, 1], [6, 1], [5, 2], [6, 2], [2, 3], [5, 3]].forEach(([x, y]) => p(x, y, W)); [1, 2, 3].forEach(y => { p(3, y, B); p(4, y, B); });
  [[10, 0], [10, 1], [13, 0], [13, 1], [10, 2], [13, 2]].forEach(([x, y]) => p(x, y, W)); [1, 2, 3].forEach(y => { p(11, y, B); p(12, y, B); }); return c; };

/* ---------- Alle Grafiken an Phaser übergeben ---------- */
A.register = function (scene, shadows) {
  const C = LX.Content, tx = scene.textures;
  const add = (key, canvas, frames) => { const t = tx.addCanvas(key, canvas); if (frames) frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h)); return t; };
  const grid = (key, canvas, fw, fh, count) => { const cols = Math.floor(canvas.width / fw), fr = []; for (let i = 0; i < count; i++) fr.push([i, (i % cols) * fw, Math.floor(i / cols) * fh, fw, fh]); return add(key, canvas, fr); };
  add('ground', A.ground(C, shadows));
  const pond = A.cache.pond = A.pond(C); grid('pond', pond.canvas, pond.w, pond.h, 3);
  Object.keys(A.LOOKS).forEach(k => grid('chr-' + k, A.getChar(k), 16, 24, 16));
  grid('chr-cat', A.catSheet(), 16, 14, 8);
  ['olive', 'orange', 'round'].forEach(k => grid('tree-' + k, A.tree(k), 32, 40, 2));
  grid('cypress', A.cypress(), 16, 48, 2); grid('bush', A.bushes(), 16, 14, 2);
  grid('house', A.houses(), 96, 96, 4); add('dojo', A.dojo()); grid('stall', A.stalls(), 64, 56, 6); grid('fountain', A.fountain(), 48, 48, 3);
  C.objects.filter(o => o.k === 'gate').forEach(o => grid('gate-' + o.v, o.open ? A.gateOpen(o.label) : A.gate(o.label), 64, 64, 4));
  if (A.registerRoomArt) A.registerRoomArt(scene);
  if (A.registerMonsterArt) A.registerMonsterArt(scene);
  if (A.register7) A.register7(scene);      // neu in 1.5: fünf neue Monster, offenes Parktor
  if (A.register4a) A.register4a(scene);
  const m = A.misc(); add('misc', m.canvas, m.frames);
  grid('duck', A.duck(), 12, 10, 2); grid('fly', A.fly(), 8, 6, 2); add('cloud', A.cloud());
  // Animationen
  const an = scene.anims;
  Object.keys(A.LOOKS).forEach(k => ['down', 'left', 'right', 'up'].forEach((d, ri) => {
    an.create({ key: `${k}-walk-${d}`, frames: [1, 0, 2, 0].map(f => ({ key: 'chr-' + k, frame: ri * 4 + f })), frameRate: 8, repeat: -1 });
    an.create({ key: `${k}-idle-${d}`, frames: [0, 3].map(f => ({ key: 'chr-' + k, frame: ri * 4 + f })), frameRate: 1.6, repeat: -1 });
  }));
  ['left', 'right'].forEach((d, ri) => {
    an.create({ key: `cat-walk-${d}`, frames: [1, 2].map(f => ({ key: 'chr-cat', frame: ri * 4 + f })), frameRate: 5, repeat: -1 });
    an.create({ key: `cat-idle-${d}`, frames: [{ key: 'chr-cat', frame: ri * 4 + 3 }], frameRate: 1, repeat: -1 });
  });
  an.create({ key: 'fly', frames: [0, 1].map(f => ({ key: 'fly', frame: f })), frameRate: 9, repeat: -1 });
  an.create({ key: 'duck', frames: [0, 1].map(f => ({ key: 'duck', frame: f })), frameRate: 2, repeat: -1 });
};
})();

/* =====================================================================
   LX.Art (Teil 4) – Lernraum: Boden, Wände, Fenster, Türen, Möbel,
   Sprechblasen mit Bild-Hinweisen für die Wörter (Platzhalter-Stil, Phase 3b ersetzt)
   ===================================================================== */
(function () {
const A = LX.Art, { cv, hash, rng, pen, outline, ell } = A;
const T = 16;

/* ---------- Raum-Hintergrund aus den Raumdaten ---------- */
A.roomGround = function (R, LS) {
  const W = R.w * T, H = R.h * T, WALL = R.wall * T, { c, g } = cv(W, H), { r, p } = pen(g);
  // Holzdielen
  for (let y = WALL; y < H; y += 8) {
    const row = (y - WALL) >> 3, off = (row % 4) * 9;
    r(0, y, W, 8, row % 2 ? '#c98f55' : '#c38a50'); r(0, y, W, 1, '#d9a56c'); r(0, y + 7, W, 1, '#9a6438');
    for (let x = -off; x < W; x += 36) r(x, y, 1, 8, '#9a6438');
    for (let k = 0; k < 6; k++) { const x = Math.floor(hash(k, row, 51) * W); p(x, y + 3, '#a8703f'); p(x + 1, y + 3, '#a8703f'); }
  }
  // Lichtfleck unter dem Nachmittagsfenster (Holamanders Sonnenplatz)
  if (R.sunpatch) { const [sx, sy, sw, sh] = R.sunpatch.map(v => v * T);
    g.fillStyle = 'rgba(255,236,160,0.45)'; for (let y = 0; y < sh; y++) g.fillRect(sx + Math.round(y * 0.35), sy + y, sw, 1);
    g.fillStyle = 'rgba(255,250,220,0.35)'; for (let y = 4; y < sh - 4; y++) g.fillRect(sx + 6 + Math.round(y * 0.35), sy + y, sw - 12, 1); }
  // Teppich unter der ¿Qué tal?-Runde
  if (R.rug) { const [rx, ry, rw, rh] = R.rug.map(v => v * T);
    r(rx, ry, rw, rh, '#b8402e'); r(rx + 4, ry + 4, rw - 8, rh - 8, '#e9c46a'); r(rx + 8, ry + 8, rw - 16, rh - 16, '#2a7f7a');
    for (let x = rx + 10; x < rx + rw - 10; x += 8) for (let y = ry + 10; y < ry + rh - 10; y += 8) if (((x + y) >> 3) % 2) r(x, y, 3, 3, '#3a9b95');
    for (let x = rx + 2; x < rx + rw - 2; x += 4) { p(x, ry - 1, '#e9c46a'); p(x, ry + rh, '#e9c46a'); } }
  // Wand mit Putz, Balken und Holzverkleidung
  r(0, 0, W, WALL, '#f1e3c6'); for (let k = 0; k < 160; k++) p(Math.floor(hash(k, 1, 52) * W), 6 + Math.floor(hash(k, 2, 52) * 38), '#e3d1ae');
  r(0, 0, W, 6, '#7a4b2a'); r(0, 5, W, 1, '#5e3a20'); r(0, WALL - 20, W, 20, '#a8693a'); r(0, WALL - 20, W, 2, '#c4834f');
  for (let x = 8; x < W; x += 24) { r(x, WALL - 16, 18, 10, '#9a5e31'); r(x, WALL - 16, 18, 1, '#b57444'); }
  r(0, WALL - 4, W, 4, '#6e4425');
  g.fillStyle = 'rgba(60,30,10,0.22)'; g.fillRect(0, WALL, W, 4);
  // Fenster: Morgen, Nachmittag, Nacht
  (R.windows || []).forEach(({ x, v }) => {
    const wx = Math.round(x * T) - 15, wy = 10, P = pen(g, wx, wy);
    P.r(-2, -2, 34, 30, '#6e4425'); P.r(0, 0, 30, 26, ['#ffd9b0', '#7fc7f0', '#1d2b55'][v]);
    if (v === 0) { P.r(0, 0, 30, 9, '#bfe3f5'); P.r(0, 9, 30, 6, '#ffe7c2'); ell(g, 15, 21, 6, 6, '#ffc93c', wx, wy); P.r(0, 20, 30, 6, '#62c370'); P.r(0, 20, 30, 1, '#8ed97e'); }
    if (v === 1) { ell(g, 21, 8, 5, 5, '#fff3b0', wx, wy); ell(g, 21, 8, 3.5, 3.5, '#ffe066', wx, wy); P.r(0, 21, 30, 5, '#62c370'); P.r(3, 6, 8, 2, '#ffffff'); P.r(5, 5, 4, 1, '#ffffff'); }
    if (v === 2) { ell(g, 19, 9, 5, 5, '#fff1b8', wx, wy); ell(g, 21, 7.5, 4.5, 4.5, '#1d2b55', wx, wy); [[5, 5], [10, 15], [25, 18], [6, 19], [26, 4]].forEach(([a, b]) => P.p(a, b, '#ffffff')); P.r(0, 22, 30, 4, '#2c3e6b'); }
    P.r(14, 0, 2, 26, '#8a5a34'); P.r(0, 12, 30, 2, '#8a5a34');
    P.r(-4, -3, 6, 32, '#d9603b'); P.r(28, -3, 6, 32, '#d9603b'); P.r(-4, -3, 2, 32, '#b04b2f'); P.r(32, -3, 2, 32, '#b04b2f');
    P.r(-3, 28, 36, 3, '#c4a777');
  });
  // Türen zu den Abschnitten A und B (noch verschlossen)
  (R.doors || []).forEach(d => {
    const ab = LS.abschnitt(d.abschnitt), dx = Math.round(d.x * T) - 14, P = pen(g, dx, 0);
    P.r(-2, 14, 32, WALL - 14, '#6e4425'); P.r(0, 16, 28, WALL - 16, '#8a4a2a'); P.r(13, 16, 2, WALL - 16, '#6e3a20');
    for (let y = 22; y < WALL - 4; y += 10) { P.r(3, y, 8, 6, '#9c5a36'); P.r(17, y, 8, 6, '#9c5a36'); }
    P.r(6, 19, 16, 13, '#fff1cf'); P.r(6, 19, 16, 1, '#e3d3b0'); A.drawText(g, ab ? ab.typ : '?', dx + 14 - Math.floor(A.textWidth(ab ? ab.typ : '?', 2) / 2), 21, '#b8402e', 2);
    P.r(11, 40, 6, 5, '#b7b7c2'); P.r(12, 37, 4, 1, '#8a8a96'); P.r(11, 38, 1, 2, '#8a8a96'); P.r(16, 38, 1, 2, '#8a8a96'); P.p(14, 42, '#3a3a44');
  });
  // Schild mit dem Namen des Abschnitts
  if (R.sign) { const tw = A.textWidth(R.sign.text), bw = tw + 12, sx = Math.round(R.sign.x * T) - (bw >> 1);
    r(sx, 12, bw, 15, '#5a2a1e'); r(sx, 12, bw, 1, '#e9b941'); r(sx, 26, bw, 1, '#e9b941'); r(sx + 6, 18, tw, 5, '#5a2a1e'); A.drawText(g, R.sign.text, sx + 6, 18, '#f4cc57'); }
  // Seitenwände und untere Wand mit Ausgang
  r(0, 0, 6, H, '#4a2e22'); r(6, WALL, 2, H - WALL, '#6e4425'); r(W - 6, 0, 6, H, '#4a2e22'); r(W - 8, WALL, 2, H - WALL, '#6e4425');
  const ex = Math.round(R.exit.x * T), gap = 18;
  r(0, H - 10, ex - gap, 10, '#4a2e22'); r(ex + gap, H - 10, W - ex - gap, 10, '#4a2e22'); r(0, H - 12, ex - gap, 2, '#6e4425'); r(ex + gap, H - 12, W - ex - gap, 2, '#6e4425');
  r(ex - gap, H - 6, gap * 2, 6, '#bfe6a0'); r(ex - gap, H - 8, gap * 2, 2, '#d9cdb2');
  for (let k = 0; k < 2; k++) { const y = H - 30 + k * 7; for (let i = 0; i < 6; i++) { p(ex - 6 + i, y + i, '#fff1cf'); p(ex + 5 - i, y + i, '#fff1cf'); p(ex - 6 + i, y + i + 1, '#e3c79a'); p(ex + 5 - i, y + i + 1, '#e3c79a'); } }
  return c;
};

/* ---------- Möbel und Pflanzen ---------- */
A.roomObjects = function () {
  const { c, g } = cv(96, 32), frames = [];
  const F = (n, x, y, w, h, fn) => { const P = pen(g, x, y); fn(P.r, P.p, x, y); outline(g, x, y, w, h, '#3a2620'); frames.push([n, x, y, w, h]); };
  F('plant', 0, 0, 16, 28, (r, p, x, y) => { r(4, 19, 8, 7, '#c4603a'); r(3, 18, 10, 2, '#d9774e'); r(10, 20, 2, 6, '#a8452a');
    ell(g, 8, 12, 6, 7, '#4f9a3c', x, y); ell(g, 6, 9, 3.5, 4, '#6fbf55', x, y); ell(g, 11, 13, 2.5, 3, '#3f8333', x, y); p(8, 3, '#6fbf55'); p(7, 2, '#4f9a3c'); });
  F('table', 16, 0, 26, 20, (r, p) => { r(1, 5, 24, 5, '#b8783f'); r(1, 5, 24, 1, '#d29a5f'); r(3, 10, 2, 9, '#7a4b29'); r(21, 10, 2, 9, '#7a4b29');
    r(5, 1, 4, 4, '#ffffff'); r(9, 2, 1, 2, '#ffffff'); r(6, 2, 2, 1, '#6e4425'); ell(g, 18.5, 3.5, 4, 1.8, '#e0a85f', 16, 0); p(17, 3, '#a86a32'); });
  F('bed', 42, 0, 34, 28, (r, p) => { r(1, 2, 32, 6, '#8a5a34'); r(1, 2, 32, 1, '#a8744a'); r(2, 8, 30, 16, '#f6f1e6'); r(3, 9, 12, 6, '#ffffff'); r(3, 14, 12, 1, '#d8cebb');
    r(2, 13, 30, 11, '#5f86c8'); r(2, 13, 30, 1, '#86a8e0'); for (let x = 4; x < 32; x += 6) r(x, 16, 3, 3, '#86a8e0'); r(1, 24, 32, 2, '#6e4425'); r(1, 26, 2, 2, '#6e4425'); r(31, 26, 2, 2, '#6e4425'); });
  F('coatrack', 76, 0, 14, 32, (r, p) => { r(6, 4, 2, 26, '#7a4b29'); r(3, 29, 8, 2, '#7a4b29'); p(4, 4, '#7a4b29'); p(9, 4, '#7a4b29'); p(5, 3, '#7a4b29'); p(8, 3, '#7a4b29');
    r(2, 6, 6, 10, '#d4603a'); r(2, 6, 6, 1, '#e98456'); r(7, 7, 4, 4, '#ffd23f'); r(8, 11, 2, 2, '#ffd23f'); });
  return { canvas: c, frames };
};

/* ---------- Sprechblasen mit Bild-Hinweis (Zeile 0: unentdeckt, Zeile 1: entdeckt) ---------- */
const ICONS = ['sun', 'sunset', 'moon', 'wave', 'bye', 'later', 'q', 'great', 'good', 'meh', 'bad'];
A.ICONS = ICONS;
function drawIcon(g, x, y, k) {
  const { r, p } = pen(g, x, y), D = '#2b1d1f', SK = '#eab78f';
  const face = (col) => { ell(g, 5, 5, 4.5, 4.5, col, x, y); p(3, 4, D); p(7, 4, D); };
  if (k === 'sun') { r(0, 8, 10, 2, '#62c370'); ell(g, 5, 8, 3.5, 3.5, '#ffc93c', x, y); r(0, 8, 10, 2, '#62c370'); p(5, 2, '#ffb000'); p(1, 4, '#ffb000'); p(9, 4, '#ffb000'); }
  if (k === 'sunset') { ell(g, 5, 5, 3, 3, '#ff8c42', x, y); [[5, 0], [5, 9], [0, 5], [9, 5], [1, 1], [8, 1], [1, 8], [8, 8]].forEach(([a, b]) => p(a, b, '#ffb000')); }
  if (k === 'moon') { for (let yy = 0; yy < 10; yy++) for (let xx = 0; xx < 10; xx++) { const a = Math.hypot(xx + 0.5 - 5, yy + 0.5 - 5) <= 4.2, b = Math.hypot(xx + 0.5 - 7, yy + 0.5 - 3.6) <= 3.4; if (a && !b) p(xx, yy, '#f4cc57'); } p(1, 1, '#f4cc57'); p(9, 8, '#f4cc57'); }
  if (k === 'wave') { r(3, 4, 4, 5, SK); [3, 4, 5, 6].forEach((a, i) => r(a, 1 + (i % 2), 1, 3, SK)); r(7, 5, 1, 2, SK); p(0, 3, '#1f8a86'); p(0, 6, '#1f8a86'); p(9, 2, '#1f8a86'); p(9, 5, '#1f8a86'); }
  if (k === 'bye') { r(1, 4, 3, 4, SK); [1, 2, 3].forEach((a, i) => r(a, 2 + (i % 2), 1, 2, SK)); r(5, 5, 4, 1, '#d4603a'); p(7, 4, '#d4603a'); p(7, 6, '#d4603a'); p(8, 5, '#d4603a'); p(9, 5, '#d4603a'); }
  if (k === 'later') { ell(g, 5, 5, 4.5, 4.5, D, x, y); ell(g, 5, 5, 3.5, 3.5, '#ffffff', x, y); r(5, 2, 1, 3, D); r(5, 5, 2, 1, D); }
  if (k === 'q') { const Q = '#1f8a86'; r(3, 0, 4, 2, Q); r(2, 1, 2, 2, Q); r(6, 1, 2, 3, Q); r(5, 3, 2, 2, Q); r(4, 5, 2, 2, Q); r(4, 8, 2, 2, Q); }
  if (k === 'great') { face('#ffd23f'); r(3, 6, 5, 1, D); r(4, 7, 3, 1, '#e8424a'); p(0, 0, '#ffb000'); p(9, 1, '#ffb000'); }
  if (k === 'good') { face('#ffd23f'); p(3, 6, D); r(4, 7, 3, 1, D); p(7, 6, D); }
  if (k === 'meh') { face('#f2e29a'); p(3, 7, D); p(4, 6, D); p(5, 7, D); p(6, 6, D); p(7, 7, D); }
  if (k === 'bad') { face('#9cc3ea'); r(4, 6, 3, 1, D); p(3, 7, D); p(7, 7, D); p(8, 2, '#5f86c8'); }
}
A.bubbles = function () {
  const CW = 18, CH = 17, { c, g } = cv(CW * ICONS.length, CH * 2), frames = [];
  ICONS.forEach((k, i) => [0, 1].forEach(st => {
    const x = i * CW, y = st * CH, { r, p } = pen(g, x, y), fill = st ? '#ffffff' : '#ffe08a';
    r(2, 1, 14, 1, fill); r(1, 2, 16, 10, fill); r(2, 12, 14, 1, fill); r(7, 13, 4, 1, fill); r(8, 14, 2, 1, fill);
    drawIcon(g, x + 4, y + 2, k); outline(g, x, y, CW, CH, st ? '#2b1d1f' : '#d4603a');
    frames.push([k + '_' + st, x, y, CW, CH]);
  }));
  return { canvas: c, frames };
};

/* ---------- Offenes Tor (Licht statt Buchstaben-Schleier) ---------- */
A.gateOpen = function (label) {
  const { c, g } = cv(256, 64), base = A.gate(label);
  for (let f = 0; f < 4; f++) {
    const o = f * 64; g.drawImage(base, o, 0, 64, 64, o, 0, 64, 64);
    const { r, p } = pen(g, o, 0);
    for (let y = 20; y < 60; y++) { const t = (y - 20) / 40; r(15, y, 34, 1, t < 0.35 ? '#fff4c9' : t < 0.7 ? '#ffe7a0' : '#e9cf8e'); }
    r(23, 20, 18, 40, '#e7cd93'); r(23, 20, 1, 40, '#d5b77b'); r(40, 20, 1, 40, '#d5b77b');
    const R = rng(8); for (let k = 0; k < 7; k++) { const sx = 16 + Math.floor(R() * 31), sy = 22 + ((Math.floor(R() * 36) - f * 4 + 72) % 36); p(sx, sy, '#ffffff'); if (k % 2) p(sx + 1, sy, '#fff1b8'); }
    r(15, 60, 34, 2, '#d4b479');
    outline(g, o, 0, 64, 64, '#4a3a2c');
  }
  return c;
};

/* ---------- Registrierung der Raumgrafiken ---------- */
A.registerRoomArt = function (scene) {
  const add = (key, canvas, frames) => { const t = scene.textures.addCanvas(key, canvas); if (frames) frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h)); };
  const ro = A.roomObjects(); add('roomobj', ro.canvas, ro.frames);
  const bb = A.bubbles(); add('bub', bb.canvas, bb.frames);
};
})();

/* =====================================================================
   LX.Art (Teil 4b, neu in 1.5) – Schule als Dungeon
   Räume mit Fliesen- oder Holzboden, Azulejo-Band unten an der Wand, offener Pausenhof (patio),
   Wandschmuck (Tafel, Pinnwand, Karte, Uhr, Glocke, Fenster, Bild), Türen mit Schild,
   Schulmöbel im Atlas „schulobj“, Mauernische (Versteck) mit funkelnden Augen.
   ===================================================================== */
(function () {
const A = LX.Art, { cv, hash, pen, outline, ell } = A;
const T = 16, roomGround14 = A.roomGround;

function fenster(g, x, y) { const P = pen(g, x, y);
  P.r(-2, -2, 34, 30, '#6e4425'); P.r(0, 0, 30, 26, '#7fc7f0'); ell(g, 21, 8, 5, 5, '#fff3b0', x, y); P.r(0, 20, 30, 6, '#62c370'); P.r(0, 20, 30, 1, '#8ed97e'); P.r(3, 6, 8, 2, '#ffffff');
  P.r(14, 0, 2, 26, '#8a5a34'); P.r(0, 12, 30, 2, '#8a5a34'); P.r(-4, -3, 6, 32, '#2d63b3'); P.r(28, -3, 6, 32, '#2d63b3'); P.r(-4, -3, 2, 32, '#20508a'); P.r(32, -3, 2, 32, '#20508a'); P.r(-3, 28, 36, 3, '#c4a777'); }
const DEKO = {
  tafel(g, x) { const P = pen(g, x - 36, 12); P.r(0, 0, 72, 32, '#7a4b29'); P.r(2, 2, 68, 26, '#2f5d4a'); P.r(2, 2, 68, 1, '#3d7560');
    [[8, 8, 20], [8, 13, 14], [8, 18, 24], [40, 9, 18], [40, 15, 12]].forEach(([a, b, w]) => { for (let i = 0; i < w; i += 2) P.p(a + i, b + ((i >> 1) % 2), '#e9efe6'); });
    ell(g, 60, 18, 4, 4, '#e9efe6', x - 36, 12); ell(g, 60, 18, 3, 3, '#2f5d4a', x - 36, 12); P.r(4, 28, 64, 3, '#9a6438'); P.r(10, 27, 6, 2, '#ffffff'); P.r(50, 27, 4, 2, '#ffd23f'); },
  pinnwand(g, x) { const P = pen(g, x - 16, 14); P.r(0, 0, 32, 24, '#8a5a34'); P.r(2, 2, 28, 20, '#c9995e');
    [[4, 4, 9, 7, '#fff7e8'], [15, 3, 11, 8, '#ffe58a'], [5, 13, 8, 7, '#bdeee8'], [16, 13, 10, 7, '#ffd3e4']].forEach(([a, b, w, h, c]) => { P.r(a, b, w, h, c); P.p(a + (w >> 1), b, '#c8432e'); P.r(a + 1, b + 3, w - 2, 1, '#9a8f8f'); }); },
  karte(g, x) { const P = pen(g, x - 20, 12); P.r(0, 0, 40, 28, '#8a5a34'); P.r(2, 2, 36, 24, '#7fc7f0');
    ell(g, 12, 11, 7, 5, '#c9b06a', x - 20, 12); ell(g, 12, 10, 5, 3, '#8ec96a', x - 20, 12); ell(g, 27, 17, 5, 7, '#8ec96a', x - 20, 12); ell(g, 27, 19, 3, 4, '#c9b06a', x - 20, 12); P.p(10, 10, '#c8432e'); P.p(28, 15, '#c8432e'); P.p(26, 21, '#c8432e'); },
  uhr(g, x) { ell(g, x, 24, 7, 7, '#5e3a20'); ell(g, x, 24, 6, 6, '#fff7e8'); const P = pen(g, x, 24); P.r(0, -4, 1, 4, '#17393f'); P.r(0, 0, 3, 1, '#17393f'); },
  glocke(g, x) { const P = pen(g, x - 8, 8); P.r(1, 0, 14, 3, '#6e4425'); P.r(7, 3, 2, 3, '#3b3d4a'); ell(g, 8, 13, 5, 6, '#c9a03a', x - 8, 8); ell(g, 7, 12, 3, 4, '#e9c46a', x - 8, 8); P.r(2, 17, 12, 2, '#a8802a'); P.r(7, 19, 2, 2, '#5e3a20');
    P.r(0, 24, 16, 8, '#fff7e8'); P.r(2, 26, 12, 1, '#9a8f8f'); P.r(2, 28, 9, 1, '#9a8f8f'); },
  fenster(g, x) { fenster(g, Math.round(x) - 15, 10); },
  bild(g, x) { const P = pen(g, x - 10, 16); P.r(0, 0, 20, 16, '#c9a03a'); P.r(2, 2, 16, 12, '#bfe6f8'); P.r(2, 9, 16, 5, '#8ec96a'); ell(g, 13, 6, 2, 2, '#ffd23f', x - 10, 16); P.r(5, 7, 4, 3, '#ffffff'); P.r(5, 6, 4, 1, '#d4603a'); }
};

/* ---------- Raum-Hintergrund: Zwischenraum wie in 1.4, Schulräume mit Fliesen, Azulejo, Hof, Wandschmuck, Türen ---------- */
A.roomGround = function (R, LS) {
  if (!R.floor || (R.floor === 'wood' && !R.azulejo && !R.deko && !R.tueren && !R.patio)) return roomGround14(R, LS);
  const c = roomGround14(Object.assign({}, R, { windows: [], sign: null, doors: [] }), LS), g = c.getContext('2d'), { r, p } = pen(g);
  const W = R.w * T, H = R.h * T, WALL = R.wall * T;
  // Fliesenboden (Terrakotta mit hellen Rauten an den Fugen)
  if (R.floor === 'tiles') for (let y = WALL; y < H; y += 16) for (let x = 0; x < W; x += 16) {
    const alt = ((x + y) >> 4) % 2; r(x, y, 16, 16, alt ? '#d9946a' : '#cf8a5e'); r(x, y, 16, 1, '#e6a983'); r(x, y + 15, 16, 1, '#b5643c'); r(x + 15, y, 1, 16, '#b5643c');
    p(x, y, '#fff1cf'); p(x + 1, y, '#f3dcae'); p(x, y + 1, '#f3dcae'); if (hash(x, y, 71) < 0.08) p(x + 6, y + 8, '#c27a50'); }
  // offener Pausenhof: Steinplatten mit Graskanten und Beeten
  if (R.patio) { const [px, py, pw, ph] = R.patio.map(v => v * T);
    for (let y = py; y < py + ph; y++) { const row = Math.floor((y - py) / 6), off = (row & 1) * 4, ly = (y - py) - row * 6;
      for (let x = px; x < px + pw; x++) { const lx = (x - px + off) & 7; let col;
        if (lx === 0 || ly === 0) col = '#c2a17a'; else { col = ['#ecd8b4', '#e3caa2', '#f1e1c2', '#dbc199'][Math.floor(hash((x - px + off) >> 3, row, 3) * 4)]; if (ly === 1 && lx < 7) col = '#f8ecd4'; else if (ly === 5) col = '#cfb48c'; }
        g.fillStyle = col; g.fillRect(x, y, 1, 1); } }
    for (let i = 0; i < pw; i += 1) { const k = 1 + Math.floor(hash(i, 3, 72) * 3); r(px + i, py + ph - k, 1, k, '#78bd56'); r(px + i, py, 1, 1 + Math.floor(hash(i, 4, 72) * 2), '#78bd56'); }
    g.fillStyle = 'rgba(60,30,10,0.18)'; g.fillRect(px, py, pw, 5);
    (R.patioBeete || []).forEach(([bx, by, bw, bh]) => { bx *= T; by *= T; bw *= T; bh *= T; r(bx + 1, by + 1, bw - 2, bh - 2, '#8d5f3e');
      for (let y = by + 3; y < by + bh - 2; y += 3) for (let x = bx + 2 + ((y >> 1) & 1); x < bx + bw - 2; x += 3) { p(x, y + 1, '#4f9a3c'); p(x, y, ['#e8424a', '#ffd84a', '#ff8fb1', '#ffffff'][Math.floor(hash(x, y, 13) * 4)]); } }); }
  // Azulejo-Band unten an der Wand (Stilbrief 4)
  if (R.azulejo) { for (let x = 0; x < W; x += 8) { const k = (x >> 3) % 2; r(x, WALL - 18, 8, 8, k ? '#2d63b3' : '#e8f6ff'); r(x, WALL - 10, 8, 6, k ? '#e8f6ff' : '#2d63b3'); p(x + 3, WALL - 15, '#ffd23f'); p(x + 4, WALL - 14, '#ffd23f'); p(x + 3, WALL - 8, k ? '#2d63b3' : '#ffd23f'); }
    r(0, WALL - 19, W, 1, '#1f4a8a'); r(0, WALL - 4, W, 4, '#6e4425'); }
  // Ausgang in einen anderen Raum: Schwelle mit Fliesen statt Gras
  if (R.exit && R.exit.ziel && R.exit.ziel.szene === 'room') { const ex = Math.round(R.exit.x * T); r(ex - 18, H - 8, 36, 8, '#cf8a5e'); r(ex - 18, H - 8, 36, 1, '#e6a983'); for (let x = ex - 18; x < ex + 18; x += 8) r(x, H - 8, 1, 8, '#b5643c'); }
  // Wandschmuck
  (R.deko || []).forEach(d => { const f = DEKO[d.k]; if (f) f(g, Math.round(d.x * T)); });
  // Türen zu anderen Räumen, mit Schild
  (R.tueren || []).forEach(d => { const dx = Math.round(d.x * T) - 14, P = pen(g, dx, 0);
    P.r(-3, 12, 34, WALL - 12, '#6e4425'); P.r(0, 15, 28, WALL - 15, '#8a4a2a'); P.r(13, 15, 2, WALL - 15, '#6e3a20');
    for (let y = 30; y < WALL - 4; y += 9) { P.r(3, y, 8, 6, '#9c5a36'); P.r(17, y, 8, 6, '#9c5a36'); }
    P.p(11, 44, '#e9b941'); P.p(16, 44, '#e9b941');
    const t = d.schild || '', tw = A.textWidth(t), bw = tw + 6; P.r(14 - (bw >> 1), 17, bw, 9, '#fff1cf'); P.r(14 - (bw >> 1), 25, bw, 1, '#c4a777'); A.drawText(g, t, dx + 14 - (tw >> 1), 19, '#b8402e');
    g.fillStyle = 'rgba(255,240,200,0.18)'; g.fillRect(dx - 2, WALL, 32, 6); });
  return c;
};

/* ---------- Schulmöbel (Atlas) ---------- */
A.schulObjekte = function () {
  const { c, g } = cv(192, 64), frames = [];
  const F = (n, x, y, w, h, fn, ol = '#3a2620') => { const P = pen(g, x, y); fn(P.r, P.p, x, y); outline(g, x, y, w, h, ol); frames.push([n, x, y, w, h]); };
  F('desk', 0, 0, 24, 20, (r, p) => { r(3, 1, 2, 6, '#7a4b29'); r(19, 1, 2, 6, '#7a4b29'); r(3, 1, 18, 2, '#9a6438'); r(1, 6, 22, 5, '#d29a5f'); r(1, 6, 22, 1, '#e8b77c'); r(1, 11, 22, 2, '#9a6438');
    r(2, 13, 2, 6, '#5e3a20'); r(20, 13, 2, 6, '#5e3a20'); r(5, 7, 6, 3, '#2d63b3'); r(5, 7, 6, 1, '#5f86c8'); r(14, 8, 5, 1, '#ffffff'); p(18, 7, '#c8432e'); });
  F('pult', 24, 0, 32, 24, (r, p) => { r(1, 6, 30, 6, '#b8783f'); r(1, 6, 30, 1, '#d29a5f'); r(1, 12, 30, 10, '#8a5a34'); r(3, 14, 12, 7, '#9c6a40'); r(17, 14, 12, 7, '#9c6a40'); r(14, 17, 4, 1, '#e9b941');
    r(4, 1, 8, 2, '#c8432e'); r(4, 3, 8, 2, '#1f8a86'); r(5, 5, 7, 1, '#ffd23f'); ell(g, 25, 4, 2.5, 2.5, '#e8424a', 24, 0); p(25, 1, '#4f9a3c'); r(15, 4, 6, 2, '#fff7e8'); });
  F('shelf', 56, 0, 28, 32, (r, p) => { r(1, 1, 26, 30, '#7a4b29'); r(3, 3, 22, 26, '#5e3a20'); [4, 13, 22].forEach((y, k) => { r(3, y + 6, 22, 2, '#9a6438');
    let x = 4; const cols = ['#c8432e', '#2d63b3', '#ffd23f', '#1f8a86', '#e98456', '#8b5cc8', '#62c370']; while (x < 23) { const w = 2 + Math.floor(hash(x, y, 31) * 2), h = 4 + Math.floor(hash(x, y, 32) * 3); r(x, y + 6 - h, w, h, cols[(x + k) % cols.length]); x += w; } }); });
  F('globe', 84, 0, 14, 20, (r, p) => { ell(g, 7, 7, 5.5, 5.5, '#4fb3d9', 84, 0); ell(g, 6, 6, 2.5, 2, '#8ec96a', 84, 0); ell(g, 9, 9, 2, 1.5, '#c9b06a', 84, 0); p(4, 4, '#ffffff');
    r(11, 4, 1, 7, '#c9a03a'); r(6, 13, 2, 4, '#7a4b29'); r(3, 17, 8, 2, '#5e3a20'); });
  F('locker', 98, 0, 16, 30, (r, p) => { r(1, 1, 14, 28, '#2a7f7a'); r(1, 1, 14, 1, '#3a9b95'); r(2, 3, 12, 25, '#1f8a86'); [5, 7, 9].forEach(y => r(4, y, 8, 1, '#14605d')); r(11, 15, 1, 4, '#cfd4dc'); r(2, 27, 12, 1, '#14605d'); p(4, 20, '#ffd23f'); });
  F('sofa', 114, 0, 32, 20, (r, p) => { r(2, 2, 28, 8, '#b8402e'); r(2, 2, 28, 1, '#d9603b'); r(0, 6, 4, 10, '#9e3a28'); r(28, 6, 4, 10, '#9e3a28'); r(4, 9, 24, 6, '#d4603a'); r(4, 9, 24, 1, '#e98456');
    r(15, 9, 1, 6, '#9e3a28'); r(7, 4, 6, 4, '#ffd23f'); r(2, 16, 2, 3, '#5e3a20'); r(28, 16, 2, 3, '#5e3a20'); });
  F('coffee', 146, 0, 16, 26, (r, p) => { r(1, 12, 14, 13, '#8a5a34'); r(1, 12, 14, 1, '#b07a4c'); r(3, 15, 10, 8, '#9c6a40'); r(3, 2, 10, 10, '#3b3d4a'); r(4, 3, 8, 3, '#5b5b63'); p(10, 4, '#c8432e'); r(6, 8, 4, 3, '#fff7e8'); r(7, 9, 2, 1, '#6e4425'); });
  F('column', 162, 0, 12, 38, (r, p) => { r(0, 0, 12, 4, '#e6cd9d'); r(0, 3, 12, 1, '#c9ad7a'); r(2, 4, 8, 30, '#f0dcb0'); r(7, 4, 3, 30, '#d9c08e'); r(2, 4, 1, 30, '#fff1cf'); r(0, 34, 12, 4, '#c9ad7a'); });
  F('chair', 174, 0, 12, 14, (r, p) => { r(2, 0, 8, 6, '#9a6438'); r(2, 0, 8, 1, '#c08a58'); r(1, 6, 10, 3, '#b8783f'); r(2, 9, 1, 5, '#5e3a20'); r(9, 9, 1, 5, '#5e3a20'); });
  F('bigtable', 0, 32, 48, 26, (r, p) => { r(1, 2, 46, 14, '#b8783f'); r(1, 2, 46, 1, '#d29a5f'); r(1, 16, 46, 4, '#8a5a34'); r(3, 20, 3, 5, '#5e3a20'); r(42, 20, 3, 5, '#5e3a20');
    r(6, 5, 8, 6, '#fff7e8'); r(7, 7, 6, 1, '#9a8f8f'); r(20, 6, 9, 5, '#fff7e8'); r(31, 4, 4, 4, '#ffffff'); r(32, 5, 2, 2, '#6e4425'); r(38, 8, 6, 4, '#2d63b3'); }, '#3a2620');
  F('vitrine', 48, 32, 24, 30, (r, p) => { r(1, 1, 22, 28, '#7a4b29'); r(3, 3, 18, 22, '#cfeef0'); r(3, 13, 18, 1, '#9a6438'); r(3, 3, 1, 22, '#ffffff');
    r(6, 6, 4, 4, '#e9b941'); r(7, 10, 2, 2, '#c9a03a'); r(14, 7, 3, 5, '#cfd4dc'); r(6, 17, 5, 5, '#c8432e'); r(14, 18, 4, 4, '#e9b941'); r(3, 25, 18, 3, '#5e3a20'); });
  F('stumpf', 72, 32, 20, 16, (r, p) => { ell(g, 10, 5, 8, 3.5, '#b08a5a', 72, 32); ell(g, 10, 5, 5.5, 2, '#d9b878', 72, 32); ell(g, 10, 5, 3, 1.2, '#b08a5a', 72, 32);
    r(2, 5, 16, 9, '#7b5236'); r(2, 5, 2, 9, '#9a6a44'); r(14, 5, 4, 9, '#5e3d27'); ell(g, 9, 10, 3.5, 3, '#1d1410', 72, 32); r(0, 13, 4, 2, '#7b5236'); r(16, 13, 4, 2, '#5e3d27'); p(16, 8, '#4f9a3c'); p(17, 7, '#62c370'); }, '#2c1d14');
  return { canvas: c, frames };
};
/* ---------- Mauernische (24×28): Frame 0 leer, Frame 1 mit funkelnden Augen ---------- */
A.nische = function () {
  const { c, g } = cv(48, 28);
  for (let f = 0; f < 2; f++) { const o = f * 24, { r, p } = pen(g, o, 0);
    r(2, 6, 20, 22, '#e3d1ae'); ell(g, 12, 7, 10, 6, '#e3d1ae', o, 0); r(4, 9, 16, 19, '#2a1d1a'); ell(g, 12, 9, 8, 5, '#2a1d1a', o, 0); r(4, 24, 16, 4, '#4a362c'); r(3, 26, 18, 2, '#c4a777');
    for (let k = 0; k < 6; k++) p(5 + Math.floor(hash(k, f, 73) * 14), 12 + Math.floor(hash(k, 9, 73) * 10), '#3a2a24');
    if (f) { r(8, 15, 2, 2, '#ffd23f'); r(14, 15, 2, 2, '#ffd23f'); p(8, 15, '#fff7c0'); p(14, 15, '#fff7c0'); }
    outline(g, o, 0, 24, 28, '#6e4425'); }
  return c;
};
const regAlt = A.registerRoomArt;
A.registerRoomArt = function (scene) {
  regAlt(scene);
  const tx = scene.textures, add = (key, canvas, frames) => { if (tx.exists && tx.exists(key)) return; const t = tx.addCanvas(key, canvas); if (frames) frames.forEach(([n, x, y, w, h]) => t.add(n, 0, x, y, w, h)); };
  const so = A.schulObjekte(); add('schulobj', so.canvas, so.frames);
  add('nische', A.nische(), [[0, 0, 0, 24, 28], [1, 24, 0, 24, 28]]);
};
})();
