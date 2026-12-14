/* =====================================================================
   LX.Art (Teil 12, neu in 1.9.6) – Kampfbühne: Hintergründe je Ort, Bodenschatten, Effekt-Pixelmuster
   Alles wird erst beim ersten Kampf erzeugt, der es braucht (nichts im Startpfad).
   Hintergründe (640×480): klasse = 'bt-bg' (seit 1.4), park = 'bt-bg-out' (seit 1.4), neu: dorf, schulhof.
   Welcher Hintergrund zu welchem Ort gehört, steht in lernlogik.darstellung.kampfLayout.hintergrund.
   Effekte: kleine Pixelmuster in der Palette des Spiels (Funke, Strahl, Sonne, Feder, Staub, Welle, Note,
   Kralle, Biss, Blitz); Größe 1–3, Farbe frei. Keine Vektorgrafik, keine weichen Kanten.
   ===================================================================== */
(function () {
const A = LX.Art;
const OUT = '#1c1530';
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g }; }
function hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function ell(g, cx, cy, rx, ry, col) { g.fillStyle = col; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry || 1)))); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); } }
const rect = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };

/* ---------- Hintergrund Dorf (Villapalabra): weiße Häuser, Terrakotta, Azulejo-Band, Pflaster ---------- */
function bgDorf() {
  const W = 640, H = 480, { c, g } = cv(W, H);
  for (let y = 0; y < 96; y += 4) rect(g, 0, y, W, 4, y < 32 ? '#a9dcf2' : y < 64 ? '#bfe5f4' : '#d4edf5');
  [[70, 26], [380, 16], [560, 34]].forEach(([x, y]) => { ell(g, x, y, 30, 7, '#ffffff'); ell(g, x + 18, y - 5, 16, 6, '#ffffff'); });
  // Häuserzeile
  const haus = [[0, 120, 46], [120, 96, 58], [216, 136, 40], [352, 104, 54], [456, 124, 44], [580, 80, 60]];
  haus.forEach(([x, w, top], i) => {
    rect(g, x, top, w, 150 - top, i % 2 ? '#f6efe0' : '#fbf6ea'); rect(g, x, top, w, 2, '#ffffff'); rect(g, x + w - 3, top, 3, 150 - top, '#e4d8c0');
    rect(g, x - 4, top - 10, w + 8, 10, '#c4552f'); for (let k = x - 4; k < x + w + 4; k += 6) { rect(g, k, top - 10, 5, 4, '#d4673a'); rect(g, k + 1, top - 6, 4, 4, '#b04a28'); }
    rect(g, x - 4, top, w + 8, 2, '#8e3b22');
    for (let k = x + 10; k + 14 < x + w - 4; k += 26) { rect(g, k - 1, top + 16, 16, 20, '#6e4425'); rect(g, k, top + 17, 14, 18, '#3a5a78'); rect(g, k + 6, top + 17, 2, 18, '#6e4425'); rect(g, k - 2, top + 36, 18, 3, '#9e6a3a'); if (hash(k, i, 3) < 0.6) { rect(g, k - 1, top + 33, 16, 4, '#c8432e'); rect(g, k + 2, top + 31, 3, 3, '#e86a8a'); rect(g, k + 9, top + 31, 3, 3, '#f0b53c'); } }
    if (i === 1 || i === 4) { const dx = x + Math.round(w / 2) - 9; rect(g, dx - 2, 112, 22, 38, '#7a4b2a'); rect(g, dx, 114, 18, 36, '#9a6438'); rect(g, dx + 8, 114, 2, 36, '#7a4b2a'); rect(g, dx + 13, 130, 2, 2, '#ffd23f'); }
  });
  // Azulejo-Sockel
  for (let x = 0; x < W; x += 10) { rect(g, x, 140, 10, 10, (x / 10) % 2 ? '#2d63b3' : '#e8f6ff'); rect(g, x + 4, 144, 2, 2, '#ffd23f'); }
  rect(g, 0, 150, W, 3, '#9e8a6a');
  // Pflaster
  for (let y = 153; y < H; y += 9) { const row = Math.floor((y - 153) / 9), off = (row % 2) * 8;
    for (let x = -off; x < W; x += 16) { const t = hash(x, row, 11); rect(g, x, y, 15, 8, t < 0.33 ? '#d8c39a' : t < 0.66 ? '#cfb88c' : '#dcc8a2'); rect(g, x, y, 15, 1, '#e8d8b6'); rect(g, x, y + 7, 15, 1, '#b39c72'); } }
  g.fillStyle = 'rgba(255,236,170,0.18)'; for (let i = 0; i < 140; i++) g.fillRect(200 + i, 160 + i * 2, 120, 2);
  return c;
}
/* ---------- Hintergrund Schulhof / vor der Schule (Tutorial): Fassade mit Arkaden, Hofpflaster ---------- */
function bgSchulhof() {
  const W = 640, H = 480, { c, g } = cv(W, H);
  for (let y = 0; y < 60; y += 4) rect(g, 0, y, W, 4, y < 24 ? '#9fd8f0' : '#bde6f3');
  rect(g, 0, 34, W, 120, '#f1e2bf'); rect(g, 0, 34, W, 3, '#fff3d6');
  rect(g, 0, 26, W, 10, '#c4552f'); for (let k = 0; k < W; k += 6) { rect(g, k, 26, 5, 4, '#d4673a'); rect(g, k + 1, 30, 4, 4, '#b04a28'); }
  rect(g, 0, 36, W, 2, '#8e3b22');
  // Obergeschoss-Fenster
  for (let x = 24; x < W; x += 64) { rect(g, x - 1, 46, 26, 22, '#6e4425'); rect(g, x, 47, 24, 20, '#4a6f8e'); rect(g, x + 11, 47, 2, 20, '#6e4425'); rect(g, x - 3, 67, 30, 3, '#b98c58'); }
  // Arkaden
  rect(g, 0, 80, W, 4, '#d9c497');
  for (let x = 0; x < W; x += 64) { rect(g, x + 8, 92, 48, 62, '#5a4636');
    for (let yy = 0; yy < 16; yy++) { const w = Math.round(24 * Math.sqrt(1 - Math.pow((16 - yy) / 16, 2))); rect(g, x + 32 - w, 92 - 16 + yy + 16, w * 2, 1, '#5a4636'); }
    rect(g, x + 2, 84, 8, 70, '#e6d3a8'); rect(g, x + 2, 84, 2, 70, '#fff0cc'); rect(g, x, 150, 12, 4, '#c9b083'); }
  // Uhr und Schild in der Mitte
  ell(g, 320, 58, 11, 11, OUT); ell(g, 320, 58, 9, 9, '#fff7e8'); rect(g, 319, 51, 2, 7, OUT); rect(g, 320, 57, 6, 2, OUT);
  rect(g, 270, 74, 100, 12, '#1f8a86'); rect(g, 270, 74, 100, 2, '#2aa49f');
  for (let x = 0; x < W; x += 10) { rect(g, x, 150, 10, 6, (x / 10) % 2 ? '#2d63b3' : '#e8f6ff'); }
  rect(g, 0, 156, W, 3, '#8a7a5e');
  // Hofpflaster (große graue Platten) mit Fugen
  for (let y = 159; y < H; y += 20) { const row = Math.floor((y - 159) / 20), off = (row % 2) * 20;
    for (let x = -off; x < W; x += 40) { const t = hash(x, row, 21); rect(g, x, y, 39, 19, t < 0.5 ? '#cbc3b2' : '#c4bba8'); rect(g, x, y, 39, 1, '#ddd6c6'); rect(g, x, y + 18, 39, 1, '#a69c88'); } }
  for (let k = 0; k < 160; k++) { const x = Math.floor(hash(k, 3, 22) * W), y = 165 + Math.floor(hash(k, 4, 22) * (H - 170)); rect(g, x, y, 2, 1, '#b2a994'); }
  return c;
}
const BILDER = { dorf: bgDorf, schulhof: bgSchulhof };
const TEX = { klasse: 'bt-bg', park: 'bt-bg-out', dorf: 'bt-bg-dorf', schulhof: 'bt-bg-schulhof' };
// Texturname für einen Hintergrund (erzeugt ihn beim ersten Mal); unbekannt → Klassenzimmer
A.kampfHintergrund = function (scene, name) {
  const key = TEX[name] || 'bt-bg';
  if (!scene.textures.exists(key) && BILDER[name]) { try { scene.textures.addCanvas(key, BILDER[name]()); } catch (e) { if (window.lxFehler) window.lxFehler('Hintergrund ' + name + ': ' + e.message, 'grafik-kampf.js'); return 'bt-bg'; } }
  return scene.textures.exists(key) ? key : 'bt-bg';
};
A.kampfHintergrundCanvas = name => BILDER[name] ? BILDER[name]() : null;   // für die Vorschau-Seite
// Welcher Hintergrund? Regeln aus den Daten: [{ ort: Präfix, draussen?, modus?, bild }], sonst draußen → park, drinnen → klasse
A.kampfOrtBild = function (ort, draussen, modus, regeln) {
  for (const r of regeln || []) {
    if (r.modus && r.modus !== modus) continue;
    if (r.ort && String(ort || '').indexOf(r.ort) !== 0) continue;
    if (r.draussen != null && !!r.draussen !== !!draussen) continue;
    if (r.bild) return r.bild;
  }
  return draussen ? 'park' : 'klasse';
};

/* ---------- Bodenschatten (native Breite w, wird mit der Monster-Skala vergrößert) ---------- */
A.kampfSchatten = function (scene, w) {
  const bw = Math.max(16, Math.round(w * 0.62)), bh = Math.max(4, Math.round(w * 0.11)), key = 'bt-sch-' + bw + 'x' + bh;
  if (!scene.textures.exists(key)) { const { c, g } = cv(bw, bh); ell(g, bw / 2, bh / 2 - 0.5, bw / 2, Math.floor(bh / 2), 'rgba(23,20,30,0.30)'); ell(g, bw / 2, bh / 2 - 0.5, bw / 2 - 3, Math.max(1, Math.floor(bh / 2) - 1), 'rgba(23,20,30,0.18)'); scene.textures.addCanvas(key, c); }
  return key;
};
A.schattenCanvas = function (w) { const bw = Math.max(16, Math.round(w * 0.62)), bh = Math.max(4, Math.round(w * 0.11)), { c, g } = cv(bw, bh); ell(g, bw / 2, bh / 2 - 0.5, bw / 2, Math.floor(bh / 2), 'rgba(23,20,30,0.30)'); ell(g, bw / 2, bh / 2 - 0.5, bw / 2 - 3, Math.max(1, Math.floor(bh / 2) - 1), 'rgba(23,20,30,0.18)'); return c; };

/* ---------- Effekt-Pixelmuster (Teil B): typ, groesse 1–3, farbe → Canvas (Mitte = Wirkpunkt) ---------- */
function hell(hex, f) { const n = parseInt(String(hex || '#ffd23f').slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255, m = v => Math.max(0, Math.min(255, Math.round(f > 1 ? v + (255 - v) * (f - 1) : v * f))); return '#' + [m(r), m(gg), m(b)].map(v => v.toString(16).padStart(2, '0')).join(''); }
const MUSTER = {
  // Funke: Stern aus 4 Strahlen
  funke(G, col) { const n = 3 + G * 2, { c, g } = cv(n * 2 + 1, n * 2 + 1), m = n; rect(g, m, 0, 1, n * 2 + 1, col); rect(g, 0, m, n * 2 + 1, 1, col); rect(g, m - 1, m - 1, 3, 3, hell(col, 1.6)); if (G > 1) for (let i = 1; i < n - 1; i++) { rect(g, m - i, m - i, 1, 1, col); rect(g, m + i, m - i, 1, 1, col); rect(g, m - i, m + i, 1, 1, col); rect(g, m + i, m + i, 1, 1, col); } return c; },
  // Strahl: waagrechtes Segment (wird gestreckt durch Wiederholung im Ablauf)
  strahl(G, col) { const h = 3 + G * 2, w = 16, { c, g } = cv(w, h); rect(g, 0, 0, w, h, hell(col, 0.8)); rect(g, 0, 1, w, h - 2, col); rect(g, 0, Math.floor(h / 2) - (G > 1 ? 1 : 0), w, G > 1 ? 3 : 1, hell(col, 1.8)); for (let x = 0; x < w; x += 4) rect(g, x, 0, 1, 1, '#ffffff'); return c; },
  // Sonne: Scheibe mit Zacken
  sonne(G, col) { const r = 4 + G * 3, n = r * 2 + 7, { c, g } = cv(n, n), m = Math.floor(n / 2); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; for (let t = r; t < r + 3; t++) rect(g, Math.round(m + Math.cos(a) * t), Math.round(m + Math.sin(a) * t), 1, 1, col); } ell(g, m, m, r, r, hell(col, 0.85)); ell(g, m, m, r - 1, r - 1, col); ell(g, m - 1, m - 1, Math.max(1, r - 3), Math.max(1, r - 3), hell(col, 1.6)); return c; },
  // Feder
  feder(G, col) { const h = 6 + G * 2, { c, g } = cv(5, h); rect(g, 2, 0, 1, h, OUT); for (let y = 1; y < h - 1; y++) { rect(g, 1, y, 1, 1, col); rect(g, 3, y, 1, 1, col); } rect(g, 0, 2, 1, h - 5, col); rect(g, 4, 2, 1, h - 5, hell(col, 0.7)); return c; },
  // Staub: Wolke aus Kreisen
  staub(G, col) { const w = 10 + G * 6, h = 6 + G * 3, { c, g } = cv(w, h); ell(g, w * 0.3, h * 0.6, w * 0.25, h * 0.38, hell(col, 0.85)); ell(g, w * 0.62, h * 0.5, w * 0.3, h * 0.45, col); ell(g, w * 0.5, h * 0.4, w * 0.18, h * 0.28, hell(col, 1.25)); return c; },
  // Welle: Schallbogen (Klammer)
  welle(G, col) { const h = 14 + G * 8, w = 5 + G * 2, { c, g } = cv(w, h); for (let y = 0; y < h; y++) { const t = y / (h - 1) * 2 - 1, x = Math.round((1 - Math.sqrt(1 - t * t)) * (w - 2)); rect(g, x, y, 3, 1, col); rect(g, x + 1, y, 1, 1, hell(col, 1.5)); } return c; },
  // Note: Achtelnote
  note(G, col) { const s = G + 1, { c, g } = cv(5 + s * 2, 8 + s * 2), h = 8 + s * 2; ell(g, 2 + s / 2, h - 2 - s / 2, 2 + s / 2, 1 + s / 2, col); rect(g, 3 + s, 0, 1 + (s > 1 ? 1 : 0), h - 2, col); rect(g, 3 + s, 0, 2 + s, 2, col); return c; },
  // Kralle: drei schräge Striche
  kralle(G, col) { const n = 10 + G * 4, { c, g } = cv(n, n); for (let k = 0; k < 3; k++) for (let i = 0; i < n - 3; i++) { const x = 2 + i, y = i + k * 3 - 3; if (y < 0 || y >= n) continue; rect(g, x, y, 2, 1, '#ffffff'); rect(g, x + 1, y + 1, 1, 1, col); } return c; },
  // Biss: obere und untere Zahnreihe
  biss(G, col) { const w = 12 + G * 4, h = 10 + G * 2, { c, g } = cv(w, h); for (let x = 0; x < w; x += 4) { for (let i = 0; i < 4; i++) { rect(g, x + i, 0, 1, Math.max(1, 3 - Math.abs(i - 1.5)), '#ffffff'); rect(g, x + i, h - Math.max(1, 3 - Math.abs(i - 1.5)), 1, Math.max(1, 3 - Math.abs(i - 1.5)), '#ffffff'); } } rect(g, 0, 0, w, 1, col); rect(g, 0, h - 1, w, 1, col); return c; },
  // Blitz am Ziel (Treffer)
  blitz(G, col) { const n = 7 + G * 3, { c, g } = cv(n * 2 + 1, n * 2 + 1), m = n; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.2, len = k % 2 ? n * 0.6 : n; for (let t = 2; t < len; t++) rect(g, Math.round(m + Math.cos(a) * t), Math.round(m + Math.sin(a) * t), 1, 1, k % 2 ? col : '#ffffff'); } ell(g, m, m, 3, 3, '#ffffff'); return c; }
};
// dunkler 1-px-Umriss (wie bei Monstern) für Kontrast auf hellem Boden; der Trefferblitz bleibt ohne
function umriss(src) {
  const w = src.width + 2, h = src.height + 2, { c, g } = cv(w, h), sd = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < src.width && y < src.height && sd[(y * src.width + x) * 4 + 3] > 40;
  g.fillStyle = OUT; for (let y = -1; y <= src.height; y++) for (let x = -1; x <= src.width; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x + 1, y + 1, 1, 1);
  g.drawImage(src, 1, 1); return c;
}
const fxCache = {};
A.effektBild = function (typ, groesse, farbe) {
  const G = Math.max(1, Math.min(3, Math.round(groesse || 1))), col = farbe || '#ffd23f', k = typ + ':' + G + ':' + col;
  if (fxCache[k]) return fxCache[k];
  const f = MUSTER[typ] || MUSTER.funke, roh = f(G, col); return fxCache[k] = typ === 'blitz' ? roh : umriss(roh);
};
A.effektKey = function (scene, typ, groesse, farbe) {
  const G = Math.max(1, Math.min(3, Math.round(groesse || 1))), key = 'fx-' + typ + '-' + G + '-' + String(farbe || '#ffd23f').replace('#', '');
  if (!scene.textures.exists(key)) scene.textures.addCanvas(key, A.effektBild(typ, G, farbe));
  return key;
};
A.EFFEKTE = Object.keys(MUSTER);
})();
